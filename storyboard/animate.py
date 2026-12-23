#!/usr/bin/env python3
"""Animate the storyboard images locally with Wan2.2 TI2V 5B Turbo (no API, CPU is enough).

    pip install torch diffusers transformers accelerate ftfy
    python3 storyboard/animate.py                    # all missing clips
    python3 storyboard/animate.py szene_07 --force --seed 7

Prompts come from video_prompts.txt. Finished clips and latents are kept, so an interrupted
run can simply be restarted. Needs ffmpeg and about 14 GB RAM.

Some scenes need a trick: the light that switches on (5, 9) is a cut from a dark
clip, the opening doors (27) are closing doors played backwards, the clock digits
(8, 18) are kept from the still, and the clock close-up (7) is a plain camera move.
"""
import argparse
import gc
import re
import subprocess
import time
from pathlib import Path

import numpy as np
import torch
from diffusers import AutoencoderKLWan, FlowMatchEulerDiscreteScheduler, WanImageToVideoPipeline
from PIL import Image, ImageDraw, ImageFilter

HERE = Path(__file__).parent
OUT = HERE / "videos"
FPS = 24
# The distilled model ignores negations, so the closing sentences of the prompt
# file ("no text, no new people, ...") are replaced by a positive description.
BOILERPLATE = " Animate this image."
STYLE = (" Smooth slow natural motion. Characters, faces, clothing and the 3D animated "
         "film style stay exactly the same.")
START_IMAGE = {"szene_05_09_dunkel": "szene_03"}
DARK_FRAMES = 30
# Clock display in szene_08_18.png, as fractions of width and height.
CLOCK = [(0.215, 0.652), (0.645, 0.638), (0.650, 0.752), (0.222, 0.783)]


class TurboScheduler(FlowMatchEulerDiscreteScheduler):
    """The four re-noising steps the Turbo model was distilled for."""

    def set_timesteps(self, num_inference_steps=None, device=None, **_):
        sigmas = [1 - i / num_inference_steps for i in range(num_inference_steps)]
        super().set_timesteps(sigmas=sigmas, device=device)


def read_prompts():
    text = (HERE / "video_prompts.txt").read_text(encoding="utf-8")
    return {name: " ".join(body.split()).split(BOILERPLATE)[0] + STYLE for name, body in
            re.findall(r"^(szene_\w+)\.png:\s*\n(.*?)(?=^szene_|\Z)", text, re.S | re.M)}


def write_video(frames, path):
    height, width = frames.shape[1:3]
    tmp = path.with_suffix(".tmp.mp4")
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
         "-s", f"{width}x{height}", "-r", str(FPS), "-i", "-",
         "-c:v", "libx264", "-crf", "14", "-pix_fmt", "yuv420p",
         "-movflags", "+faststart", str(tmp)],
        input=frames.tobytes(), check=True)
    tmp.rename(path)


def encode_prompts(args, prompts, cache):
    missing = {n: p for n, p in prompts.items() if cache.get(n, {}).get("prompt") != p}
    if not missing:
        return
    pipe = WanImageToVideoPipeline.from_pretrained(
        args.model, transformer=None, vae=None, image_encoder=None, image_processor=None,
        torch_dtype=torch.bfloat16)
    with torch.inference_mode():
        for name, prompt in missing.items():
            embeds, _ = pipe.encode_prompt(prompt, do_classifier_free_guidance=False)
            cache[name] = {"prompt": prompt, "embeds": embeds.clone()}
    del pipe
    gc.collect()
    torch.save(cache, args.work / "prompts.pt")


def load_image(name, args):
    path = HERE / "images" / f"{START_IMAGE.get(name, name)}.png"
    image = Image.open(path).convert("RGB")
    # Fill the frame without distortion, crop the few extra pixels.
    scale = max(args.width / image.width, args.height / image.height)
    image = image.resize((round(image.width * scale), round(image.height * scale)), Image.LANCZOS)
    left, top = (image.width - args.width) // 2, (image.height - args.height) // 2
    return image.crop((left, top, left + args.width, top + args.height))


def denoise(name, embeds, args):
    pipe = WanImageToVideoPipeline.from_pretrained(
        args.model, text_encoder=None, tokenizer=None, image_encoder=None,
        image_processor=None, torch_dtype=torch.bfloat16)
    pipe.scheduler = TurboScheduler(shift=5.0, stochastic_sampling=True)
    pipe.set_progress_bar_config(disable=True)
    torch.manual_seed(args.seed)  # the scheduler draws its noise from the global generator
    with torch.inference_mode():
        return pipe(image=load_image(name, args), prompt_embeds=embeds,
                    width=args.width, height=args.height, num_frames=args.frames,
                    num_inference_steps=args.steps, guidance_scale=1.0,
                    generator=torch.Generator().manual_seed(args.seed),
                    output_type="latent").frames.clone()


def decode(latents, args):
    vae = AutoencoderKLWan.from_pretrained(args.model, subfolder="vae", torch_dtype=torch.bfloat16)
    mean = torch.tensor(vae.config.latents_mean).view(1, -1, 1, 1, 1)
    std = torch.tensor(vae.config.latents_std).view(1, -1, 1, 1, 1)
    with torch.inference_mode():
        video = vae.decode((latents.float() * std + mean).to(vae.dtype), return_dict=False)[0]
    video = (video[0].float() / 2 + 0.5).clamp(0, 1) * 255
    return video.round().byte().permute(1, 2, 3, 0).numpy()


def keep_clock(frames, name, args, reach=4):
    """Paste the display of the still over every frame, the digits morph otherwise.

    The camera drifts a little, so the clock is followed from frame to frame.
    """
    points = [(x * args.width, y * args.height) for x, y in CLOCK]
    mask = Image.new("L", (args.width, args.height))
    ImageDraw.Draw(mask).polygon(points, fill=255)
    mask = np.asarray(mask.filter(ImageFilter.GaussianBlur(2)), dtype=np.float32)[..., None] / 255
    still = np.asarray(load_image(name, args), dtype=np.float32)
    xs, ys = zip(*points)
    left, right = int(min(xs)) - 20, int(max(xs)) + 20
    top, bottom = int(min(ys)) - 20, int(max(ys)) + 20
    patch, alpha = still[top:bottom, left:right], mask[top:bottom, left:right]
    height, width = patch.shape[:2]

    dx = dy = 0
    out = []
    for frame in frames.astype(np.float32):
        def error(offset):
            y, x = top + offset[1], left + offset[0]
            if y < 0 or x < 0 or y + height > args.height or x + width > args.width:
                return np.inf
            return np.abs(frame[y:y + height, x:x + width] - patch).mean()

        dx, dy = min(((dx + a, dy + b) for a in range(-reach, reach + 1)
                      for b in range(-reach, reach + 1)), key=error)
        area = frame[top + dy:top + dy + height, left + dx:left + dx + width]
        area[:] = patch * alpha + area * (1 - alpha)
        out.append(frame.round().astype(np.uint8))
    return np.stack(out)


def push_in(name, args, target=(0.60, 0.68), zoom=1.35):
    """Slow camera move toward a point of the still, with a slight pulse of the light."""
    image = Image.open(HERE / "images" / f"{name}.png").convert("RGB")
    frames = []
    for i in range(args.frames):
        t = i / (args.frames - 1)
        t = t * t * (3 - 2 * t)
        w = min(image.width, image.height * args.width / args.height) / (1 + (zoom - 1) * t)
        h = w * args.height / args.width
        cx = image.width * (0.5 + (target[0] - 0.5) * t)
        cy = image.height * (0.5 + (target[1] - 0.5) * t)
        x, y = min(max(cx - w / 2, 0), image.width - w), min(max(cy - h / 2, 0), image.height - h)
        frame = np.asarray(image.resize((args.width, args.height), Image.LANCZOS,
                                        box=(x, y, x + w, y + h)), dtype=np.float32).copy()
        frame[..., 0] *= 1 + 0.06 * np.sin(2 * np.pi * i / FPS)
        frames.append(frame.clip(0, 255).astype(np.uint8))
    return np.stack(frames)


def finish(name, frames, args):
    if name == "szene_27":
        return frames[::-1]
    if name == "szene_08_18":
        return keep_clock(frames, name, args)
    if name == "szene_05_09":
        dark = args.work / f"szene_05_09_dunkel_{args.seed}.npy"
        return np.concatenate([np.load(dark)[:DARK_FRAMES], frames])
    return frames


def main():
    prompts = read_prompts()
    ap = argparse.ArgumentParser(description=__doc__,
                                 formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("names", nargs="*", help="clip names, e.g. szene_04_06 (default: all)")
    ap.add_argument("--model", default="yetter-ai/Wan2.2-TI2V-5B-Turbo-Diffusers")
    ap.add_argument("--width", type=int, default=480, help="multiple of 32")
    ap.add_argument("--height", type=int, default=864, help="multiple of 32")
    ap.add_argument("--frames", type=int, default=81, help="4n+1, at 24 fps")
    ap.add_argument("--steps", type=int, default=4)
    ap.add_argument("--seed", type=int, default=42)
    ap.add_argument("--out", type=Path, default=OUT)
    ap.add_argument("--work", type=Path, default=HERE / ".work", help="latents and prompt cache")
    ap.add_argument("--force", action="store_true", help="redo clips that already exist")
    args = ap.parse_args()

    names = args.names or list(prompts)
    unknown = [n for n in names if n not in prompts]
    if unknown:
        ap.error(f"unknown: {', '.join(unknown)}. Available: {', '.join(prompts)}")
    args.out.mkdir(exist_ok=True)
    args.work.mkdir(exist_ok=True)
    todo = [n for n in names if args.force or not (args.out / f"{n}.mp4").exists()]
    todo = [n for n in todo if n not in START_IMAGE]
    if not todo:
        print("Nothing to do.")
        return

    start = time.time()
    cache_file = args.work / "prompts.pt"
    cache = torch.load(cache_file) if cache_file.exists() else {}
    encode_prompts(args, prompts, cache)
    print(f"prompts ready, {time.time() - start:.0f}s", flush=True)

    def make(name):
        start = time.time()
        latent_file = args.work / f"{name}_{args.seed}.pt"
        # The two models are never in memory together, that would slow both down.
        if args.force or not latent_file.exists():
            torch.save(denoise(name, cache[name]["embeds"], args), latent_file)
            gc.collect()
            print(f"  {name} denoised, {time.time() - start:.0f}s", flush=True)
        frames = decode(torch.load(latent_file), args)
        gc.collect()
        print(f"  {name} decoded, {time.time() - start:.0f}s", flush=True)
        return frames

    for name in todo:
        if name == "szene_07":
            write_video(push_in(name, args), args.out / f"{name}.mp4")
            continue
        if name == "szene_05_09":
            np.save(args.work / f"szene_05_09_dunkel_{args.seed}.npy", make("szene_05_09_dunkel"))
        write_video(finish(name, make(name), args), args.out / f"{name}.mp4")
        print(f"{name}: done", flush=True)


if __name__ == "__main__":
    main()
