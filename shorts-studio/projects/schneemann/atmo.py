#!/usr/bin/env python3
"""Geräusche passend zum Timing: Schneewind, Lampe, Rennen, Tropfen, Klopfen. Nutzung: atmo.py ziel.wav"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../tools"))
from sound import R, Track, low

T = Track("schneemann")
rng = np.random.default_rng(3)
ln = lambda i: T.sc[i - 1][1] - T.sc[i - 1][0]
CUT = T.dur - 40 / 30
T.drone([(0, 0.14), (T.at(4), 0.26), (T.at(7), 0.38), (T.at(9), 0.32), (T.at(10), 0.1), (T.at(12), 0.12), (T.at(12, 0.4), 0.34), (T.at(14), 0.36), (CUT, 0.45), (T.dur - 0.3, 0.45), (T.dur, 0)])
T.wind(0.26)


def knock(when, g=0.6):
    k = np.arange(int(0.16 * R)) / R
    T.add(when, (np.sin(2 * np.pi * 420 * k) + 0.6 * np.sin(2 * np.pi * 1130 * k)) * np.exp(-k * 38), g)


def crunch(when, g=0.5):
    n = int(0.28 * R)
    x = rng.standard_normal(n) * (rng.random(n) < 0.25)
    T.add(when, (low(x, 5000) - low(x, 700)) * np.sin(np.pi * np.arange(n) / n), g)


def drip(when, g=0.35):
    k = np.arange(int(0.14 * R)) / R
    T.add(when, np.sin(2 * np.pi * (900 * k + 3800 * k * k)) * np.exp(-k * 26), g)


T.bell(T.at(1, 0.1), 659.3, 0.16); T.bell(T.at(1, 0.4), 622.3, 0.16)
# Mitternacht: Sprung zur Schaukel
T.bell(T.at(4, 0.05), 392, 0.25); T.bell(T.at(4, 0.24), 392, 0.25)
crunch(T.at(4, 0.42) - 0.12, 0.6); T.hit(T.at(4, 0.42), 0.6)
for fr in (0.6, 0.85):
    T.scrape(T.at(4, fr), 0.35, 0.12)          # Schaukel quietscht
T.click(T.at(6, 0.36), 0.6, 1300)              # Lampe aus
crunch(T.at(6, 0.72), 0.5)
T.hit(T.at(7), 0.8); T.swell(T.at(7), 0.9, 0.35)
T.bell(T.at(8, 0.65), 554.4, 0.2); T.hit(T.at(8, 0.65), 0.4)
a = T.at(9)
while a < T.at(10) - 0.1:
    T.click(a, 0.45, 210); a += 0.23
T.heart(T.at(9), T.at(10, 0.3))
# Hand tropft (alle 22 Bilder, zwei Tropfen versetzt)
a = T.at(12) + 11 / 30
while a < T.at(13):
    drip(a); a += 11 / 30
T.hit(T.at(12, 0.4), 0.45)
# Klopfen im Bildtakt (alle 14 Bilder)
n = int(np.ceil(ln(13) * 30 * 0.15 / 14)) * 14
while n < ln(13) * 30 - 2:
    knock(T.at(13) + n / 30); n += 14
T.heart(T.at(13), CUT)
L = CUT - T.at(14)
crunch(T.at(14) + L * 0.32, 0.8)
T.hit(CUT + 0.25, 0.9); T.swell(CUT + 0.25, 0.8, 0.45)
T.save(sys.argv[1])
