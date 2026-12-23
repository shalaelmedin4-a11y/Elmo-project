#!/usr/bin/env python3
"""Generate the storyboard images locally with FLUX.2 klein 4B (no API, CPU is enough).

    pip install torch diffusers transformers accelerate
    python3 storyboard/generate.py                   # all missing images
    python3 storyboard/generate.py szene_03          # selected images (plus references)
    python3 storyboard/generate.py szene_03 --force --seed 7   # another variant

Existing images are kept, so an interrupted run can simply be restarted.
Needs about 12 GB RAM: text encoder and image model are loaded one after the other.
"""
import argparse
import gc
import time
from pathlib import Path

import torch
from diffusers import Flux2KleinPipeline
from PIL import Image

from scenes import CROPS, EDITS, SCENES, STYLE

OUT = Path(__file__).parent / "images"
REF_NOTE = (" Keep the characters, clothing and house design from the reference "
            "images, but create a completely new composition, camera angle and "
            "lighting as described.")


def path_of(name):
    return OUT / f"{name}.png"


def build_prompt(name):
    _, refs, text = SCENES[name]
    return f"{text} {STYLE}" + (REF_NOTE if refs and name not in EDITS else "")


def source(ref):
    """Scene that a reference comes from."""
    return CROPS[ref][0] if ref in CROPS else ref


def load_reference(ref):
    image = Image.open(path_of(source(ref))).convert("RGB")
    if ref in CROPS:
        image = image.crop(CROPS[ref][1])
    # Small references carry the design and keep the run fast.
    scale = min(432 / image.width, 768 / image.height)
    size = [max(16, round(side * scale / 16) * 16) for side in image.size]
    return image.resize(size, Image.LANCZOS)


def with_references(names):
    """Return names plus missing references, references first."""
    order = []

    def visit(name, wanted):
        if name in order or (not wanted and path_of(name).exists()):
            return
        for ref in map(source, SCENES[name][1]):
            visit(ref, ref in names)
        order.append(name)

    for name in names:
        visit(name, True)
    return order


def main():
    ap = argparse.ArgumentParser(description=__doc__,
                                 formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("names", nargs="*", help="image names, e.g. szene_04_06 (default: all)")
    ap.add_argument("--model", default="black-forest-labs/FLUX.2-klein-4B",
                    help="Hugging Face id or local folder")
    ap.add_argument("--width", type=int, default=720)
    ap.add_argument("--height", type=int, default=1280)
    ap.add_argument("--steps", type=int, default=4)
    ap.add_argument("--seed", type=int, default=42)
    ap.add_argument("--force", action="store_true", help="redo images that already exist")
    args = ap.parse_args()

    names = args.names or list(SCENES)
    unknown = [n for n in names if n not in SCENES]
    if unknown:
        ap.error(f"unknown: {', '.join(unknown)}. Available: {', '.join(SCENES)}")
    OUT.mkdir(exist_ok=True)
    todo = [n for n in with_references(names)
            if not path_of(n).exists() or (args.force and n in names)]
    if not todo:
        print("Nothing to do.")
        return

    dtype = torch.bfloat16
    start = time.time()
    pipe = Flux2KleinPipeline.from_pretrained(args.model, transformer=None, vae=None,
                                              torch_dtype=dtype)
    with torch.inference_mode():
        embeds = {n: pipe.encode_prompt(build_prompt(n))[0] for n in todo}
    del pipe
    gc.collect()
    print(f"prompts encoded, {time.time() - start:.0f}s", flush=True)

    pipe = Flux2KleinPipeline.from_pretrained(args.model, text_encoder=None, tokenizer=None,
                                              torch_dtype=dtype)
    pipe.set_progress_bar_config(disable=True)
    for name in todo:
        start = time.time()
        refs = [load_reference(r) for r in SCENES[name][1]]
        image = pipe(image=refs or None, prompt_embeds=embeds[name],
                     width=args.width, height=args.height,
                     num_inference_steps=args.steps, guidance_scale=1.0,
                     generator=torch.Generator().manual_seed(args.seed)).images[0]
        image.save(path_of(name))
        print(f"{name}: {time.time() - start:.0f}s", flush=True)


if __name__ == "__main__":
    main()
