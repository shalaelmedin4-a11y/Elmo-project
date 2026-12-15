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
}

def _mo(expr):
    dx, dy, brows, mouth = MO[expr]
    u, v = _grid()
    ink = np.zeros((S, S), np.float32); white = np.zeros_like(ink); pink = np.zeros_like(ink)
    ey, rx, ry = 0.6, 0.12, 0.135
    for side in (-1, 1):
        cx = 0.5 + side * 0.16
        e = _ellipse(u, v, cx, ey, rx, ry)
        white = np.maximum(white, _aa(e))
        ink = np.maximum(ink, _aa(np.abs(e) - 0.022))
        ink = np.maximum(ink, _aa(_ellipse(u, v, cx + dx, ey + dy, 0.042, 0.048)))
        white = np.maximum(white * (1 - ink), _aa(_ellipse(u, v, cx + dx + 0.016, ey + dy + 0.02, 0.011, 0.011)))
        if brows == "raised":
            ink = np.maximum(ink, _aa(_arc(u, v, cx, ey + 0.1, 0.1, 0.6, 2.5, 0.014)))
        elif brows == "angry":
            ink = np.maximum(ink, _aa(_capsule(u, v, cx - side * 0.08, ey + 0.13, cx + side * 0.07, ey + 0.19, 0.018)))
        elif brows == "worried":
            ink = np.maximum(ink, _aa(_capsule(u, v, cx - side * 0.08, ey + 0.19, cx + side * 0.07, ey + 0.13, 0.016)))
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
    for i in range(3):
        rgba[..., i] = W[i] * white
        rgba[..., i] = rgba[..., i] * (1 - ink) + INK[i] * ink
        rgba[..., i] = rgba[..., i] * (1 - teeth) + W[i] * teeth
        rgba[..., i] = rgba[..., i] * (1 - pink) + (0.93, 0.45, 0.5)[i] * pink
    rgba[..., 3] = np.maximum.reduce([white, ink, np.asarray(teeth, np.float32) * np.ones_like(ink), pink])
    return rgba

_orig = faces.draw
def draw(expr="smile", **kw):
    return _mo(expr) if expr in MO else _orig(expr, **kw)
faces.draw = draw
for k in MO:
    faces.EXPRESSIONS.setdefault(k, ("dot", None, "smile"))
    if k not in cast.EXPR:
        cast.EXPR.append(k)

PURPLE = "#6a1fd0"
def mo(t=0, where=(0, 0, 0), face=0, expr="mo_happy", name="Mo"):
    """Create Mo (kid, purple hood-bob, brown skin)."""
    a = cast.Actor(name, kid=True, skin="#8a4a24", shirt=PURPLE, pants=PURPLE, shoes="#4a2414",
                   sleeves="long", hair="long", hair_color=PURPLE, face=expr)
    return a
