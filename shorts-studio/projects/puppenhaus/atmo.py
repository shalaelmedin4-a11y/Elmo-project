#!/usr/bin/env python3
"""Geräusche passend zum Timing: Spieluhr, Holzpuppen, Kühlschrank, Schrank, Wurf, Schrei, Dach. Nutzung: atmo.py ziel.wav"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../tools"))
from sound import R, Track, low

T = Track("puppenhaus")
ln = lambda i: T.sc[i - 1][1] - T.sc[i - 1][0]
END = T.dur - 42 / 30                                             # ab hier schaut das Riesengesicht herein
T.drone([(0, 0.03), (T.at(4), 0.05), (T.at(4) + 0.3, 0.24), (T.at(6), 0.3), (T.at(7), 0.42), (T.at(9), 0.45), (T.at(11), 0.2), (T.at(12), 0.08), (T.at(13), 0.12), (T.at(13, 0.5), 0.34), (END, 0.45), (T.dur - 0.3, 0.45), (T.dur, 0)])
T.wind(0.05)


def ramp(n):
    return np.arange(n) / R


def noise(when, length, lo, hi, g, shape):
    x = T.band(length, lo, hi)
    T.fx(when, x * shape(ramp(len(x)) / length), g)


def musicbox(a, b, g, step=0.27, detune=1.0):
    mel = (1047, 1319, 1568, 1319, 1175, 1397, 1760, 1397, 988, 1175, 1568, 1175, 1047, 1319, 1047, 784)
    w, i = a, 0
    while w < b:
        k = ramp(int(1.1 * R)); f = mel[i % 16] * detune
        T.add(w, (np.sin(2 * np.pi * f * k) + 0.35 * np.sin(2 * np.pi * f * 3.01 * k)) * np.exp(-k * 5), g)
        w += step; i += 1


knock = lambda w, g=0.5, f=780: T.step(w, g, f)                   # Holzpuppe klackt

# 1-3: Geburtstag, Spieluhr, Geschenk, Puppen
noise(T.at(1, 0.04), 0.4, 600, 4000, 0.5, lambda u: np.exp(-u * 7))
T.bell(T.at(1, 0.06), 1568, 0.16); T.bell(T.at(1, 0.1), 2093, 0.12)
musicbox(T.at(1, 0.2), T.at(4) - 0.2, 0.13)
T.paper(T.at(1, 0.45), 0.6, 0.5, 90)
noise(T.at(2, 0.3) - 0.05, ln(2) * 0.28, 300, 2500, 0.3, lambda u: np.sin(np.pi * u))
T.thump(T.at(2, 0.55), 0.55, 110)
for n in range(3):
    knock(T.at(3, 0.42 + n * 0.15) + 0.08, 0.6, 700 + 140 * n)
# 4: verstimmte Spieluhr, Puppe trippelt (Bild: hüpft alle ~pi/28 der Laufzeit)
musicbox(T.at(4), T.at(5) - 0.4, 0.1, 0.42, 0.93)
run = ln(4) * 0.66; w = 0.0
while w < 1:
    if not 1 / 3 < w < 2 / 3:
        knock(T.at(4, 0.22) + run * w, 0.42, 860 + 90 * (int(w * 28 / np.pi) % 2))
    w += np.pi / 28
T.scrape(T.at(4, 0.22) + run / 3, run / 3, 0.2)
# 5: Kühlschrank: Dichtung schmatzt, Brummen, Flaschen klirren
T.thump(T.at(5, 0.4), 0.6, 120)
noise(T.at(5, 0.4), 0.35, 400, 3000, 0.45, lambda u: np.exp(-u * 6))
k = ramp(int(ln(5) * 0.58 * R))
T.fx(T.at(5, 0.42), sum(np.sin(2 * np.pi * 100 * m * k) / m for m in (1, 2, 3, 5, 7)) * np.minimum(1, k * 5), 0.12)
for d, f in ((0.16, 2900), (0.24, 3500), (0.4, 3150)):
    k = ramp(int(0.4 * R)); T.fx(T.at(5, 0.4) + d, np.sin(2 * np.pi * f * k) * np.exp(-k * 14), 0.16)
# 6/7: Puppenschrank geht auf, vierte Puppe
T.creak(T.at(6, 0.4), ln(6) * 0.4, 0.45, 420, 640)
T.hit(T.at(6, 0.7), 0.7)
T.swell(T.at(7), 0.8, 0.35); T.hit(T.at(7), 0.6)
T.heart(T.at(7, 0.2), T.at(10, 0.4))
# 8: Dielen knarren beim Umdrehen, 9: echter Schrank
T.creak(T.at(8, 0.25), 0.7, 0.4, 130, 180)
T.creak(T.at(9, 0.1), ln(9) * 0.7, 0.75, 150, 330)
for n in range(4):
    knock(T.at(9, 0.6) + n * 0.07, 0.4, 420)                      # Finger klopfen an die Kante
T.hit(T.at(9, 0.66), 0.9)
# 10: packen, werfen, Fenster
T.step(T.at(10, 0.08), 0.5, 200); T.step(T.at(10, 0.2), 0.5, 190)
noise(T.at(10, 0.45) - 0.08, ln(10) * 0.4, 500, 5000, 0.65, lambda u: np.sin(np.pi * u ** 0.6))
# 11: Schrei fällt ab, Aufprall im Gebüsch, Schrank ist leer
k = ramp(int(0.95 * R))
f0 = 620 - 330 * k / 0.95 + 16 * np.sin(2 * np.pi * 7 * k)
src = ((np.cumsum(f0) / R) % 1) * 2 - 1
F = np.fft.rfft(src); fr = np.fft.rfftfreq(len(src), 1 / R)
form = sum(a / (1 + ((fr - c) / bw) ** 2) for c, bw, a in ((850, 130, 1), (1250, 160, 0.7), (2700, 260, 0.35)))
T.fx(T.at(11) + 0.05, np.fft.irfft(F * form, len(src)) * np.minimum(1, np.minimum(k * 30, (0.95 - k) * 4)), 0.42)
T.thump(T.at(11) + 0.27, 0.7, 65); T.paper(T.at(11) + 0.27, 0.5, 0.6, 120)
T.creak(T.at(11, 0.48), 0.4, 0.5, 300, 220)
# 12: kurz schön
musicbox(T.at(12), T.at(13, 0.4), 0.11)
# 13: Puppe schaut hoch, dumpfe Riesenschritte
knock(T.at(13, 0.5), 0.6, 600); T.hit(T.at(13, 0.5), 0.5)
T.thump(T.at(13, 0.72), 0.8, 48); T.thump(T.at(14, 0.02), 0.95, 44)
# 14: Dach bricht ab (Bild: ab 35 % bis Gesicht)
a = T.at(14) + (END - T.at(14)) * 0.35
L = END - a + 0.2
noise(a, L, 60, 900, 0.7, lambda u: (0.55 + 0.45 * np.sign(np.sin(2 * np.pi * 13 * u * L))) * np.minimum(1, np.minimum(u * 6, (1 - u) * 8)))
T.creak(a, L * 0.9, 0.6, 90, 150)
T.hit(END + 0.15, 1.0)
noise(END + 0.45, 0.75, 250, 1600, 0.5, lambda u: np.sin(np.pi * u))   # Riesin atmet
T.swell(T.dur - 0.2, 0.7, 0.6)
T.save(sys.argv[1])
