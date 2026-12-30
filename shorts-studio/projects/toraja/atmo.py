#!/usr/bin/env python3
"""Geräusche: Weltkugel, Zimmer, Geschirr, Münzen, Büffel, Trommel, Seil, Grabtür, Pinsel, Kamera, Tippen. Nutzung: atmo.py ziel.wav"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../tools"))
import music as M
from sound import R, Track

T = Track("toraja")
at = T.at
ln = lambda i: T.sc[i - 1][1] - T.sc[i - 1][0]
T.wind(0.03)
ramp = lambda n: np.arange(n) / R


def noise(when, length, lo, hi, g, shape):
    x = T.band(length, lo, hi)
    T.fx(when, x * shape(ramp(len(x)) / length), g)


def clink(when, g=0.22, f=2700):
    k = ramp(int(0.35 * R))
    T.fx(when, (np.sin(2 * np.pi * f * k) + 0.6 * np.sin(2 * np.pi * f * 1.52 * k)) * np.exp(-k * 18), g)


def gong(when, g=0.3, f=196):
    T.bell(when, f, g)
    T.bell(when, f * 1.5, g * 0.5)


hump = lambda u: np.sin(np.pi * u)
# 1/2 Kugel rauscht vorbei, Nadel sticht ein
noise(0, ln(1), 300, 2600, 0.4, lambda u: (1 - u) ** 0.7 * (0.65 + 0.35 * np.sin(2 * np.pi * (16 * u - 7 * u * u))))
T.swell(at(2), 0.5, 0.4)
T.thump(at(2), 0.9, 62); clink(at(2), 0.3, 1900); T.hit(at(2), 0.8)
for n in range(int(ln(2) / 0.5)):
    clink(at(2) + 0.5 * (n + 1), 0.07, 980)
last = None
for n in range(int(ln(1) * 200)):                                    # je 14 Grad ein Klick, wird langsamer
    q = int(560 * (1 - n / 200 / ln(1)) ** 2.2 / 14)
    if q != last:
        T.step(n / 200, 0.42, 1500); last = q
# 3-6 Zimmer
T.creak(at(3, 0.1), 0.8, 0.35, 150, 210)
for n in range(5):
    T.step(at(4, 0.05) + n * 0.42, 0.34, 170)
clink(at(4, 0.3)); clink(at(4, 0.62), 0.16, 3300)
noise(at(5, 0.4), 0.6, 2500, 8000, 0.28, hump)                      # "Pssst"
for n in range(3):
    T.thump(at(6, 0.02 + n * 0.29), 0.45, 130); clink(at(6, 0.02 + n * 0.29) + 0.03, 0.24, 2600 + 250 * n)
w = at(6)
while w < at(7) - 0.2:
    T.step(w, 0.16, 1500); w += 0.33                                # Uhr tickt, dann Stille
# 7 nichts atmet: Stille, dann Schlag bei "nicht mehr"
T.heart(at(7, 0.05), at(7, 0.62)); T.hit(at(7, 0.7), 0.95)
# 8 Essen, dann schauen alle
for a, f in ((0.06, 2700), (0.18, 3200), (0.28, 2500), (0.38, 3000)):
    clink(at(8, a), 0.18, f)
T.hit(at(8, 0.46), 0.6)
# 9 Münzen (Bild: alle 9 Bilder eine)
for n in range(int(ln(9) / 0.3) - 1):
    clink(at(9) + 0.3 * (n + 1), 0.24, 3300 + 420 * (n % 3)); clink(at(9) + 0.3 * (n + 1) + 0.05, 0.12, 4600)
# 10 Büffel brummt
k = ramp(int(1.3 * R)); u = k / 1.3
ph = np.cumsum(118 + 46 * np.sin(np.pi * u) + 3 * np.sin(2 * np.pi * 23 * k)) / R
x = sum(np.sin(2 * np.pi * m * ph) * a for m, a in ((1, 1), (2, 0.8), (3, 0.7), (4, 0.6), (5, 0.35), (7, 0.2)))
T.fx(at(10, 0.42), x * np.sin(np.pi * u) ** 0.6, 0.5)
noise(at(10, 0.05), 0.5, 400, 2400, 0.35, lambda u: np.exp(-u * 5))
# 11 Trommeln, Fall
w = at(11)
while w < at(11, 0.46):
    T.thump(w, 0.6, 92); T.thump(w + 0.21, 0.34, 120); w += 0.46
T.swell(at(11, 0.5), 0.7, 0.5); T.thump(at(11, 0.5), 0.95, 44); T.hit(at(11, 0.5), 0.9); gong(at(11, 0.62), 0.3)
# 12 Seil knarzt
for n in range(4):
    T.creak(at(12, 0.04 + n * 0.23), 0.5, 0.36, 240 + 30 * n, 300)
T.thump(at(12, 0.93), 0.5, 80)
# 13/14 Holzfigur
T.step(at(13, 0.02), 0.6, 620); T.hit(at(13, 0.04), 0.7); T.creak(at(13, 0.55), 0.9, 0.35, 330, 420)
for n in range(4):
    T.step(at(14, 0.05) + n * 0.4, 0.34, 210)
for n in range(5):
    T.step(at(14, 0.6) + n * 0.09, 0.32, 640 + 50 * n)
# 15 Grabtür
T.scrape(at(15, 0.28), ln(15) * 0.42, 0.3); T.creak(at(15, 0.28), ln(15) * 0.44, 0.7, 95, 190); T.thump(at(15, 0.73), 0.7, 58)
# 16 Pinsel (Takt wie im Bild)
w = at(16, 0.05)
while w < at(16, 0.95):
    noise(w, 0.28, 2200, 8000, 0.26, hump); w += np.pi * 3.2 / 30
# 17 Stoff, Brille, 18 Kamera
T.paper(at(17, 0.36), 0.5, 0.45, 70); clink(at(17, 0.8), 0.24, 3600)
T.click(at(18, 0.55), 0.4, 2100); T.click(at(18, 0.68), 0.4, 2100)
noise(at(18, 0.8), 0.3, 900, 8000, 0.75, lambda u: np.exp(-u * 11)); T.step(at(18, 0.8) + 0.09, 0.6, 1300); T.hit(at(18, 0.82), 0.6)
# 19/20 du im Bett
T.heart(at(19), at(19, 0.65)); T.hit(at(19, 0.72), 0.7)
T.creak(at(20) + 0.05, 0.8, 0.4, 150, 220)
for n in range(3):
    T.step(at(20, 0.03) + n * 0.33, 0.32, 240)
clink(at(20, 0.24), 0.22); T.swell(at(21), 1.0, 0.6)
# 21 Nachtgrillen, 22 warm, 23 Tippen
k = ramp(int(ln(21) * R))
T.fx(at(21), np.sin(2 * np.pi * 4300 * k) * (np.sin(2 * np.pi * 27 * k) > 0) * (np.sin(2 * np.pi * 1.3 * k) > -0.2) * np.minimum(1, (k[-1] - k) * 4), 0.07)
gong(at(21), 0.22)
for n, f in enumerate((262, 330, 392, 523)):
    T.bell(at(22) + n * 0.45, f, 0.13)
for n in range(14):
    T.step(at(23) + 4 / 30 + (ln(23) * 0.55 - 4 / 30) * n / 14, 0.34, 1700 + 200 * (n % 3))
for n in range(4):
    T.step(at(23, 0.5) + n * 4 / 30, 0.24, 900)

# ---------- Musik ----------
two = at(11, 0.5)
glide = [(0, 0), (at(2), 0), (at(3), -1), (at(7), 1), (two, 3), (at(12), 0), (at(15), 2.5), (at(18, 0.8), 4), (at(19), 1), (at(21) - 0.3, 6), (at(21), -1), (at(22), -1), (T.dur, -1)]
vol = [(0, 0.35), (at(2) - 0.2, 0.6), (at(2), 0.95), (at(3), 0.5), (at(5), 0.55), (at(7) - 0.1, 0.85), (at(7), 0.0), (at(7, 0.68), 0.0), (at(7, 0.7), 0.7), (at(8, 0.5), 0.55), (at(10), 0.6), (two, 1.0), (at(12), 0.55), (at(13), 0.8), (at(14), 0.4), (at(15), 0.75), (at(16), 0.6), (at(18, 0.78), 0.95), (at(19), 0.55), (at(20), 0.7), (at(21) - 0.3, 1.1), (at(21), 0.45), (at(22) - 0.1, 0.3), (at(22) + 0.3, 0.0), (at(23), 0.0), (at(23) + 0.4, 0.6), (T.dur - 0.5, 0.75), (T.dur, 0)]
m = M.strings(T, (56, 57, 62, 63, 69), glide, vol) + 0.55 * M.strings(T, (80, 81), glide, [(t, v * v) for t, v in vol], 3200, 4)
m += M.bass(T, [(t, min(v, 2)) for t, v in glide], [(t, v * 0.75) for t, v in vol])
# eigenes Motiv: verstimmtes Klavier, fällt um einen halben Ton zu tief
MOT = (68, 71, 70, 63, 68, 71, 74, 62)
def tune(a, b, g, beat=0.62, shift=0, d=-0.12):
    w, i = a, 0
    while w < b - 0.3:
        M.piano(m, w, MOT[i % 8] + shift, g, d)
        if i % 4 == 0:
            M.piano(m, w, MOT[i % 8] + shift - 24, g * 0.8, d)
        w += beat; i += 1
tune(at(3), at(7) - 0.5, 0.2)
tune(at(8), at(11), 0.17, 0.7)
tune(at(12), at(13), 0.17, 0.7)
tune(at(14), at(15), 0.2, 0.55, 12)
tune(at(16), at(18), 0.18, 0.66)
tune(at(19), at(20, 0.55), 0.2, 0.8, -12)
for n, x in enumerate((56, 63, 68, 72, 75, 72, 68, 63)):             # 22: zum ersten Mal schön
    M.piano(m, at(22) + 0.1 + n * ln(22) / 8.5, x, 0.22, 0, 3)
for a, g in ((at(2), 0.9), (at(7, 0.7), 0.85), (two, 0.95), (at(13, 0.04), 0.6), (at(18, 0.82), 0.6), (at(21), 0.9)):
    M.boom(m, a, g)
for a, l in ((at(2), 1.6), (two, 1.5), (at(21), 2.0), (at(15), 1.0)):
    M.riser(m, a - 0.16, l, 0.6)
m = M.hall(m)
for a in (at(2), two, at(21)):
    M.gap(m, a - 0.16, a)                                            # kurze Stille vor dem Schlag
M.gap(m, at(7), at(7, 0.7))                                          # hier atmet nichts, auch die Musik nicht
T.out += m * 0.9
T.save(sys.argv[1], 0.45)
