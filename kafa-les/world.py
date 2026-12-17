# world.py: the sets for "Kafa leş". Four places, far apart on X:
#   A  x=0    the vocational school: building, schoolyard, benches, street
#   B  x=200  the classroom (four walls), board "7 x 8 = ?", wall clock, 3x3 desks facing the board (-Y)
#   C  x=240  the toilet stall
#   D  x=270  Elmo's room at night
import math, random
import bpy
import gigabyte_kit as gb
from gigabyte_kit import mats

gb.util.clear_scene()
for o in list(bpy.data.objects):
    if o.name in ("Cube", "Camera", "Light"):
        bpy.data.objects.remove(o)
gb.look.setup(1080, 1920, 30, engine="EEVEE")
gb.look.apply("overcast")
R = random.Random(3)


def box(name, size, loc, mat, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.active_object; o.name = name; o.scale = size
    o.rotation_euler = [math.radians(a) for a in rot]
    bpy.ops.object.transform_apply(scale=True)
    o.data.materials.append(mat)
    return o


# ---------------- A: school + schoolyard ----------------
gb.town.ground(260)
gb.town.street((-60, -16), (60, -16), 8, name="schoolroad")
gb.town.shop("schule", (0, 12), face=0, sign="BERUFSSCHULE", wall="#d9c9a5", awning="#2c3e50", w=24, d=12)
ASPH = mats.textured("yard", "#8a8d91", "#9a9da1", 10, 0.9, 0.05)
yard = box("KL_yard", (30, 22, 0.05), (0, -1, 0.02), ASPH); yard["gb_ground"] = 1
gb.town.fence_line((-15, -11.5), (-3, -11.5), color="#5d6d7e"); gb.town.fence_line((3, -11.5), (15, -11.5), color="#5d6d7e")
gb.town.fence_line((-15, -11.5), (-15, 6), color="#5d6d7e"); gb.town.fence_line((15, -11.5), (15, 6), color="#5d6d7e")
for x in (-9, -3.5, 3.5, 9):
    gb.town.bench((x, 1.5), face=180)
for p in [(-12, -6), (12, -6), (-12, 3), (12, 3)]:
    gb.town.tree(p, kind="round", seed=int(p[0] + p[1]))
for x in range(-50, 60, 22):
    gb.town.street_light((x, -11.2), face=180)
for i, x in enumerate((-30, -14, 14, 30)):
    gb.town.house("kh%d" % i, (x, -32), face=0, floors=2 if i % 2 else 1, seed=40 + i)
# a basketball hoop in the yard
POLE = mats.plain("#3b3f45", 0.4, 0.8)
box("KL_hoop_pole", (0.15, 0.15, 3.2), (-6, -8, 1.6), POLE)
box("KL_hoop_board", (1.2, 0.08, 0.8), (-6, -7.85, 3.2), mats.plastic("#f4f4f4"))
gb.util.spot("school_door", (-7.2, 4.0, 0.06), 180)
gb.util.spot("yard_walk", (0, -9, 0.06), 0)
gb.util.spot("bench", (-3.5, 1.2, 0.06), 180)
gb.util.spot("bench_b", (-9, 1.2, 0.06), 180)
gb.util.spot("yard_corner", (10, -4, 0.06), 135)

# ---------------- B: classroom (closed on all four sides; cameras stay inside) ----------------
CX, W, D, H = 200, 11.0, 10.0, 3.3
FLOOR = mats.textured("linoleum", "#b9b3a3", "#c7c1b2", 8, 0.55, 0.03)
WALL = mats.textured("classwall", "#e9e4d4", "#e2dccb", 6, 0.9, 0.04)
f = box("KL_class_floor", (W, D, 0.1), (CX, 0, -0.05), FLOOR); f["gb_ground"] = 1
box("KL_class_ceil", (W, D, 0.1), (CX, 0, H + 0.05), mats.plastic("#f4f1ea"))
box("KL_class_back", (W, 0.15, H), (CX, D / 2, H / 2), WALL)          # behind the class
box("KL_class_front", (W, 0.15, H), (CX, -D / 2, H / 2), WALL)        # the board wall
box("KL_class_right", (0.15, D, H), (CX + W / 2, 0, H / 2), WALL)
# left wall with three big windows (bright panes + soft daylight)
GL = mats.emissive("#dfeaf2", 1.6)
for yy in (-3, 0, 3):
    box("KL_win_%d" % yy, (0.05, 1.8, 1.5), (CX - W / 2 + 0.05, yy, 1.8), GL)
for z0, z1 in ((0, 1.05), (2.55, H)):
    box("KL_class_left_%d" % int(z0 * 10), (0.15, D, z1 - z0), (CX - W / 2, 0, (z0 + z1) / 2), WALL)
for yy in (-4.5, -1.5, 1.5, 4.5):
    box("KL_class_leftpost_%d" % int(yy * 10), (0.15, 1.2, 1.5), (CX - W / 2, yy, 1.8), WALL)
L = bpy.data.lights.new("KL_daylight", "AREA"); L.energy = 2200; L.size = 8; L.color = (0.92, 0.96, 1.0)
lo = bpy.data.objects.new("KL_daylight", L); lo.location = (CX - W / 2 + 0.6, 0, 2.2); lo.rotation_euler = (0, math.radians(-90), 0)
bpy.context.scene.collection.objects.link(lo)
for xx in (-2.5, 2.5):
    for yy in (-2.5, 2.5):
        gb.look.practical("KL_ceil_%d_%d" % (xx, yy), (CX + xx, yy, H - 0.3), "#fff4e0", 90, 0.5)
        box("KL_ceilpanel_%d_%d" % (xx, yy), (1.2, 0.6, 0.03), (CX + xx, yy, H - 0.02), mats.emissive("#fff6e8", 3.0))
# the board on the front wall, facing the class (+Y)
box("KL_board", (4.4, 0.06, 1.3), (CX - 0.6, -D / 2 + 0.1, 1.75), mats.plain("#1f3d2b", 0.8))
box("KL_board_frame", (4.6, 0.04, 1.5), (CX - 0.6, -D / 2 + 0.08, 1.75), mats.wood("#6b4a2b"))
t = gb.town.text("KL_board_text", "7 x 8 = ?", (CX - 0.6, -D / 2 + 0.14, 1.6), size=0.42, color="#f2f2f2", emit=0.2)
t.rotation_euler = (math.radians(90), 0, math.radians(180))
# wall clock right of the board
bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.32, depth=0.06, location=(CX + 3.4, -D / 2 + 0.12, 2.45), rotation=(math.radians(90), 0, 0))
clock = bpy.context.active_object; clock.name = "KL_clock"; clock.data.materials.append(mats.plastic("#ffffff"))
bpy.ops.mesh.primitive_torus_add(major_radius=0.33, minor_radius=0.03, location=(CX + 3.4, -D / 2 + 0.14, 2.45), rotation=(math.radians(90), 0, 0))
rim = bpy.context.active_object; rim.name = "KL_clock_rim"; rim.data.materials.append(mats.plastic("#2b2e33"))
HAND = mats.plastic("#111111")
for nm, ln, wd in (("KL_clock_min", 0.26, 0.03), ("KL_clock_hour", 0.17, 0.045)):
    h = box(nm, (wd, 0.02, ln), (CX + 3.4, -D / 2 + 0.17, 2.45 + ln / 2), HAND)
    bpy.context.scene.cursor.location = (CX + 3.4, -D / 2 + 0.17, 2.45)
    bpy.ops.object.select_all(action="DESELECT"); h.select_set(True); bpy.context.view_layer.objects.active = h
    bpy.ops.object.origin_set(type="ORIGIN_CURSOR")
gb.util.spot("clock", (CX + 3.4, -D / 2 + 0.2, 2.45), 0)
# posters on the back wall
for i, (xx, c) in enumerate(((-3, "#e74c3c"), (0.5, "#3498db"), (3.5, "#f1c40f"))):
    box("KL_poster%d" % i, (1.0, 0.03, 1.3), (CX + xx, D / 2 - 0.09, 1.9), mats.plastic(c))
# teacher desk in front of the board, the class faces the board (-Y)
gb.town.furniture("desk", (CX + 2.2, -3.4, 0), face=180, color="#6b4a2b")
gb.util.spot("teacher", (CX + 2.2, -4.1, 0.0), 0)
gb.util.spot("class_front", (CX - 0.6, -3.9, 0.0), 0)
for r, y in enumerate((-1.2, 1.0, 3.2)):
    for c, x in enumerate((-3.2, 0.0, 3.2)):
        gb.town.furniture("desk", (CX + x, y - 0.75, 0), face=180, color="#c8a27a")
        gb.town.furniture("chair", (CX + x, y, 0), face=0, color="#3d6bff")
        gb.util.spot("seat_%d%d" % (r, c), (CX + x, y + 0.02, 0.0), 180)

# ---------------- C: toilet stall ----------------
TX = 240
gb.town.room("klo", (TX, 0, 0), w=2.4, d=2.2, h=2.6, wall="#cfe0e4", floor="#e6e6e6", window_side=False, lamp=True)
WH = mats.plain("#f4f6f7", 0.2)
box("KL_toilet_bowl", (0.45, 0.6, 0.42), (TX, 0.55, 0.21), WH)
box("KL_toilet_seat", (0.48, 0.62, 0.05), (TX, 0.55, 0.45), mats.plastic("#e8eef0"))
box("KL_toilet_tank", (0.5, 0.2, 0.5), (TX, 0.98, 0.7), WH)
box("KL_toilet_paper", (0.12, 0.12, 0.12), (TX + 0.6, 0.6, 0.75), mats.plastic("#ffffff"))
gb.util.spot("toilet", (TX, 0.45, 0.0), 180)

# ---------------- D: Elmo's room, evening ----------------
HX = 270
gb.town.room("zimmer", (HX, 0, 0), w=6.5, d=5.5, h=3.0, wall="#4a5060", floor="wood", window_side=True, lamp=True)
gb.look.practical("KL_zimmer_warm", (HX - 1.0, -1.0, 2.3), "#ffcf96", 260, 0.8)
gb.look.practical("KL_zimmer_tv", (HX + 1.4, 1.6, 1.0), "#9fc3ff", 90, 0.5)
gb.town.furniture("bed", (HX - 2.2, 1.2, 0), face=0, color="#1d1d24")
gb.town.furniture("rug", (HX, -0.2, 0), color="#5a2a2a")
gb.town.furniture("sofa", (HX + 1.4, -0.6, 0), face=180, color="#2b2d42")
gb.town.furniture("tv", (HX + 1.4, 2.4, 0), face=180)
gb.town.furniture("lamp", (HX + 2.8, 1.8, 0))
gb.town.furniture("shelf", (HX - 0.2, 2.5, 0), face=180)
gb.util.spot("sofa", (HX + 1.4, -0.65, 0.0), 0)
gb.util.spot("bed_edge", (HX - 2.2, 0.3, 0.0), 180)
print("[KL] world ok")
