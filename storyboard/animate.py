#!/usr/bin/env python3
"""Animate the storyboard images locally with Wan2.2 TI2V 5B Turbo (no API, CPU is enough).

    pip install torch diffusers transformers accelerate ftfy
    python3 storyboard/animate.py                    # all missing clips
    python3 storyboard/animate.py szene_07 --force --seed 7

Prompts come from video_prompts.txt. Finished clips are kept, so an interrupted
run can simply be restarted. Needs ffmpeg and about 14 GB RAM.
"""
import argparse
import gc
import re
import subprocess
import time
from pathlib import Path

import torch
from diffusers import UniPCMultistepScheduler, WanImageToVideoPipeline
from PIL import Image

HERE = Path(__file__).parent
OUT = HERE / "videos"
FPS = 24


def read_prompts():
    text = (HERE / "video_prompts.txt").read_text(encoding="utf-8")
    return {name: " ".join(body.split()) for name, body in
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
    torch.save(cache, args.cache)


def main():
    prompts = read_prompts()
    ap = argparse.ArgumentParser(description=__doc__,
                                 formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("names", nargs="*", help="clip names, e.g. szene_04_06 (default: all)")
    ap.add_argument("--model", default="yetter-ai/Wan2.2-TI2V-5B-Turbo-Diffusers")
    ap.add_argument("--width", type=int, default=480, help="multiple of 32")
    ap.add_argument("--height", type=int, default=864, help="multiple of 32")
    ap.add_argument("--frames", type=int, default=97, help="4n+1, at 24 fps")
    ap.add_argument("--steps", type=int, default=4)
    ap.add_argument("--seed", type=int, default=42)
    ap.add_argument("--image", type=Path, help="other start image (with a single name)")
    ap.add_argument("--out", type=Path, default=OUT)
    ap.add_argument("--cache", type=Path, default=HERE / ".prompt_cache.pt")
    ap.add_argument("--force", action="store_true", help="redo clips that already exist")
    args = ap.parse_args()

    names = args.names or list(prompts)
    unknown = [n for n in names if n not in prompts]
    if unknown:
        ap.error(f"unknown: {', '.join(unknown)}. Available: {', '.join(prompts)}")
    args.out.mkdir(exist_ok=True)
    todo = [n for n in names if args.force or not (args.out / f"{n}.mp4").exists()]
    if not todo:
        print("Nothing to do.")
        return

    start = time.time()
    cache = torch.load(args.cache) if args.cache.exists() else {}
    encode_prompts(args, prompts, cache)
    print(f"prompts ready, {time.time() - start:.0f}s", flush=True)

    pipe = WanImageToVideoPipeline.from_pretrained(
        args.model, text_encoder=None, tokenizer=None, image_encoder=None,
        image_processor=None, torch_dtype=torch.bfloat16)
    pipe.scheduler = UniPCMultistepScheduler.from_config(pipe.scheduler.config, flow_shift=5.0)
    pipe.set_progress_bar_config(disable=True)

    for name in todo:
        start = time.time()

        def report(_pipe, step, _t, kwargs):
            print(f"  {name} step {step + 1}/{args.steps}, {time.time() - start:.0f}s", flush=True)
            return kwargs

        image = Image.open(args.image or HERE / "images" / f"{name}.png").convert("RGB")
        # Fill the frame without distortion, crop the few extra pixels.
        scale = max(args.width / image.width, args.height / image.height)
        image = image.resize((round(image.width * scale), round(image.height * scale)), Image.LANCZOS)
        left, top = (image.width - args.width) // 2, (image.height - args.height) // 2
        image = image.crop((left, top, left + args.width, top + args.height))
        with torch.inference_mode():
            video = pipe(image=image, prompt_embeds=cache[name]["embeds"],
                         width=args.width, height=args.height, num_frames=args.frames,
                         num_inference_steps=args.steps, guidance_scale=1.0,
                         generator=torch.Generator().manual_seed(args.seed),
                         callback_on_step_end=report, output_type="np").frames[0]
        write_video((video * 255).round().clip(0, 255).astype("uint8"), args.out / f"{name}.mp4")
        print(f"{name}: {time.time() - start:.0f}s", flush=True)


if __name__ == "__main__":
    main()
