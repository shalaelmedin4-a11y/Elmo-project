#!/usr/bin/env python3
"""Geräusche passend zum Timing: Busmotor, Regen, Türzischen, Zettel, Scheinwerfer. Nutzung: atmo.py ziel.wav"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../tools"))
from sound import R, Track, low

T = Track("letzter_bus")
rng = np.random.default_rng(5)
ln = lambda i: T.sc[i - 1][1] - T.sc[i - 1][0]
CUT = T.dur - 44 / 30
T.drone([(0, 0.12), (T.at(4), 0.22), (T.at(7), 0.28), (T.at(8), 0.4), (T.at(10), 0.2), (T.at(11), 0.26), (T.at(14), 0.38), (CUT, 0.45), (T.dur - 0.3, 0.45), (T.dur, 0)])
T.wind(0.05)


def noise(when, length, lo, hi, g, a=0.1, b=0.1):
    n = int(length * R); k = np.arange(n) / R
    x = rng.standard_normal(n)
    T.add(when, (low(x, hi) - low(x, lo)) * np.minimum(1, np.minimum(k / a, (length - k) / b)), g)


def engine(when, length, f0, f1, g, a=0.2, b=0.2):
    n = int(length * R); k = np.arange(n) / R
    ph = np.cumsum(np.linspace(f0, f1, n)) / R
    x = sum(np.sin(2 * np.pi * ph * m) / m ** 0.8 for m in (1, 2, 3, 4, 6, 8))
    x = x * (1 + 0.25 * np.sin(2 * np.pi * 11 * k))
    T.add(when, x * np.minimum(1, np.minimum(k / a, (length - k) / b)), g)


hiss = lambda w, g=0.3: noise(w, 0.55, 2500, 9000, g, 0.02, 0.45)
paper = lambda w, g=0.35: noise(w, 0.3, 1800, 8000, g, 0.05, 0.2)

noise(0, T.dur, 1200, 6000, 0.05, 0.5, 0.5)                      # Regen
engine(0, ln(1), 62, 62, 0.10, 0.3)
engine(T.at(2), ln(2) * 0.25, 60, 42, 0.10); hiss(T.at(2, 0.12))
engine(T.at(3), T.at(6) - T.at(3), 62, 60, 0.09)
T.hit(T.at(3, 0.62), 0.35)
paper(T.at(4, 0.1)); paper(T.at(4, 0.45)); paper(T.at(5), 0.45)
for k in range(4):
    T.click(T.at(5, 0.3 + k * 0.15), 0.4 + 0.12 * k, 500)
hiss(T.at(6, 0.05)); engine(T.at(6), T.at(9) - T.at(6), 44, 44, 0.09)
T.heart(T.at(6), T.at(9))
T.hit(T.at(8, 0.05), 0.7); T.swell(T.at(8, 0.05), 1, 0.3)
engine(T.at(9), ln(9) + 0.8, 46, 92, 0.12, 0.2, 1.4)
T.hit(T.at(9, 0.3), 0.4)
T.click(T.at(10, 0.5), 0.5, 1900); T.swell(T.at(10, 0.5), 0.8, 0.25)
paper(T.at(11, 0.15), 0.25); T.bell(T.at(11, 0.6), 554.4, 0.2)
T.scrape(T.at(12, 0.2), ln(12) * 0.2, 0.25); T.hit(T.at(12, 0.6), 0.4)
T.heart(T.at(13), CUT)
T.bell(T.at(13, 0.65), 622.3, 0.18)
T.hit(T.at(14) + (CUT - T.at(14)) * 0.3, 0.6)
engine(CUT - 0.5, 1.7, 50, 70, 0.16, 0.5, 0.1)
k = np.arange(int(0.8 * R)) / R                                   # Hupe
T.add(CUT + 0.35, sum(np.sin(2 * np.pi * f * m * k) / m for f in (311, 370) for m in (1, 2, 3)) * np.minimum(1, np.minimum(k, 0.8 - k) * 30), 0.13)
T.hit(CUT + 0.35, 0.8)
T.save(sys.argv[1])
