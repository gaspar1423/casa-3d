"""Builds the Piso -1 stair hall in Blender, bakes its soft shadows and writes
assets/models/hall.json for src/house/lower/stairs.js and hall.js.

Run with Blender 4.2 or later (helpers in tools/blender_kit.py):
  /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --python tools/make_hall.py

The flight keeps the model's 17 steps over 5.5 m; the two hall photos set
the style: oak treads with a nosing, an oak string on the open side, slim
black balusters and a flat oak rail, and an olive tree and a peace lily in
stoneware pots under the high end. Materials named "Stair ..." belong to the
flight, which the page keeps in its own group.
"""
import math
import random
import sys
from pathlib import Path

import bmesh

sys.path.insert(0, str(Path(__file__).resolve().parent))
from blender_kit import H, cylinder, ellipsoid, finish_object, lathe, occluders, pipe, span, to_blender  # noqa: E402
import blender_kit as kit  # noqa: E402

OUT = Path(__file__).resolve().parent.parent / "assets" / "models" / "hall.json"

# Name: (sRGB colour, roughness, metalness). The page styles some by name.
MATERIALS = {
    "Stair oak": ("c9a271", 0.55, 0),
    "Stair riser": ("c29b6c", 0.6, 0),
    "Stair baluster": ("26282a", 0.45, 0.3),
    "Stoneware": ("ddd0bb", 0.85, 0),
    "Soil": ("3a2c20", 0.95, 0),
    "Olive wood": ("7a6650", 0.85, 0),
    "Olive leaf": ("76845a", 0.7, 0),
    "Lily leaf": ("3f6a2d", 0.35, 0),
    "Lily stem": ("557a37", 0.6, 0),
}

RISE = H + 0.12  # src/house/constants.js
STEPS, RUN_TOTAL = 17, 5.5
TOP_Z = 1.55  # stairTop: the flight climbs towards -z
BOTTOM_Z = TOP_Z + RUN_TOTAL
RUN, STEP = RUN_TOTAL / STEPS, RISE / STEPS
WALL_X, OPEN_X = -4.195, -3.005  # the plaster flight's sides
NOSING = 0.022


def nosing_line(z):
    """Height of the treads' front edges along the flight."""
    return RISE + STEP - (z - TOP_Z) * STEP / RUN


def prism(name, outline, x0, x1, mat, **kw):
    """An (z, y) outline in a vertical plane, extruded from x0 to x1."""
    bm = bmesh.new()
    a = [bm.verts.new(to_blender(x0, y, z)) for z, y in outline]
    b = [bm.verts.new(to_blender(x1, y, z)) for z, y in outline]
    n = len(outline)
    bm.faces.new(a)
    bm.faces.new(b[::-1])
    for i in range(n):
        bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return finish_object(bm, name, mat, **kw)


def flight():
    for i in range(STEPS):
        y = RISE - i * STEP
        z0, z1 = TOP_Z + i * RUN, TOP_Z + (i + 1) * RUN
        # Proud of the plaster flight's faces by 3 mm, so the two never fight.
        span("Tread", WALL_X, OPEN_X - 0.012, y - 0.027, y + 0.003, z0, z1 + NOSING, "Stair oak", bevel=0.004)
        if y - STEP > -0.001:
            span("Riser", WALL_X, OPEN_X - 0.012, max(0, y - STEP), y - 0.027, z1 - 0.015, z1 + 0.003, "Stair riser", density=0.08)
    # Oak string along the open side, cut level with the floors.
    top, depth = 0.05, 0.25
    z_floor = TOP_Z + (RISE + STEP - depth) * RUN / STEP  # where its underside meets the floor
    z_upper = TOP_Z + (STEP + top) * RUN / STEP  # where its top meets Piso 0
    outline = [
        (TOP_Z, RISE),
        (z_upper, RISE),
        (BOTTOM_Z, nosing_line(BOTTOM_Z) + top),
        (BOTTOM_Z, 0),
        (z_floor, 0),
        (TOP_Z, nosing_line(TOP_Z) - depth),
    ]
    prism("String", outline, OPEN_X - 0.012, OPEN_X + 0.022, "Stair oak", density=0.12)
    # Balustrade: slim square bars between the string and a flat oak rail.
    x, rail = OPEN_X + 0.005, 0.9
    count = 47
    for i in range(count):
        z = TOP_Z + 0.06 + (BOTTOM_Z - TOP_Z - 0.12) * i / (count - 1)
        base = nosing_line(z) + top - 0.01
        span("Baluster", x - 0.009, x + 0.009, base, nosing_line(z) + rail, z - 0.009, z + 0.009, "Stair baluster", density=0)
    rail_outline = [
        (TOP_Z, nosing_line(TOP_Z) + rail),
        (BOTTOM_Z, nosing_line(BOTTOM_Z) + rail),
        (BOTTOM_Z, nosing_line(BOTTOM_Z) + rail + 0.045),
        (TOP_Z, nosing_line(TOP_Z) + rail + 0.045),
    ]
    prism("Rail", rail_outline, x - 0.035, x + 0.035, "Stair oak", density=0.12)
    span("Rail end", x - 0.035, x + 0.035, 0, nosing_line(BOTTOM_Z) + rail, BOTTOM_Z - 0.04, BOTTOM_Z, "Stair oak", bevel=0.004)


def leaf_turn(a, t):
    """Ellipsoid turn that points its long (z) axis outwards along page
    direction a, pitched up by t."""
    return (t, math.atan2(-math.cos(a), -math.sin(a)))


def olive_tree(x, z, h=0.66):
    """Olive standard in a tall tapered stoneware pot: a bare trunk under a
    full, rounded crown of grey-green leaves."""
    lathe("Tall pot", x, 0, z, [(0, 0), (0.14, 0), (0.165, 0.2), (0.19, 0.48), (0.2, h - 0.04), (0.195, h), (0.175, h), (0.175, h - 0.05), (0, h - 0.05)], "Stoneware", segments=48)
    cylinder("Soil", x, h - 0.05, z, 0.175, 0.175, 0.006, "Soil", segments=32)
    rnd = random.Random(12)
    top = h + 0.62
    pipe("Trunk", [(x, h - 0.05, z), (x + 0.012, h + 0.25, z - 0.01), (x - 0.012, h + 0.5, z + 0.01), (x, top, z)], 0.022, "Olive wood", resolution=3)
    centre = (x, top + 0.4, z)  # middle of the crown
    radii = (0.36, 0.34, 0.34)
    # Thin branches fan out inside the crown ...
    for b in range(11):
        a = b * 2.399
        elev = rnd.uniform(-0.2, 1.1)
        tip = tuple(centre[i] + radii[i] * 0.8 * d for i, d in enumerate((math.cos(a) * math.cos(elev), math.sin(elev), math.sin(a) * math.cos(elev))))
        mid = ((x + tip[0]) / 2, (top + tip[1]) / 2 + 0.05, (z + tip[2]) / 2)
        pipe("Branch", [(x, top - 0.08 * rnd.random(), z), mid, tip], 0.0045, "Olive wood", resolution=2)
    # ... under a dense, slightly uneven cloud of narrow leaves near its surface.
    for _ in range(1300):
        a = rnd.uniform(0, math.tau)
        elev = math.asin(rnd.uniform(-0.75, 1))
        depth = rnd.uniform(0.62, 1.0) * (1 + 0.12 * math.sin(3 * a + 2 * elev))
        d = (math.cos(a) * math.cos(elev), math.sin(elev), math.sin(a) * math.cos(elev))
        p = [centre[i] + radii[i] * depth * d[i] for i in range(3)]
        la = a + rnd.uniform(-1.2, 1.2)
        ellipsoid("Olive leaf", *p, 0.0075, 0.0018, 0.032, "Olive leaf", turn=leaf_turn(la, rnd.uniform(-0.6, 0.9)), segments=6)


def peace_lily(x, z, h=0.34, r=0.17):
    """Peace lily in a round-bellied stoneware pot."""
    lathe("Round pot", x, 0, z, [(0, 0), (r * 0.62, 0), (r * 0.92, h * 0.2), (r * 1.04, h * 0.55), (r * 0.98, h * 0.9), (r * 0.9, h), (r * 0.82, h), (r * 0.82, h * 0.92), (0, h * 0.92)], "Stoneware", segments=48)
    cylinder("Soil", x, h * 0.92, z, r * 0.82, r * 0.82, 0.006, "Soil", segments=32)
    rnd = random.Random(5)
    for i in range(26):
        a = i * 2.399
        t = 0.4 + 0.6 * rnd.random()  # pitch of the blade: low ones arch outwards
        reach = 0.05 + 0.1 * (1 - t)
        rise = 0.14 + 0.22 * t
        base = (x + 0.02 * math.cos(a), h * 0.92, z + 0.02 * math.sin(a))
        node = (x + reach * math.cos(a), h * 0.92 + rise, z + reach * math.sin(a))
        pipe("Lily stem", [base, ((base[0] + node[0]) / 2, base[1] + rise * 0.7, (base[2] + node[2]) / 2), node], 0.0035, "Lily stem", resolution=1)
        length = 0.1 + 0.035 * rnd.random()
        lx = node[0] + length * math.cos(t) * math.cos(a)
        ly = node[1] + length * math.sin(t)
        lz = node[2] + length * math.cos(t) * math.sin(a)
        ellipsoid("Lily leaf", lx, ly, lz, 0.062, 0.003, length, "Lily leaf", turn=leaf_turn(a, t), segments=14)


def main():
    kit.reset()
    flight()
    olive_tree(-3.82, 1.76)
    peace_lily(-3.4, 2.24)
    hidden = occluders(
        (
            (-4.3, -1.7, -0.01, 0, 0.5, 8.0),  # hall floor
            (-4.3, -4.2, 0, RISE + 0.2, 0.5, 8.0),  # wall beside the flight
            (-4.3, -1.7, RISE, RISE + 0.12, 0.3, TOP_Z),  # Piso 0 landing
        )
    )
    # The plaster flight under the treads shades them too.
    soffit = [(TOP_Z, RISE), (BOTTOM_Z, 0), (BOTTOM_Z - 0.3, 0), (TOP_Z, RISE - 0.14)]
    hidden.append(prism("occluder", soffit, WALL_X, OPEN_X, "occluder", density=0.25, smooth=False))
    for i in range(STEPS):
        y = RISE - i * STEP
        hidden.append(span("occluder", WALL_X, OPEN_X, max(0, y - STEP), y - 0.03, TOP_Z + i * RUN, TOP_Z + (i + 1) * RUN - 0.018, "occluder", density=0, smooth=False))
    kit.export(kit.bake(hidden), OUT, MATERIALS)


main()
