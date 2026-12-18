"""Builds the Piso -1 office in Blender, bakes its soft shadows and writes
assets/models/office.json for src/house/lower/office.js. It also draws the
monitors' wallpaper, assets/textures/office-screen-color.jpg.

Run with Blender 4.2 or later (helpers in tools/blender_kit.py):
  /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --python tools/make_office.py

Sizes and positions follow the model: the desk, chair and bookcases stay where
they were; the office photo only sets the style. The desk and chair are the
chosen Secretlab ones (a Magnus-style desk, a Titan-style chair).
"""
import math
import random
import sys
from pathlib import Path

import bmesh
import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from blender_kit import H, basket, cylinder, ellipsoid, finish_object, lathe, occluders, pipe, span, to_blender, trailing_plant  # noqa: E402
import blender_kit as kit  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "models" / "office.json"
SCREEN = ROOT / "assets" / "textures" / "office-screen-color.jpg"

# Name: (sRGB colour, roughness, metalness). office.js styles some by name.
MATERIALS = {
    "Desk black": ("2b2c2e", 0.42, 0.35),
    "Desk mat": ("2f3134", 0.92, 0),
    "Monitor black": ("1d1f22", 0.35, 0.2),
    "Glass display": ("ffffff", 0.08, 0),
    "Keyboard": ("2a2c2f", 0.5, 0.1),
    "Keycap": ("3a3d41", 0.55, 0),
    "Woven ash upholstery": ("a39f99", 0.95, 0),
    "Chair black": ("252629", 0.45, 0.25),
    "Arm pad": ("2e3033", 0.7, 0),
    "Brushed bronze": ("b08d62", 0.32, 0.75),
    "Lamp glow": ("fff1dc", 0.6, 0),
    "Ceramic white": ("efebe3", 0.35, 0),
    "Pencil": ("1f2022", 0.5, 0),
    "White melamine": ("f2f0e9", 0.45, 0),
    "Bookcase back": ("f0eee7", 0.8, 0),
    "Book ivory": ("e6ddcb", 0.75, 0),
    "Book sand": ("cdbb9c", 0.75, 0),
    "Book taupe": ("9c8a73", 0.75, 0),
    "Book sage": ("7d8b6c", 0.75, 0),
    "Book moss": ("4f5f48", 0.75, 0),
    "Paper": ("efe8d8", 0.9, 0),
    "Stoneware": ("ddd1bf", 0.6, 0),
    "Pot ceramic": ("ece5d8", 0.4, 0),
    "Soil": ("3a2c20", 0.95, 0),
    "Pothos leaf": ("4b7834", 0.55, 0),
    "Stem": ("5a6e3a", 0.8, 0),
    "Olive leaf": ("7c8a5e", 0.7, 0),
    "Olive wood": ("6e5c47", 0.85, 0),
    "Pilea leaf": ("5f8f45", 0.5, 0),
    "Wicker": ("b78a56", 0.85, 0),
    "Wicker dark": ("92663d", 0.9, 0),
}

# Desk top, as before: 1.5 × 0.73 m against the back wall.
DX0, DX1, DZ0, DZ1, TOP = 2.1, 3.6, -2.59, -1.86, 0.783
# Chair centre and seat height.
CX, CZ, SEAT = 2.85, -1.53, 0.5
# Monitors: two 27-inch screens side by side; glass front face.
MONITORS, GLASS_Z = (2.544, 3.156), -2.42
GLASS = (2.251, 3.449, 1.005, 1.353)  # x0, x1, y0, y1 of both screens (office.js maps the wallpaper)


def superellipse(a, b, n=4, count=32):
    pts = []
    for i in range(count):
        t = math.tau * i / count
        c, s = math.cos(t), math.sin(t)
        pts.append((a * math.copysign(abs(c) ** (2 / n), c), b * math.copysign(abs(s) ** (2 / n), s)))
    return pts


def loft(name, rings, mat, **kw):
    """Joins rings of page-coordinate points (same count each) into a closed solid."""
    bm = bmesh.new()
    verts = [[bm.verts.new(to_blender(*p)) for p in ring] for ring in rings]
    n = len(rings[0])
    for a, b in zip(verts, verts[1:]):
        for i in range(n):
            bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
    bm.faces.new(verts[0])
    bm.faces.new(verts[-1][::-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return finish_object(bm, name, mat, density=0, **kw)


def rounded_ends(steps, power=5):
    """Positions u in [-1, 1] and the shrink of each section, for a cushion
    whose two ends round over."""
    out = []
    for i in range(steps + 1):
        u = -1 + 2 * i / steps
        u = math.copysign(abs(u) ** 0.6, u)  # more sections near the ends
        out.append((u, max(0.05, (1 - abs(u) ** power)) ** (1 / power)))
    return out


def lerp_table(table, s):
    for (s0, v0), (s1, v1) in zip(table, table[1:]):
        if s0 <= s <= s1:
            return v0 + (v1 - v0) * (s - s0) / (s1 - s0)
    return table[-1][1]


# ---------------------------------------------------------------- desk

def desk():
    span("Desk top", DX0, DX1, TOP - 0.042, TOP, DZ0, DZ1, "Desk black", bevel=0.006)
    span("Desk mat", 2.4, 3.4, TOP, TOP + 0.003, -2.25, -1.93, "Desk mat", bevel=0.0015, density=0)
    cz = (DZ0 + DZ1) / 2
    for x in (2.2, 3.5):
        # Telescopic leg: wide outer column, slimmer inner one, a long foot.
        span("Desk leg", x - 0.04, x + 0.04, 0.045, 0.42, cz - 0.055, cz + 0.055, "Desk black", bevel=0.006)
        span("Desk leg", x - 0.033, x + 0.033, 0.42, TOP - 0.05, cz - 0.047, cz + 0.047, "Desk black", bevel=0.005)
        span("Desk foot", x - 0.035, x + 0.035, 0.012, 0.05, DZ0 + 0.04, DZ1 + 0.08, "Desk black", bevel=0.01)
        for fz in (DZ0 + 0.06, DZ1 + 0.06):
            cylinder("Leveller", x, 0.006, fz, 0.016, 0.018, 0.012, "Chair black", segments=16)
        span("Desk bracket", x - 0.03, x + 0.03, TOP - 0.07, TOP - 0.042, DZ0 + 0.05, DZ1 - 0.05, "Desk black", bevel=0.004)
    span("Desk beam", 2.2, 3.5, TOP - 0.09, TOP - 0.042, cz - 0.03, cz + 0.03, "Desk black", bevel=0.005)
    # Cable tray along the back, and the height control under the front edge.
    span("Cable tray", 2.45, 3.25, TOP - 0.16, TOP - 0.042, DZ0 + 0.02, DZ0 + 0.14, "Desk black", bevel=0.004)
    span("Controller", 3.33, 3.47, TOP - 0.065, TOP - 0.042, DZ1 + 0.005, DZ1 + 0.06, "Chair black", bevel=0.004, density=0)


def monitors():
    x0, x1, y0, y1 = GLASS
    for mx in MONITORS:
        span("Monitor", mx - 0.3, mx + 0.3, 0.99, 1.362, GLASS_Z - 0.022, GLASS_Z, "Monitor black", bevel=0.004)
        span("Glass display", max(x0, mx - 0.293), min(x1, mx + 0.293), y0, y1, GLASS_Z, GLASS_Z + 0.0012, "Glass display", density=0)
        span("Monitor back", mx - 0.22, mx + 0.22, 1.05, 1.3, GLASS_Z - 0.06, GLASS_Z - 0.02, "Monitor black", bevel=0.015)
        span("Monitor neck", mx - 0.022, mx + 0.022, TOP + 0.01, 1.2, GLASS_Z - 0.105, GLASS_Z - 0.06, "Monitor black", bevel=0.008)
        span("Monitor foot", mx - 0.12, mx + 0.12, TOP, TOP + 0.011, GLASS_Z - 0.165, GLASS_Z + 0.02, "Monitor black", bevel=0.004)


def keyboard_and_mouse():
    kx, kz, w, d = 2.85, -2.065, 0.44, 0.14
    span("Keyboard", kx - w / 2, kx + w / 2, TOP + 0.003, TOP + 0.02, kz - d / 2, kz + d / 2, "Keyboard", bevel=0.005, density=0)
    pitch = 0.0192
    for row in range(6):
        cols = 21 if row else 17
        y = TOP + 0.02 + 0.002 * (5 - row) / 5
        z = kz + d / 2 - 0.016 - row * pitch
        for col in range(cols):
            x = kx - w / 2 + 0.016 + col * pitch + (0.008 if row == 0 else 0)
            if row == 1 and col == 0:
                continue
            width = 0.015 if not (row == 5 and 6 <= col <= 11) else 0
            if row == 5 and col == 6:
                span("Keycap", x, x + 6 * pitch - 0.004, y, y + 0.007, z - 0.0075, z + 0.0075, "Keycap", density=0)
            if width:
                span("Keycap", x, x + width, y, y + 0.007, z - 0.0075, z + 0.0075, "Keycap", density=0)
    ellipsoid("Mouse", 3.2, TOP + 0.004, -2.06, 0.031, 0.022, 0.056, "Keyboard", segments=24)


def lamp(x=3.52, z=-2.28):
    """Mushroom table lamp in brushed bronze."""
    lathe("Lamp base", x, TOP, z, [(0, 0), (0.055, 0), (0.057, 0.006), (0.054, 0.012), (0.02, 0.016), (0, 0.016)], "Brushed bronze", segments=48)
    cylinder("Lamp stem", x, (TOP + 0.97) / 2, z, 0.021, 0.024, 0.97 - TOP, "Brushed bronze", segments=32)
    dome = [(0.0, 0.0), (0.083, 0.0)] + [(0.085 * math.cos(a), 0.003 + 0.085 * math.sin(a)) for a in [math.pi / 2 * i / 12 for i in range(13)]]
    lathe("Lamp shade", x, 0.962, z, dome, "Brushed bronze", segments=48)
    cylinder("Lamp glow", x, 0.961, z, 0.07, 0.07, 0.002, "Lamp glow", segments=40)


def pen_cup(x=2.2, z=-2.22):
    lathe("Pen cup", x, TOP, z, [(0, 0), (0.033, 0), (0.035, 0.004), (0.035, 0.1), (0.031, 0.1), (0.031, 0.008), (0, 0.008)], "Ceramic white", segments=40)
    for i, (dx, dz, lean) in enumerate(((-0.012, 0.006, -1), (0.01, -0.008, 1), (0.004, 0.012, 0.4))):
        top = (x + dx + 0.03 * lean * 0.6, TOP + 0.16 + 0.012 * i, z + dz + 0.01 * lean)
        pipe("Pencil", [(x + dx, TOP + 0.012, z + dz), top], 0.0042, "Pencil", resolution=2)


def pilea(x, y, z):
    """Small round-leaved plant in a white pot."""
    lathe("Pot", x, y, z, [(0, 0), (0.048, 0), (0.06, 0.085), (0.062, 0.1), (0.056, 0.1), (0.054, 0.09), (0, 0.09)], "Pot ceramic", segments=40)
    cylinder("Soil", x, y + 0.091, z, 0.053, 0.053, 0.004, "Soil", segments=24)
    rnd = random.Random(4)
    for i in range(17):
        a = i * 2.399
        reach = 0.03 + 0.08 * rnd.random()
        rise = 0.07 + 0.11 * rnd.random()
        ex, ez = x + reach * math.cos(a), z + reach * math.sin(a)
        ey = y + 0.09 + rise
        pipe("Stem", [(x + 0.01 * math.cos(a), y + 0.09, z + 0.01 * math.sin(a)), (x + reach * 0.5 * math.cos(a), ey - 0.02, z + reach * 0.5 * math.sin(a)), (ex, ey, ez)], 0.0018, "Stem", resolution=1)
        r = 0.026 + 0.012 * rnd.random()
        ellipsoid("Pilea leaf", ex, ey + 0.004, ez, r, 0.003, r, "Pilea leaf", turn=(0.5 * math.sin(a * 3), a), segments=14)


def olive(x, y, z):
    """Little olive tree in a stoneware pot, for a shelf."""
    lathe("Pot", x, y, z, [(0, 0), (0.05, 0), (0.07, 0.04), (0.075, 0.12), (0.07, 0.13), (0.064, 0.13), (0.06, 0.12), (0, 0.12)], "Stoneware", segments=40)
    cylinder("Soil", x, y + 0.121, z, 0.062, 0.062, 0.004, "Soil", segments=24)
    rnd = random.Random(7)
    pipe("Olive trunk", [(x, y + 0.12, z), (x + 0.005, y + 0.17, z - 0.004), (x - 0.004, y + 0.2, z + 0.003)], 0.006, "Olive wood", resolution=2)
    for b in range(5):
        a = b * 1.3 + 0.4
        tip = (x + 0.09 * math.cos(a), y + 0.25 + 0.04 * (b % 3), z + 0.09 * math.sin(a))
        pipe("Olive branch", [(x, y + 0.2, z), ((x + tip[0]) / 2, y + 0.24, (z + tip[2]) / 2), tip], 0.0025, "Olive wood", resolution=1)
        for k in range(9):
            t = 0.35 + 0.65 * k / 8
            px = x + (tip[0] - x) * t + 0.015 * (rnd.random() - 0.5)
            py = y + 0.2 + (tip[1] - y - 0.2) * t + 0.03 * (rnd.random() - 0.3)
            pz = z + (tip[2] - z) * t + 0.015 * (rnd.random() - 0.5)
            ellipsoid("Olive leaf", px, py, pz, 0.022, 0.0025, 0.0055, "Olive leaf", turn=(0.6 * (rnd.random() - 0.5), rnd.random() * math.tau), segments=8)


# ---------------------------------------------------------------- chair

def chair():
    """Titan-style gaming chair seen from behind, facing the desk (towards -z)."""
    # Five-star base with casters.
    cylinder("Chair hub", CX, 0.115, CZ, 0.045, 0.05, 0.05, "Chair black", segments=32, bevel=0.006)
    for i in range(5):
        a = math.tau * i / 5 + 0.3
        cx, cz = CX + 0.31 * math.cos(a), CZ + 0.31 * math.sin(a)
        pipe("Chair spoke", [(CX, 0.12, CZ), (CX + 0.16 * math.cos(a), 0.11, CZ + 0.16 * math.sin(a)), (cx, 0.085, cz)], 0.018, "Chair black", resolution=2)
        span("Caster fork", cx - 0.018, cx + 0.018, 0.045, 0.09, cz - 0.018, cz + 0.018, "Chair black", bevel=0.006, density=0)
        for side in (-1, 1):
            # Twin wheels across the spoke.
            ox, oz = -math.sin(a) * side * 0.014, math.cos(a) * side * 0.014
            ellipsoid("Caster", cx + ox, 0.03, cz + oz, 0.03, 0.03, 0.03, "Chair black", turn=(0, a), segments=20)
    cylinder("Gas lift", CX, 0.24, CZ, 0.024, 0.024, 0.24, "Chair black", segments=24)
    cylinder("Gas lift cover", CX, 0.2, CZ, 0.034, 0.036, 0.14, "Chair black", segments=24, bevel=0.004)
    span("Chair mechanism", CX - 0.13, CX + 0.13, 0.35, 0.405, CZ - 0.16, CZ + 0.14, "Chair black", bevel=0.012)
    seat()
    back()
    for side in (-1, 1):
        arm(side)
    # Recline brackets joining the back to the seat.
    for side in (-1, 1):
        x = CX + side * 0.235
        span("Recline bracket", x - 0.014, x + 0.014, 0.4, 0.53, CZ + 0.17, CZ + 0.25, "Chair black", bevel=0.01)


def seat():
    rings = []
    for u, f in rounded_ends(22):
        z = CZ - 0.02 + u * 0.265
        w = 0.255 if u > 0 else 0.255 - 0.012 * u
        ring = []
        for px, py in superellipse(w * f, 0.052 * f, n=4, count=36):
            lift = 0.03 * (abs(px) / (w * f)) ** 5 if py > 0 else 0  # side bolsters
            ring.append((CX + px, 0.452 + py + lift * f, z))
        rings.append(ring)
    loft("Seat", rings, "Woven ash upholstery")


def back():
    widths = [(0, 0.46), (0.12, 0.44), (0.3, 0.47), (0.5, 0.53), (0.63, 0.545), (0.74, 0.5), (0.84, 0.42), (1, 0.38)]
    bolster = [(0, 0.015), (0.3, 0.03), (0.5, 0.05), (0.7, 0.05), (0.85, 0.02), (1, 0.01)]
    length, base, zc = 0.88, 0.47, CZ + 0.26
    rings = []
    for u, f in rounded_ends(30, power=4):
        s = (u + 1) / 2
        w, t = lerp_table(widths, s) / 2, 0.06
        ring = []
        for px, pz in superellipse(w * f, t * f, n=4, count=40):
            if pz < 0:  # the front: deeper towards the edges, hugging the shoulders
                pz -= lerp_table(bolster, s) * (abs(px) / (w * f)) ** 4 * f
            ring.append((CX + px, base + s * length, zc + pz))
        rings.append(ring)
    loft("Back", rings, "Woven ash upholstery", rotation=0.16, pivot=(CX, base, zc))


def arm(side):
    x = CX + side * 0.29
    span("Arm bar", CX + side * 0.12, x + side * 0.012, 0.37, 0.395, CZ - 0.03, CZ + 0.03, "Chair black", bevel=0.008)
    span("Arm post", x - 0.022, x + 0.022, 0.38, 0.64, CZ + 0.0, CZ + 0.06, "Chair black", bevel=0.01)
    span("Arm pad", x - 0.045, x + 0.045, 0.64, 0.672, CZ - 0.2, CZ + 0.07, "Arm pad", bevel=0.014)


# ---------------------------------------------------------------- bookcases

SHELF_X0, SHELF_X1 = 0.817, 1.097
BACK_X = 0.826  # front of the back panel
LEVELS = (0.098, 0.448, 0.798, 1.148, 1.498, 1.818)
UNITS = ((-2.25, -1.451), (-1.449, -0.65))  # two units with a hairline between


def bookcase(z0, z1):
    t = 0.018
    span("Bookcase side", SHELF_X0, SHELF_X1, 0, 2.1, z0, z0 + t, "White melamine")
    span("Bookcase side", SHELF_X0, SHELF_X1, 0, 2.1, z1 - t, z1, "White melamine")
    span("Bookcase back", SHELF_X0, BACK_X, 0.02, 2.09, z0 + t, z1 - t, "Bookcase back", density=0.08)
    span("Bookcase top", SHELF_X0, SHELF_X1, 2.1 - t, 2.1, z0 + t, z1 - t, "White melamine")
    span("Plinth", SHELF_X1 - 0.03, SHELF_X1 - 0.012, 0, 0.08, z0 + t, z1 - t, "White melamine", density=0.08)
    for y in LEVELS:
        span("Shelf", BACK_X, SHELF_X1 - 0.002, y - t, y, z0 + t, z1 - t, "White melamine")


BOOKS = ("Book ivory", "Book sand", "Book taupe", "Book sage", "Book moss")


def upright_books(y, z, count, palette, seed, lean_last=False):
    """A row of books from z towards +z, spines facing the room."""
    rnd = random.Random(seed)
    for i in range(count):
        th = 0.018 + 0.022 * rnd.random()
        h = 0.2 + 0.07 * rnd.random()
        d = 0.15 + 0.05 * rnd.random()
        mat = palette[rnd.randrange(len(palette))]
        x0 = BACK_X + 0.012
        if lean_last and i == count - 1:
            span("Book", x0, x0 + d, y, y + h, z + 0.003, z + 0.003 + th, mat, bevel=0.002, density=0, rotation=-0.32, pivot=(x0, y, z + 0.003 + th))
        else:
            span("Book", x0, x0 + d, y, y + h, z, z + th, mat, bevel=0.002, density=0)
            span("Pages", x0 + 0.004, x0 + d - 0.003, y + 0.006, y + h - 0.006, z + 0.002, z + th - 0.002, "Paper", density=0)
        z += th + 0.001


def stacked_books(y, z, specs):
    """Books lying flat; specs: (width along z, thickness, material)."""
    for w, th, mat in specs:
        span("Book", BACK_X + 0.02, BACK_X + 0.21, y, y + th, z - w / 2, z + w / 2, mat, bevel=0.002, density=0)
        span("Pages", BACK_X + 0.023, BACK_X + 0.206, y + 0.003, y + th - 0.003, z - w / 2 + 0.003, z + w / 2 + 0.0005, "Paper", density=0)
        y += th


def pothos(y, z, drops):
    x = 0.98
    trailing_plant(
        x, y, z,
        [(0, 0), (0.06, 0), (0.075, 0.1), (0.078, 0.125), (0.072, 0.125), (0.069, 0.112), (0, 0.112)],
        0.112,
        [((SHELF_X1 + 0.012, z + dz), drop, (1, 0)) for dz, drop in drops],
        leaf_size=1.45,
    )


def styling():
    (fz0, fz1), (nz0, nz1) = UNITS
    far, near = (fz0 + fz1) / 2, (nz0 + nz1) / 2
    # Near unit, top to bottom: trailing pothos, books, stack and vase, green books, olive, basket.
    pothos(LEVELS[5], near + 0.05, ((-0.08, 0.62), (0.0, 0.45), (0.07, 0.3), (0.13, 0.55)))
    upright_books(LEVELS[4], nz0 + 0.04, 9, ("Book ivory", "Book sand", "Book taupe"), 3)
    stacked_books(LEVELS[3], nz0 + 0.17, ((0.24, 0.032, "Book ivory"), (0.22, 0.028, "Book sand"), (0.2, 0.026, "Book ivory")))
    lathe("Vase", 0.96, LEVELS[3], near + 0.17, [(0, 0), (0.035, 0), (0.06, 0.04), (0.058, 0.08), (0.03, 0.11), (0.016, 0.125), (0.018, 0.135), (0.012, 0.135), (0, 0.125)], "Stoneware", segments=40)
    upright_books(LEVELS[2], nz0 + 0.1, 7, ("Book moss", "Book sage", "Book ivory"), 11)
    olive(0.96, LEVELS[1], near - 0.05)
    basket(0.965, LEVELS[0], near - 0.04, 0.25, 0.4, 0.21)
    # Far unit: bowl, green books, pothos, books, stacked books.
    lathe("Bowl", 0.96, LEVELS[5], far + 0.08, [(0, 0), (0.05, 0), (0.09, 0.025), (0.11, 0.07), (0.104, 0.072), (0.085, 0.03), (0.045, 0.01), (0, 0.01)], "Stoneware", segments=48)
    upright_books(LEVELS[4], far - 0.05, 6, ("Book moss", "Book sage"), 5, lean_last=True)
    pothos(LEVELS[3], far + 0.02, ((-0.06, 0.32), (0.02, 0.42), (0.09, 0.25)))
    upright_books(LEVELS[2], fz0 + 0.05, 6, ("Book ivory", "Book sand", "Book taupe", "Book ivory"), 9)
    stacked_books(LEVELS[1], far + 0.1, ((0.25, 0.034, "Book sand"), (0.23, 0.03, "Book moss")))


# ---------------------------------------------------------------- wallpaper

def wallpaper():
    """Dark dunes at dusk spanning both screens."""
    w, h = 1024, 256
    yy, xx = np.mgrid[0:h, 0:w] / np.array([h, w])[:, None, None]
    sky = np.array([0.16, 0.15, 0.16]) * (1 - yy[..., None]) + np.array([0.33, 0.28, 0.25]) * yy[..., None]
    img = sky.copy()
    for k, (base, amp, freq, phase, tone) in enumerate(((0.55, 0.08, 1.3, 0.4, 0.3), (0.66, 0.07, 1.9, 1.7, 0.22), (0.78, 0.06, 2.6, 0.9, 0.15))):
        crest = base - amp * np.sin(math.tau * freq * xx + phase) - 0.03 * np.sin(math.tau * 4.1 * xx + k)
        below = yy > crest
        # Lit on the side facing the low sun, dark on the other.
        slope = np.cos(math.tau * freq * xx + phase)
        light = tone + 0.18 * np.clip(slope, 0, 1) * np.exp(-(yy - crest) * 9)
        sand = np.stack([light * 1.15, light * 0.98, light * 0.86], -1)
        img = np.where(below[..., None], sand, img)
    pixels = np.ones((h, w, 4), np.float32)
    pixels[:, :, :3] = np.clip(img, 0, 1)[::-1]
    image = bpy.data.images.new("office-screen", w, h)
    image.pixels.foreach_set(pixels.ravel())
    image.filepath_raw = str(SCREEN)
    image.file_format = "JPEG"
    image.save(quality=88)


def main():
    kit.reset()
    desk()
    monitors()
    keyboard_and_mouse()
    lamp()
    pen_cup()
    pilea(2.165, TOP, -2.47)
    chair()
    for z0, z1 in UNITS:
        bookcase(z0, z1)
    styling()
    hidden = occluders(
        (
            (0.8, 5.1, -0.01, 0, -2.65, -0.15),  # floor
            (0.7, 5.2, 0, H, -2.75, -2.65),  # desk wall
            (0.7, 0.8, 0, H, -2.7, -0.1),  # bookcase wall
            (5.1, 5.2, 0, H, -2.7, -0.1),  # glazing
        )
    )
    kit.export(kit.bake(hidden), OUT, MATERIALS)
    wallpaper()


main()
