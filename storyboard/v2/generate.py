#!/usr/bin/env python3
"""Character sheets and start images of the 2D version, made locally with FLUX.2 klein 4B.

    python3 storyboard/v2/generate.py ref_jonas ref_father     # character sheets first
    python3 storyboard/v2/generate.py                          # everything that is missing

The sheet texts and the STYLE line come word for word from prompts.txt, the start images
are described in shots.py and get the matching sheets as reference images.
"""
import argparse
import gc
import re
import time
from pathlib import Path

import torch
from diffusers import Flux2KleinPipeline
from PIL import Image

from shots import CROPS, PLACE_REFS, PLACES, SHEET_CROPS, SHOTS

HERE = Path(__file__).parent
OUT = HERE / "images"
STYLE = ("High-quality hand-drawn 2D animation, like a modern animated feature film. Clean consistent "
         "line art, flat cel shading with soft shadows, detailed painted background, cinematic "
         "lighting. Vertical 9:16, no text.")
REF_NOTE = (" The reference images only show the design of the characters and places. Keep face, hair, "
            "clothing and colors of each character exactly, show every character only once, and "
            "draw the completely new scene described here.")


def sheets():
    text = (HERE / "prompts.txt").read_text(encoding="utf-8")
    return {f"ref_{name.split()[0].lower()}": line for line, name in
            re.findall(r"^(Character reference sheet.*?2D hand-drawn animation style\. ([A-Z]+).*)$", text, re.M)}


def job(name):
    """prompt, references, (width, height)"""
    if name in SHOTS:
        refs, text = SHOTS[name]
        return f"{text} {STYLE}{REF_NOTE if refs else ''}", refs, (720, 1280)
    if name in PLACES:
        return f"{PLACES[name]} {STYLE}", PLACE_REFS.get(name, []), (720, 1280)
    return sheets()[name], [], (1216, 832)


def load_reference(name):
    sheet, box = CROPS.get(name, (name, SHEET_CROPS.get(name)))
    image = Image.open(OUT / f"{sheet}.png").convert("RGB")
    if box:
        image = image.crop(box)
    scale = min(640 / image.width, 640 / image.height, 1)
    return image.resize([max(16, round(s * scale / 16) * 16) for s in image.size], Image.LANCZOS)


def main():
    every = [*sheets(), *PLACES, *SHOTS]
    ap = argparse.ArgumentParser(description=__doc__,
                                 formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("names", nargs="*", help=f"default: all of {', '.join(every)}")
    ap.add_argument("--model", default="black-forest-labs/FLUX.2-klein-4B")
    ap.add_argument("--steps", type=int, default=4)
    ap.add_argument("--seed", type=int, default=42)
    ap.add_argument("--force", action="store_true", help="redo images that already exist")
    args = ap.parse_args()
    unknown = set(args.names) - set(every)
    if unknown:
        ap.error(f"unknown: {', '.join(unknown)}")
    OUT.mkdir(exist_ok=True)
    todo = [n for n in every if n in (args.names or every)
            and (args.force or not (OUT / f"{n}.png").exists())]
    if not todo:
        return print("Nothing to do.")

    dtype = torch.bfloat16
    pipe = Flux2KleinPipeline.from_pretrained(args.model, transformer=None, vae=None, torch_dtype=dtype)
    with torch.inference_mode():
        embeds = {n: pipe.encode_prompt(job(n)[0])[0] for n in todo}
    del pipe
    gc.collect()
    pipe = Flux2KleinPipeline.from_pretrained(args.model, text_encoder=None, tokenizer=None, torch_dtype=dtype)
    pipe.set_progress_bar_config(disable=True)
    for name in todo:
        start = time.time()
        _, refs, (width, height) = job(name)
        pipe(image=[load_reference(r) for r in refs] or None, prompt_embeds=embeds[name],
             width=width, height=height, num_inference_steps=args.steps, guidance_scale=1.0,
             generator=torch.Generator().manual_seed(args.seed)).images[0].save(OUT / f"{name}.png")
        print(f"{name}: {time.time() - start:.0f}s", flush=True)


if __name__ == "__main__":
    main()
