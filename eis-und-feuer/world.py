# world.py: builds the set for "Eis und Feuer".
# A street along Y. Left of the centre line (x < 0) is the ICE side, right (x > 0) the FIRE side.
# Run inside Blender after `import gigabyte_kit as gb` (and mo_style for Mo's faces).
import math, random
import bpy
import gigabyte_kit as gb
from gigabyte_kit import mats

gb.util.clear_scene()
for o in list(bpy.data.objects):
    if o.name in ("Cube", "Camera", "Light"):
        bpy.data.objects.remove(o)
gb.look.setup(1080, 1920, 30, engine="EEVEE")
gb.look.apply("dusk")

L = gb.town.quick(houses=8, seed=7, with_cars=False)   # h1..h4 left (ice), h5..h8 right (fire)

R = random.Random(11)
COLL = bpy.data.collections.new("EF_Props"); bpy.context.scene.collection.children.link(COLL)


def emit_mat(name, color, strength):
    m = bpy.data.materials.get(name)
    if m:
        return m
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial"); em = nt.nodes.new("ShaderNodeEmission")
    em.inputs[0].default_value = (*gb.util.hexrgb(color)[:3], 1) if hasattr(gb.util, "hexrgb") else (1, .5, .1, 1)
    em.inputs[1].default_value = strength
    nt.links.new(em.outputs[0], out.inputs[0])
    return m


def hexc(h):
    h = h.lstrip("#"); return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


def box(name, size, loc, mat, rot=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.active_object; o.name = name; o.scale = size; o.rotation_euler.z = math.radians(rot)
    bpy.ops.object.transform_apply(scale=True)
    o.data.materials.append(mat)
    for c in o.users_collection: c.objects.unlink(o)
    COLL.objects.link(o)
    return o


# ---------- 1. split every world material into an ICE half and a FIRE half (by world X) ----------
ICE, ICE_AMT = hexc("#e6f4ff"), 0.75
FIRE, FIRE_AMT = hexc("#4a1308"), 0.8


def side_tint(mat):
    if not mat or not mat.use_nodes:
        return
    nt = mat.node_tree
    bsdf = next((n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"), None)
    if not bsdf or "EF_split" in nt.nodes:
        return
    base = bsdf.inputs["Base Color"]
    src = base.links[0].from_socket if base.links else None
    col = tuple(base.default_value)
    geo = nt.nodes.new("ShaderNodeNewGeometry")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ"); nt.links.new(geo.outputs["Position"], sep.inputs[0])
    gt = nt.nodes.new("ShaderNodeMath"); gt.operation = "GREATER_THAN"; gt.inputs[1].default_value = 0.0
    gt.name = "EF_split"; nt.links.new(sep.outputs[0], gt.inputs[0])

    def mix(a_sock, a_val, b, fac):
        m = nt.nodes.new("ShaderNodeMix"); m.data_type = "RGBA"; m.inputs["Factor"].default_value = fac
        if a_sock: nt.links.new(a_sock, m.inputs[6])
        else: m.inputs[6].default_value = a_val
        m.inputs[7].default_value = (*b, 1)
        return m
    mi = mix(src, col, ICE, ICE_AMT); mf = mix(src, col, FIRE, FIRE_AMT)
    pick = nt.nodes.new("ShaderNodeMix"); pick.data_type = "RGBA"
    nt.links.new(gt.outputs[0], pick.inputs["Factor"])
    nt.links.new(mi.outputs[2], pick.inputs[6]); nt.links.new(mf.outputs[2], pick.inputs[7])
    nt.links.new(pick.outputs[2], base)
    # ice side is shiny, fire side is rough and burnt
    rgh = nt.nodes.new("ShaderNodeMapRange"); nt.links.new(gt.outputs[0], rgh.inputs[0])
    rgh.inputs[3].default_value = 0.18; rgh.inputs[4].default_value = 0.85
    nt.links.new(rgh.outputs[0], bsdf.inputs["Roughness"])


done = {}
for o in list(bpy.data.objects):
    if o.type != "MESH" or o.name.startswith("GB_Ground"):
        continue
    for i, slot in enumerate(o.material_slots):
        m = slot.material
        if not m: continue
        if m.name not in done:
            c = m.copy(); c.name = "EF_" + m.name; side_tint(c); done[m.name] = c
        slot.material = done[m.name]

# ---------- 2. ground: snow on the left, cracked lava rock on the right ----------
g = bpy.data.objects.get("GB_Ground")
gm = bpy.data.materials.new("EF_Ground"); gm.use_nodes = True
nt = gm.node_tree; n = nt.nodes; bsdf = n["Principled BSDF"]
geo = n.new("ShaderNodeNewGeometry"); sep = n.new("ShaderNodeSeparateXYZ"); nt.links.new(geo.outputs["Position"], sep.inputs[0])
gt = n.new("ShaderNodeMath"); gt.operation = "GREATER_THAN"; nt.links.new(sep.outputs[0], gt.inputs[0])
vor = n.new("ShaderNodeTexVoronoi"); vor.feature = "DISTANCE_TO_EDGE"; vor.inputs["Scale"].default_value = 0.35
crack = n.new("ShaderNodeMapRange"); crack.inputs[1].default_value = 0.02; crack.inputs[2].default_value = 0.0
nt.links.new(vor.outputs["Distance"], crack.inputs[0])
mixc = n.new("ShaderNodeMix"); mixc.data_type = "RGBA"; nt.links.new(gt.outputs[0], mixc.inputs[0])
mixc.inputs[6].default_value = (*hexc("#eaf4ff"), 1); mixc.inputs[7].default_value = (*hexc("#2a1714"), 1)
nt.links.new(mixc.outputs[2], bsdf.inputs["Base Color"])
lava = n.new("ShaderNodeMath"); lava.operation = "MULTIPLY"
nt.links.new(gt.outputs[0], lava.inputs[0]); nt.links.new(crack.outputs[0], lava.inputs[1])
strength = n.new("ShaderNodeMath"); strength.operation = "MULTIPLY"; strength.inputs[1].default_value = 6.0
nt.links.new(lava.outputs[0], strength.inputs[0])
bsdf.inputs["Emission Color"].default_value = (1.0, 0.35, 0.05, 1)
nt.links.new(strength.outputs[0], bsdf.inputs["Emission Strength"])
rg = n.new("ShaderNodeMapRange"); nt.links.new(gt.outputs[0], rg.inputs[0]); rg.inputs[3].default_value = 0.3; rg.inputs[4].default_value = 0.95
nt.links.new(rg.outputs[0], bsdf.inputs["Roughness"])
if g:
    g.data.materials.clear(); g.data.materials.append(gm)

# ---------- 3. the LINE in the middle of the road ----------
M_LINE = emit_mat("EF_line", "#fff2c0", 4.0)
M_LINE.node_tree.nodes["Emission"].inputs[0].default_value = (1.0, 0.92, 0.6, 1)
line = box("EF_line", (0.28, L * 0.95, 0.03), (0, 0, 0.08), M_LINE)

# ---------- 4. flames on the fire side, icicles + snow on the ice side ----------
M_F1 = emit_mat("EF_flame_out", "#ff5a14", 7.0); M_F1.node_tree.nodes["Emission"].inputs[0].default_value = (1.0, 0.22, 0.02, 1)
M_F2 = emit_mat("EF_flame_in", "#ffd23a", 10.0); M_F2.node_tree.nodes["Emission"].inputs[0].default_value = (1.0, 0.62, 0.08, 1)
M_ICE = mats.plastic("#bfe6ff") if hasattr(mats, "plastic") else None


def flame(name, x, y, z=0.0, s=1.0, light=True):
    """A blocky flame: an orange body and a yellow core, plus a flickering orange point light."""
    parts = []
    for i, (w, h, m) in enumerate([(1.0, 1.4, M_F1), (0.7, 2.2, M_F1), (0.5, 1.2, M_F2), (0.35, 0.6, M_F1)]):
        zz = z + s * (h / 2 + (0 if i < 2 else 0.2 + i * 0.35))
        parts.append(box("%s_%d" % (name, i), (w * s, w * s, h * s), (x + R.uniform(-.1, .1) * s, y, zz), m, R.uniform(0, 45)))
    if light:
        ld = bpy.data.lights.new(name + "_L", "POINT"); ld.energy = 900 * s; ld.color = (1.0, 0.45, 0.12); ld.shadow_soft_size = 1.0
        lo = bpy.data.objects.new(name + "_L", ld); lo.location = (x, y, z + 2.2 * s); COLL.objects.link(lo)
        for f in range(1, 1800, 6):     # flicker
            ld.energy = 900 * s * R.uniform(0.7, 1.15); ld.keyframe_insert("energy", frame=f)
        parts.append(lo)
    return parts


def icicles(x, y, z, n=6, span=6.0, face_x=True):
    for i in range(n):
        h = R.uniform(0.4, 1.1)
        bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.12, depth=h,
                                        location=(x, y - span / 2 + i * span / (n - 1), z - h / 2), rotation=(math.pi, 0, 0))
        o = bpy.context.active_object; o.name = "EF_icicle"; o.data.materials.append(M_ICE)
        for c in o.users_collection: c.objects.unlink(o)
        COLL.objects.link(o)


FIRE_SIDE = []
HOUSE_Y = [-L / 2 + 20 + i * 16 for i in range(4)]     # same rows as gb.town.quick
for k, hy in enumerate(HOUSE_Y):
    for j in range(3):
        FIRE_SIDE += flame("EF_fire_h%d_%d" % (k, j), 16 + R.uniform(-2.5, 2.5), hy - 2.5 + j * 2.5, 4.2, R.uniform(1.4, 2.2), light=(j == 1))
    FIRE_SIDE += flame("EF_fire_y%d" % k, 10.5, hy + 5, 0.0, 0.8)
    icicles(-16 + 3.6, hy, 3.0)
for i in range(8):   # little flames along the fire kerb
    FIRE_SIDE += flame("EF_kerb%d" % i, 7.2 + R.uniform(0, 2), -40 + i * 11, 0.0, R.uniform(0.8, 1.3), light=(i % 2 == 0))
# cold blue fill over the ice side
ld = bpy.data.lights.new("EF_ice_fill", "AREA"); ld.energy = 20000; ld.size = 40; ld.color = (0.55, 0.75, 1.0)
lo = bpy.data.objects.new("EF_ice_fill", ld); lo.location = (-16, 0, 18); COLL.objects.link(lo)

# ---------- 5. Opa Bruno's chair on the line, and the half-hot, half-cold thermos ----------
gb.util.spot("line_chair", (0, -2, 0.06), 180)
M_STOOL = mats.plastic("#6b4a2b")
def stool(name, x, y, h=0.42):
    """A simple backless stool: nothing between the camera and whoever sits on it."""
    box(name, (0.62, 0.55, 0.08), (x, y, h - 0.04), M_STOOL)
    for dx in (-0.24, 0.24):
        for dy in (-0.2, 0.2):
            box(name + "_leg", (0.07, 0.07, h - 0.08), (x + dx, y + dy, (h - 0.08) / 2), M_STOOL)
stool("EF_stool", 0, -1.85)
M_HOT = mats.plastic("#e0402a"); M_COLD = mats.plastic("#3a8fe8")
def thermos(name, loc):
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.09, depth=0.18, location=(loc[0], loc[1], loc[2] + 0.27))
    a = bpy.context.active_object; a.name = name; a.data.materials.append(M_HOT)
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.09, depth=0.18, location=(loc[0], loc[1], loc[2] + 0.09))
    b = bpy.context.active_object; b.name = name + "_cold"; b.data.materials.append(M_COLD)
    b.parent = a; b.matrix_parent_inverse = a.matrix_world.inverted()
    for o in (a, b):
        for c in o.users_collection: c.objects.unlink(o)
        COLL.objects.link(o)
    return a
thermos("EF_thermos", (0.75, -2.5, 0.06))
gb.util.spot("thermos", (0.75, -2.5, 0.06), 0)

# ---------- 6. spots for the story ----------
gb.util.spot("mo_home", (-9.0, -14, 0.06), 90)        # Mo's front yard (h1 is at y≈-27; use the sidewalk)
gb.util.spot("ice_walk", (-4.2, -10, 0.18), 0)
gb.util.spot("line_left", (-1.0, 3, 0.18), -90)
gb.util.spot("line_right", (1.2, 3, 0.18), 90)
gb.util.spot("kid_edge", (-0.7, -9, 0.18), -90)
gb.util.spot("mom_edge", (-2.6, -9.4, 0.18), -90)
gb.util.spot("taro_home", (5.2, 3, 0.18), 90)
gb.util.spot("far_chair", (0, 38, 0.06), 180)
gb.util.spot("ice_house", (-16, 5, 0.06), 0)

# far end of town: a SECOND line across the road, a second chair
box("EF_line2", (8.0, 0.28, 0.03), (0, 39.2, 0.08), M_LINE)
stool("EF_stool2", 0, 38.15)

# the ice house nearest the line, which melts in shot 10 (h2)
print("[EF] world ok, L=%.1f" % L)
