#!/usr/bin/env python3
"""Geräusche + Musik: Glücksrad, Meer, Schwamm, Teller, Nacht, Kreide, Markt, Spiegel, Schnitzen, Sturm, Tür, Tippen. Nutzung: atmo.py ziel.wav [2]"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../tools"))
import music as M
from sound import R, Track, low

T = Track("togo")
at = T.at
ln = lambda i: T.sc[i - 1][1] - T.sc[i - 1][0]
ramp = lambda n: np.arange(n) / R
hump = lambda u: np.sin(np.pi * u)


def noise(when, length, lo, hi, g, shape):
    x = T.band(length, lo, hi)
    T.fx(when, x * shape(ramp(len(x)) / length), g)


def clink(when, g=0.22, f=2700):
    k = ramp(int(0.35 * R))
    T.fx(when, (np.sin(2 * np.pi * f * k) + 0.6 * np.sin(2 * np.pi * f * 1.52 * k)) * np.exp(-k * 18), g)


def sea(a, b, g):
    w = a
    while w < b - 0.6:
        noise(w, min(2.6, b - w), 250, 3800, g, lambda u: hump(u ** 0.7) ** 1.6)
        w += 2.1


def drip(when, g=0.25, f=900):
    k = ramp(int(0.12 * R))
    T.fx(when, np.sin(2 * np.pi * np.cumsum(f * (1 + 7 * k)) / R) * np.exp(-k * 32), g)


T.wind(0.03)
# 1/2 Glücksrad, Nadel
noise(0, ln(1), 300, 2600, 0.3, lambda u: (1 - u) ** 0.7)
last = None
for n in range(int(ln(1) * 200)):
    q = int(560 * (1 - n / 200 / ln(1)) ** 2.2 / 14)
    if q != last:
        T.step(n / 200, 0.42, 1500); last = q
T.thump(at(2), 0.9, 62); clink(at(2), 0.3, 1900)
noise(at(2) + 0.2, ln(2) * 0.45, 200, 1800, 0.3, hump)
# 3/4 Meer, Schwamm (Takt wie im Bild), Tropfen
sea(at(3), at(5), 0.2)
w = at(4) + np.pi * 5 / 60
while w < at(5) - 0.3:
    noise(w - 0.2, 0.42, 900, 6000, 0.36, hump); w += np.pi * 5 / 30
for n in range(9):
    drip(at(4, 0.08 + n * 0.1), 0.2, 700 + 140 * (n * 3 % 5))
# 5/6 Teller, Fliegen
for a, f in ((0.3, 1500), (0.55, 1150)):
    T.thump(at(5, a), 0.55, 140); clink(at(5, a), 0.26, f * 1.7)
for n in range(4):
    clink(at(5, 0.66) + n * 0.28, 0.13, 3100 + 200 * (n % 2))
k = ramp(int(ln(6) * 0.9 * R))
ph = np.cumsum(205 + 28 * np.sin(2 * np.pi * 0.9 * k) + 9 * np.sin(2 * np.pi * 5 * k)) / R
T.fx(at(6), M.saw(ph, 205, 3200) * (0.45 + 0.55 * np.sin(2 * np.pi * 0.7 * k) ** 2) * np.minimum(1, k * 6) * np.minimum(1, (k[-1] - k) * 6), 0.12)
# 7/8 Grillen; Stille, wo du antworten müsstest
k = ramp(int((at(8, 0.46) - at(7)) * R))
T.fx(at(7), np.sin(2 * np.pi * 4300 * k) * (np.sin(2 * np.pi * 27 * k) > 0) * (np.sin(2 * np.pi * 1.3 * k) > -0.2) * np.minimum(1, (k[-1] - k) * 30), 0.07)
T.creak(at(7, 0.3), 0.6, 0.25, 160, 220)
T.heart(at(8, 0.5), at(9) - 0.1)
# 9 Altersstufen
for n, a in enumerate((0.38, 0.68)):
    noise(at(9, a) - 0.05, 0.4, 500, 5000, 0.35, lambda u: np.exp(-u * 5)); T.thump(at(9, a), 0.55, 100 - 14 * n)
# 10 Kreidestriche
for n in range(5):
    noise(at(10) + ln(10) * 0.55 * (n + 0.9) / 5, 0.17, 1800, 7500, 0.42, hump)
T.step(at(10, 0.8), 0.5, 700)
# 11 Marktgemurmel bricht ab
L = ln(11) * 0.35
x = sum(T.band(L, c * 0.8, c * 1.25) * (0.5 + 0.5 * np.sin(2 * np.pi * r * ramp(int(L * R)) + p)) for c, r, p in ((420, 3.1, 0), (640, 4.3, 1), (980, 3.7, 2), (1500, 5.1, 4)))
T.fx(at(11), x * np.minimum(1, (L - ramp(len(x))) * 40), 0.3)
# 12 Schritte zum Spiegel, 13 Enthüllung
for n in range(int(ln(12) / 0.42)):
    T.step(at(12) + 0.1 + n * 0.42, 0.42, 170 + 20 * (n % 2))
hit = at(13, 0.42)
T.step(hit, 0.7, 520); T.step(hit + 0.13, 0.4, 480); clink(hit, 0.3, 3700)
# 14 Wiege knarrt, 15 Schnitzen (alle 14 Bilder)
for n in range(int(ln(14) / 1.2)):
    T.creak(at(14) + 0.15 + n * 1.2, 0.8, 0.32, 140 + 40 * (n % 2), 200)
w = at(15)
while w < at(15, 0.5) - 0.1:
    T.step(w, 0.5, 900); noise(w + 0.03, 0.2, 1200, 6000, 0.3, lambda u: np.exp(-u * 6)); w += 14 / 30
T.step(at(15, 0.5), 0.5, 500)
# 16 Meer, dann Sturm
sea(at(16), at(16, 0.46), 0.2)
noise(at(16, 0.46), ln(16) * 0.54, 700, 7000, 0.3, lambda u: np.minimum(1, u * 12) * np.minimum(1, (1 - u) * 8))
for a in (0.48, 0.8):
    noise(at(16, a), 1.3, 40, 500, 0.85, lambda u: np.exp(-u * 4) * (0.7 + 0.3 * np.sin(u * 60)))
# 17 Löffel
clink(at(17, 0.25), 0.2, 2500); clink(at(17, 0.8), 0.16, 2900); T.creak(at(17, 0.05), 0.7, 0.25, 130, 170)
# 18 Tür schwingt, Wind; Uhr läuft in 19 allein weiter
T.creak(at(18, 0.05), 1.5, 0.45, 120, 260)
w = at(18, 0.3)
while w < at(20) - 0.3:
    T.step(w, 0.2, 1400); w += 0.6
k = ramp(int(1.1 * R)); u = k / 1.1                                  # Magenknurren
ph = np.cumsum(88 + 45 * np.sin(2 * np.pi * 1.4 * k) + 14 * np.sin(2 * np.pi * 11 * k)) / R
T.fx(at(19, 0.56), low(M.saw(ph, 88, 1800), 1100) * hump(u) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * k)), 0.5)
# 20/21 Kerzen, Meer, 22 Tippen
noise(at(20), ln(20), 1500, 6000, 0.05, hump)
sea(at(21), at(22), 0.2)
for n in range(11):
    T.step(at(22) + 4 / 30 + (ln(22) * 0.55 - 4 / 30) * n / 11, 0.34, 1700 + 200 * (n % 3))
for n in range(4):
    T.step(at(22, 0.5) + n * 4 / 30, 0.24, 900)

# ---------- Musik: Fassung 1 (durchgehend) oder 2 (Szene für Szene, musik2.py) ----------
def musik1():
    end = at(20)
    glide = [(0, 0), (at(2), 0), (at(3), -2), (at(7), 0), (at(11), 2), (hit, 4), (hit + 0.01, -1), (at(16, 0.45), -1), (at(16, 0.5), 2), (at(17), 0), (end - 0.3, 6), (end, -1), (T.dur, -1)]
    vol = [(0, 0.35), (at(2) - 0.2, 0.6), (at(2), 0.9), (at(3), 0.2), (at(5), 0.25), (at(6), 0.55), (at(8, 0.4), 0.6), (at(8, 0.48), 0), (at(9) - 0.05, 0), (at(9), 0.4), (at(10, 0.7), 0.75), (at(11, 0.34), 0.35), (at(11, 0.36), 0.85), (hit - 0.2, 1.1), (hit, 0.95), (at(14), 0.5), (at(15), 0.35), (at(16, 0.45), 0.2), (at(16, 0.47), 1.0), (at(17), 0.35), (at(18), 0.6), (end - 0.2, 1.1), (end, 0.5), (at(21) - 0.1, 0.3), (at(21) + 0.3, 0), (at(22), 0), (at(22) + 0.4, 0.6), (T.dur - 0.5, 0.7), (T.dur, 0)]
    m = M.strings(T, (55, 56, 61, 62, 68), glide, vol, seed=21) + 0.55 * M.strings(T, (79, 80), glide, [(t, v * v) for t, v in vol], 3200, 8)
    m += M.bass(T, [(t, min(v, 2)) for t, v in glide], [(t, v * 0.75) for t, v in vol], 31)
    # eigenes Schlaflied für zwei: jede Phrase kommt zweimal (Zwillinge), die zweite Stimme fällt später weg
    LULL = (67, 70, 74, 72, 70, 67, 69, 62)


    def lull(a, b, g, beat=0.5, twin=True, d=0.0, shift=0):
        w, i = a, 0
        while w < b - 0.3:
            M.piano(m, w, LULL[i % 8] + shift, g, d)
            if twin:
                M.piano(m, w + beat / 2, LULL[i % 8] + 12 + shift, g * 0.5, -0.18)
            if i % 4 == 0:
                M.piano(m, w, (43, 39)[i // 4 % 2] + shift, g * 0.8, d)
            w += beat; i += 1


    lull(at(3), at(6), 0.24)
    lull(at(6), at(8, 0.42), 0.22, 0.62, d=-0.1)
    lull(at(9), at(11), 0.2, 0.55, d=-0.1)
    lull(at(14), at(16), 0.24, 0.66, twin=False)
    lull(at(17), at(18), 0.24, 0.62)
    lull(at(18), at(19, 0.5), 0.2, 0.95, twin=False, d=-0.2)
    for n, x in enumerate((55, 62, 67, 71, 74, 79, 74, 71, 67, 62)):
        M.piano(m, at(21) + 0.1 + n * ln(21) / 10.5, x, 0.22, 0, 3)
    for a, g in ((at(2), 0.9), (at(11, 0.36), 0.55), (hit, 1.0), (at(16, 0.47), 0.7), (at(19, 0.52), 0.8), (end, 0.8)):
        M.boom(m, a, g, 31)
    for a, l in ((at(2), 1.6), (hit, 2.0), (end, 1.4)):
        M.riser(m, a - 0.16, l, 0.6)
    m = M.hall(m)
    for a in (at(2), hit, end):
        M.gap(m, a - 0.16, a)
    M.gap(m, at(8, 0.48), at(9) - 0.02)
    return m


if sys.argv[2:] == ["2"]:
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from musik2 import musik2
    m = musik2(T, at, ln, hit)
else:
    m = musik1()
T.out += m * 0.9
T.save(sys.argv[1], 0.55 if sys.argv[2:] == ["2"] else 0.45)
