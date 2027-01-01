#!/usr/bin/env python3
"""Geräusche + Musik zu Tunesien. Nutzung: atmo.py ziel.wav"""
import json, os, sys
import numpy as np
D = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [D, os.path.join(D, "../../tools")]
from sound import R, Track, low
from musik import musik

T = Track("tunesien")
at = T.at
WORDS = json.load(open(os.path.join(D, "../../remotion/src/timing/tunesien.json")))["words"]
ln = lambda i: T.sc[i - 1][1] - T.sc[i - 1][0]
ramp = lambda n: np.arange(n) / R
hump = lambda u: np.sin(np.pi * u)


def noise(when, length, lo, hi, g, shape):
    x = T.band(length, lo, hi)
    T.fx(when, x * shape(ramp(len(x)) / length), g)


def iron(when, g=0.4, far=False):
    """Eisenklapper: zwei Scheiben schlagen zusammen"""
    k = ramp(int(0.16 * R))
    x = sum(a * np.sin(2 * np.pi * f * k + f) * np.exp(-k * d) for f, a, d in ((1180, 1, 38), (1910, 0.9, 44), (2870, 0.8, 55), (4150, 0.6, 70), (610, 0.5, 30)))
    x += 0.5 * T.band(0.16, 2000, 8000)[: len(k)] * np.exp(-k * 120)
    T.fx(when, low(x, 900) if far else x, g)


def klappern(a, b, g, beat=0.19, far=False, g2=None):
    """Galopp: lang-kurz-kurz"""
    w, i = a, 0
    while w < b - 0.05:
        p = (w - a) / max(b - a, 0.1)
        G = g + ((g2 if g2 is not None else g) - g) * p
        iron(w, G * (1 if i % 3 == 0 else 0.6), far); w += beat * (1, 0.5, 0.5)[i % 3]; i += 1


def ruf(when, f0, L, g, up=0.3, rau=0.3):
    """Kinderstimme: a-Klang mit Tonhöhenbogen"""
    k = ramp(int(L * R)); u = k / L
    ph = np.cumsum(f0 * (1 + up * hump(u) + 0.01 * np.sin(2 * np.pi * 8 * k))) / R
    x = sum(np.sin(2 * np.pi * h * ph) * (np.exp(-((h * f0 - 1150) / 450) ** 2) + 0.5 * np.exp(-((h * f0 - 2900) / 700) ** 2) + 0.4 * np.exp(-((h * f0 - 500) / 250) ** 2)) for h in range(1, 12))
    x += rau * T.band(L + 0.02, 1500, 5000)[: len(k)]
    T.fx(when, x * np.minimum(1, k * 25) * np.minimum(1, (L - k) * 8), g)


def lachen(when, f0, g, n=5):
    for i in range(n):
        ruf(when + i * 0.17, f0 * (1.08 - 0.04 * i), 0.12, g * (1 - 0.1 * i), 0.05, 0.6)


wind = lambda a, b, g: noise(a, b - a, 250, 1300, g, lambda u: np.minimum(1, u * 6) * np.minimum(1, (1 - u) * 6) * (0.65 + 0.35 * np.sin(u * (b - a) * 2.4)))

er, kinder, erk, leer = at(6, 0.58), at(10, 0.5), at(12, 0.5), at(19, 0.42)
bild = [at(7), at(7, 0.36), at(7, 0.64)]
T.wind(0.03)
# 1/2 Rad und Nadel
noise(0, ln(1), 300, 2600, 0.3, lambda u: (1 - u) ** 0.7)
last = None
for n in range(int(ln(1) * 200)):
    q = int(560 * (1 - n / 200 / ln(1)) ** 2.2 / 14)
    if q != last:
        T.step(n / 200, 0.42, 1500); last = q
T.thump(at(2), 0.9, 62)
noise(at(2) + 0.2, ln(2) * 0.45, 200, 1800, 0.3, hump)
# 3 Schrubben (Takt wie im Bild: sin(f/7)), Wasser
w = at(3)
while w < at(4) - 0.5:
    noise(w, 0.5, 900, 5500, 0.34, hump); w += np.pi * 7 / 30
for n in range(4):
    k = ramp(int(0.12 * R))
    T.fx(at(3, 0.2 + 0.2 * n), np.sin(2 * np.pi * np.cumsum((700 + 150 * n) * (1 + 7 * k)) / R) * np.exp(-k * 32), 0.2)
# 4 Schritt der Herrin, "psst"
T.step(at(4, 0.05), 0.5, 220); T.step(at(4, 0.2), 0.5, 200)
noise(at(4, 0.5), 0.55, 3000, 9000, 0.34, lambda u: np.minimum(1, u * 10) * (1 - u))
# 5 Eisen kommt näher
klappern(at(5, 0.25), at(6) - 0.05, 0.14, g2=0.42)
# 6 Kinder rennen und rufen, dann er
w = at(6)
while w < er - 0.1:
    T.step(w, 0.4, 230); T.step(w + 0.06, 0.3, 300); w += 0.15
for a, f in ((0.03, 520), (0.2, 610), (0.36, 470)):
    ruf(at(6, a), f, 0.55, 0.26)
klappern(er, at(7) - 0.05, 0.42, 0.24)
# 7 drei harte Schnitte
for t in bild:
    iron(t, 0.6); iron(t + 0.05, 0.45); T.thump(t, 0.6, 80)
noise(bild[2] + 0.1, 0.8, 600, 4000, 0.3, hump)
# 8/9 Klappern; Wirbel der Fetzen
klappern(at(8), at(9), 0.45)
klappern(at(9), at(10), 0.42, 0.17)
w = at(9)
while w < at(10) - 0.4:
    noise(w, 0.42, 300, 2500, 0.34, hump); w += np.pi * 4.2 / 30
# 10 Lachen, Schreien
lachen(at(10) + 0.03, 190, 0.3); lachen(at(10) + 0.2, 300, 0.24, 4)
for n, f in enumerate((640, 720, 560, 690)):
    ruf(kinder + 0.05 + n * 0.3, f, 0.7, 0.24, 0.25)
# 11 Grillen, ferne Klapper, Atem
k = ramp(int((at(12, 0.45) - at(11)) * R))
T.fx(at(11), np.sin(2 * np.pi * 4300 * k) * (np.sin(2 * np.pi * 27 * k) > 0) * (np.sin(2 * np.pi * 1.1 * k) > -0.3) * np.minimum(1, (k[-1] - k) * 30), 0.06)
klappern(at(11, 0.15), at(12), 0.34, 0.26, True)
# 13 Tür knarrt langsam auf
T.creak(at(13, 0.28), ln(13) * 0.5, 0.45, 130, 300); T.heart(at(13), at(14) - 0.1)
# 14 Leder, Klapper fallen, Schluchzen
T.creak(at(14, 0.1), 0.6, 0.26, 280, 360)
iron(at(14, 0.42), 0.4); iron(at(14, 0.42) + 0.13, 0.28); iron(at(14, 0.42) + 0.22, 0.18)
for n in range(3):
    noise(at(14, 0.55) + n * 0.45, 0.2, 600, 2600, 0.26, hump)
# 15 Name
name = [at(15) + 0.05, at(15, 0.42), at(15, 0.62)]
for t in name:
    iron(t, 0.3)
# 16 Karawane: Glöckchen, Sandschritte, Kette
w = at(16)
while w < at(17) - 0.1:
    noise(w, 0.3, 700, 4000, 0.28, hump); k = ramp(int(0.4 * R))
    T.fx(w + 0.2, (np.sin(2 * np.pi * 2100 * k) + 0.6 * np.sin(2 * np.pi * 3170 * k)) * np.exp(-k * 12), 0.14)
    for j in range(3):
        iron(w + 0.42 + j * 0.05, 0.12)
    w += 0.733
wind(at(16), at(17), 0.3)
# 17 Sandsturm, Schritte
wind(at(17), at(18), 0.5)
w = at(17) + 0.1
while w < at(18) - 0.2:
    noise(w, 0.28, 500, 3200, 0.4, lambda u: np.exp(-u * 4)); w += 0.42
# 19 Tür auf, rennen, Echo in der leeren Gasse
T.thump(at(19), 0.7, 110)
w = at(19) + 0.1
while w < leer:
    T.step(w, 0.5, 250); w += np.pi * 2.5 / 30
wind(leer, at(20), 0.45)
iron(at(19, 0.8), 0.14, True); iron(at(19, 0.8) + 0.24, 0.1, True)
# 20 Nachtwind, Klapper verschwinden
wind(at(20), at(21), 0.3)
klappern(at(20), at(20, 0.9), 0.26, 0.4, True, 0.03)
# 21 Fest
klappern(at(21), at(22), 0.42, 0.17); lachen(at(21, 0.2), 430, 0.2); lachen(at(21, 0.55), 520, 0.2)
# 22 Tippen
for n in range(10):
    T.step(at(22) + 4 / 30 + (ln(22) * 0.55 - 4 / 30) * n / 10, 0.34, 1700 + 200 * (n % 3))
for n in range(4):
    T.step(at(22, 0.5) + n * 4 / 30, 0.24, 900)

T.out += 0.9 * musik(T, at, ln, dict(er=er, kinder=kinder, erk=erk, leer=leer, bild=bild, name=name))
T.save(sys.argv[1], 0.55)
