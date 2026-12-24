#!/usr/bin/env python3
"""Erzeugt die Gruselkulisse passend zum Timing (Dröhnen, Wind, Herzschlag, Handy, Tür). Nutzung: atmo.py ziel.wav"""
import json, os, sys, wave
import numpy as np

R = 48000
here = os.path.dirname(os.path.abspath(__file__))
T = json.load(open(os.path.join(here, "../../remotion/src/timing/licht_2347.json")))
sc = [(s["start"], s["end"]) for s in T["scenes"]]
n = int(T["duration"] * R)
t = np.arange(n) / R
rng = np.random.default_rng(7)


def low(x, hz):
    """Tiefpass über FFT"""
    F = np.fft.rfft(x)
    fr = np.fft.rfftfreq(len(x), 1 / R)
    return np.fft.irfft(F / (1 + (fr / hz) ** 4), len(x))


def env(points):
    return np.interp(t, [p[0] for p in points], [p[1] for p in points])


out = np.zeros(n)


def add(at, x, g):
    i = int(at * R)
    x = x[: max(n - i, 0)]
    out[i : i + len(x)] += x * g


# Grundton + Wind; tagsüber (Szene 3) fast still, ab Szene 9 stärker
drone = sum(np.sin(2 * np.pi * f * t + 0.6 * np.sin(2 * np.pi * w * t)) for f, w in [(55, 0.11), (58.3, 0.07), (110.7, 0.13), (164, 0.05)]) / 4
day0, day1 = sc[2]
lvl = env([(0, 0.2), (day0 - 0.2, 0.28), (day0 + 0.2, 0.05), (day1 - 0.2, 0.05), (day1 + 0.5, 0.2), (sc[8][0], 0.3), (sc[13][0], 0.4), (sc[13][1] - 0.4, 0.55), (T["duration"], 0)])
out += drone * lvl
noise = rng.standard_normal(n)
wind = low(noise, 420) - low(noise, 120)
wind /= np.abs(wind).max()
out += wind * (0.5 + 0.5 * np.sin(2 * np.pi * 0.13 * t)) * 0.35

# Herzschlag ab "Mein Gesicht", wird schneller
k = np.arange(int(0.28 * R)) / R
thump = np.sin(2 * np.pi * (48 * k + 6 * (1 - np.exp(-k * 25)))) * np.exp(-k * 16)
at = sc[9][0]
while at < sc[13][1] - 0.5:
    p = (at - sc[9][0]) / (sc[13][1] - sc[9][0])
    add(at, thump, 0.55 + 0.25 * p)
    add(at + 0.2, thump, 0.4 + 0.2 * p)
    at += 1.05 - 0.4 * p


def click():
    c = np.arange(int(0.05 * R)) / R
    return rng.standard_normal(len(c)) * np.exp(-c * 220)


def hit():
    h = np.arange(int(2.2 * R)) / R
    return (np.sin(2 * np.pi * 41 * h) + 0.4 * np.sin(2 * np.pi * 311 * h) + 0.35 * np.sin(2 * np.pi * 329 * h) + 0.3 * np.sin(2 * np.pi * 466 * h)) * np.exp(-h * 2.2) * np.minimum(h * 60, 1)


# Licht geht an / aus
d = lambda i: sc[i][1] - sc[i][0]
light = sc[1][0] + round(d(1) * 30 * 0.68) / 30
for a in (light + 0.27, light + 0.47, sc[4][0] + 0.27, sc[4][0] + 0.5, sc[5][0] + d(5) * 0.45):
    add(a, click(), 0.5)
# Gestalt, Augen, Gesicht, Ende
for a, g in ((sc[4][0] + d(4) * 0.45, 0.4), (sc[8][0] + d(8) * 0.55, 0.45), (sc[9][0] + d(9) * 0.55, 0.6), (sc[13][0] + d(13) * 0.42, 0.6)):
    add(a, hit(), g)
# Handy vibriert: gleiche Takte wie im Bild (30 Bilder/s)
for start, end, per, on in ((sc[10][0], sc[10][1], 20, 12), (sc[11][0], sc[11][0] + 0.8, 24, 14)):
    a = start
    while a < end - 0.1:
        b = np.arange(int(on / 30 * R)) / R
        add(a, np.sign(np.sin(2 * np.pi * 155 * b)) * np.minimum(1, np.minimum(b, b[-1] - b) * 60), 0.13)
        a += per / 30
# Tür knarrt
L = int(d(13) * 0.3 * R)
c = np.arange(L) / R
f0 = 190 + 70 * np.sin(2 * np.pi * 0.7 * c) + 25 * np.sin(2 * np.pi * 5 * c)
ph = np.cumsum(f0) / R
creak = low(((ph * 0.35 % 1) < 0.1) * np.sin(2 * np.pi * ph * 6), 2600) * np.sin(np.pi * c / c[-1])
add(sc[13][0], creak, 0.5)

out[-int(0.3 * R) :] *= np.linspace(1, 0, int(0.3 * R))
out = np.tanh(out * 0.9)
out *= 0.8 / np.abs(out).max()
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(R)
    w.writeframes((out * 32767).astype("<i2").tobytes())
