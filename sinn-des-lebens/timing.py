"""script.json -> timing.json. Ohne Stimme: geschätztes Sprechtempo."""
import json
S = json.load(open("script.json"))
FLY = 4.2                       # Dauer eines Flugs (raus, drehen, rein)
LEAD = 2.7                      # so lange nach Abflug beginnt der nächste Satz
HOLD = {"intro": .5, "space": .5, "hill": 2.6}
GAP = {"space": .9, "hill": .7}
segs, words, lines, t, cur = [], [], [], .35, None
for L in S:
    if L["seg"] != cur:
        if cur:
            t += HOLD.get(cur, .7)
            segs[-1]["end"] = round(t, 3)
            fly = {"space": 3.4}.get(L["seg"], FLY)
            segs.append(dict(id=L["seg"], fly=round(t, 3), start=round(t + fly, 3)))
            t += {"space": 2.2}.get(L["seg"], LEAD)
        else:
            segs.append(dict(id=L["seg"], fly=0, start=0))
        cur = L["seg"]
    a = t
    for w in L["text"].split():
        d = .17 + .047 * len(w)
        words.append([w, round(t, 3), round(t + d, 3)])
        t += d
        if w[-1] in ",.?": t += .22
    lines.append(dict(text=L["text"], seg=cur, a=round(a, 3), b=round(t, 3)))
    t += GAP.get(cur, .35)
t += HOLD.get(cur, 1)
segs[-1]["end"] = round(t, 3)
json.dump(dict(dur=round(t, 3), segs=segs, lines=lines, words=words), open("timing.json", "w"), ensure_ascii=False, indent=1)
print(t); [print(s) for s in segs]
