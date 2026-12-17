# props.py: story-timed extras for "Kafa leş". Run AFTER gb.story.run(...).
# shot 10 ("zehn Minuten"): the clock's minute hand races round, the hour hand creeps on.
import json, math
import bpy
C = json.load(open(bpy.path.abspath("//build/story_compiled.json")))
FPS = C["format"]["fps"]; SH = [(s["t0"], s["t1"]) for s in C["shots"]]
fr = lambda t: int(round(t * FPS)) + 1
t0, t1 = SH[9]
for name, turns in (("KL_clock_min", 2.0), ("KL_clock_hour", 1 / 6)):
    h = bpy.data.objects[name]
    for t, a in ((0, 0.0), (t0, 0.0), (t1, turns * 360)):
        h.rotation_euler.y = math.radians(a); h.keyframe_insert("rotation_euler", index=1, frame=fr(t))
print("[KL] props ok: clock %.2f-%.2f" % (t0, t1))
