#!/usr/bin/env python3
"""Geräusche passend zum Timing: Spieluhr, Kamera, Zählen, Bild drehen. Nutzung: atmo.py ziel.wav"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../tools"))
from sound import Track

T = Track("klassenfoto")
T.drone([(0, 0.22), (T.at(6), 0.26), (T.at(10), 0.36), (T.at(13), 0.42), (T.dur - 0.5, 0.45), (T.dur, 0)])
T.wind(0.14)
# Spieluhr, wird gegen Ende langsamer und schief
notes = [659.3, 622.3, 659.3, 493.9, 587.3, 523.3, 440.0, 523.3, 659.3, 440.0, 493.9, 415.3]
when, i = 0.6, 0
while when < T.at(14, 0.6):
    p = when / T.dur
    T.bell(when, notes[i % len(notes)] * (1 - 0.035 * p * (i % 3)), 0.17)
    when += (0.42 if i % 4 else 0.84) * (1 + 0.7 * p); i += 1
# Kamera-Auslöser
T.click(0.02, 0.6, 2400); T.click(0.11, 0.45, 1500)
# 25 erscheint, Kreis, Dienstag, Mittwoch
T.hit(T.at(2, 0.5 + 0.5 * 0.42), 0.35)
T.scrape(T.at(3, 0.3), (T.sc[2][1] - T.sc[2][0]) * 0.35, 0.22)
T.click(T.at(5, 0.55), 0.4, 700)
T.hit(T.at(6), 0.38); T.hit(T.at(7), 0.5)
# Bild drehen
T.scrape(T.at(8, 0.25), (T.sc[7][1] - T.sc[7][0]) * 0.4, 0.35)
T.click(T.at(8, 0.66), 0.4, 600)
T.swell(T.at(10), 1.3, 0.4); T.hit(T.at(10), 0.6)
T.heart(T.at(10), T.at(14, 0.7))
# Zählen: ein Tick pro Kind
a, b = T.at(11) + 4 / 30, T.at(11, 0.92)
for n in range(2, 25):
    T.click(a + (b - a) * (n - 1) / 23.99, 0.28, 1300 + 20 * n)
T.hit(T.at(12, 0.45), 0.4)
T.swell(T.at(13, 0.6), 1.6, 0.4); T.hit(T.at(13, 0.6), 0.6)
# Lampe flackert, geht aus
for k in (0.62, 0.66, 0.72):
    T.click(T.at(14, k), 0.5, 2000)
T.save(sys.argv[1])
