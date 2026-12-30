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
        self.fxo = np.zeros(len(self.t))  # deutliche Effekte: eigene Spur, wird unter der Stimme nicht leiser
        self.rng = np.random.default_rng(seed)

    def at(self, scene, frac=0.0):
        """Zeitpunkt in Szene (ab 1), frac 0..1"""
        a, b = self.sc[scene - 1]
        return a + (b - a) * frac

    def add(self, when, x, g):
        i = int(when * R)
        x = x[: max(len(self.out) - i, 0)]
        self.out[i : i + len(x)] += x * g

    def fx(self, when, x, g):
        """Effekt mit fester Spitze g (0..1) auf die laute Effektspur"""
        i = int(max(when, 0) * R)
        x = x[: max(len(self.fxo) - i, 0)]
        if len(x):
            self.fxo[i : i + len(x)] += x / (np.abs(x).max() + 1e-9) * g

    def band(self, length, lo, hi):
        n = self.rng.standard_normal(int(length * R))
        return low(n, hi) - low(n, lo)

    def thump(self, when, g, f=85):
        k = np.arange(int(0.22 * R)) / R
        x = np.sin(2 * np.pi * f * k) * np.exp(-k * 22) + 0.7 * np.sin(2 * np.pi * f * 4.3 * k) * np.exp(-k * 45) + 0.25 * self.band(0.22, 300, 2500) * np.exp(-k * 60)
        self.fx(when, x, g)

    def step(self, when, g=0.3, f=190):
        k = np.arange(int(0.14 * R)) / R
        self.fx(when, np.sin(2 * np.pi * f * k) * np.exp(-k * 45) + 0.5 * self.band(0.14, 700, 4500) * np.exp(-k * 50), g)

    def bus_door(self, when, length=0.8, g=0.6):
        """Druckluft zischt, Falttür rattert, rastet am Ende ein"""
        k = np.arange(int((length + 0.3) * R)) / R
        air = self.band(length + 0.3, 1500, 8500) * (np.exp(-k * 5) + 0.45 * np.exp(-((k - length * 0.75) ** 2) / 0.012)) * np.minimum(1, k * 80)
        self.fx(when, air, g)
        q = np.arange(int(length * R)) / R
        self.fx(when + 0.05, self.band(length, 150, 1100) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 17 * q))) * np.sin(np.pi * q / length), g * 0.6)
        self.thump(when + length, g * 1.1, 95)

    def sit(self, when, g=0.55):
        """Polster gibt nach, Stoff raschelt, Feder quietscht kurz"""
        self.thump(when, g, 75)
        k = np.arange(int(0.5 * R)) / R
        self.fx(when, self.band(0.5, 250, 1700) * np.minimum(1, k * 40) * np.exp(-k * 7), g * 0.8)
        q = np.arange(int(0.32 * R)) / R
        ph = np.cumsum(620 - 700 * q + 40 * np.sin(2 * np.pi * 19 * q)) / R
        self.fx(when + 0.1, (np.sin(2 * np.pi * ph) + 0.5 * np.sin(4 * np.pi * ph)) * np.sin(np.pi * q / 0.32), g * 0.3)

    def paper(self, when, length=0.6, g=0.5, density=45):
        """Papier: viele kleine Knisterer über leisem Rascheln"""
        n = int(length * R)
        e = np.zeros(n)
        for p in self.rng.integers(0, n, int(length * density)):
            m = min(n - p, int(0.03 * R))
            e[p : p + m] += self.rng.random() ** 2 * np.exp(-np.arange(m) / R * 160)
        k = np.arange(n) / R
        self.fx(when, self.band(length, 1400, 9500) * (e + 0.1) * np.minimum(1, np.minimum(k, length - k) * 25), g)

    def creak(self, when, length, g, f0=170, f1=300):
        """Holz knarrt: Tür, Stufe, Schrank"""
        k = np.arange(int(length * R)) / R
        ph = np.cumsum(f0 + (f1 - f0) * k / length + 40 * np.sin(2 * np.pi * 6 * k)) / R
        x = low(((ph * 0.4 % 1) < 0.12) * np.sin(2 * np.pi * ph * 5), 3400)
        self.fx(when, x * np.sin(np.pi * k / length) ** 0.6, g)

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

    def save(self, path, peak=0.8):
        if np.abs(self.fxo).max() > 0:
            self._write(path[:-4] + "_fx.wav", np.clip(self.fxo, -0.95, 0.95))
        o = self.out
        o[-int(0.3 * R) :] *= np.linspace(1, 0, int(0.3 * R))
        o = np.tanh(o * 0.9)
        o *= peak / np.abs(o).max()
        self._write(path, o)

    @staticmethod
    def _write(path, o):
        with wave.open(path, "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(R)
            w.writeframes((o * 32767).astype("<i2").tobytes())
