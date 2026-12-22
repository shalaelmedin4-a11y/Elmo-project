#!/usr/bin/env python3
"""Generate the storyboard images through the ElevenLabs image API.

    python3 storyboard/generate.py --dry-run       # show prompts, no API calls
    python3 storyboard/generate.py                 # all missing images
    python3 storyboard/generate.py szene_03        # selected images (plus references)
    python3 storyboard/generate.py szene_03 --force  # redo the selected images

Existing images are kept, so an interrupted run can simply be restarted.
The key is read from ELEVENLABS_API_KEY; behind a credential-injecting proxy
it can stay unset.
"""
import argparse
import base64
import json
import os
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

from scenes import SCENES, STYLE

API = "https://api.elevenlabs.io/v1/flows/image"
OUT = Path(__file__).parent / "images"
EXT = {"image/png": ".png", "image/jpeg": ".jpg", "image/webp": ".webp"}
MIME = {ext: mime for mime, ext in EXT.items()}
REF_NOTE = (" Use the reference images only to keep the characters and the house "
            "identical; composition, lighting and mood follow this text.")


def api(url, body=None):
    req = urllib.request.Request(
        url,
        data=json.dumps(body).encode() if body else None,
        headers={"xi-api-key": os.environ.get("ELEVENLABS_API_KEY", "sk_placeholder"),
                 "Content-Type": "application/json"},
    )
    try:
        with urllib.request.urlopen(req, timeout=120) as res:
            return json.load(res)
    except urllib.error.HTTPError as err:
        detail = err.read().decode(errors="replace")[:500]
        if err.code == 401 or "authentication_error" in detail:
            sys.exit(f"ElevenLabs rejected the API key: {detail}")
        raise RuntimeError(f"HTTP {err.code}: {detail}") from err


def existing(name):
    return next((p for e in MIME if (p := OUT / f"{name}{e}").exists()), None)


def build_prompt(name):
    _, refs, text = SCENES[name]
    return f"{text} {STYLE}" + (REF_NOTE if refs else "")


def with_references(names):
    """Return names plus missing references, references first."""
    order = []

    def visit(name, wanted):
        if name in order or (not wanted and existing(name)):
            return
        for ref in SCENES[name][1]:
            visit(ref, ref in names)
        order.append(name)

    for name in names:
        visit(name, True)
    return order


def generate(name, args):
    body = {"model_id": args.model, "prompt": build_prompt(name),
            "aspect_ratio": "9:16", "resolution": args.resolution}
    images = []
    for ref in SCENES[name][1]:
        path = existing(ref)
        if path is None:
            raise RuntimeError(f"reference image {ref} is missing")
        images.append({"type": "inline_base64", "mime_type": MIME[path.suffix],
                       "content_base64": base64.b64encode(path.read_bytes()).decode()})
    if images:
        body["images"] = images

    job = api(API, body)
    deadline = time.time() + 600
    while job["status"] in ("pending", "generating"):
        if time.time() > deadline:
            raise RuntimeError(f"timed out waiting for generation {job['id']}")
        time.sleep(4)
        job = api(f"{API}/{job['id']}")
    if job["status"] == "failed":
        raise RuntimeError(f"{job.get('failure_reason')}: {job.get('error_message')}")

    with urllib.request.urlopen(job["content_url"], timeout=120) as res:
        data = res.read()
    old = existing(name)
    if old:
        old.unlink()
    path = OUT / f"{name}{EXT[job['content_mime_type']]}"
    path.write_bytes(data)
    return path


def main():
    ap = argparse.ArgumentParser(description=__doc__,
                                 formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("names", nargs="*", help="image names, e.g. szene_04_06 (default: all)")
    ap.add_argument("--model", default="gemini-3-pro-image")
    ap.add_argument("--resolution", default="2K")
    ap.add_argument("--force", action="store_true", help="redo images that already exist")
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()

    names = args.names or list(SCENES)
    unknown = [n for n in names if n not in SCENES]
    if unknown:
        ap.error(f"unknown: {', '.join(unknown)}. Available: {', '.join(SCENES)}")

    OUT.mkdir(exist_ok=True)
    failed = []
    for name in with_references(names):
        if existing(name) and not (args.force and name in names):
            print(f"{name}: exists, skipped")
            continue
        if args.dry_run:
            print(f"{name} (refs: {', '.join(SCENES[name][1]) or '-'})\n  {build_prompt(name)}\n")
            continue
        try:
            print(f"{name}: {generate(name, args)}", flush=True)
        except (RuntimeError, OSError) as err:
            failed.append(name)
            print(f"{name}: FAILED, {err}", file=sys.stderr, flush=True)
    if failed:
        sys.exit(f"Failed: {', '.join(failed)}")


if __name__ == "__main__":
    main()
