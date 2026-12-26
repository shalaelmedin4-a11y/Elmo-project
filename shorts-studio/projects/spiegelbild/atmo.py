#!/usr/bin/env python3
"""Geräusche passend zum Timing: Wassertropfen, Klopfen, Tuch, Lichtschalter. Nutzung: atmo.py ziel.wav"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../tools"))
from sound import R, Track

T = Track("spiegelbild")
ln = lambda i: T.sc[i - 1][1] - T.sc[i - 1][0]
T.drone([(0, 0.2), (T.at(5), 0.26), (T.at(6), 0.18), (T.at(9), 0.32), (T.at(11), 0.4), (T.at(12) - 0.1, 0.4), (T.at(12) + 0.2, 0.12), (T.at(13), 0.42), (T.at(14) - 0.1, 0.4), (T.at(14) + 0.1, 0.15), (T.at(14, 0.55), 0.18), (T.at(14, 0.65), 0.45), (T.dur - 0.5, 0.45), (T.dur, 0)])
T.wind(0.1)


def drip(when, g):
    k = np.arange(int(0.22 * R)) / R
    T.add(when, np.sin(2 * np.pi * (700 * k + 1500 * k**2)) * np.exp(-k * 22), g)
    T.add(when + 0.16, np.sin(2 * np.pi * (700 * k + 1500 * k**2)) * np.exp(-k * 22), g * 0.3)


def knock(when, g):
    k = np.arange(int(0.3 * R)) / R
    x = np.sin(2 * np.pi * 130 * k) * np.exp(-k * 22) + 0.6 * np.sin(2 * np.pi * 410 * k) * np.exp(-k * 38) + 0.3 * np.sin(2 * np.pi * 1450 * k) * np.exp(-k * 60)
    T.add(when, x, g)


w = 0.3
while w < T.at(8):
    drip(w, 0.3); w += 1.55
# langsame Glockentöne, leicht verstimmt
for i, (sc, fr) in enumerate([(1, 0.35), (1, 0.8), (2, 0.22), (2, 0.65), (4, 0.05), (4, 0.78), (6, 0.1), (7, 0.5), (12, 0.1), (12, 0.6)]):
    T.bell(T.at(sc, fr), [659.3, 622.3, 587.3, 493.9][i % 4], 0.2)
# Dienstag: Sekunden ticken
for n in range(4):
    T.click(T.at(4) + 0.2 + (ln(4) * 0.78 - 0.2) * n / 3, 0.45, 1500)
T.swell(T.at(5, 0.4), 1.2, 0.35); T.hit(T.at(5, 0.4), 0.55)
T.hit(T.at(7, 0.5), 0.3)
T.scrape(T.at(8, 0.2), ln(8) * 0.4, 0.35)
# Klopfen: gleicher Takt wie im Bild (alle 22 Bilder)
f = 0
while f / 30 < ln(9):
    if f > ln(9) * 30 * 0.18:
        knock(T.at(9) + f / 30, 0.75)
    f += 22
T.scrape(T.at(10, 0.12), ln(10) * 0.3, 0.4)
T.hit(T.at(10, 0.5), 0.5)
T.heart(T.at(10, 0.5), T.at(11, 0.98))
for k in (0.41, 0.45, 0.55):
    T.click(T.at(11, k), 0.55, 1900)
T.hit(T.at(11, 0.55) + 0.25, 0.65)
# Ich klopfe an die Scheibe: alle 8 Bilder
f = 0
while f / 30 < ln(13):
    knock(T.at(13) + f / 30, 0.55); f += 8
T.swell(T.at(14, 0.62), 1.4, 0.4); T.hit(T.at(14, 0.62), 0.7)
T.save(sys.argv[1])
