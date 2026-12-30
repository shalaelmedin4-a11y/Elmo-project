#!/usr/bin/env python3
"""Erzeugt remotion/src/timing/<projekt>.json (+ kopiert Audio nach public/<projekt>/).

  python3 tools/align.py projects/lock_in            # mit voice.* -> echtes Wort-Timing
  python3 tools/align.py projects/lock_in --estimate # ohne Audio -> geschätztes Timing (Vorschau)
"""
import argparse, glob, json, os, shutil, subprocess, sys, wave

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from render import align, run, transcribe  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REMOTION = os.path.join(ROOT, "remotion")


def estimate(script):
    words, t = [], 0.3
    for li, line in enumerate(script):
        for w in line.split():
            d = 0.14 + 0.045 * len(w)
            words.append((li, w, t, t + d))
            t += d
            if w[-1] in ".!?:":
                t += 0.3
        t += 0.15
    return words, t + 0.6


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    ap.add_argument("--estimate", action="store_true")
    ap.add_argument("--lang", default="de")
    ap.add_argument("--keep-case", action="store_true", help="Untertitel nicht in Großbuchstaben (für serifFrom)")
    a = ap.parse_args()
    P = os.path.abspath(a.project)
    script = [l.strip() for l in open(os.path.join(P, "script.txt"), encoding="utf-8") if l.strip()]
    scenes = json.load(open(os.path.join(P, "scenes.json"), encoding="utf-8"))
    name = os.path.basename(P.rstrip("/"))
    pub = os.path.join(REMOTION, "public", name)
    os.makedirs(pub, exist_ok=True)
    for old in glob.glob(os.path.join(pub, "voice.*")) + glob.glob(os.path.join(pub, "music.*")):
        os.remove(old)

    audio = None
    voices = glob.glob(os.path.join(P, "voice.*"))
    if voices and not a.estimate:
        build = os.path.join(P, "build")
        os.makedirs(build, exist_ok=True)
        wav = os.path.join(build, "voice16k.wav")
        run(["ffmpeg", "-y", "-v", "error", "-i", voices[0], "-ac", "1", "-ar", "16000", "-c:a", "pcm_s16le", wav])
        with wave.open(wav) as wf:
            total = wf.getnframes() / wf.getframerate()
        print("Transkribiere Audio für Wort-Timing ...")
        words = align(script, transcribe(wav, a.lang))
        audio = name + "/voice" + os.path.splitext(voices[0])[1].lower()
        shutil.copy(voices[0], os.path.join(REMOTION, "public", audio))
        total += 0.4
    else:
        words, total = estimate(script)
        print("Kein Audio -> geschätztes Timing (nur Vorschau).")

    music = None
    mus = glob.glob(os.path.join(P, "music.*"))
    if mus:
        music = name + "/music" + os.path.splitext(mus[0])[1].lower()
        shutil.copy(mus[0], os.path.join(REMOTION, "public", music))

    line_start = {}
    for li, _, s, _ in words:
        line_start.setdefault(li, s)
    starts = [0.0] + [line_start[sc["lines"][0]] - 0.05 for sc in scenes[1:]]
    ends = starts[1:] + [total]

    out = []
    for k, (_, w, s, e) in enumerate(words):
        nxt = words[k + 1][2] if k + 1 < len(words) else total
        end = min(nxt, e + 0.45)
        text = w.replace("„", "").replace("“", "").replace('"', "")
        text = text if a.keep_case else text.upper()
        if text:
            out.append({"text": text, "start": round(s, 3), "end": round(end, 3)})

    data = {"fps": 30, "duration": round(total, 3), "audio": audio, "music": music,
            "words": out, "scenes": [{"start": round(s, 3), "end": round(e, 3)} for s, e in zip(starts, ends)]}
    os.makedirs(os.path.join(REMOTION, "src", "timing"), exist_ok=True)
    json.dump(data, open(os.path.join(REMOTION, "src", "timing", name + ".json"), "w"), ensure_ascii=False, indent=1)
    print(f"timing/{name}.json geschrieben: {total:.1f}s, {len(out)} Wörter, {len(scenes)} Szenen, Audio: {audio}")


if __name__ == "__main__":
    main()
