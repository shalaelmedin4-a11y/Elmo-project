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



noise(0, T.dur, 1200, 6000, 0.05, 0.5, 0.5)                      # Regen
engine(0, ln(1), 62, 62, 0.10, 0.3)
engine(T.at(2), ln(2) * 0.25, 60, 42, 0.10)
engine(T.at(3), T.at(6) - T.at(3), 62, 60, 0.09)
for k in range(4):
    T.click(T.at(5, 0.3 + k * 0.15), 0.4 + 0.12 * k, 500)
engine(T.at(6), T.at(9) - T.at(6), 44, 44, 0.09)
T.heart(T.at(6), T.at(9))
T.hit(T.at(8, 0.05), 0.7); T.swell(T.at(8, 0.05), 1, 0.3)
engine(T.at(9), ln(9) + 0.8, 46, 92, 0.12, 0.2, 1.4)
T.hit(T.at(9, 0.3), 0.4)
T.click(T.at(10, 0.5), 0.5, 1900); T.swell(T.at(10, 0.5), 0.8, 0.25)
T.bell(T.at(11, 0.6), 554.4, 0.2)
T.scrape(T.at(12, 0.2), ln(12) * 0.2, 0.25); T.hit(T.at(12, 0.6), 0.4)
T.heart(T.at(13), CUT)
T.bell(T.at(13, 0.65), 622.3, 0.18)
T.hit(T.at(14) + (CUT - T.at(14)) * 0.3, 0.6)
engine(CUT - 0.5, 1.7, 50, 70, 0.16, 0.5, 0.1)
k = np.arange(int(0.8 * R)) / R                                   # Hupe
T.add(CUT + 0.35, sum(np.sin(2 * np.pi * f * m * k) / m for f in (311, 370) for m in (1, 2, 3)) * np.minimum(1, np.minimum(k, 0.8 - k) * 30), 0.13)
T.hit(CUT + 0.35, 0.8)

# ---- Deutliche Effekte, passend zum Bild ----
def steps(a, b, period, g, f=190):
    while a < b:
        T.step(a, g, f); a += period


def squeal(when, length, f0, f1, g):                             # Quietschen: Bremse, Lenkrad
    q = np.arange(int(length * R)) / R
    ph = np.cumsum(np.linspace(f0, f1, len(q)) + 25 * np.sin(2 * np.pi * 31 * q)) / R
    T.fx(when, (np.sin(2 * np.pi * ph) + 0.4 * np.sin(4 * np.pi * ph)) * np.sin(np.pi * q / length), g)


# 2: Bremse, Tür geht auf (Bild: 12 % bis 36 %), sie steigt ein
squeal(T.at(2) - 0.35, 0.6, 1900, 1500, 0.14)
T.bus_door(T.at(2, 0.12), ln(2) * 0.24, 0.6)
steps(T.at(2, 0.42), T.at(2, 0.95), 0.73, 0.34, 170)
# 3: Schritte im Gang, dann setzt sie sich (62 %)
steps(T.at(3, 0.3), T.at(3, 0.56), 0.4, 0.3, 230)
T.sit(T.at(3, 0.6), 0.62)
# 4/5: Zettel rutscht rüber, wird aufgefaltet
T.paper(T.at(4, 0.05), ln(4) * 0.62, 0.85, 110)
T.paper(T.at(4, 0.78), 0.4, 0.8, 120)
T.paper(T.at(5) - 0.2, 0.5, 0.9, 160)
# 6/7: Tür auf, beide steigen aus, Tür zu
T.bus_door(T.at(6) - 0.3, 0.6, 0.55)
steps(T.at(6, 0.25), T.at(7) - 0.2, 0.36, 0.3, 160)
T.bus_door(T.at(7, 0.05), 0.65, 0.5)
# 8: Lenkrad dreht sich quietschend
squeal(T.at(8, 0.25), 0.7, 420, 560, 0.16); squeal(T.at(8, 0.72), 0.6, 540, 410, 0.16)
# 9: Bus fährt durch die Pfütze
q = np.arange(int(1.1 * R)) / R
T.fx(T.at(9, 0.05), T.band(1.1, 500, 6000) * np.minimum(1, q * 6) * np.exp(-q * 2.6), 0.32)
# 10: Frau verschwindet
q = np.arange(int(0.7 * R)) / R
T.fx(T.at(10, 0.5) - 0.35, T.band(0.7, 300, 3000) * np.exp(-((q - 0.35) ** 2) / 0.02), 0.4)
# 11-13: Plakate flattern
T.paper(T.at(11, 0.12), 0.5, 0.32, 40)
T.paper(T.at(13, 0.4), 0.5, 0.38, 50)
# Ende: Bus bremst hinter ihm, Tür geht auf
squeal(CUT + 0.1, 0.7, 2100, 1500, 0.22)
T.bus_door(CUT + 0.75, 0.4, 0.55)
T.save(sys.argv[1])
