#!/usr/bin/env python3
"""Zeiten schätzen, solange es noch keine Stimme gibt. Nutzung: schaetzen.py projects/<name>  (script.txt: eine Zeile = eine Szene)"""
import json, os, sys
P = sys.argv[1].rstrip("/")
L = [l.strip() for l in open(P + "/script.txt") if l.strip()]
t, W, Sc = 0.0, [], []
for l in L:
    a = t
    t += 0.03
    for w in l.split():
        d = 0.13 + 0.043 * len(w)
        W.append({"text": w, "start": round(t, 3), "end": round(t + d, 3)})
        t += d + (0.38 if w[-1] in ".:!?" else 0.2 if w[-1] == "," else 0)
    t += 0.32
    Sc.append({"start": round(a, 3), "end": round(t, 3)})
t += 0.6
Sc[-1]["end"] = round(t, 3)
json.dump([{"lines": [i], "prompt": l} for i, l in enumerate(L)], open(P + "/scenes.json", "w"), ensure_ascii=False, indent=1)
json.dump({"fps": 30, "duration": round(t, 3), "audio": None, "music": None, "words": W, "scenes": Sc}, open("remotion/src/timing/" + os.path.basename(P) + ".json", "w"), ensure_ascii=False, indent=1)
print(round(t, 1), "s,", len(L), "Szenen")
