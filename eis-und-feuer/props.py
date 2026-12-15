# props.py: story-timed effects for "Eis und Feuer". Run AFTER gb.story.run(...).
# - shot 10-12: the line wanders onto the ice side and flames creep after it
# - shot 12: Mo picks up Bruno's thermos (ground thermos hides, a thermos appears in Mo's hand)
# - shot 13 "stoppte": the line snaps back to the middle, the creeping flames die
import json, math, random
import bpy

C = json.load(open(bpy.path.abspath("//build/story_compiled.json")))
FPS = C["format"]["fps"]
SH = [s["t0"] for s in C["shots"]]


def word_t(word, after):
    for c in C["captions"]:
        if c["t0"] >= after - 0.01 and c["text"].strip("*.,…:").lower().startswith(word.lower()):
            return c["t0"]
    raise KeyError(word)


def fr(t):
    return int(round(t * FPS)) + 1


T_WANDER = SH[9]
T_STOP = word_t("stoppte", SH[12])
T_TAKE = word_t("Thermoskanne", SH[11])

# 1. the line wanders 3 m onto the ice side, then snaps back
line = bpy.data.objects["EF_line"]
for t, x in [(0, 0.0), (T_WANDER, 0.0), (SH[11], -3.0), (T_STOP - 0.02, -3.0), (T_STOP, 0.0)]:
    line.location.x = x; line.keyframe_insert("location", index=0, frame=fr(t))
for fc in line.animation_data.action.fcurves if hasattr(line.animation_data.action, "fcurves") else []:
    for k in fc.keyframe_points:
        k.interpolation = "LINEAR"

# 2. creeping flames on the ice side (grow from nothing, die at "stoppte")
R = random.Random(5)
src = [o for o in bpy.data.objects if o.name.startswith("EF_kerb0_") and o.type == "MESH"]
creep = []
for i in range(9):
    x, y = -R.uniform(0.4, 3.0), R.uniform(-30, 30)
    if -6 < y < 2:      # keep Bruno's chair clear
        y += 8
    root = bpy.data.objects.new("EF_creep%d" % i, None); root.location = (x, y, 0)
    bpy.data.collections["EF_Props"].objects.link(root)
    for p in src:
        c = p.copy(); c.parent = root; c.location = (p.location.x - 7.2 - (p.location.x - 7.2), 0, p.location.z)
        c.location.x = 0; c.location.y = 0
        bpy.data.collections["EF_Props"].objects.link(c)
    s = R.uniform(0.8, 1.3)
    start = T_WANDER + R.uniform(0, max(0.3, SH[11] - T_WANDER - 0.5))
    for t, sc in [(0, 0.0), (start, 0.0), (start + 0.6, s), (T_STOP - 0.02, s), (T_STOP + 0.35, 0.0)]:
        root.scale = (sc,) * 3; root.keyframe_insert("scale", frame=fr(t))
    creep.append(root)

# 3. the thermos changes hands
ground = bpy.data.objects["EF_thermos"]
for t, h in [(0, False), (T_TAKE, False), (T_TAKE + 0.05, True)]:
    ground.hide_render = h; ground.hide_viewport = h
    ground.keyframe_insert("hide_render", frame=fr(t)); ground.keyframe_insert("hide_viewport", frame=fr(t))
    for ch in ground.children:
        ch.hide_render = h; ch.keyframe_insert("hide_render", frame=fr(t))
arm = bpy.data.objects.get("GB_mo_armR")
if arm:
    U, s = 0.36, 0.8
    hand = ground.copy(); hand.name = "EF_thermos_hand"; bpy.data.collections["EF_Props"].objects.link(hand)
    cold = ground.children[0].copy(); cold.parent = hand; bpy.data.collections["EF_Props"].objects.link(cold)
    hand.animation_data_clear(); cold.animation_data_clear()
    hand.parent = arm; hand.matrix_parent_inverse.identity()
    hand.location = (0, 0.16, -2.05 * U * s + 0.02); hand.rotation_euler = (0, 0, 0)
    for t, h in [(0, True), (T_TAKE, True), (T_TAKE + 0.05, False)]:
        for o in (hand, cold):
            o.hide_render = h; o.hide_viewport = h
            o.keyframe_insert("hide_render", frame=fr(t)); o.keyframe_insert("hide_viewport", frame=fr(t))
print("[EF] props ok: wander %.2f, take %.2f, stop %.2f" % (T_WANDER, T_TAKE, T_STOP))
