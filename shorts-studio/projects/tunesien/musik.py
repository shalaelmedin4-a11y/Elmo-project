"""Musik zu Tunesien. Leitmotiv = das gesummte Lied des Vaters (fünf Töne). Erst fremd und bedrohlich, dann erkennt man es."""
import music as M

LIED = ((50, 1), (53, 1), (55, 1.5), (57, 0.5), (55, 1), (53, 1), (50, 2))       # d f g a
GUM = (38, None, 38, 45, None, 41, 43, None)


def musik(T, at, ln, ev):
    P = M.Score(T)
    o, pad, drum, pl, fl, hum, bass = P.o, P.pad, P.drum, P.pluck, P.flute, P.hum, P.bass

    def lied(a, b, g, beat=0.5, shift=0, far=0.0, notes=LIED, stimme=hum):
        w, i = a, 0
        while w < b - 0.3:
            m, d = notes[i % len(notes)]
            L = min(d * beat * 1.06, b - w)
            stimme(w, m + shift, L, g, **({"far": far} if stimme is hum else {})); w += d * beat; i += 1

    def gumbri(a, b, g, beat=0.19, up=0):
        w, i = a, 0
        while w < b - 0.1:
            if GUM[i % 8]:
                bass(w, GUM[i % 8] + up, g * (1.15 if i % 8 == 0 else 0.9))
            w += beat; i += 1

    # 1/2 Glücksrad, Schlag, Wüstenflöte
    prev = None
    for n in range(int(ln(1) * 200)):
        q = int(560 * (1 - n / 200 / ln(1)) ** 2.2 / 42)
        if q != prev:
            pl(n / 200, (62, 65, 67, 69, 72)[q % 5], 0.32); prev = q
    M.riser(o, at(2) - 0.16, min(1.3, at(2) - 0.2), 0.5); M.boom(o, at(2), 0.85, 31)
    pad(at(2), at(3) + 0.2, (38, 45, 50), 0.8, 500, 0.2)
    lied(at(2, 0.4), at(3), 0.28, 0.4, 0, notes=((74, 1), (75, 0.5), (74, 1), (72, 2)), stimme=fl)
    # 3/4 Arbeit: müdes Zupfen; Frage verboten: alles verstummt auf einen kalten Ton
    pad(at(3), at(4), (38, 50, 57), 0.45, 600, 0.5)
    w, i = at(3), 0
    while w < at(4) - 0.1:
        pl(w, (62, 65, 62, 60, 62, 57)[i % 6], 0.34); w += 0.366; i += 1
    pad(at(4), at(5) + 0.1, (50, 51, 57), 0.7, 1100, 0.4, 1, seed=3); drum(at(4, 0.42), 0.8, 60)
    # 5 Eisen draußen: ferner Gumbri, dumpf
    pad(at(5), at(6), (38, 39, 50), 0.6, 700, 0.6, 1.5, seed=4); gumbri(at(5, 0.35), at(6), 0.3)
    # 6 Flucht: Trommeln jagen, dann Stille und Schlag
    w, i = at(6), 0
    while w < ev["er"] - 0.15:
        drum(w, 0.75 if i % 3 == 0 else 0.45, 84 if i % 3 == 0 else 150); w += 0.125; i += 1
    pad(at(6), ev["er"] - 0.15, (62, 63, 68), 0.7, 2000, 0.2, 4, 12, seed=5)
    M.boom(o, ev["er"], 0.9, 29); pad(ev["er"], at(7), (38, 44, 50), 0.8, 800, 0.05, seed=6)
    # 7 drei Bilder, drei Schläge, jedes höher
    for n, t in enumerate(ev["bild"]):
        M.boom(o, t, 0.5, 31 + n); pad(t, (ev["bild"] + [at(8)])[n + 1], (50 + n, 51 + n, 57 + n, 63 + n), 0.65 + 0.12 * n, 1400 + 350 * n, 0.06, 0, 9, seed=7 + n)
    # 8/9 Name, Tanz: Gumbri treibt, das Lied klingt tief und bedrohlich
    gumbri(at(8), at(10), 0.62); pad(at(8), at(9), (38, 50, 51), 0.6, 1100, 0.2, seed=10)
    lied(at(9) + 0.1, at(10), 0.6, 0.42, -5); pad(at(9), at(10), (62, 63), 0.35, 2400, 0.5, 2, 8, seed=11)
    # 10 Lachen hell, Schreien schrill
    gumbri(at(10), ev["kinder"], 0.5, 0.16, 5); pad(ev["kinder"], at(11), (74, 75, 80), 0.6, 3000, 0.05, 1.5, 14, seed=12)
    # 11 Nacht: das Lied von draußen, dumpf; der Rest hält den Atem an
    pad(at(11), at(12) + 0.1, (38, 39), 0.55, 450, 0.6, seed=13); lied(at(11, 0.2), at(12), 0.5, 0.5, 0, 0.9)
    # 12 Erkennen: dieselbe Melodie plötzlich warm und nah, mit Harmonie
    pad(at(12), ev["erk"] - 0.25, (50, 57), 0.4, 800, 0.4)
    lied(at(12) + 0.1, ev["erk"] - 0.25, 0.42, 0.45, 0, 0.7, ((50, 1), (53, 1), (55, 2)))
    pad(ev["erk"], at(13) + 0.2, (46, 53, 58, 62, 65), 0.75, 1000, 0.15, seed=14); lied(ev["erk"], at(13), 0.7, 0.42)
    # 13 Spalt: Herzschlag-Trommel, ein hoher Faden
    pad(at(13), at(14), (74, 75), 0.3, 2600, 0.6, 1, seed=15); pad(at(13), at(14), (38, 45), 0.5, 450, 0.4)
    w = at(13) + 0.1
    while w < at(14) - 0.25:
        drum(w, 0.6, 62); drum(w + 0.17, 0.4, 56); w += 0.82
    # 14 Maske ab: Streicher öffnen sich traurig, Flöte weint
    pad(at(14), at(15) + 0.1, (43, 50, 55, 58, 62), 0.75, 900, 0.6, seed=16)
    lied(at(14, 0.35), at(15), 0.36, 0.5, 0, notes=((74, 1), (70, 1), (69, 1), (67, 2)), stimme=fl)
    # 15 Name: drei Glockenschläge auf der Laute
    for n, t in enumerate(ev["name"]):
        drum(t, 0.7, 60); [pl(t, x, 0.4, 1.3) for x in ((50, 57), (53, 58), (50, 57, 62))[n]]
    pad(at(15), at(16), (38, 50, 53), 0.55, 700, 0.3)
    # 16 Karawane: schwerer Schritt, dunkle Flöte
    w = at(16)
    while w < at(17) - 0.1:
        drum(w, 0.75, 54); bass(w + 0.366, 39, 0.5); w += 0.733
    pad(at(16), at(17), (38, 39, 45, 51), 0.85, 1100, 0.4, 2, seed=17)
    lied(at(16, 0.3), at(17), 0.34, 0.42, -12, notes=((75, 1), (74, 1), (70, 1), (69, 3)), stimme=fl)
    # 17 Wüste: weit, Gumbri wie Schritte, sein Lied unbeirrt
    pad(at(17), at(18), (38, 50, 57, 62), 0.7, 1000, 0.4); gumbri(at(17), at(18) - 0.1, 0.45, 0.2); lied(at(17) + 0.1, at(18) - 0.1, 0.55, 0.45)
    # 18 Saadia: höchste Wärme, Lied und Flöte zusammen
    pad(at(18), at(19), (46, 53, 58, 62, 65, 70), 0.8, 1200, 0.3, seed=18)
    lied(at(18) + 0.05, at(19) - 0.1, 0.6, 0.48); lied(at(18) + 0.05, at(19) - 0.1, 0.26, 0.48, 24, stimme=fl)
    # 19 Papa! – alles steigt, bricht in leere Gasse ab
    pad(at(19), ev["leer"] - 0.1, (50, 57, 58, 65), 1.0, 2000, 0.25, 5, 10, seed=19)
    M.boom(o, ev["leer"], 0.7, 29); pad(ev["leer"] + 0.3, at(20), (38, 39), 0.5, 420, 0.5, seed=20)
    # 20 er geht weiter: das Lied wird leiser und ferner
    pad(at(20), at(21) + 0.2, (43, 50, 55, 58), 0.6, 700, 0.6, seed=21)
    w, i = at(20) + 0.1, 0
    while w < at(21) - 0.3:
        p = (w - at(20)) / ln(20)
        m, d = LIED[i % 7]
        hum(w, m, d * 0.52, 0.62 * (1 - 0.75 * p), far=p); w += d * 0.5; i += 1
    # 21 Fest: Gumbri hell und lebendig
    gumbri(at(21), at(22), 0.6, 0.17); pad(at(21), at(22), (50, 57, 62), 0.4, 900, 0.3)
    lied(at(21), at(22) - 0.1, 0.3, 0.34, 24, stimme=fl)
    # 22 Schluss: letzte zwei Töne, Halbton bleibt stehen
    pad(at(22), T.dur, (50, 51, 57), 0.6, 1300, 0.4, seed=22); hum(at(22) + 0.15, 53, 0.7, 0.5); hum(at(22) + 0.85, 51, 1.6, 0.5, far=0.4)
    M.boom(o, at(22, 0.75), 0.45, 30)

    o = M.hall(M.low(o, 9000), 2.2, 0.28)
    for a, b in ((at(2) - 0.16, at(2)), (ev["er"] - 0.15, ev["er"]), (ev["erk"] - 0.22, ev["erk"]), (ev["leer"] - 0.1, ev["leer"])):
        M.gap(o, a, b)
    return o
