#!/usr/bin/env python3
"""Geräusche passend zum Timing: Summen im Babyfon, Haustür, Taschen, Treppe, Decke. Nutzung: atmo.py ziel.wav"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../tools"))
from sound import R, Track, low

T = Track("babyfon")
ln = lambda i: T.sc[i - 1][1] - T.sc[i - 1][0]
END = T.dur - 40 / 30                                             # ab hier hängt sie im Bild
T.drone([(0, 0.05), (T.at(3), 0.1), (T.at(4), 0.26), (T.at(5), 0.14), (T.at(6), 0.3), (T.at(8), 0.2), (T.at(9), 0.4), (T.at(11), 0.24), (T.at(14), 0.34), (END, 0.45), (T.dur - 0.3, 0.45), (T.dur, 0)])
T.wind(0.05)


def tone(length):
    return np.arange(int(length * R)) / R


# Schlaflied (Brahms), gesummt und durch den kleinen Lautsprecher
MEL = [(329.6, .5), (329.6, .5), (392, 1.4), (329.6, .5), (329.6, .5), (392, 1.4), (329.6, .5), (392, .5), (523.3, 1), (493.9, 1), (440, 1), (440, .5), (392, 1.4)]


def hum(a, b, g, beat=0.5):
    w, i = a, 0
    while w < b:
        f, n = MEL[i % len(MEL)]
        L = min(n * beat * 1.12, b - w)
        if L < 0.08:
            break
        k = tone(L)
        ph = 2 * np.pi * f * k + 0.35 * np.sin(2 * np.pi * 5.3 * k)
        x = np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.28 * np.sin(3 * ph) + 0.1 * np.sin(4 * ph)
        T.fx(w, x * np.minimum(1, np.minimum(k * 14, (L - k) * 14)), g)
        w += n * beat; i += 1


def hiss(a, b, g):
    x = T.band(b - a, 1200, 5000)
    k = np.arange(len(x)) / R
    T.fx(a, x * np.minimum(1, np.minimum(k, k[-1] - k) * 40), g)


def creak(when, length, g, f0=170, f1=300):
    k = tone(length)
    ph = np.cumsum(f0 + (f1 - f0) * k / length + 40 * np.sin(2 * np.pi * 6 * k)) / R
    x = low(((ph * 0.4 % 1) < 0.12) * np.sin(2 * np.pi * ph * 5), 3400)
    T.fx(when, x * np.sin(np.pi * k / length) ** 0.6, g)


def beep(when, f=1250, g=0.2):
    k = tone(0.12); T.fx(when, np.sin(2 * np.pi * f * k) * np.minimum(1, np.minimum(k, 0.12 - k) * 200), g)


# 1: Spielklötze, 2: Babyfon an
T.step(T.at(1, 0.2), 0.3, 620); T.step(T.at(1, 0.36), 0.3, 740); T.step(T.at(1, 0.7), 0.26, 680)
for i, f in enumerate((1318, 1047, 1175, 988)):                   # Mobile über dem Bett
    T.bell(T.at(2, 0.08 + i * 0.12), f, 0.12)
beep(T.at(2, 0.72)); beep(T.at(2, 0.72) + 0.18, 1560)
# 3/4: Rauschen, dann Summen
hiss(T.at(3, 0.2), T.at(3, 0.34), 0.3)
hum(T.at(3, 0.3), T.at(5) - 0.1, 0.18)
T.hit(T.at(4, 0.4), 0.45)
T.bell(T.at(5, 0.22), 880, 0.14)
# 6: Schlüssel, Schloss, Tür knarrt auf
for i in range(5):
    k = tone(0.09); T.fx(T.at(6) - 0.1 + i * 0.07, sum(np.sin(2 * np.pi * f * k) for f in (3100 + 210 * i, 4700, 6200)) * np.exp(-k * 60), 0.5)
T.thump(T.at(6, 0.22), 0.5, 160)
creak(T.at(6, 0.27), ln(6) * 0.5, 0.6)
# 7: Schritte, Taschen auf den Boden
for i in range(3):
    T.step(T.at(7, 0.05) + i * 0.38, 0.32, 180)
T.paper(T.at(7, 0.48), 0.5, 0.6, 110)
T.thump(T.at(7, 0.72), 0.7, 80); T.thump(T.at(7, 0.72) + 0.11, 0.5, 95)
# 8: Singen bricht ab
hum(T.at(8), T.at(8, 0.42), 0.2, 0.42)
hiss(T.at(8, 0.42), T.at(8, 0.42) + 0.35, 0.5); T.thump(T.at(8, 0.42), 0.4, 70)
# 9: Rauschen, Flüstern
hiss(T.at(9), T.at(9, 0.34), 0.22); T.hit(T.at(9, 0.32), 0.7)
hiss(T.at(9, 0.97), T.at(9, 0.97) + 0.2, 0.3)
# 10: beide rennen die Treppe hoch
w = T.at(10)
while w < T.at(11) - 0.1:
    T.step(w, 0.65, 150); T.step(w + 0.09, 0.45, 200); w += 0.24
T.heart(T.at(10), END)
# 11: Zimmertür
creak(T.at(11) - 0.05, 0.8, 0.5, 220, 360)
for i, f in enumerate((1318, 1047, 1175)):
    T.bell(T.at(11, 0.5 + i * 0.13), f * 0.94, 0.12)
# 12: Gitterbett wackelt mit
w = T.at(12, 0.1)
while w < T.at(12, 0.95):
    T.step(w, 0.2, 420); w += 0.524
# 13/14: über uns knarrt und kratzt es
creak(T.at(13, 0.55), 0.6, 0.35, 120, 160)
creak(T.at(14) + (END - T.at(14)) * 0.5, 0.7, 0.4, 110, 150)
k = tone(0.5); T.fx(END - 0.55, T.band(0.5, 900, 5000) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 15 * k))) * np.sin(np.pi * k / 0.5), 0.35)
T.hit(END + 0.1, 0.9); T.swell(T.dur - 0.17, 0.9, 0.6)
T.save(sys.argv[1])
