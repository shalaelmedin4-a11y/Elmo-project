"""Musik + Geräusche, komplett selbst erzeugt (keine Lizenzen). -> build/ton.wav"""
import json, wave, numpy as np
from scipy.signal import lfilter, butter, sosfilt, fftconvolve
R = 48000; T = json.load(open("timing.json")); D = T["dur"]; N = int((D + .1) * R); rg = np.random.default_rng(3)
dry = np.zeros((2, N)); wet = np.zeros((2, N)); S = {s["id"]: s for s in T["segs"]}
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def add(t, x, g=1, pan=0, rev=.35):
    i = int(t * R)
    if i < 0 or i >= N: return
    x = x[:N - i]; l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    for c, k in ((0, l), (1, r)): dry[c, i:i + len(x)] += x * g * k; wet[c, i:i + len(x)] += x * g * k * rev
def bp(x, a, b, o=2): return sosfilt(butter(o, [a, b], "band", fs=R, output="sos"), x)
def lp(x, a, o=2): return sosfilt(butter(o, a, fs=R, output="sos"), x)
def pluck(m, dur=2.2, bright=.5, dec=.996):
    f = hz(m); p = int(R / f - .5); n = int(dur * R); x = np.zeros(n); b = rg.uniform(-1, 1, p); b = lfilter([1 - bright * .0 - .5, .5], [1], b) if bright < .5 else b; x[:p] = b - b.mean()
    a = np.zeros(p + 2); a[0] = 1; a[p] = -dec * .5; a[p + 1] = -dec * .5; y = lfilter([1], a, x); return y / np.abs(y).max() * np.minimum(1, (n - np.arange(n)) / 2000)
def keys(m, dur=3.2, soft=1):
    k = np.arange(int(dur * R)) / R; f = hz(m); y = sum(a * np.sin(2 * np.pi * f * h * (1 + .0003 * h * h) * k) * np.exp(-k * d) for h, a, d in [(1, 1, 1.3), (2, .38 * soft, 2), (3, .16 * soft, 3), (4, .07 * soft, 4.5), (6, .03, 7)]); return y * np.minimum(k * 180, 1) * np.minimum(1, (dur - k) * 8) / 1.5
def pad(ms, a, b, g, cut=1100, fi=1.5, fo=1.5):
    n = int((b - a) * R); k = np.arange(n) / R; e = np.minimum(1, np.minimum(k / fi, (b - a - k) / fo)); e = e * e * (3 - 2 * e)
    for c in (0, 1):
        y = 0
        for m in ms:
            for d in (-.06, .05, .0): ph = 2 * np.pi * hz(m + d + (c - .5) * .03) * k + rg.uniform(0, 6); y = y + sum(np.sin(h * ph) / h ** 1.6 for h in (1, 2, 3, 4, 5))
        y = lp(y, cut) / len(ms) / 3 * e * g * (1 + .12 * np.sin(2 * np.pi * .17 * k + c)); i = int(a * R); m_ = min(n, N - i); dry[c, i:i + m_] += y[:m_]; wet[c, i:i + m_] += y[:m_] * .5
def flute(m, dur):
    k = np.arange(int(dur * R)) / R; v = 1 + .005 * np.sin(2 * np.pi * 5.2 * k) * np.minimum(1, k * 1.5); ph = 2 * np.pi * np.cumsum(hz(m) * v) / R; e = np.minimum(1, k / .12) * np.minimum(1, (dur - k) / .25)
    return (np.sin(ph) + .25 * np.sin(2 * ph) + .1 * np.sin(3 * ph) + bp(rg.standard_normal(len(k)), hz(m) * .8, hz(m) * 2.5) * .22) * e
def drum(f=80, d=9, n=.2, dur=.6):
    k = np.arange(int(dur * R)) / R; return np.sin(2 * np.pi * (f * k + f * .06 * (1 - np.exp(-k * 30)))) * np.exp(-k * d) + n * bp(rg.standard_normal(len(k)), 900, 4000) * np.exp(-k * 45)
def clap(): k = np.arange(int(.2 * R)) / R; return bp(rg.standard_normal(len(k)), 900, 3200) * (np.exp(-k * 45) + .6 * np.exp(-np.maximum(k - .012, 0) * 60) * (k > .012))
def whoosh(a, b, g):
    n = int((b - a) * R); k = np.linspace(0, 1, n); x = rg.standard_normal(n); lo = lp(x, 420); hi = bp(x, 400, 1900); e = np.sin(np.pi * k) ** 2
    for c in (0, 1): y = (lo * 1.3 + hi * .9 * e) * e * (1 + (c * 2 - 1) * .4 * np.sin(2 * np.pi * k)); i = int(a * R); m = min(n, N - i); dry[c, i:i + m] += y[:m] * g; wet[c, i:i + m] += y[:m] * g * .3
def amb(a, b, lo, hi, g, lfo=.15):
    n = int((b - a) * R); k = np.arange(n) / R; e = np.minimum(1, np.minimum(k / 1, (b - a - k) / 1))
    for c in (0, 1): y = bp(rg.standard_normal(n), lo, hi) * (.65 + .35 * np.sin(2 * np.pi * lfo * k + c)) * e * g; i = int(a * R); m = min(n, N - i); dry[c, i:i + m] += y[:m]
def sub(t, g=.5): k = np.arange(int(2.2 * R)) / R; add(t, np.sin(2 * np.pi * (46 * k + 5 * (1 - np.exp(-k * 5)))) * np.exp(-k * 1.8) * np.minimum(1, k * 60), g, 0, .3)

# Flüge
for s in T["segs"][1:]:
    a, b = s["fly"], s["start"]
    if s["id"] == "space": whoosh(a - .1, a + 2.6, .34)
    elif s["id"] == "china": whoosh(a + .8, b + .1, .34)
    else: whoosh(a - .1, a + 2.0, .30); whoosh(b - 2.2, b + .2, .34)
    if s["id"] != "space": sub(b - 1.4, .36)
# Intro
e = S["intro"]["end"]; pad([38, 50, 57, 64], 0, e + 3.4, .22, 900, .4, 2); sub(.05, .5)
for t, m in [(.3, 69), (1.5, 74), (2.9, 76), (4.1, 81), (5.6, 78), (6.8, 76), (8.2, 74)]: add(t, keys(m), .13, .3 * np.sin(m), .8)
def span(i): return S[i]["start"] - 1.1, S[i]["end"] + .9
# China: Pentatonik, Zither + Flöte
a, b = span("china"); pad([50, 57, 62, 66], a, b, .16, 1000); q = .36
for i, m in enumerate([74, 78, 81, 83, 86, 83, 81, 78, 76, 78, 81, 86, 88, 86, 83, 81, 78, 76, 74, 81]): add(a + .3 + i * q, pluck(m, 2.4, .6, .997), .15, .5 * np.sin(i * 1.7), .55)
for t, m, d in [(1.5, 81, 1.2), (2.8, 83, .6), (3.4, 86, 1.9), (5.4, 83, .8), (6.2, 81, 1.4)]: add(a + t, flute(m - 0, d), .045, -.2, .9)
# New York: E-Piano, Bass, Beat
a, b = span("nyc"); pad([50, 53, 60, 64], a, b, .15, 1300); q = 60 / 92; n = 0; t = a + .4
ch = [[62, 65, 69, 72, 76], [60, 64, 69, 71, 74], [58, 62, 65, 69, 72], [60, 64, 67, 70, 74]]; bs = [38, 33, 34, 36]
while t < b - .6:
    c = (n // 4) % 4
    if n % 4 in (0,): [add(t + j * .012, keys(m, 2.6, .8), .075, (j - 2) * .25, .4) for j, m in enumerate(ch[c])]
    if n % 4 == 2: [add(t + q * .5 + j * .01, keys(m, 1.4, .8), .05, (j - 2) * .25, .4) for j, m in enumerate(ch[c][1:])]
    add(t, pluck(bs[c] + (0 if n % 2 == 0 else 7), .9, .3, .99), .22, 0, .1)
    if n % 2 == 0: add(t, drum(58, 11, .1), .34, 0, .1)
    else: add(t, clap(), .11, .1, .4)
    for h in (0, .5): k = np.arange(2400) / R; add(t + h * q + (.06 if h else 0), sosfilt(butter(2, 7000, "high", fs=R, output="sos"), rg.standard_normal(2400)) * np.exp(-k * 110), .035, .4, .1)
    t += q; n += 1
amb(a, b, 120, 700, .035)
# Bagdad: Oud (Hidschas auf D) + Rahmentrommel
a, b = span("bagdad"); pad([38, 50, 57], a, b, .19, 800); mel = [(0, 62), (.5, 63), (.75, 66), (1.25, 67), (1.75, 69), (2.5, 67), (2.75, 66), (3.0, 63), (3.5, 62), (4.2, 69), (4.7, 70), (4.95, 69), (5.2, 67), (5.7, 66), (6.2, 67), (6.45, 66), (6.7, 63), (7.2, 62), (8, 57)]
for t, m in mel: add(a + .5 + t, pluck(m, 1.8, .4, .993), .2, -.15, .5); add(a + .53 + t, pluck(m - 12, 1.4, .3, .99), .07, .2, .4)
t = a + .5
while t < b - 1: add(t, drum(82, 8, .15), .22, 0, .4); add(t + .75, drum(190, 22, .5, .3), .09, .3, .4); add(t + 1.25, drum(190, 22, .5, .3), .09, -.3, .4); add(t + 1.0, drum(95, 10, .12), .13, 0, .4); t += 2
# Griechenland: Bouzouki, Klatschen (126 bpm, wie die Tänzer)
a, b = S["greece"]["start"], span("greece")[1]; pad([50, 57, 62, 66], a - 1, b, .13, 1200); q = 1 / 2.1; mel = [74, 78, 81, 78, 79, 83, 81, 79, 78, 81, 79, 76, 74, 76, 78, 81]; n = 0
for n in range(-2, int((b - a - .4) / q)):
    t = a + n * q; m = mel[(n + 2) % 16]
    for j in range(4 if n % 2 else 2): add(t + j * q / (4 if n % 2 else 2), pluck(m + (0 if j % 2 == 0 else 0), .8, .8, .992), .12, .25, .35); add(t + j * q / (4 if n % 2 else 2), pluck(m - 4 + (1 if m in (79, 76) else 0), .8, .8, .992), .06, .35, .35)
    add(t, pluck([38, 45, 43, 45][(n // 2) % 4], .6, .3, .985), .2, -.1, .1)
    for w in (0, .5): add(t + q * w + (0), pluck(62 if w else 57, .3, .7, .97), .06, -.4, .2)
    if n % 2: add(t, clap(), .14, .15, .5); add(t + .011, clap(), .07, -.4, .5)
amb(a - 1, b, 200, 1400, .045, .11)
# Ägypten: Flöte, Hammer
a, b = span("egypt"); s0, d0 = S["egypt"]["start"], S["egypt"]["end"] - S["egypt"]["start"]; TT = s0 + d0 * .6; pad([38, 45, 50, 57], a, b, .2, 750)
for t, m, d in [(.6, 69, 1.5), (2.2, 70, .5), (2.7, 69, .5), (3.2, 66, 1.4), (4.8, 67, .5), (5.3, 66, .5), (5.8, 63, .7), (6.5, 62, 1.6), (8.4, 69, .8), (9.2, 74, 2.0)]: add(a + t, flute(m, d), .065, .2, 1)
t = a + .5
while t < b - 1.5: add(t, drum(62, 5, .08, .9), .3, 0, .6); add(t + 1.1, drum(75, 7, .1), .15, .2, .6); add(t + 1.48, drum(75, 7, .1), .12, -.2, .6); t += 2.2
n = 0
while True:
    t = s0 + (n + .79) / 1.35; n += 1
    if t > TT: break
    k = np.arange(int(.35 * R)) / R; add(t, sum(np.sin(2 * np.pi * f * k) * np.exp(-k * q_) for f, q_ in [(2350, 26), (3710, 38), (5200, 55)]) * .4 + bp(rg.standard_normal(len(k)), 700, 5000) * np.exp(-k * 70), .1, .15, .5)
whoosh(TT - 1.0, TT + 1.0, .2)
# All: fast still
a, e = S["space"]["fly"] + 1.2, S["space"]["end"]; pad([38, 50, 57], a, e + 2, .16, 500, 2, 2); pad([81, 88], a + 4, e + 1, .025, 3000, 3, 2)
for i, (t, m) in enumerate([(2.2, 69), (4.4, 65), (6.8, 64), (9.6, 57), (12, 62)]): add(a + t, keys(m, 4), .14, .2 * (-1) ** i, 1.1)
# Hügel: baut sich auf bis Sonnenaufgang
a, e = S["hill"]["start"], S["hill"]["end"]; prog = [([50, 57, 62, 66], 38), ([47, 54, 62, 66], 35), ([43, 55, 59, 62], 31), ([45, 57, 61, 64], 33)]; L = (e - 3.2 - a + 1.2) / 4
for i, (c, r_) in enumerate(prog):
    t = a - 1.2 + i * L; pad(c, t, t + L + 1.2, .15 + .05 * i, 900 + 500 * i, .8, 1.2); add(t, keys(r_ + 12, 4), .16, 0, .5)
    for j in range(8): m = [0, 1, 2, 3, 2, 3, 1, 2][j]; add(t + j * L / 8, keys(c[m] + 12, 2.6), .085 + .02 * i, .35 * np.sin(j), .7)
    if i > 1: add(t, drum(55, 6, .05, .9), .3, 0, .5)
t = e - 3.2; pad([38, 50, 57, 62, 66, 69], t, e + .1, .32, 2400, .3, 2.4); sub(t, .5); [add(t + j * .05, keys(m, 3.4), .14, (j - 2) * .2, .8) for j, m in enumerate([50, 57, 62, 66, 74])]
amb(a - 1, e, 2500, 5200, .008, .4)
# Hall
n = int(2.6 * R); k = np.arange(n) / R
for c in (0, 1): ir = lp(rg.standard_normal(n), 5200) * np.exp(-k * 2.6); ir /= np.sqrt((ir ** 2).sum()); dry[c] += fftconvolve(wet[c], ir)[:N] * .75
dry = sosfilt(butter(2, 32, "high", fs=R, output="sos"), dry); dry = np.tanh(dry / np.percentile(np.abs(dry), 99.9) * .8); f = np.minimum(1, (N - np.arange(N)) / (R * .6)); dry *= f
w = wave.open("build/ton.wav", "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(R); w.writeframes((dry.T * 32000 * .9).astype("<i2").tobytes()); w.close()
i = lambda x: int(x * R); print({s["id"]: round(20 * np.log10(np.sqrt((dry[:, i(s["start"]):i(s["end"])] ** 2).mean())), 1) for s in T["segs"]}, np.isfinite(dry).all())
