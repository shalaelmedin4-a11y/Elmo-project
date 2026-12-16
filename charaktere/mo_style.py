"""Mo's look for the GigaByte Kit: big round cartoon eyes and an open laugh.
Import AFTER gigabyte_kit and BEFORE creating any Actor."""
import numpy as np
from gigabyte_kit import faces, cast
from gigabyte_kit.faces import _grid, _aa, _ellipse, _arc, _capsule, S, INK

MO = {  # name: (pupil dx, dy, brows, mouth)
    "mo_happy": (0.0, 0.0, None, "laugh"),
    "mo_grin": (0.0, 0.0, None, "grin"),
    "mo_shock": (0.0, 0.02, "raised", "o"),
    "mo_scared": (0.0, -0.01, "worried", "wobble"),
    "mo_determined": (0.0, -0.01, "angry", "flat"),
    "mo_look_left": (-0.035, 0.0, None, "smile"),
    "mo_sad": (0.0, -0.02, "worried", "frown"),
    "mo_panic": (0.0, 0.0, "worried", "o"),
    "mo_side_l": (-0.04, 0.0, "worried", "wobble"),
    "mo_side_r": (0.04, 0.0, "worried", "wobble"),
    "mo_blank": (0.0, -0.03, None, "flat"),
    "mo_cry": (0.0, -0.03, "worried", "frown"),
}

IRIS = None   # e.g. (0.55, 0.42, 0.2) for hazel eyes; None = plain black pupils
SCAR = False  # a scar across the left eye (viewer's right), always on

def _mo(expr):
    glassy = expr.endswith("_g")
    dx, dy, brows, mouth = MO[expr[:-2] if glassy else expr]
    u, v = _grid()
    ink = np.zeros((S, S), np.float32); white = np.zeros_like(ink); pink = np.zeros_like(ink); irisc = []; hls = []
    ey, rx, ry = 0.6, 0.12, 0.135
    for side in (-1, 1):
        cx = 0.5 + side * 0.16
        e = _ellipse(u, v, cx, ey, rx, ry)
        white = np.maximum(white, _aa(e))
        ink = np.maximum(ink, _aa(np.abs(e) - 0.022))
        if IRIS is not None:
            iris = _aa(_ellipse(u, v, cx + dx, ey + dy, 0.062, 0.068))
            irisc.append(iris)
            ink = np.maximum(ink, _aa(_ellipse(u, v, cx + dx, ey + dy, 0.028, 0.032)))
        else:
            ink = np.maximum(ink, _aa(_ellipse(u, v, cx + dx, ey + dy, 0.042, 0.048)))
        hl = _aa(_ellipse(u, v, cx + dx + 0.018, ey + dy + 0.022, 0.012, 0.012)); hls.append(hl)
        white = np.maximum(white * (1 - ink), hl)
        if brows == "raised":
            ink = np.maximum(ink, _aa(_arc(u, v, cx, ey + 0.1, 0.1, 0.6, 2.5, 0.014)))
        elif brows == "angry":
            ink = np.maximum(ink, _aa(_capsule(u, v, cx - side * 0.08, ey + 0.13, cx + side * 0.07, ey + 0.19, 0.018)))
        elif brows == "worried":
            ink = np.maximum(ink, _aa(_capsule(u, v, cx - side * 0.08, ey + 0.19, cx + side * 0.07, ey + 0.13, 0.016)))
    red = np.zeros_like(ink)
    if glassy:   # heavy, half-closed lids, bloodshot whites, a wet shine
        lid_v = ey + ry * 0.12
        cut = (v > lid_v).astype(np.float32)
        white = white * (1 - cut)
        irisc = [ir * (1 - cut) for ir in irisc]
        ink = np.maximum(ink * (1 - cut * (1 - _aa(np.abs(v - lid_v) - 0.018))), 0)
        for side in (-1, 1):
            cx = 0.5 + side * 0.16
            e = _ellipse(u, v, cx, ey, rx, ry)
            lid = _aa(np.maximum(np.abs(v - lid_v) - 0.02, e)) 
            ink = np.maximum(ink, lid)
            red = np.maximum(red, _aa(e) * (1 - cut) * np.clip(0.35 + ((u - cx) ** 2 / rx ** 2 + (v - ey) ** 2 / ry ** 2), 0, 1) * 0.8)
            hls.append(_aa(_ellipse(u, v, cx - 0.03, ey - 0.03, 0.02, 0.014)))
    scar = np.zeros_like(ink)
    if SCAR:     # a diagonal scar through the left eyebrow and cheek, with three stitches
        cx = 0.5 + 0.16
        scar = _aa(_capsule(u, v, cx - 0.06, ey + 0.25, cx + 0.065, ey - 0.24, 0.022))
        for k in (-0.12, 0.0, 0.12):
            px, py = cx + 0.0025 - k * 0.23, ey + k
            scar = np.maximum(scar, _aa(_capsule(u, v, px - 0.028, py - 0.006, px + 0.028, py + 0.006, 0.006)) * (np.abs(k) > 0.05))
        scar = scar * (1 - white)
    my = 0.3
    if mouth in ("laugh", "grin"):
        h = 0.15 if mouth == "laugh" else 0.09
        top = my + 0.07
        d = np.maximum(_ellipse(u, v, 0.5, top, 0.21, h), v - top)
        ink = np.maximum(ink, _aa(d))
        teeth = _aa(np.maximum(d + 0.012, -(v - (top - 0.035))))
        if mouth == "laugh":
            pink = _aa(np.maximum(_ellipse(u, v, 0.5, top - h * 0.8, 0.1, 0.055), d + 0.014))
    elif mouth == "o":
        ink = np.maximum(ink, _aa(_ellipse(u, v, 0.5, my, 0.06, 0.08))); teeth = 0
    elif mouth == "smile":
        ink = np.maximum(ink, _aa(_arc(u, v, 0.5, my + 0.09, 0.13, -2.6, -0.54, 0.018))); teeth = 0
    elif mouth == "frown":
        ink = np.maximum(ink, _aa(_arc(u, v, 0.5, my - 0.1, 0.12, 0.6, 2.54, 0.018))); teeth = 0
    elif mouth == "wobble":
        x = np.clip((u - 0.4) / 0.2, 0, 1); wy = my + 0.014 * np.sin(x * np.pi * 3)
        ink = np.maximum(ink, _aa(np.where((u > 0.4) & (u < 0.6), np.abs(v - wy) - 0.014, 1.0))); teeth = 0
    else:
        ink = np.maximum(ink, _aa(_capsule(u, v, 0.42, my, 0.58, my, 0.016))); teeth = 0
    rgba = np.zeros((S, S, 4), np.float32)
    W = (0.98, 0.93, 0.86)
    SC = (0.55, 0.24, 0.24)
    for i in range(3):
        rgba[..., i] = SC[i] * scar
        rgba[..., i] = rgba[..., i] * (1 - white) + W[i] * white
        rgba[..., i] = rgba[..., i] * (1 - red) + (0.92, 0.42, 0.42)[i] * red
        for ir in irisc:
            a = ir * (1 - ink)
            rgba[..., i] = rgba[..., i] * (1 - a) + IRIS[i] * a
        rgba[..., i] = rgba[..., i] * (1 - ink) + INK[i] * ink
        rgba[..., i] = rgba[..., i] * (1 - teeth) + W[i] * teeth
        rgba[..., i] = rgba[..., i] * (1 - pink) + (0.93, 0.45, 0.5)[i] * pink
        for hl in hls:
            rgba[..., i] = rgba[..., i] * (1 - hl) + W[i] * hl
    rgba[..., 3] = np.maximum.reduce([white, ink, np.asarray(teeth, np.float32) * np.ones_like(ink), pink, scar * 0.9])
    return rgba

for _k in list(MO):
    MO.setdefault(_k + "_g", MO[_k])
_orig = faces.draw
def draw(expr="smile", **kw):
    return _mo(expr) if expr in MO else _orig(expr, **kw)
# MO now also holds the *_g keys; _mo strips the suffix itself
faces.draw = draw
for k in MO:
    faces.EXPRESSIONS.setdefault(k, ("dot", None, "smile"))
    if k not in cast.EXPR:
        cast.EXPR.append(k)

PURPLE = "#8020c8"
def mo(t=0, where=(0, 0, 0), face=0, expr="mo_happy", name="Mo"):
    """Create Mo (kid, purple hood-bob, brown skin)."""
    a = cast.Actor(name, kid=True, skin="#8a4a24", shirt=PURPLE, pants=PURPLE, shoes="#4a2414",
                   sleeves="long", hair="long", hair_color=PURPLE, face=expr)
    return a


HAZEL = (0.52, 0.40, 0.16)
ELMO_FACES = ["mo_happy", "mo_panic", "mo_cry", "mo_determined",
              "mo_happy_g", "mo_panic_g", "mo_side_l_g", "mo_side_r_g", "mo_blank_g", "mo_shock_g", "mo_cry_g", "mo_scared_g"]
def elmo(name="elmo"):
    """Elmo: grown-up, messy dark-blond hair, hazel eyes, lighter skin, scar over the left eye, all-black outfit.
    Faces ending in _g are the glassy, half-closed, bloodshot versions.
    Set IRIS = HAZEL before any face image is made (elmo() does it)."""
    global IRIS, SCAR
    IRIS = HAZEL; SCAR = True
    # EEVEE allows ~32 textures per material: keep the kit's 17 faces + only the 12 Elmo needs
    base = [k for k in cast.EXPR if not k.startswith("mo_")]
    cast.EXPR[:] = base + ELMO_FACES
    return dict(kid=False, skin="#e9c4a0", shirt="#1b1b1f", pants="#17171a", shoes="#0e0e10",
                sleeves="long", hair="wuschel", hair_color="#a8844c", face="mo_happy")


# ---- "wuschel": a big messy mop of hair (tufts all over, a few strands over the forehead) ----
import math, random
_orig_hair = cast.Actor._hair
def _hair(self, style, color, hs, top, C):
    if style != "wuschel":
        return _orig_hair(self, style, color, hs, top, C)
    _orig_hair(self, "messy", color, hs, top, C)
    U = cast.U; m = cast.mats.plastic(color); r = 0.66 * U * hs
    R = random.Random(7); parts = []
    for i in range(16):                       # tufts on top, tilted every which way
        a = i / 16 * 2 * math.pi + R.uniform(-0.2, 0.2); d = R.uniform(0.25, 0.8) * r
        b = cast.box("GB_%s_wu%d" % (self.name, i), (R.uniform(.28, .42) * U * hs,) * 2 + (R.uniform(.22, .38) * U * hs,),
                     (math.cos(a) * d, math.sin(a) * d, top * R.uniform(0.92, 1.05)), m, C, bevel=0.07 * U)
        b.rotation_euler = (math.radians(R.uniform(-35, 35)), math.radians(R.uniform(-35, 35)), math.radians(R.uniform(0, 90)))
        parts.append(b)
    for i, x in enumerate((-0.45, -0.12, 0.2, 0.5)):   # strands falling over the forehead
        b = cast.box("GB_%s_wf%d" % (self.name, i), (0.24 * U * hs, 0.16 * U * hs, 0.26 * U * hs),
                     (x * r, r * 0.92, top * 0.9), m, C, bevel=0.05 * U)
        b.rotation_euler = (math.radians(-20), math.radians(R.uniform(-25, 25)), 0)
        parts.append(b)
    for sx in (-1, 1):                         # fluffy sides over the ears
        b = cast.box("GB_%s_ws%d" % (self.name, sx), (0.3 * U * hs, 0.7 * r, 0.5 * U * hs), (sx * r * 0.98, -0.1 * r, top * 0.68), m, C, bevel=0.08 * U)
        b.rotation_euler.y = math.radians(sx * 12); parts.append(b)
    for p in parts:
        p.parent = self.neck
cast.Actor._hair = _hair
