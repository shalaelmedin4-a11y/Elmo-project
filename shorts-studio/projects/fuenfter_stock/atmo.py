#!/usr/bin/env python3
"""Geräusche passend zum Timing: Aufzug, Ding, knarrende Tür, Tastendruck. Nutzung: atmo.py ziel.wav"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../tools"))
from sound import R, Track, low

T = Track("fuenfter_stock")
ln = lambda i: T.sc[i - 1][1] - T.sc[i - 1][0]
T.drone([(0, 0.18), (T.at(4), 0.26), (T.at(9), 0.4), (T.at(11) - 0.1, 0.4), (T.at(11) + 0.2, 0.08), (T.at(13) - 0.1, 0.08), (T.at(13, 0.5), 0.34), (T.at(14), 0.2), (T.at(14, 0.8), 0.4), (T.dur - 0.3, 0.45), (T.dur, 0)])
T.wind(0.1)


def ding(when, g=0.32):
    T.bell(when, 987.8, g); T.bell(when + 0.32, 784, g)


def tone(when, length, f, g, wob=0.0):
    k = np.arange(int(length * R)) / R
    x = sum(np.sin(2 * np.pi * f * m * k + wob * np.sin(2 * np.pi * 5 * k)) / m for m in (1, 2, 3, 5))
    T.add(when, x * np.minimum(1, np.minimum(k, length - k) * 12), g)


# Stockwerke zählen
for n in range(4):
    T.click(T.at(1) + 6 / 30 + (ln(1) * 0.72 - 0.2) * n / 3.99, 0.4, 900 + 120 * n)
# Aufzug fährt, hält ruckartig
tone(T.at(2), ln(2) * 0.76, 98, 0.11, 0.6)
T.hit(T.at(2, 0.76), 0.35); ding(T.at(2, 0.84))
T.scrape(T.at(3) + 0.1, ln(3) * 0.4, 0.25)
# Licht im Flur brummt
for i in (3, 4, 7):
    tone(T.at(i), ln(i), 240, 0.018)
for i, fr in enumerate((0.15, 0.45, 0.75)):
    T.bell(T.at(4, fr), [622.3, 587.3, 554.4][i], 0.16)
T.hit(T.at(6, 0.5), 0.45)
# Handy
a = T.at(7)
while a < T.at(7, 1) - 0.1:
    b = np.arange(int(0.4 * R)) / R
    T.add(a, np.sign(np.sin(2 * np.pi * 155 * b)) * np.minimum(1, np.minimum(b, b[-1] - b) * 60), 0.12); a += 20 / 30
T.bell(T.at(8) + 0.2, 1174.7, 0.22)
T.hit(T.at(8, 0.75), 0.35)
# Tür knarrt auf
L = int(ln(9) * 0.8 * R); c = np.arange(L) / R
f0 = 210 + 80 * np.sin(2 * np.pi * 0.6 * c) + 25 * np.sin(2 * np.pi * 5 * c)
ph = np.cumsum(f0) / R
T.add(T.at(9, 0.1), low(((ph * 0.35 % 1) < 0.1) * np.sin(2 * np.pi * ph * 6), 2800) * np.sin(np.pi * c / c[-1]), 0.55)
T.swell(T.at(9, 0.72), 1.2, 0.35); T.hit(T.at(9, 0.72), 0.65)
# Rennen, dann Taste drücken (alle 9 Bilder)
T.heart(T.at(9, 0.72), T.at(11) - 0.2)
cut = round(ln(10) * 30 * 0.36) / 30
w = T.at(10)
while w < T.at(10) + cut:
    T.click(w, 0.4, 220); w += 0.23
w = T.at(10) + cut
while w < T.at(11) - 0.1:
    T.click(w, 0.4, 1500); w += 9 / 30
ding(T.at(11) + 0.05, 0.2)
T.swell(T.at(13, 0.55), 1.2, 0.35); T.hit(T.at(13, 0.55), 0.6)
tone(T.at(14), ln(14) * 0.84, 240, 0.02)
ding(T.at(14, 0.62), 0.3)
T.click(T.at(14, 0.84), 0.5, 1900); T.hit(T.at(14, 0.84), 0.6)
T.save(sys.argv[1])
