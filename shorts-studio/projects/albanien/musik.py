"""Musik zu Albanien. Leitmotiv = Wiegenlied auf der Hirtenflöte (Mutter), Çifteli = die Brüder und die Mauer."""
import music as M

LIED = ((74, 1), (75, 0.5), (78, 1), (79, 0.5), (78, 0.5), (75, 0.5), (74, 1.4))      # d es fis g: klingt alt und fremd
TANZ = (62, 69, 70, 69, 66, 67, 66, 63)


def musik(T, at, ln, ev):
    P = M.Score(T)
    o, pad, drum, pl, fl = P.o, P.pad, P.drum, P.pluck, P.flute

    def lied(a, b, g, beat=0.6, shift=0, slide=0.0, notes=LIED):
        w, i = a, 0
        while w < b - 0.25:
            m, d = notes[i % len(notes)]
            fl(w, m + shift, min(d * beat * 1.05, b - w), g, slide); w += d * beat; i += 1

    def tanz(a, b, g, beat=0.2, up=0.0, acc=0.0):
        w, i = a, 0
        while w < b - 0.08:
            pl(w, TANZ[i % 8] + up * (w - a) / (b - a), g)
            if i % 2 == 0:
                pl(w, 50, g * 0.8, 1.8)
            if i % 8 in (0, 3, 6):                       # 3+3+2
                drum(w, g * 1.1, 88 if i % 8 == 0 else 130)
            w += beat * (1 - acc * (w - a) / (b - a)); i += 1

    # 1/2 Glücksrad, Schlag, Bergwind-Bordun
    prev = None
    for n in range(int(ln(1) * 200)):
        q = int(560 * (1 - n / 200 / ln(1)) ** 2.2 / 42)
        if q != prev:
            pl(n / 200, TANZ[q % 8], 0.32); prev = q
    M.riser(o, at(2) - 0.16, min(1.3, at(2) - 0.2), 0.5); M.boom(o, at(2), 0.85, 31)
    pad(at(2), at(3) + 0.2, (38, 50, 57), 0.8, 500, 0.2)
    lied(at(2, 0.4), at(3), 0.3, 0.42, notes=((74, 1), (75, 1), (74, 2)))
    # 3 ruhiges Leben: das Wiegenlied, ganz
    pad(at(3), at(4) + 0.1, (50, 57, 62, 66), 0.4, 700, 0.5); lied(at(3), at(4), 0.36, 0.55)
    # 4/5 Brüder bauen: Tanz auf der Laute, wird schneller und steigt mit der Mauer
    pad(at(4), at(5), (50, 57), 0.35, 600, 0.3); tanz(at(4), at(5), 0.38, 0.2)
    tanz(at(5), at(6) - 0.1, 0.42, 0.19, 5, 0.35)
    # 6 Nacht, Stille, Einsturz
    pad(at(6), ev["fall"], (50, 51), 0.55, 900, 0.25)
    M.boom(o, ev["fall"], 1.0, 28); pad(ev["fall"], at(7) + 0.2, (38, 44, 45), 0.8, 600, 0.05, -4, seed=3)
    for n in range(6):
        pl(ev["fall"] + 0.1 + n * 0.09, 69 - n * 5, 0.3)
    # 7 alter Mann: tiefe Trommel im Takt seiner Schritte, Bordun
    pad(at(7), at(8) + 0.1, (38, 50, 51, 57), 0.65, 750, 0.6, 1, seed=4)
    w = at(7) + 0.1
    while w < at(8) - 0.2:
        drum(w, 0.6, 56); w += 0.733
    lied(at(7, 0.45), at(8), 0.24, 0.5, -12, -1, ((75, 1.4), (74, 2)))
    # 8 "einen Menschen": alles hält an, dann Schlag auf das Wort
    pad(at(8), ev["mensch"] - 0.12, (50, 51, 56), 0.7, 1500, 0.3, 2, 7, seed=5)
    M.boom(o, ev["mensch"], 0.8, 29); pad(ev["mensch"], at(9) + 0.2, (62, 63, 68, 69), 0.6, 2200, 0.1, -1, 11, seed=6)
    # 9 Essen: Lied harmlos, dann Steinschläge auf der Laute, der Ton wird enger
    lied(at(9), at(9, 0.5), 0.3, 0.42)
    pad(at(9, 0.45), at(10), (50, 51, 57, 58), 0.85, 1600, 0.4, 4, seed=7)
    # 10 Schwur: drei Schläge für drei Hände, Choral
    for n, t in enumerate(ev["hand"]):
        drum(t, 0.75, 74 - 8 * n); pl(t, (50, 57, 62)[n], 0.5, 1.4)
    pad(at(10), at(11), (50, 57, 62, 66), 0.6, 900, 0.4)
    # 11 Verrat: gezupftes Schleichen, Sekunden reiben sich
    w, i = at(11), 0
    while w < at(12) - 0.1:
        pl(w, (62, 63, 60, 61)[i % 4] - 12 * (i % 2), 0.42, 5); w += 0.21; i += 1
    pad(at(11), at(12), (74, 75), 0.32, 2400, 0.4, 0, 10, seed=8)
    # 12 dein Mann: Flöte setzt an und verschluckt das Lied
    pad(at(12), at(13) + 0.1, (38, 45, 53), 0.7, 500, 0.4)
    lied(at(12) + 0.15, at(13) - 0.1, 0.3, 0.62, -12, -1.5, ((74, 1), (75, 1), (74, 2.5)))
    # 13 Ausreden: Tanz stolpert, falsch und zu fröhlich
    tanz(at(13), at(13, 0.55), 0.34, 0.2); pad(at(13, 0.55), at(14), (68, 69, 74), 0.45, 1900, 0.2, 1, 9, seed=9)
    # 14 Aufstieg: Wiegenlied über der Schritt-Trommel, alles steigt langsam
    pad(at(14), at(15), (50, 57, 62), 0.6, 1100, 0.5, 3, seed=10); lied(at(14), at(15), 0.34, 0.5)
    w = at(14)
    while w < at(15) - 0.1:
        drum(w, 0.55, 62); w += 0.733
    # 15 keiner sieht dich an: ein Ton, dann bricht es auf
    pad(at(15), ev["wein"], (74, 75), 0.35, 3000, 0.4, seed=11)
    pad(ev["wein"], at(16) + 0.1, (43, 50, 55, 58, 62), 0.75, 1100, 0.5, seed=12)
    lied(ev["wein"], at(16), 0.36, 0.52, 0, 0, ((79, 1), (78, 1), (75, 1), (74, 2)))
    # 16 Stein für Stein: jeder Stein ein Schlag, Laute und Streicher klettern
    tanz(at(16), at(17) - 0.05, 0.36, 0.25, 7, 0.45); pad(at(16), at(17), (50, 51, 57, 63), 0.95, 1700, 0.6, 7, seed=13)
    # 17 Bitte: plötzlich nur das Lied
    pad(at(17) + 0.1, at(18) + 0.2, (50, 57, 62, 66), 0.45, 700, 0.6); lied(at(17) + 0.15, at(18), 0.4, 0.62)
    # 18 Hand und Fuß: Lied im Schaukeltakt der Wiege, Laute zart
    pad(at(18), at(19), (43, 55, 58, 62), 0.55, 800, 0.4); lied(at(18), at(19) - 0.1, 0.38, 0.7)
    w, i = at(18), 0
    while w < at(19) - 0.2:
        pl(w, (55, 62, 67)[i % 3], 0.26, 1.6); w += 0.47; i += 1
    # 19 letzter Stein: anschwellen, Schlag, nichts
    pad(at(19), ev["zu"] - 0.05, (56, 57, 62, 63, 69), 1.0, 2200, 0.6, 5, 8, seed=14)
    M.riser(o, ev["zu"], min(1.5, ev["zu"] - at(19)), 0.7); M.boom(o, ev["zu"], 1.0, 27)
    # 20 die Burg steht: groß, feierlich, aber der Halbton bleibt
    pad(at(20), at(21) + 0.3, (38, 50, 57, 62, 66), 0.85, 1200, 0.3); pad(at(20, 0.4), at(21), (75, 74), 0.25, 2600, 0.6, seed=15)
    for n in range(int(ln(20) / 0.567)):
        drum(at(20) + n * 0.567, 0.65, 58)
    # 21 Kalk am Tor: Lied wie aus der Ferne, Tropfen auf der Laute
    pad(at(21), at(22), (38, 50, 57, 62), 0.45, 600, 0.8)
    lied(at(21, 0.3), at(22) - 0.1, 0.25, 0.72)
    w, i = at(21), 0
    while w < at(22) - 0.3:
        pl(w, (81, 86, 82, 78)[i % 4], 0.16, 4); w += 0.9; i += 1
    # 22 Schluss: Halbton bleibt stehen
    pad(at(22), T.dur, (50, 51, 57, 63), 0.6, 1400, 0.4, seed=16)
    lied(at(22) + 0.1, T.dur, 0.28, 0.6, 0, -1, ((74, 1), (75, 3)))
    M.boom(o, at(22, 0.75), 0.45, 30)

    o = M.hall(M.low(o, 9000), 2.4, 0.32)
    for a, b in ((at(2) - 0.16, at(2)), (ev["fall"] - 0.3, ev["fall"]), (ev["mensch"] - 0.12, ev["mensch"]), (at(17) - 0.05, at(17) + 0.1), (ev["zu"] + 0.9, at(20) - 0.02)):
        if b > a:
            M.gap(o, a, b)
    return o
