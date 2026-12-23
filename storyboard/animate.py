#!/usr/bin/env python3
"""Animate the storyboard images locally with Wan2.2 TI2V 5B Turbo (no API, CPU is enough).

    pip install torch diffusers transformers accelerate ftfy
    python3 storyboard/animate.py                    # all missing clips
    python3 storyboard/animate.py szene_07 --force --seed 7

Prompts come from video_prompts.txt. Finished clips and latents are kept, so an interrupted
run can simply be restarted. Needs ffmpeg and about 14 GB RAM.

Two scenes need a trick, see finish(): the light that switches on (5, 9) is a cut
from a dark clip, and the opening doors (27) are closing doors played backwards.
"""
import argparse
import gc
import re
import subprocess
import time
from pathlib import Path

import numpy as np
import torch
from diffusers import AutoencoderKLWan, UniPCMultistepScheduler, WanImageToVideoPipeline
from PIL import Image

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
    pipe.scheduler = UniPCMultistepScheduler.from_config(pipe.scheduler.config, flow_shift=5.0)
    pipe.set_progress_bar_config(disable=True)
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


def finish(name, frames, args):
    if name == "szene_27":
        return frames[::-1]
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
        if name == "szene_05_09":
            np.save(args.work / f"szene_05_09_dunkel_{args.seed}.npy", make("szene_05_09_dunkel"))
        write_video(finish(name, make(name), args), args.out / f"{name}.mp4")
        print(f"{name}: done", flush=True)


if __name__ == "__main__":
    main()
