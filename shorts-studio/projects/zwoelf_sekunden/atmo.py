#!/usr/bin/env python3
"""Geräusche passend zum Timing: Atmen, Schritte, knarrende siebte Stufe, Aufnahme. Nutzung: atmo.py ziel.wav"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../tools"))
from sound import R, Track, low

T = Track("zwoelf_sekunden")
rng = np.random.default_rng(7)
ln = lambda i: T.sc[i - 1][1] - T.sc[i - 1][0]
T.drone([(0, 0.16), (T.at(4), 0.28), (T.at(5) - 0.1, 0.28), (T.at(5) + 0.1, 0.05), (T.at(6), 0.3), (T.at(9), 0.2), (T.at(10), 0.3), (T.at(14), 0.42), (T.dur - 0.3, 0.45), (T.dur, 0)])
T.wind(0.08)


def creak(when, g=0.6, length=0.55):
    """Holzstufe: kurzes, stockendes Knarren"""
    k = np.arange(int(length * R)) / R
    ph = np.cumsum(170 + 130 * k / length + 40 * np.sin(2 * np.pi * 7 * k)) / R
    x = low(((ph * 0.4 % 1) < 0.12) * np.sin(2 * np.pi * ph * 5), 3200)
    T.add(when, x * np.sin(np.pi * k / length) ** 0.6, g)


def breath(start, end, g, period=2.1):
    """ein, aus, ein, aus"""
    a, inn = start, True
    while a < end - 0.4:
        n = int(min(period / 2 * 0.85, end - a) * R)
        x = rng.standard_normal(n)
        x = low(x, 2600 if inn else 1500) - low(x, 350)
        T.add(a, x * np.sin(np.pi * np.arange(n) / n) ** 1.5, g)
        a += period / 2; inn = not inn


# 1: Handy brummt nach 42 % der Szene
a = T.at(1, 0.42)
b = np.arange(int(0.45 * R)) / R
for t0 in (T.at(1, 0.14), a):
    T.add(t0, np.sign(np.sin(2 * np.pi * 155 * b)) * np.minimum(1, np.minimum(b, b[-1] - b) * 60), 0.12)
T.bell(a + 0.2, 1174.7, 0.22)
# 2: Sekunden zählen hoch
for n in range(1, 13):
    T.click(T.at(2) + 0.07 + (ln(2) * 0.55 - 0.07) * n / 12.01, 0.35, 1300)
T.hit(T.at(2, 0.56), 0.35)
breath(T.at(3), T.at(4), 0.55)
# 4: vier langsame Schritte
for n in range(4):
    T.click(T.at(4) + ln(4) * (n + 0.75) / 4, 0.55, 150)
# 5: tagsüber, vier flotte Schritte, dann knarrt es
for n in range(3):
    T.click(T.at(5) + ln(5) * 0.62 * (n + 0.75) / 4, 0.3, 260)
creak(T.at(5, 0.6), 0.55)
# 6: Stelle in der Nachricht (Spur läuft 0.35 -> 0.9, Ausschlag bei 0.7)
k = T.at(6, 0.85 * 0.35 / 0.55)
creak(k, 0.7); T.hit(k, 0.5)
T.swell(T.at(8, 0.3), 1.2, 0.35); T.hit(T.at(8, 0.3), 0.65); T.bell(T.at(8, 0.32), 554.4, 0.2)
T.click(T.at(9, 0.45), 0.4, 1700); T.click(T.at(9, 0.68), 0.7, 700)
T.heart(T.at(10), T.at(14, 0.9))
# 11: letzte zwei Schritte, dann die siebte Stufe
T.click(T.at(11, 0.16), 0.6, 150)
creak(T.at(11, 0.4), 0.8, 0.8); T.hit(T.at(11, 0.62), 0.5)
breath(T.at(12), T.at(13), 0.4, 1.5)
for i in (13, 14):
    n = T.at(i)
    while n < min(T.at(i, 1), T.dur - 26 / 30):
        T.click(n, 0.25, 1500); n += 0.8
end = T.dur - 26 / 30
T.scrape(end - 0.4, 0.4, 0.4); T.hit(end, 0.9); T.swell(end, 0.7, 0.4)
T.save(sys.argv[1])
