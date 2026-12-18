# style_fx.py: HUD boxes, counters, time tags and pop words over render/edit -> render/style -> render/final_style.mp4
#   python3 style_fx.py
import os, math, subprocess
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
FONT = os.path.expanduser("~/.config/blender/5.3/scripts/addons/gigabyte_kit/fonts/InterDisplay-ExtraBold.otf")
FPS, W, H = 30, 720, 1280
NAVY, YEL, WHITE, RED, GREEN, BLUE = (20, 28, 56), (255, 210, 31), (255, 255, 255), (240, 70, 70), (90, 220, 110), (110, 190, 255)

def font(s): return ImageFont.truetype(FONT, int(s))
def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def ease(x): x = clamp(x); return 1 - (1 - x) ** 3
def pop(age):  # 0 -> overshoot -> 1 within 0.25 s
    x = clamp(age / 0.25)
    return 1 + 0.25 * math.sin(x * math.pi) if x < 1 else 1.0
def lerp(a, b, x): return a + (b - a) * x

# ---------- timeline ----------
# HUD: (t0, t1, label, value_fn(p) -> (text, color), sub_fn(p) -> text)
HUDS = [
    (9.17, 21.73, "PULS",
     lambda p: (f"{int(lerp(84, 171, p))} BPM", RED if p > 0.55 else WHITE),
     lambda p: f"PANIK: {int(lerp(5, 78, p))} %"),
    (21.73, 25.3, "FRAGE", lambda p: ("7 × 8 = ?", WHITE), lambda p: "ANTWORT: …"),
    (25.3, 28.3, "GEHIRN", lambda p: (f"{int(lerp(12, 0, ease(p * 1.4)))} %", RED), lambda p: "STATUS: LEER"),
    (28.3, 30.73, "ZEIT",
     lambda p: (f"00:{int(lerp(0, 10, p)):02d}", WHITE),
     lambda p: f"GEFÜHLT: {int(lerp(0, 10, ease(p)))} MIN"),
    (31.67, 35.17, "PARANOIA", lambda p: (f"{int(lerp(78, 97, ease(p)))} %", RED), lambda p: "SIE WISSEN ES. (TUN SIE NICHT)"),
    (37.33, 40.33, "LEHRER GESICHTET", lambda p: (f"{1 + int(clamp(p * 1.2) * 2.999)}", YEL), lambda p: "ECHTE LEHRER: 0"),
    (46.63, 50.3, "AUF DEM KLO",
     lambda p: (f"{lerp(0, 3, ease(p)):.1f} STD".replace(".", ","), WHITE), lambda p: "PANIK: 100 %"),
    (57.9, 60.33, "SCHLIMMSTER TAG", lambda p: ("PLATZ 1", YEL), lambda p: "IM GANZEN LEBEN"),
]
# small tag top-left: (t0, t1, text)
TAGS = [
    (5.63, 9.17, "07:42 · VOR DER SCHULE"),
    (9.17, 21.73, "3. STUNDE · MATHE"),
    (35.17, 46.63, "PAUSE · 10:15"),
    (46.63, 51.87, "3 STD SPÄTER"),
    (51.87, 57.9, "ABENDS · 20:47"),
]
# pop words: (t0, t1, text, color, x, y, angle)
POPS = [
    (1.0, 1.93, "KAFA LEŞ", YEL, 0.5, 0.33, -6),
    (18.6, 19.6, "POCH", RED, 0.28, 0.36, -10), (19.2, 20.2, "POCH", RED, 0.70, 0.30, 8),
    (19.8, 21.6, "POCH POCH", RED, 0.5, 0.40, -4),
    (30.9, 31.67, "FALSCH", RED, 0.5, 0.36, -7),
    (40.5, 41.6, "PSST", BLUE, 0.27, 0.34, -9), (41.2, 42.3, "PSST", BLUE, 0.72, 0.40, 9),
    (41.9, 43.2, "DER DA…", BLUE, 0.5, 0.30, -3),
    (44.2, 46.6, "BRUDER?", YEL, 0.5, 0.33, 5),
    (50.3, 51.87, "HÖRT NICHT AUF", RED, 0.5, 0.36, -5),
    (55.8, 57.9, "LUSTIG? NEIN.", BLUE, 0.5, 0.33, -4),
    (62.0, 64.83, "SAG NEIN ✓", GREEN, 0.5, 0.33, -5),
]

def outlined(d, xy, text, f, fill, stroke=6):
    d.text(xy, text, font=f, fill=fill, anchor="mm", stroke_width=stroke, stroke_fill=(0, 0, 0))

def draw_hud(img, t, h):
    t0, t1, label, val, sub = h
    p = (t - t0) / (t1 - t0); s = pop(t - t0)
    bw, bh = 400, 150
    layer = Image.new("RGBA", (bw + 20, bh + 20), (0, 0, 0, 0)); d = ImageDraw.Draw(layer)
    d.rounded_rectangle((10, 10, 10 + bw, 10 + bh), 16, fill=NAVY + (240,), outline=YEL, width=5)
    d.text((10 + bw / 2, 38), label, font=font(24), fill=YEL, anchor="mm")
    vt, vc = val(p)
    d.text((10 + bw / 2, 84), vt, font=font(60 if len(vt) < 9 else 50), fill=vc, anchor="mm")
    d.text((10 + bw / 2, 135), sub(p), font=font(19 if len(sub(p)) < 22 else 15), fill=(200, 205, 220), anchor="mm")
    if s != 1.0: layer = layer.resize((int(layer.width * s), int(layer.height * s)), Image.LANCZOS)
    img.alpha_composite(layer, (int(W / 2 - layer.width / 2), int(150 - layer.height / 2 + 30)))

def draw_tag(img, t, g):
    t0, t1, text = g
    f = font(22); tw = f.getlength(text)
    slide = ease((t - t0) / 0.3)
    x = int(lerp(-tw - 40, 26, slide))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle((x, 40, x + tw + 28, 82), 8, fill=NAVY + (235,), outline=YEL, width=3)
    d.text((x + 14 + tw / 2, 61), text, font=f, fill=WHITE, anchor="mm")

def draw_pop(img, t, pw):
    t0, t1, text, col, x, y, ang = pw
    age = t - t0; s = pop(age) * (1 + 0.03 * math.sin(age * 12))
    fade = clamp((t1 - t) / 0.15)
    f = font(84 if len(text) < 9 else 62)
    tw = int(f.getlength(text)) + 40
    layer = Image.new("RGBA", (tw, 130), (0, 0, 0, 0))
    outlined(ImageDraw.Draw(layer), (tw / 2, 65), text, f, col + (255,), 7)
    layer = layer.rotate(ang, resample=Image.BICUBIC, expand=True)
    layer = layer.resize((max(1, int(layer.width * s)), max(1, int(layer.height * s))), Image.LANCZOS)
    if fade < 1:
        a = layer.getchannel("A").point(lambda v: int(v * fade)); layer.putalpha(a)
    img.alpha_composite(layer, (int(x * W - layer.width / 2), int(y * H - layer.height / 2)))

def main():
    src, dst = os.path.join(HERE, "render/edit"), os.path.join(HERE, "render/style")
    os.makedirs(dst, exist_ok=True)
    files = sorted(f for f in os.listdir(src) if f.endswith(".jpg"))
    for i, fn in enumerate(files):
        t = i / FPS
        img = Image.open(os.path.join(src, fn)).convert("RGBA")
        for g in TAGS:
            if g[0] <= t < g[1]: draw_tag(img, t, g)
        for h in HUDS:
            if h[0] <= t < h[1]: draw_hud(img, t, h)
        for pw in POPS:
            if pw[0] <= t < pw[1]: draw_pop(img, t, pw)
        img.convert("RGB").save(os.path.join(dst, fn), quality=92)
    out = os.path.join(HERE, "render/final_style.mp4")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-framerate", str(FPS), "-start_number", "1",
                    "-i", os.path.join(dst, "e_%04d.jpg"), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18",
                    "-movflags", "+faststart", out], check=True)
    print("done", out)

if __name__ == "__main__":
    main()
