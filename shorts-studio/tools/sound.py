"""Selbst erzeugte Gruselgeräusche. Hörbar auch auf Handylautsprechern (viel Anteil über 300 Hz)."""
import json, os, wave
import numpy as np

R = 48000
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def low(x, hz):
    F = np.fft.rfft(x)
    fr = np.fft.rfftfreq(len(x), 1 / R)
    return np.fft.irfft(F / (1 + (fr / hz) ** 4), len(x))


class Track:
    def __init__(self, name, seed=7):
        T = json.load(open(os.path.join(ROOT, "remotion/src/timing", name + ".json")))
        self.sc = [(s["start"], s["end"]) for s in T["scenes"]]
        self.dur = T["duration"]
        self.t = np.arange(int(self.dur * R)) / R
        self.out = np.zeros(len(self.t))
        self.rng = np.random.default_rng(seed)

    def at(self, scene, frac=0.0):
        """Zeitpunkt in Szene (ab 1), frac 0..1"""
        a, b = self.sc[scene - 1]
        return a + (b - a) * frac

    def add(self, when, x, g):
        i = int(when * R)
        x = x[: max(len(self.out) - i, 0)]
        self.out[i : i + len(x)] += x * g

    def env(self, pts):
        return np.interp(self.t, [p[0] for p in pts], [p[1] for p in pts])

    def drone(self, pts):
        t = self.t
        fs = [(55, 0.11, 1), (110.7, 0.13, 0.9), (220.9, 0.07, 0.6), (233.4, 0.05, 0.45), (331, 0.09, 0.3), (442, 0.06, 0.16)]
        self.out += sum(a * np.sin(2 * np.pi * f * t + 1.2 * np.sin(2 * np.pi * w * t)) for f, w, a in fs) / 3.4 * self.env(pts)

    def wind(self, g):
        n = self.rng.standard_normal(len(self.t))
        w = low(n, 900) - low(n, 250)
        self.out += w / np.abs(w).max() * (0.55 + 0.45 * np.sin(2 * np.pi * 0.13 * self.t)) * g

    def bell(self, when, f, g):
        k = np.arange(int(2.6 * R)) / R
        x = sum(a * np.sin(2 * np.pi * f * m * k) * np.exp(-k * d) for m, a, d in [(1, 1, 2.0), (1.004, 0.5, 2.0), (2.76, 0.35, 5), (5.4, 0.15, 9)])
        self.add(when, x * np.minimum(k * 400, 1), g)

    def hit(self, when, g):
        k = np.arange(int(2.4 * R)) / R
        x = np.sin(2 * np.pi * 52 * k) + sum(a * np.sin(2 * np.pi * f * k) for f, a in [(311, 0.4), (329, 0.4), (466, 0.35), (622, 0.25), (698, 0.2)])
        self.add(when, x * np.exp(-k * 2) * np.minimum(k * 60, 1), g)

    def swell(self, end, length, g):
        k = np.arange(int(length * R)) / R
        n = self.rng.standard_normal(len(k))
        n = low(n, 2500) - low(n, 500)
        self.add(max(end - length, 0), n / np.abs(n).max() * (k / length) ** 3, g)

    def click(self, when, g, f=1800):
        k = np.arange(int(0.06 * R)) / R
        self.add(when, (0.5 * self.rng.standard_normal(len(k)) + np.sin(2 * np.pi * f * k)) * np.exp(-k * 130), g)

    def scrape(self, when, length, g):
        k = np.arange(int(length * R)) / R
        n = self.rng.standard_normal(len(k)) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 23 * k)))
        n = low(n, 1800) - low(n, 400)
        self.add(when, n / np.abs(n).max() * np.sin(np.pi * k / length), g)

    def heart(self, a, b):
        k = np.arange(int(0.28 * R)) / R
        x = (np.sin(2 * np.pi * 58 * k) + 0.45 * np.sin(2 * np.pi * 116 * k) + 0.25 * np.sin(2 * np.pi * 174 * k)) * np.exp(-k * 16)
        w = a
        while w < b:
            p = (w - a) / (b - a)
            self.add(w, x, 0.45 + 0.2 * p)
            self.add(w + 0.2, x, 0.32 + 0.15 * p)
            w += 1.05 - 0.4 * p

    def save(self, path):
        o = self.out
        o[-int(0.3 * R) :] *= np.linspace(1, 0, int(0.3 * R))
        o = np.tanh(o * 0.9)
        o *= 0.8 / np.abs(o).max()
        with wave.open(path, "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(R)
            w.writeframes((o * 32767).astype("<i2").tobytes())
