#!/usr/bin/env python3
"""Animate the storyboard images locally with Wan2.2 TI2V 5B Turbo (no API, CPU is enough).

    pip install torch diffusers transformers accelerate ftfy
    python3 storyboard/animate.py                    # all missing clips
    python3 storyboard/animate.py szene_07 --force --seed 7

Prompts come from video_prompts.txt. Finished clips and latents are kept, so an interrupted
run can simply be restarted. Needs ffmpeg and about 14 GB RAM.

Some scenes need a trick: the light that switches on (5, 9) is blended from the dark
and the lit still without the model, the opening doors (27) are closing doors played backwards, the clock digits
(8, 18) are kept from the still, the phone (20, 26) is the shaking still, the light across the street (11) is switched off
afterwards, and the clock close-up (7) is a plain camera move.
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
# Mentioning characters makes the model invent some where nobody is in the picture.
EMPTY_STYLE = (" Smooth slow natural motion. The place is deserted and empty. The 3D animated "
               "film style stays exactly the same.")
EMPTY = {"szene_03", "szene_27"}
# Clock display in szene_08_18.png, as fractions of width and height.
CLOCK = [(0.215, 0.652), (0.645, 0.638), (0.650, 0.752), (0.222, 0.783)]


class TurboScheduler(FlowMatchEulerDiscreteScheduler):
    """The four re-noising steps the Turbo model was distilled for."""

    def set_timesteps(self, num_inference_steps=None, device=None, **_):
        sigmas = [1 - i / num_inference_steps for i in range(num_inference_steps)]
        super().set_timesteps(sigmas=sigmas, device=device)


def read_prompts():
    text = (HERE / "video_prompts.txt").read_text(encoding="utf-8")
    return {name: " ".join(body.split()).split(BOILERPLATE)[0]
            + (EMPTY_STYLE if name in EMPTY else STYLE) for name, body in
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
    path = HERE / "images" / f"{name}.png"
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


def light_off(frames, start=2.1, box=(0.62, 0.22, 0.90, 0.42)):
    """Scene 11: switch off the lit window across the street by recoloring its orange pixels.

    Everything in front of it (the boy's hair) is not orange and stays as it is. The
    orange specks the model adds at the upper window frame are removed the same way.
    """
    height, width = frames.shape[1:3]
    left, top, right, bottom = (round(v * s) for v, s in zip(box, (width, height) * 2))
    keys = [(0, 1), (.08, .3), (.17, .9), (.25, 0)]
    out = frames.astype(np.float32)
    for i, frame in enumerate(out):
        light = np.interp(i / FPS - start, *zip(*keys))
        for area, keep in ((frame[top:bottom, left:right], light),
                           (frame[:round(height * 0.13)], 0)):
            orange = ((area[..., 0] - area[..., 2] - 8) / 30).clip(0, 1)
            mask = Image.fromarray((orange * 255).astype(np.uint8))
            mask = mask.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(1))
            orange = np.asarray(mask, dtype=np.float32)[..., None] / 255
            gray = area.mean(axis=2, keepdims=True)
            unlit = gray * 0.16 * np.array([0.75, 1.0, 1.25], dtype=np.float32)
            area += (unlit - area) * orange * (1 - keep)
    return out.clip(0, 255).round().astype(np.uint8)


def hide_hand(frames, first=36, last=59, box=(0.90, 0.50, 1.0, 0.665)):
    """Scene 2: cover a stray hand at the edge with a blend of the clean frames around it."""
    height, width = frames.shape[1:3]
    left, top, right, bottom = (round(v * s) for v, s in zip(box, (width, height) * 2))
    mask = Image.new("L", (width, height))
    ImageDraw.Draw(mask).rectangle((left + 6, top + 6, width, bottom - 6), fill=255)
    mask = np.asarray(mask.filter(ImageFilter.GaussianBlur(3)), dtype=np.float32)[..., None] / 255
    before, after = frames[first].astype(np.float32), frames[last].astype(np.float32)
    out = frames.copy()
    for i in range(first + 1, last):
        t = (i - first) / (last - first)
        clean = before * (1 - t) + after * t
        out[i] = (frames[i] * (1 - mask) + clean * mask).round().astype(np.uint8)
    return out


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


def phone(args, seconds=3.6, zoom=1.12):
    """Scenes 20 and 26: trembling hands, a vibrating phone and a flickering, empty screen.

    Made from the still, because the model fills the empty screen with pictures.
    """
    still = Image.open(HERE / "images" / "szene_20_26.png").convert("RGB")
    pixels = np.asarray(still, dtype=np.float32)
    # The screen is by far the brightest thing, its glow lights the hands around it.
    screen = Image.fromarray((((pixels.max(axis=2) - 110) / 60).clip(0, 1) * 255).astype(np.uint8))
    glow = np.asarray(screen.filter(ImageFilter.GaussianBlur(90)), dtype=np.float32) / 255
    screen = np.asarray(screen.filter(ImageFilter.GaussianBlur(2)), dtype=np.float32) / 255
    lit = np.maximum(screen, (glow * 1.6).clip(0, 0.8))[..., None]
    flicker = [(0, 1), (.5, 1), (.54, .55), (.6, 1.05), (.7, .8), (.75, 1.05), (1.7, 1), (1.74, .4),
               (1.82, .95), (1.88, .5), (1.98, 1.1), (2.3, 1), (3, 1), (3.04, .7), (3.1, 1.05)]
    frames = []
    for i in range(round(seconds * FPS)):
        now = i / FPS
        frame = pixels * (1 + (np.interp(now, *zip(*flicker)) - 1) * lit)
        # Slow uneven trembling, plus two short bursts of vibration.
        x = 2.6 * np.sin(2 * np.pi * 5.3 * now) + 2.0 * np.sin(2 * np.pi * 3.1 * now + 1)
        y = 2.2 * np.sin(2 * np.pi * 4.7 * now + 2) + 1.8 * np.sin(2 * np.pi * 2.3 * now)
        if 0.5 < now < 1.0 or 1.7 < now < 2.3:
            x += 4 * (-1) ** i
        angle = 0.35 * np.sin(2 * np.pi * 3.7 * now) + 0.5 * np.sin(2 * np.pi * 0.4 * now)
        scale = 1.04 + (zoom - 1) * now / seconds
        w = min(still.width, still.height * args.width / args.height) / scale
        h = w * args.height / args.width
        cx, cy = still.width * 0.5 + x, still.height * (0.5 + 0.02 * now / seconds) + y
        image = Image.fromarray(frame.clip(0, 255).astype(np.uint8))
        image = image.rotate(angle, Image.BICUBIC, center=(still.width * 0.4, still.height * 0.55))
        left = min(max(cx - w / 2, 0), still.width - w)
        top = min(max(cy - h / 2, 0), still.height - h)
        frames.append(np.asarray(image.resize((args.width, args.height), Image.LANCZOS,
                                              box=(left, top, left + w, top + h))))
    return np.stack(frames)


def light_on(args, seconds=4.5, start=1.3, zoom=1.10):
    """Scenes 5 and 9: the upstairs light flickers on while fog drifts by, made from two stills."""
    dark, lit = (np.asarray(Image.open(HERE / "images" / f"{n}.png").convert("RGB"), dtype=np.float32)
                 for n in ("szene_03", "szene_05_09"))
    height, width = dark.shape[:2]
    rng = np.random.default_rng(args.seed)

    def noise(cells_x, cells_y):
        """Soft clouds, twice as wide as the picture and seamless when scrolled."""
        cells = rng.random((cells_y, cells_x), dtype=np.float32)
        cells = np.concatenate([cells] * 3, axis=1)
        big = Image.fromarray(cells).resize((width * 6, height), Image.BICUBIC)
        return np.asarray(big)[:, width * 2:width * 4]

    layers = [(noise(6, 7), 60), (noise(13, 15), 110)]
    y = np.linspace(0, 1, height, dtype=np.float32)[:, None]
    density = 0.10 + 0.34 * np.exp(-((y - 0.74) / 0.16) ** 2)
    # (seconds after start, brightness): two short flashes, then the light stays on.
    keys = [(0, 0), (.04, .8), (.12, .15), (.25, .1), (.29, 1), (.42, .3), (.55, .25), (.62, .9),
            (.9, .8), (1.3, 1), (1.8, .9), (2.4, 1), (3.2, .95)]
    frames = []
    for i in range(round(seconds * FPS)):
        now = i / FPS
        light = np.interp(now - start, *zip(*keys))
        frame = dark + (lit - dark) * light
        fog = sum(np.roll(layer, -round(speed * now), axis=1)[:, :width] for layer, speed in layers) / 2
        fog = (((fog - 0.35) / 0.4).clip(0, 1) * density)[..., None]
        frame = frame * (1 - fog) + np.array([104, 122, 138], dtype=np.float32) * fog
        w = min(width, height * args.width / args.height) / (1 + (zoom - 1) * now / seconds)
        h = w * args.height / args.width
        cx, cy = width / 2, height * 0.45
        left, top = cx - w / 2, min(max(cy - h / 2, 0), height - h)
        image = Image.fromarray(frame.clip(0, 255).astype(np.uint8))
        frames.append(np.asarray(image.resize((args.width, args.height), Image.LANCZOS,
                                              box=(left, top, left + w, top + h))))
    return np.stack(frames)


def finish(name, frames, args):
    if name == "szene_27":
        return frames[::-1]
    if name == "szene_28":
        return frames[:72]  # pink specks appear on the hoodie after that
    if name == "szene_02":
        return hide_hand(frames)
    if name == "szene_11":
        return light_off(frames)
    if name == "szene_08_18":
        return keep_clock(frames, name, args)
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
        if name == "szene_20_26":
            write_video(phone(args), args.out / f"{name}.mp4")
            continue
        if name == "szene_05_09":
            write_video(light_on(args), args.out / f"{name}.mp4")
            continue
        write_video(finish(name, make(name), args), args.out / f"{name}.mp4")
        print(f"{name}: done", flush=True)


if __name__ == "__main__":
    main()
