"""Fassung 2: Musik erzählt jede Szene mit. Leitmotiv = Schlaflied der Zwillinge, zwei Stimmen (du = zweite Stimme)."""
from types import SimpleNamespace
import numpy as np
import music as M
from sound import R, low

LULL = (67, 71, 74, 72, 71, 67, 69, 62)            # hell (Dur)
DARK = (67, 70, 74, 72, 70, 67, 68, 61)            # dasselbe, vergiftet


def musik2(T, at, ln, hit):
    o = np.zeros(len(T.t))

    def pad(a, b, notes, g, bright=900, fade=0.5, rise=0, trem=0, seed=1):
        """Streicherfläche nur von a bis b; rise = Halbtöne Anstieg, trem = Zittern in Hz"""
        k = np.arange(int((b - a) * R)) / R
        U = SimpleNamespace(t=k, env=lambda p: np.interp(k, [q[0] for q in p], [q[1] for q in p]))
        x = M.strings(U, notes, [(0, 0), (b - a, rise)], [(0, 0), (fade, 1), (max(b - a - fade, fade + 0.01), 1), (b - a, 0)], bright, seed)
        if trem:
            x *= 0.45 + 0.55 * np.sin(np.pi * trem * k) ** 2
        i = int(a * R)
        x = x[: len(o) - i]
        o[i : i + len(x)] += x * g

    def kal(when, m, g, d=0.0):
        """Daumenklavier (Kalimba): kurzer Holzklopfer, runder Ton"""
        k = np.arange(int(1.5 * R)) / R
        f = M.hz(m + d)
        x = np.sin(2 * np.pi * f * k) * np.exp(-k * 4) + 0.3 * np.sin(2 * np.pi * 2.01 * f * k) * np.exp(-k * 7) + 0.22 * np.sin(2 * np.pi * 5.4 * f * k) * np.exp(-k * 28) + 0.3 * np.sin(2 * np.pi * 190 * k) * np.exp(-k * 60)
        i = int(when * R)
        x = x[: max(len(o) - i, 0)]
        o[i : i + len(x)] += x * g

    def drum(when, g, f=95):
        k = np.arange(int(0.5 * R)) / R
        x = np.sin(2 * np.pi * np.cumsum(f * (1 + 0.9 * np.exp(-k * 40))) / R) * np.exp(-k * 9) + 0.35 * np.sin(2 * np.pi * f * 2.3 * k) * np.exp(-k * 18) + 0.3 * T.band(0.5, 500, 3000)[: len(k)] * np.exp(-k * 60)
        i = int(when * R)
        x = x[: max(len(o) - i, 0)]
        o[i : i + len(x)] += x * g

    def tune(play, a, b, g, beat, mel=LULL, shift=0, twin=True, d=0.0, drag=0.0, sink=0.0):
        """drag: wird langsamer; sink: rutscht je Ton tiefer; twin: zweite Stimme antwortet"""
        w, i = a, 0
        while w < b - 0.15:
            play(w, mel[i % 8] + shift, g, d - sink * i)
            if twin and w + beat / 2 < b - 0.1:
                play(w + beat / 2, mel[i % 8] + 12 + shift, g * 0.55, d - sink * i)
            w += beat * (1 + drag * i); i += 1

    pno = lambda w, m, g, d=0.0: M.piano(o, w, m, g, d)
    sub = lambda a, b, g, n=31: pad(a, b, (n, n + 12, n + 19), g, 420, min(0.4, (b - a) / 3), seed=9)

    # 1 Neugier: Zupftöne im Takt des Glücksrads, werden langsamer wie die Kugel
    prev = None
    for n in range(int(ln(1) * 200)):
        q = int(560 * (1 - n / 200 / ln(1)) ** 2.2 / 42)
        if q != prev:
            kal(n / 200, 62 + (q * 5) % 12, 0.3); prev = q
    M.riser(o, at(2) - 0.16, min(1.3, at(2) - 0.2), 0.5)
    # 2 Schlag, dann fragende Töne über tiefem Bass
    M.boom(o, at(2), 0.85, 31); sub(at(2), at(3), 0.8)
    for n, x in enumerate((67, 74, 73)):
        kal(at(2, 0.45) + n * 0.42, x, 0.34)
    # 3-5 Kindheit: warm, zwei Stimmen spielen fröhlich zusammen
    pad(at(3), at(5), (55, 59, 62), 0.4, 700, 0.6)
    tune(kal, at(3) + 0.05, at(5), 0.4, 0.42)
    pad(at(5), at(6), (55, 60, 64), 0.36, 700, 0.4)
    tune(kal, at(5), at(6, 0.1), 0.4, 0.36, shift=5)
    # 6 "nie leer": dieselbe Melodie leiert aus und rutscht ab, die zweite Stimme fehlt
    tune(kal, at(6, 0.12), at(7) - 0.1, 0.4, 0.34, DARK, twin=False, drag=0.16, sink=0.35)
    pad(at(6, 0.35), at(7), (67, 68, 73), 0.55, 1700, 0.5, 1.5, seed=3)
    # 7 Nacht: hohe Spieluhr, ganz sachte
    pad(at(7) - 0.2, at(8, 0.46), (43, 55, 62), 0.5, 500, 0.4)
    tune(pno, at(7), at(8, 0.42), 0.15, 0.5, DARK, 12, False)
    # 8 du antwortest nicht: Stille, nur ein einzelner hoher Ton
    pad(at(8, 0.72), at(9), (91, 92), 0.2, 3600, 0.25, seed=4)
    # 9 er wird älter: jede Altersstufe klingt höher und größer
    st = (0, 0.38, 0.68, 1)
    for n in range(3):
        a, b = at(9, st[n]), at(9, st[n + 1])
        s = (0, 4, 7)[n]
        pad(a, b + 0.1, (55 + s, 59 + s, 62 + s), 0.32 + 0.1 * n, 700 + 300 * n, 0.12)
        for i, x in enumerate((55, 59, 62, 67, 71)):
            if a + i * 0.13 < b:
                kal(a + i * 0.13, x + s, 0.34 + 0.04 * n)
        drum(a, 0.5 + 0.1 * n, 92)
    # 10 "Nur du nicht": die Melodie hängt auf EINEM Ton fest, der Boden sinkt weg
    w = at(10)
    while w < at(11) - 0.1:
        kal(w, 67, 0.42); w += 0.235
    pad(at(10), at(11), (43, 50, 56), 0.65, 800, 0.3, -3, seed=5)
    # 11 Markt: Trommeln; reißen ab, als alle starren, Streicher zittern
    stop = at(11, 0.35)
    w, i = at(11), 0
    while w < stop - 0.02:
        drum(w, 0.7 if i % 4 == 0 else 0.42, 90 if i % 4 == 0 else (165, 140, 190)[i % 3]); w += 0.115; i += 1
    M.boom(o, stop, 0.4, 31)
    pad(stop, at(12) + 0.1, (62, 63, 68, 69, 74), 0.8, 2100, 0.08, 1, 13, seed=6)
    # 12 zum Spiegel: Herzschlag-Trommel wird schneller, alles steigt
    w = at(12)
    while w < hit - 0.35:
        p = (w - at(12)) / (hit - at(12))
        drum(w, 0.45 + 0.35 * p, 66); drum(w + 0.13, 0.3 + 0.25 * p, 60); w += 0.74 - 0.42 * p
    pad(at(12), hit - 0.16, (55, 56, 61, 67, 68), 0.95, 1900, 0.6, 7, seed=7)
    M.riser(o, hit - 0.16, 1.9, 0.75)
    # 13 Holz: Schlag, danach das Schlaflied zerbrochen
    M.boom(o, hit, 1.0, 29)
    pad(hit, at(14), (61, 62, 73), 0.45, 1500, 0.1, -1.5, seed=8)
    for n, x in enumerate((74, 73, 67)):
        kal(hit + 0.45 + n * 0.3, x, 0.3, -0.3 * n)
    # 14 traurig: Klavier allein, die zweite Stimme fehlt
    pad(at(14), at(15), (43, 55, 58, 62), 0.5, 650, 0.4)
    tune(pno, at(14) + 0.05, at(15), 0.32, 0.56, (67, 70, 69, 62, 67, 65, 63, 62), 0, False)
    # 15 Schnitzen im Takt der Schläge (14 Bilder), dann kommt die Seele: die zweite Stimme ist wieder da
    w, i = at(15), 0
    while w < at(15, 0.5) - 0.1:
        kal(w, (55, 62, 58, 62)[i % 4], 0.42); kal(w + 14 / 60, 67, 0.24); w += 14 / 30; i += 1
    pad(at(15, 0.45), at(16) + 0.2, (55, 59, 62, 67, 74), 0.6, 1300, 0.7)
    for n in range(9):
        kal(at(15, 0.5) + n * 0.11, (67, 71, 74, 79)[n % 4] + 12 * (n // 4), 0.22)
    # 16 Glück hell / Unglück: Donner, Trommeln, Halbtöne
    bad = at(16, 0.46)
    pad(at(16), bad, (55, 59, 62), 0.4, 900, 0.2)
    tune(kal, at(16), bad - 0.1, 0.4, 0.3)
    M.boom(o, bad, 0.75, 30)
    pad(bad, at(17), (54, 55, 60, 61, 66), 0.85, 1500, 0.1, 1, 9, seed=10)
    w = bad + 0.3
    while w < at(17) - 0.2:
        drum(w, 0.6, 58); drum(w + 0.2, 0.4, 72); w += 0.55
    # 17 Kofi ist alt: das Lied warm, tief und langsam
    pad(at(17), at(18), (43, 50, 55, 59), 0.5, 600, 0.4)
    tune(pno, at(17) + 0.05, at(18), 0.32, 0.5, LULL, -12)
    # 18 er kommt nicht: das Lied fängt an und bricht mitten im Satz ab
    for n, x in enumerate((67, 71, 74)):
        pno(at(18) + 0.1 + n * 0.42, x, 0.3, -0.08)
    pad(at(18, 0.62), at(19, 0.55), (43, 44), 0.5, 500, 0.5, seed=12)
    # 19 warten: fast nichts. Hunger: Schlag, Streicher krallen sich hoch
    kal(at(19, 0.3), 67, 0.22)
    M.boom(o, at(19, 0.52), 0.9, 29)
    pad(at(19, 0.52), at(20) - 0.16, (56, 57, 62, 68, 69), 1.0, 2300, 0.12, 5, 11, seed=13)
    # 20 geheimnisvoll, ernst
    M.boom(o, at(20), 0.45, 31)
    pad(at(20), at(21), (43, 50, 55, 57, 62), 0.55, 800, 0.35)
    for n in range(int(ln(20) / 0.62)):
        kal(at(20) + 0.3 + n * 0.62, (62, 69, 67, 74, 69, 67)[n % 6], 0.24)
    # 21 Liebe: beide Stimmen wieder vereint
    pad(at(21) - 0.1, at(22) + 0.1, (43, 55, 59, 62, 67), 0.5, 900, 0.5)
    tune(kal, at(21), at(22) - 0.1, 0.36, 0.48)
    tune(pno, at(21), at(22) - 0.1, 0.2, 0.48, LULL, -12, False)
    # 22 Schluss: ein letzter falscher Ton bleibt stehen
    pad(at(22), T.dur, (55, 56, 62, 68), 0.6, 1400, 0.4, seed=14); sub(at(22), T.dur, 0.6)
    tune(kal, at(22) + 0.1, at(22, 0.55), 0.3, 0.36, DARK, 0, False)
    kal(at(22, 0.72), 61, 0.45); M.boom(o, at(22, 0.72), 0.45, 30)

    o = M.hall(low(o, 9000), 2.2, 0.3)
    for a, b in ((at(2) - 0.16, at(2)), (stop - 0.03, stop), (hit - 0.16, hit), (at(8, 0.47), at(8, 0.7)), (at(20) - 0.14, at(20))):
        M.gap(o, a, b)
    return o
