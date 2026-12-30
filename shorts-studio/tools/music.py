"""Selbst erzeugte Gruselmusik (kein fremdes Material): schräge Streicher, die langsam rutschen, Bass, verstimmtes Klavier, tiefe Schläge."""
import numpy as np
from sound import R, low


def hz(m):
    return 440 * 2 ** ((m - 69) / 12)


def hall(x, sec=2.6, wet=0.35, seed=3):
    """Halliger Raum: Faltung mit abklingendem Rauschen"""
    n = int(sec * R)
    k = np.arange(n) / R
    ir = low(np.random.default_rng(seed).standard_normal(n), 3200) * np.exp(-k * 6.9 / sec)
    ir /= np.sqrt((ir ** 2).sum())
    m = 1 << int(np.ceil(np.log2(len(x) + n)))
    return x + wet * np.fft.irfft(np.fft.rfft(x, m) * np.fft.rfft(ir, m), m)[: len(x)]


def saw(ph, f, top=3000):
    """Obertonreich, ohne Spiegelfrequenzen"""
    return sum(np.sin(2 * np.pi * h * ph) / h for h in range(1, int(max(2, min(14, top / f)))))


def strings(T, notes, glide, vol, bright=1500, seed=11):
    """Streicher-Cluster. glide/vol: [(Zeit, Halbtöne)], [(Zeit, Lautstärke)]"""
    r = np.random.default_rng(seed)
    t = T.t
    g = T.env(glide)
    o = np.zeros(len(t))
    for n in notes:
        for _ in range(2):  # zwei leicht verstimmte Spieler je Ton
            w = r.uniform(0.05, 0.13)
            cent = r.uniform(-0.16, 0.16) + 0.22 * np.sin(2 * np.pi * w * t + r.uniform(0, 6)) + 0.09 * np.sin(2 * np.pi * r.uniform(4.6, 5.8) * t + r.uniform(0, 6))
            f = hz(n + g + cent)
            swell = 0.62 + 0.38 * np.sin(2 * np.pi * r.uniform(0.07, 0.17) * t + r.uniform(0, 6))
            o += saw(np.cumsum(f) / R, hz(n)) * swell
    o = low(o, bright)
    return o / (np.sqrt((o ** 2).mean()) * 4) * T.env(vol)


def bass(T, glide, vol, note=32):
    """Tiefer Puls; Obertöne machen ihn auch am Handy hörbar"""
    ph = np.cumsum(hz(note + T.env(glide))) / R
    beat = 0.6 + 0.4 * np.sin(2 * np.pi * 0.42 * T.t) ** 2
    x = np.sin(2 * np.pi * ph) + 0.55 * np.sin(4 * np.pi * ph) + 0.6 * np.sin(6 * np.pi * ph + 0.8 * np.sin(2 * np.pi * 0.3 * T.t)) + 0.28 * np.sin(8 * np.pi * ph)
    return x * beat * 0.4 * T.env(vol)


def piano(o, when, m, g, detune=0.0, length=2.6):
    k = np.arange(int(length * R)) / R
    f = hz(m + detune)
    x = sum(np.sin(2 * np.pi * f * h * (1 + 0.0006 * h * h) * k) * a * np.exp(-k * (1.3 + 0.9 * h)) for h, a in ((1, 1), (2, 0.55), (3, 0.3), (4, 0.18), (5, 0.1)))
    x = x + 0.7 * sum(np.sin(2 * np.pi * f * 2 ** (0.17 / 12) * h * k) * a * np.exp(-k * (1.3 + 0.9 * h)) for h, a in ((1, 0.8), (2, 0.4)))
    i = int(when * R)
    x = x[: max(len(o) - i, 0)] * np.minimum(1, np.arange(max(0, min(len(x), len(o) - i))) / R * 300)
    o[i : i + len(x)] += x * g


def boom(o, when, g, note=32):
    """Tiefer Blechschlag: rutscht nach unten, klingt lange aus"""
    k = np.arange(int(3.4 * R)) / R
    b = 3.5 * np.exp(-k * 5)
    x = sum(saw(np.cumsum(hz(note + n + b + d)) / R, hz(note + n), 1600) * a for n, a in ((0, 1), (12, 0.9), (18, 0.55), (24, 0.5), (25, 0.45)) for d in (-0.13, 0.11))
    x = low(x, 900) * np.exp(-k * 1.25) * np.minimum(1, k * 90)
    x = np.tanh(x / np.abs(x).max() * 2.2)
    i = int(when * R)
    x = x[: max(len(o) - i, 0)]
    o[i : i + len(x)] += x * g


def riser(o, end, length, g, seed=5):
    """Rauschen und Streicher ziehen hoch, brechen bei end ab"""
    n = int(length * R)
    k = np.arange(n) / R
    u = k / length
    r = np.random.default_rng(seed)
    x = 0.5 * low(r.standard_normal(n), 2600) + sum(saw(np.cumsum(hz(m + 9 * u ** 2)) / R, hz(m), 3000) for m in (56, 57, 62, 63)) * 0.18
    i = max(int(end * R) - n, 0)
    x = (x * u ** 2.4 * np.minimum(1, (length - k) * 200))[: len(o) - i]
    o[i : i + len(x)] += x * g


def gap(o, a, b):
    """Echte Stille von a bis b (kurz aus- und eingeblendet)"""
    i, j = int(a * R), min(int(b * R), len(o))
    e = min(int(0.03 * R), (j - i) // 2)
    w = np.zeros(j - i)
    w[:e] = np.linspace(1, 0, e)
    w[-e:] = np.linspace(0, 1, e)
    o[i:j] *= w
