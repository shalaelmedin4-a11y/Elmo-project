#!/usr/bin/env python3
"""Geräusche + Musik zu Albanien. Nutzung: atmo.py ziel.wav"""
import json, os, sys
import numpy as np
D = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [D, os.path.join(D, "../../tools")]
from sound import R, Track, low
from musik import musik

T = Track("albanien")
at = T.at
WORDS = json.load(open(os.path.join(D, "../../remotion/src/timing/albanien.json")))["words"]
ln = lambda i: T.sc[i - 1][1] - T.sc[i - 1][0]
ramp = lambda n: np.arange(n) / R
hump = lambda u: np.sin(np.pi * u)
word = lambda i, w: next((x["start"] for x in WORDS if x["text"].startswith(w) and x["start"] >= at(i)), at(i, 0.6))


def noise(when, length, lo, hi, g, shape):
    x = T.band(length, lo, hi)
    T.fx(when, x * shape(ramp(len(x)) / length), g)


def stein(when, g=0.6):
    """Stein auf Stein: dumpfer Schlag, Klacken, Schaben"""
    T.thump(when, g, 105); T.step(when, g * 0.9, 620)
    noise(when - 0.12, 0.2, 500, 3500, g * 0.5, hump)


def drip(when, g=0.25, f=900):
    k = ramp(int(0.12 * R))
    T.fx(when, np.sin(2 * np.pi * np.cumsum(f * (1 + 7 * k)) / R) * np.exp(-k * 32), g)


def baby(when, g=0.3, n=3, f0=430):
    """Baby weint: a-artiger Klang, Tonhöhe steigt und fällt"""
    for i in range(n):
        L = 0.5
        k = ramp(int(L * R)); u = k / L
        ph = np.cumsum(f0 * (1 + 0.22 * hump(u) + 0.012 * np.sin(2 * np.pi * 7 * k))) / R
        x = sum(np.sin(2 * np.pi * h * ph) * np.exp(-((h * f0 - c) / w) ** 2) * a for h in range(1, 10) for c, w, a in ((1100, 420, 1), (3000, 700, 0.45), (430, 200, 0.5)))
        T.fx(when + i * 0.62, x * np.minimum(1, k * 18) * np.minimum(1, (L - k) * 9), g)


def crow(when, g=0.25):
    for i in range(3):
        k = ramp(int(0.26 * R))
        ph = np.cumsum(620 - 260 * k) / R
        T.fx(when + i * 0.36, low(np.sign(np.sin(2 * np.pi * ph)) * (0.6 + 0.4 * np.sin(2 * np.pi * 75 * k)), 2600) * hump(k / 0.26), g)


def crackle(a, b, g):
    for i in range(int((b - a) * 9)):
        T.step(a + (b - a) * ((i * 0.618) % 1), g * (0.4 + (i * 0.37) % 0.6), 2400 + 300 * (i % 4))
    noise(a, b - a, 120, 700, g * 0.5, lambda u: np.minimum(1, u * 8) * np.minimum(1, (1 - u) * 8))


wind = lambda a, b, g: noise(a, b - a, 250, 1100, g, lambda u: np.minimum(1, u * 6) * np.minimum(1, (1 - u) * 6) * (0.65 + 0.35 * np.sin(u * (b - a) * 2.4)))

T.wind(0.03)
# 1/2 Rad und Nadel
noise(0, ln(1), 300, 2600, 0.3, lambda u: (1 - u) ** 0.7)
last = None
for n in range(int(ln(1) * 200)):
    q = int(560 * (1 - n / 200 / ln(1)) ** 2.2 / 14)
    if q != last:
        T.step(n / 200, 0.42, 1500); last = q
T.thump(at(2), 0.9, 62)
noise(at(2) + 0.2, ln(2) * 0.45, 200, 1800, 0.3, hump); wind(at(2, 0.3), at(3), 0.25)
# 3 Feuer, Wiege
crackle(at(3), at(4), 0.22)
for n in range(int(ln(3) / 1.36)):
    T.creak(at(3) + 0.1 + n * 1.36, 0.6, 0.28, 150 + 40 * (n % 2), 210)
# 4/5 Mauern
for a in (0.25, 0.5, 0.75):
    stein(at(4, a), 0.35)
w = at(5)
while w < at(5, 0.9):
    stein(w, 0.6); w += 12 / 30
# 6 Grillen, Einsturz
fall = at(6, 0.34)
k = ramp(int((fall - 0.25 - at(6)) * R))
T.fx(at(6), np.sin(2 * np.pi * 4300 * k) * (np.sin(2 * np.pi * 27 * k) > 0) * np.minimum(1, (k[-1] - k) * 30), 0.07)
noise(fall, 2.0, 35, 420, 1.0, lambda u: np.minimum(1, u * 20) * np.exp(-u * 3))
noise(fall, 1.8, 600, 5000, 0.4, lambda u: np.minimum(1, u * 14) * np.exp(-u * 3.4))
for i in range(22):
    q = ((i * 0.618) % 1) ** 1.3 * 1.5
    T.thump(fall + 0.05 + q, 0.6 * (1 - q / 2), 70 + 60 * ((i * 0.37) % 1)); T.step(fall + 0.05 + q, 0.5 * (1 - q / 2), 400 + 500 * ((i * 0.77) % 1))
# 7 Wind, Stock und Schritte
wind(at(7), at(8), 0.4)
w = at(7) + 0.1
while w < at(8) - 0.2:
    T.step(w, 0.34, 240); T.step(w + 0.36, 0.55, 980); w += 22 / 30
# 8 Feuer
crackle(at(8), at(9), 0.3)
# 9 Korb, dann Steine
T.creak(at(9, 0.06), 0.5, 0.25, 300, 380); T.thump(at(9, 0.12), 0.4, 130)
for n in range(1, 10):
    stein(at(9, 0.5 + 0.45 * n / 9.99), 0.42 + 0.04 * n)
# 10 drei Hände (Takt wie im Bild)
hand = [at(10) + (0.12 * ln(10) * i + 0.24) for i in (0, 1, 2.6)]
for h in hand:
    T.thump(h, 0.6, 120); T.step(h, 0.45, 800)
crackle(at(10), at(11), 0.2)
# 11 Flüstern
for n in range(int(ln(11) / 0.17)):
    noise(at(11) + n * 0.17, 0.12 + 0.05 * (n % 3), 1800 + 500 * (n % 4), 6500, 0.24 if n % 6 != 5 else 0.05, hump)
noise(at(11, 0.22) - 0.05, 0.4, 400, 4000, 0.4, lambda u: np.exp(-u * 5))
# 12 Nacht, Herz
T.heart(at(12), at(13) - 0.1)
# 13 Tür geht zu
T.creak(at(13, 0.6), 0.7, 0.4, 170, 260); T.thump(at(13, 0.85), 0.75, 95); T.step(at(13, 0.85), 0.5, 600)
# 14 Schritte, Korb knarzt, Krähen
wind(at(14), at(15), 0.35)
w = at(14)
while w < at(15) - 0.1:
    T.step(w, 0.42, 260); T.creak(w + 0.1, 0.3, 0.16, 320, 380); w += 22 / 30
crow(at(14, 0.3))
# 15 Wind, Schluchzen
wein = at(15, 0.52)
wind(at(15), wein, 0.45); crow(at(15, 0.12), 0.16)
for n in range(3):
    noise(wein + 0.3 + n * 0.55, 0.22, 700, 3200, 0.28, hump)
# 16 Reihe um Reihe
w, i = at(16), 0
while w < at(17) - 0.15:
    stein(w, 0.55 + 0.012 * i); w += 0.37; i += 1
# 17 Baby weint, 18 Wiege schaukelt, Baby beruhigt sich
baby(at(17, 0.1), 0.16, 2); baby(at(17, 0.52), 0.24, max(2, int(ln(17) * 0.45 / 0.62)))
baby(at(18, 0.02), 0.12, 2)
w = at(18)
while w < at(19) - 0.4:
    T.creak(w, 0.7, 0.34, 140, 220); w += 28 / 30
# 19 letzter Stein schabt hinein
zu = at(19, 0.62)
noise(at(19, 0.25), zu - at(19, 0.25), 200, 2200, 0.65, lambda u: (0.4 + 0.6 * u) * (0.6 + 0.4 * np.sin(u * 95)))
T.thump(zu, 1.0, 60); stein(zu, 0.9)
# 20 Jahrhunderte: Wind, Wellen
wind(at(20), at(21), 0.4)
w = at(20)
while w < at(21) - 0.6:
    noise(w, 1.1, 300, 3500, 0.22, lambda u: hump(u ** 0.7) ** 1.6); w += 17 / 15
# 21 Tropfen
for n in range(int(ln(21) / 0.44)):
    drip(at(21) + n * 0.44, 0.24, 650 + 170 * (n * 3 % 5))
# 22 Tippen
for n in range(11):
    T.step(at(22) + 4 / 30 + (ln(22) * 0.55 - 4 / 30) * n / 11, 0.34, 1700 + 200 * (n % 3))
for n in range(4):
    T.step(at(22, 0.5) + n * 4 / 30, 0.24, 900)

T.out += 0.9 * musik(T, at, ln, dict(fall=fall, mensch=word(8, "Menschen"), hand=hand, wein=wein, zu=zu))
T.save(sys.argv[1], 0.55)
