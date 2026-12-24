#!/usr/bin/env python3
"""Baut das fertige Video: Audio + Szenenbilder + Wort-für-Wort-Untertitel.

Nutzung:
  python3 tools/render.py projects/lock_in            # nimmt voice.* im Projektordner
  python3 tools/render.py projects/lock_in --vertical # 1080x1920 statt 1920x1080

Projektordner:
  script.txt     Sprechtext, ein Satz/Abschnitt pro Zeile
  scenes.json    [{"lines":[0,1], "prompt":"..."}, ...]  (Zeilenindizes aus script.txt)
  voice.mp3|wav|m4a  dein Audio
  images/scene_01.png|jpg|mp4 ...  (fehlt eins -> Farbverlauf als Platzhalter)
  music.mp3      optional, wird leise unterlegt
"""
import argparse, difflib, glob, json, os, re, subprocess, sys, wave

import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONT_DIR = os.path.join(ROOT, "assets", "fonts")
FPS = 30
PLACEHOLDER_COLORS = ["0x2a0f5c", "0x5b1a8c", "0x0f3d5c", "0x8c1a5b", "0x1a5c4f", "0x5c2a0f"]


def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        sys.exit("FEHLER: " + " ".join(cmd[:6]) + "...\n" + r.stderr[-2000:])
    return r.stdout


def norm(t):
    return re.sub(r"[^0-9a-zäöüß]", "", t.lower())


def transcribe(audio_wav, lang):
    from faster_whisper import WhisperModel
    raw = open(audio_wav, "rb").read()
    pcm = np.frombuffer(raw[44:], dtype="int16").astype("float32") / 32768
    model = WhisperModel("small", device="cpu", compute_type="int8")
    segs, _ = model.transcribe(pcm, language=lang, word_timestamps=True)
    return [(w.word.strip(), w.start, w.end) for s in segs for w in s.words]


def align(script_lines, whisper_words):
    """Gibt pro Script-Wort (zeilenindex, text, start, ende) zurück."""
    toks = [(i, w) for i, line in enumerate(script_lines) for w in line.split()]
    a = [norm(w) for _, w in toks]
    b = [norm(w) for w, _, _ in whisper_words]
    times = [None] * len(toks)
    for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if op == "equal":
            for k in range(i2 - i1):
                _, s, e = whisper_words[j1 + k]
                times[i1 + k] = (s, e)
        elif op == "replace":
            # z.B. "365x" <-> "365" "-mal" oder "meterhoch" <-> "Meter" "hoch": anteilig zuordnen
            n, m = i2 - i1, j2 - j1
            for k in range(n):
                ja = j1 + (k * m) // n
                jb = j1 + max(((k + 1) * m + n - 1) // n - 1, (k * m) // n)
                times[i1 + k] = (whisper_words[ja][1], whisper_words[jb][2])
    # Lücken linear auffüllen
    end_audio = whisper_words[-1][2] if whisper_words else len(toks) * 0.35
    known = [i for i, t in enumerate(times) if t]
    for i, t in enumerate(times):
        if t:
            continue
        prev = max([k for k in known if k < i], default=None)
        nxt = min([k for k in known if k > i], default=None)
        t0 = times[prev][1] if prev is not None else 0.0
        t1 = times[nxt][0] if nxt is not None else end_audio
        n0 = prev if prev is not None else -1
        n1 = nxt if nxt is not None else len(toks)
        frac = (i - n0) / (n1 - n0)
        st = t0 + (t1 - t0) * frac
        times[i] = (st, st + (t1 - t0) / (n1 - n0))
    return [(li, w, s, e) for (li, w), (s, e) in zip(toks, times)]


def ass_time(t):
    t = max(t, 0)
    return f"{int(t // 3600)}:{int(t % 3600 // 60):02d}:{t % 60:05.2f}"


def write_ass(words, path, W, H, total):
    size = int(H * 0.30) if W > H else int(W * 0.24)
    hdr = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Top,Bebas Neue,{size},&H008AF5D4,&H00FFFFFF,&H00401A2A,&H90000000,0,0,0,0,100,100,2,0,1,3,6,5,40,40,0,1
Style: Bot,Bebas Neue,{size},&H00A8E9F5,&H00FFFFFF,&H00401A2A,&H90000000,0,0,0,0,100,100,2,0,1,3,6,5,40,40,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    cx, cy = W // 2, H // 2
    lines = [hdr]
    for k, (_, w, s, e) in enumerate(words):
        nxt = words[k + 1][2] if k + 1 < len(words) else total
        end = min(nxt, e + 0.45) if nxt - e > 0.45 else nxt
        text = w.replace("„", "").replace("“", "").replace('"', "").upper()
        if not text:
            continue
        anim = r"\fscx118\fscy118\t(0,110,\fscx100\fscy100)\fad(40,0)"
        # zwei Ebenen = Farbverlauf grün (oben) -> creme-gelb (unten)
        lines.append(f"Dialogue: 0,{ass_time(s)},{ass_time(end)},Top,,0,0,0,,{{\\pos({cx},{cy}){anim}}}{text}")
        lines.append(f"Dialogue: 1,{ass_time(s)},{ass_time(end)},Bot,,0,0,0,,{{\\pos({cx},{cy}){anim}\\bord0\\shad0\\clip(0,{cy + size // 10},{W},{H})}}{text}")
    open(path, "w", encoding="utf-8").write("\n".join(lines) + "\n")


def scene_clip(src, dur, out, W, H, idx):
    frames = max(int(round(dur * FPS)), 1)
    if src and src.lower().endswith((".mp4", ".mov", ".webm")):
        vf = f"scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},fps={FPS},setsar=1"
        run(["ffmpeg", "-y", "-v", "error", "-stream_loop", "-1", "-i", src, "-t", f"{dur:.3f}",
             "-vf", vf, "-an", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", out])
        return
    if src:
        inp = ["-loop", "1", "-i", src]
        pre = f"scale={W * 2}:{H * 2}:force_original_aspect_ratio=increase,crop={W * 2}:{H * 2}"
    else:
        c1 = PLACEHOLDER_COLORS[idx % len(PLACEHOLDER_COLORS)]
        c2 = PLACEHOLDER_COLORS[(idx + 2) % len(PLACEHOLDER_COLORS)]
        inp = ["-f", "lavfi", "-i", f"gradients=s={W * 2}x{H * 2}:c0={c1}:c1={c2}:x0=0:y0=0:x1={W * 2}:y1={H * 2}:d=60"]
        pre = "null"
    # Ken-Burns: abwechselnd rein-/rauszoomen mit leichtem Schwenk
    zin = idx % 2 == 0
    z = f"1+0.12*on/{frames}" if zin else f"1.12-0.12*on/{frames}"
    xdir = ["iw/2-(iw/zoom/2)", "(iw-iw/zoom)*on/" + str(frames), "(iw-iw/zoom)*(1-on/" + str(frames) + ")"][idx % 3]
    vf = f"{pre},zoompan=z='{z}':x='{xdir}':y='ih/2-(ih/zoom/2)':d={frames}:s={W}x{H}:fps={FPS},setsar=1"
    run(["ffmpeg", "-y", "-v", "error", *inp, "-frames:v", str(frames), "-vf", vf,
         "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", out])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    ap.add_argument("--vertical", action="store_true")
    ap.add_argument("--lang", default="de")
    ap.add_argument("--music-db", type=float, default=-20)
    a = ap.parse_args()
    P = os.path.abspath(a.project)
    W, H = (1080, 1920) if a.vertical else (1920, 1080)
    work = os.path.join(P, "build")
    os.makedirs(work, exist_ok=True)

    voices = [f for f in glob.glob(os.path.join(P, "voice.*"))]
    if not voices:
        sys.exit("Kein voice.* im Projektordner gefunden.")
    voice = voices[0]
    wav = os.path.join(work, "voice16k.wav")
    run(["ffmpeg", "-y", "-v", "error", "-i", voice, "-ac", "1", "-ar", "16000", "-c:a", "pcm_s16le", wav])
    with wave.open(wav) as wf:
        total = wf.getnframes() / wf.getframerate()

    script = [l.strip() for l in open(os.path.join(P, "script.txt"), encoding="utf-8") if l.strip()]
    scenes = json.load(open(os.path.join(P, "scenes.json"), encoding="utf-8"))

    print("1/4 Transkribiere Audio für Wort-Timing ...")
    ww = transcribe(wav, a.lang)
    words = align(script, ww)
    json.dump(words, open(os.path.join(work, "words.json"), "w"), ensure_ascii=False, indent=0)

    line_start = {}
    for li, _, s, _ in words:
        line_start.setdefault(li, s)
    starts = [0.0] + [line_start[sc["lines"][0]] for sc in scenes[1:]]
    ends = starts[1:] + [total + 0.3]

    print("2/4 Rendere Szenen ...")
    clips = []
    for i, sc in enumerate(scenes):
        found = sorted(glob.glob(os.path.join(P, "images", f"scene_{i + 1:02d}.*")))
        src = found[0] if found else None
        out = os.path.join(work, f"clip_{i + 1:02d}.mp4")
        scene_clip(src, ends[i] - starts[i], out, W, H, i)
        clips.append(out)
        print(f"   Szene {i + 1:02d}: {starts[i]:5.2f}-{ends[i]:5.2f}s {'(Platzhalter)' if not src else os.path.basename(src)}")
    lst = os.path.join(work, "clips.txt")
    open(lst, "w").write("".join(f"file '{c}'\n" for c in clips))
    silent = os.path.join(work, "video_silent.mp4")
    run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", silent])

    print("3/4 Untertitel ...")
    ass = os.path.join(work, "subs.ass")
    write_ass(words, ass, W, H, total)

    print("4/4 Finaler Export ...")
    out = os.path.join(P, "final_vertical.mp4" if a.vertical else "final.mp4")
    music = glob.glob(os.path.join(P, "music.*"))
    cmd = ["ffmpeg", "-y", "-v", "error", "-i", silent, "-i", voice]
    if music:
        cmd += ["-stream_loop", "-1", "-i", music[0]]
        af = (f"[2:a]volume={a.music_db}dB,afade=t=out:st={max(total - 2, 0):.2f}:d=2[m];"
              f"[1:a][m]amix=inputs=2:duration=first:normalize=0[a]")
    else:
        af = "[1:a]anull[a]"
    vf = f"[0:v]subtitles='{ass}':fontsdir='{FONT_DIR}'[v]"
    cmd += ["-filter_complex", vf + ";" + af, "-map", "[v]", "-map", "[a]",
            "-t", f"{total + 0.3:.2f}", "-c:v", "libx264", "-crf", "18", "-preset", "medium",
            "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out]
    run(cmd)
    print("FERTIG:", out)


if __name__ == "__main__":
    main()
