"""Builds the Piso -1 garden in Blender, bakes its soft shadows and writes
assets/models/garden.json for src/house/lower/garden.js. It also draws the
lawn and pool-tile textures, assets/textures/garden-*.jpg.

Run with Blender 4.2 or later (helpers in tools/blender_kit.py):
  /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --python tools/make_pool.py

Sizes and positions follow the model: the 3 x 8 m pool with its 20 cm
coping, shallow ledge and stair, the planting bed beyond it, and the
barbecue counter with its back and side walls. The pool and barbecue photos
set the style: travertine coping and worktop, sand tiles, lavender, grey
shrubs and olive trees in dark mulch, a built-in grill, a sink, and black
cabinet doors.
"""
import math
import random
import sys
from pathlib import Path

import bmesh
import bpy
import numpy as np
from mathutils import Matrix, Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
from blender_kit import cut, cylinder, ellipsoid, finish_object, occluders, pipe, span, to_blender  # noqa: E402
import blender_kit as kit  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "models" / "garden.json"
TEXTURES = ROOT / "assets" / "textures"

# Name: (sRGB colour, roughness, metalness). garden.js styles some by name.
MATERIALS = {
    "Pool tile": ("ffffff", 0.3, 0),
    "Travertine": ("e2d3b9", 0.7, 0),
    "Render": ("f3efe6", 0.95, 0),
    "Cabinet black": ("2a2a2a", 0.55, 0.1),
    "Steel": ("c6c9cb", 0.25, 0.85),
    "Grate": ("3a3b3c", 0.5, 0.6),
    "Firebrick": ("b9a58a", 0.9, 0),
    "Charcoal": ("232323", 0.95, 0),
    "Mulch": ("4a3a2c", 1.0, 0),
    "Lavender leaf": ("8f9c7e", 0.85, 0),
    "Lavender flower": ("8770b3", 0.8, 0),
    "Shrub leaf": ("a2ab92", 0.85, 0),
    "Olive bark": ("85745f", 0.9, 0),
    "Olive leaf": ("7f8d60", 0.75, 0),
}

POOL_X, POOL_Z, POOL_W, POOL_D = 10.6, 2.3, 3.0, 8.0  # src/house/constants.js
FLOOR_Y, COPING_Y = -1.38, 0.03
BED_X = POOL_X + POOL_W + 0.22
BED_W = 0.86
COUNTER_Y, FRONT_Z = 0.88, 9.6  # barbecue base top and front face


class Foliage:
    """Collects thousands of small leaves, stems and flower spikes into one
    mesh per material. Blender slows down badly with one object each."""

    def __init__(self):
        self.meshes = {}

    def _bm(self, mat):
        return self.meshes.setdefault(mat, bmesh.new())

    def blade(self, x, y, z, w, l, mat, turn):
        """A flat leaf: a diamond w wide and l long (half sizes), turned like an
        ellipsoid. The page draws these materials double-sided."""
        m = Matrix.Translation(to_blender(x, y, z)) @ Matrix.Rotation(turn[1], 4, "Z") @ Matrix.Rotation(turn[0], 4, "X")
        bm = self._bm(mat)
        bm.faces.new([bm.verts.new(m @ Vector(co)) for co in ((0, -l, 0), (w, 0, 0.002), (0, l, 0), (-w, 0, 0.002))])

    def stem(self, a, b, r, mat):
        """A thin three-sided stalk from a to b (page coordinates)."""
        a, b = to_blender(*a), to_blender(*b)
        d = (b - a).normalized()
        u = d.orthogonal().normalized()
        v = d.cross(u)
        ring = [u * math.cos(k * math.tau / 3) * r + v * math.sin(k * math.tau / 3) * r for k in range(3)]
        bm = self._bm(mat)
        lo = [bm.verts.new(a + o) for o in ring]
        hi = [bm.verts.new(b + o) for o in ring]
        for k in range(3):
            bm.faces.new((lo[k], lo[(k + 1) % 3], hi[(k + 1) % 3], hi[k]))

    def spike(self, x, y, z, r, h, mat):
        """A flower spike: a slim double cone, h tall, standing on (x, y, z)."""
        c = to_blender(x, y, z)
        bm = self._bm(mat)
        bottom, top = bm.verts.new(c), bm.verts.new(c + Vector((0, 0, h)))
        ring = [bm.verts.new(c + Vector((r * math.cos(k * math.tau / 6), r * math.sin(k * math.tau / 6), h * 0.4))) for k in range(6)]
        for k in range(6):
            bm.faces.new((bottom, ring[(k + 1) % 6], ring[k]))
            bm.faces.new((top, ring[k], ring[(k + 1) % 6]))

    def finish(self):
        for mat, bm in self.meshes.items():
            finish_object(bm, mat, mat, density=0, smooth=mat == "Lavender flower")
        self.meshes = {}


FOLIAGE = Foliage()


def leaf_turn(a, t):
    """Ellipsoid turn that points its long (z) axis along page direction a, pitched up by t."""
    return (t, math.atan2(-math.cos(a), -math.sin(a)))


# ---------------------------------------------------------------- pool

def pool():
    x0, x1, z0, z1 = POOL_X, POOL_X + POOL_W, POOL_Z, POOL_Z + POOL_D
    span("Pool floor", x0, x1, FLOOR_Y - 0.1, FLOOR_Y, z0, z1, "Pool tile", density=0.25)
    for a, b in ((x0 - 0.2, x0), (x1, x1 + 0.2)):
        span("Pool wall", a, b, FLOOR_Y - 0.02, -0.05, z0 - 0.2, z1 + 0.2, "Pool tile", density=0.25)
    for a, b in ((z0 - 0.2, z0), (z1, z1 + 0.2)):
        span("Pool wall", x0, x1, FLOOR_Y - 0.02, -0.05, a, b, "Pool tile", density=0.25)
    span("Pool ledge", x0, x1, FLOOR_Y, -0.38, z0, z0 + 1.1, "Pool tile", density=0.25)
    for i in range(3):
        top = FLOOR_Y + 0.8 - i * 0.2
        span("Pool step", x0, x0 + 1, FLOOR_Y, top, z0 + 1.1 + i * 0.3, z0 + 1.4 + i * 0.3, "Pool tile", density=0.25)
    # Travertine coping, 20 cm, lipping 2 cm over the water.
    lip = 0.02
    span("Coping", x0 - 0.2, x0 + lip, -0.05, COPING_Y, z0 - 0.2, z1 + 0.2, "Travertine", bevel=0.01, density=0.2)
    span("Coping", x1 - lip, x1 + 0.2, -0.05, COPING_Y, z0 - 0.2, z1 + 0.2, "Travertine", bevel=0.01, density=0.2)
    span("Coping", x0 + lip, x1 - lip, -0.05, COPING_Y, z0 - 0.2, z0 + lip, "Travertine", bevel=0.01, density=0.2)
    span("Coping", x0 + lip, x1 - lip, -0.05, COPING_Y, z1 - lip, z1 + 0.2, "Travertine", bevel=0.01, density=0.2)


# ---------------------------------------------------------------- planting

def lavender(x, z, rnd, size=1.0):
    """A mound of grey-green leaves with purple spikes on slender stems."""
    for _ in range(int(110 * size * size)):
        a, r = rnd.uniform(0, math.tau), 0.2 * size * math.sqrt(rnd.random())
        y = 0.04 + 0.22 * size * math.sqrt(max(0, 1 - (r / (0.21 * size)) ** 2)) * rnd.uniform(0.7, 1)
        FOLIAGE.blade(x + r * math.cos(a), y, z + r * math.sin(a), 0.007, 0.03, "Lavender leaf", leaf_turn(a, rnd.uniform(0.2, 1.1)))
    for _ in range(int(55 * size * size)):
        a, r = rnd.uniform(0, math.tau), 0.08 * size * math.sqrt(rnd.random())
        lean = rnd.uniform(0.15, 0.4)
        h = rnd.uniform(0.4, 0.55) * size
        top = (x + (r + lean * h) * math.cos(a), h, z + (r + lean * h) * math.sin(a))
        FOLIAGE.stem((x + r * math.cos(a), 0.05, z + r * math.sin(a)), top, 0.0018, "Lavender leaf")
        FOLIAGE.spike(*top, 0.009, 0.075, "Lavender flower")


def shrub(x, z, rnd, r=0.34, h=0.38):
    """Rounded grey shrub (santolina, curry plant) of small leaves."""
    for _ in range(300):
        a = rnd.uniform(0, math.tau)
        e = math.asin(rnd.uniform(0, 1))
        d = rnd.uniform(0.8, 1.0)
        px, py, pz = x + r * d * math.cos(a) * math.cos(e), 0.02 + h * d * math.sin(e), z + r * d * math.sin(a) * math.cos(e)
        FOLIAGE.blade(px, py, pz, 0.013, 0.026, "Shrub leaf", leaf_turn(a, rnd.uniform(-0.3, 1.2)))
    ellipsoid("Shrub core", x, 0.02, z, r * 0.85, h * 0.85, r * 0.85, "Lavender leaf", segments=12)


def olive_tree(x, z, rnd, scale=1.0):
    """Garden olive: a leaning, forked trunk under a broad grey-green crown."""
    s = scale
    trunk = [(x, 0, z), (x + 0.06 * s, 0.35 * s, z - 0.03 * s), (x - 0.05 * s, 0.7 * s, z + 0.04 * s), (x + 0.02 * s, 1.0 * s, z)]
    pipe("Olive trunk", trunk, 0.045 * s, "Olive bark", resolution=3)
    centre = (x, 1.7 * s, z)
    radii = (0.85 * s, 0.6 * s, 0.85 * s)
    for b in range(7):
        a = b * 2.399
        tip = (centre[0] + radii[0] * 0.75 * math.cos(a), centre[1] + rnd.uniform(-0.1, 0.35) * s, centre[2] + radii[2] * 0.75 * math.sin(a))
        mid = ((x + tip[0]) / 2, (1.15 * s + tip[1]) / 2 + 0.08 * s, (z + tip[2]) / 2)
        pipe("Olive branch", [trunk[-1], mid, tip], 0.022 * s, "Olive bark", resolution=2)
    for _ in range(1800):
        a = rnd.uniform(0, math.tau)
        e = math.asin(rnd.uniform(-0.6, 1))
        d = rnd.uniform(0.6, 1.0) * (1 + 0.15 * math.sin(3 * a + 2 * e))
        p = (centre[0] + radii[0] * d * math.cos(a) * math.cos(e), centre[1] + radii[1] * d * math.sin(e), centre[2] + radii[2] * d * math.sin(a) * math.cos(e))
        FOLIAGE.blade(*p, 0.014, 0.055, "Olive leaf", leaf_turn(a + rnd.uniform(-1.2, 1.2), rnd.uniform(-0.6, 0.9)))


def planting():
    span("Mulch", BED_X, BED_X + BED_W, -0.143, -0.003, POOL_Z - 0.24, POOL_Z + POOL_D + 0.24, "Mulch", density=0.25)
    rnd = random.Random(31)
    cx = BED_X + BED_W / 2
    olive_tree(cx + 0.05, 3.2, rnd)
    olive_tree(cx - 0.02, 8.6, rnd, 0.85)
    for z, dx, size in ((2.3, -0.08, 1.4), (4.45, 0.1, 1.5), (5.65, -0.1, 1.4), (7.0, 0.08, 1.5), (9.55, -0.06, 1.4)):
        lavender(cx + dx, z, rnd, size)
    for z, dx in ((3.9, -0.12), (5.05, 0.12), (6.35, 0.0), (7.75, -0.1), (10.25, 0.08)):
        shrub(cx + dx, z, rnd)
    FOLIAGE.finish()


# ---------------------------------------------------------------- barbecue

def barbecue():
    # Rendered back and side walls, capped in travertine.
    span("Back wall", 5.6, 7.9, 0, 1.32, 10.25, 10.55, "Render", density=0.15)
    span("Side wall", 7.6, 7.9, 0, 1.32, FRONT_Z, 10.25, "Render", density=0.15)
    span("Wall cap", 5.58, 7.92, 1.32, 1.35, 10.23, 10.57, "Travertine", bevel=0.004)
    span("Wall cap", 7.58, 7.92, 1.32, 1.35, FRONT_Z - 0.02, 10.23, "Travertine", bevel=0.004)
    # Rendered base under the grill, black cabinet doors under the sink.
    span("Grill base", 5.6, 6.45, 0, COUNTER_Y, FRONT_Z, 10.25, "Render", density=0.15)
    span("Cabinet", 6.45, 7.6, 0, COUNTER_Y, FRONT_Z + 0.02, 10.25, "Render", density=0.15)
    span("Plinth", 6.45, 7.6, 0, 0.07, FRONT_Z + 0.01, FRONT_Z + 0.04, "Cabinet black", density=0)
    for i in range(2):
        a = 6.46 + i * 0.57
        span("Door", a, a + 0.555, 0.075, COUNTER_Y - 0.01, FRONT_Z, FRONT_Z + 0.02, "Cabinet black", bevel=0.003)
    # Travertine worktop with an undermount sink.
    top = span("Worktop", 5.6, 7.6, COUNTER_Y, COUNTER_Y + 0.04, FRONT_Z - 0.025, 10.25, "Travertine", bevel=0.006)
    cut(top, span("cutter", 6.58, 7.02, COUNTER_Y - 0.1, COUNTER_Y + 0.1, 9.72, 10.1, "Travertine", density=0))
    basin = span("Sink", 6.57, 7.03, COUNTER_Y - 0.2, COUNTER_Y, 9.71, 10.11, "Steel", density=0)
    cut(basin, span("cutter", 6.59, 7.01, COUNTER_Y - 0.18, COUNTER_Y + 0.05, 9.73, 10.09, "Steel", bevel=0.02, density=0))
    cylinder("Waste", 6.8, COUNTER_Y - 0.178, 9.91, 0.03, 0.03, 0.004, "Steel", segments=24)
    tz, r = 10.18, 0.11
    cylinder("Tap base", 6.8, COUNTER_Y + 0.05, tz, 0.022, 0.024, 0.012, "Steel", segments=24)
    arc = [(6.8, COUNTER_Y + 0.3 + r * math.sin(a), tz - r + r * math.cos(a)) for a in [math.pi * i / 16 for i in range(17)]]
    pipe("Tap", [(6.8, COUNTER_Y + 0.05, tz)] + arc + [(6.8, COUNTER_Y + 0.24, tz - 2 * r)], 0.014, "Steel")
    pipe("Tap lever", [(6.814, COUNTER_Y + 0.13, tz), (6.87, COUNTER_Y + 0.14, tz)], 0.006, "Steel")
    # Built-in grill: a travertine-framed firebox on the worktop.
    gx0, gx1 = 5.66, 6.44
    box = span("Grill surround", gx0, gx1, COUNTER_Y + 0.04, 1.32, FRONT_Z - 0.02, 10.25, "Travertine", bevel=0.005, density=0.1)
    cut(box, span("cutter", gx0 + 0.07, gx1 - 0.07, COUNTER_Y + 0.07, 1.25, FRONT_Z - 0.1, 10.18, "Firebrick", density=0), transfer_materials=True)
    span("Charcoal tray", gx0 + 0.08, gx1 - 0.08, COUNTER_Y + 0.07, COUNTER_Y + 0.1, FRONT_Z + 0.06, 10.16, "Grate", density=0)
    for i in range(9):
        cx = gx0 + 0.11 + i * (gx1 - gx0 - 0.22) / 8
        for j in range(4):
            ellipsoid("Charcoal", cx + 0.015 * (j % 2), COUNTER_Y + 0.105, FRONT_Z + 0.12 + j * 0.13, 0.03, 0.016, 0.04, "Charcoal", segments=6)
    for i in range(15):
        bx = gx0 + 0.09 + i * (gx1 - gx0 - 0.18) / 14
        cylinder("Grate bar", bx, COUNTER_Y + 0.18, (FRONT_Z + 10.16) / 2, 0.004, 0.004, 0.54, "Grate", axis="z", segments=8)
    for bz in (FRONT_Z + 0.04, 10.14):
        cylinder("Grate rail", (gx0 + gx1) / 2, COUNTER_Y + 0.18, bz, 0.006, 0.006, gx1 - gx0 - 0.15, "Grate", axis="x", segments=8)


# ---------------------------------------------------------------- textures

rng = np.random.default_rng(8)


def save(name, rgb, quality=84):
    h, w = rgb.shape[:2]
    pixels = np.ones((h, w, 4), np.float32)
    pixels[:, :, :3] = np.clip(rgb, 0, 1)[::-1]
    image = bpy.data.images.new(name, w, h)
    image.pixels.foreach_set(pixels.ravel())
    image.filepath_raw = str(TEXTURES / f"{name}.jpg")
    image.file_format = "JPEG"
    image.save(quality=quality)


def noise(n, blur):
    f = np.fft.fftfreq(n)
    k = np.exp(-2 * np.pi**2 * (f[:, None] ** 2 + f[None] ** 2) * blur**2)
    field = np.real(np.fft.ifft2(np.fft.fft2(rng.standard_normal((n, n))) * k))
    return (field - field.mean()) / field.std()


def caustics():
    """1 m of pale aqua pool tile under the bright net of the sun's caustics."""
    n, cells = 512, 34
    pts = rng.random((cells, 2)) * n
    yy, xx = np.mgrid[0:n, 0:n]
    best = np.full((n, n), 1e9)
    second = np.full((n, n), 1e9)
    for py, px in pts:
        for oy in (-n, 0, n):
            for ox in (-n, 0, n):
                d = np.hypot(yy - py - oy, xx - px - ox)
                second = np.where(d < best, best, np.minimum(second, d))
                best = np.minimum(best, d)
    edge = np.exp(-((second - best) / 3.2) ** 2)
    warp = 0.6 + 0.4 * (noise(n, 30) * 0.5 + 0.5)
    tile = np.array([0.6, 0.8, 0.78]) * (1 + 0.03 * noise(n, 2)[:, :, None])
    # 2 cm mosaic joints, slightly darker.
    joints = ((yy % 10 < 1) | (xx % 10 < 1)).astype(float)
    tile *= 1 - 0.05 * joints[:, :, None]
    save("garden-caustics", tile + np.array([0.28, 0.3, 0.24]) * (edge * warp)[:, :, None])


def grass():
    """1 m of lawn: fine blades over soft patches of lighter and darker green."""
    n = 512
    blades = noise(n, 0.6)
    patch = noise(n, 40)
    mid = noise(n, 8)
    tone = 0.6 + 0.1 * blades + 0.025 * patch + 0.03 * mid
    base = np.array([0.42, 0.6, 0.27])
    tip = np.array([0.6, 0.72, 0.36])
    mix = np.clip(0.5 + 0.35 * blades, 0, 1)[:, :, None]
    save("garden-grass", (base * (1 - mix) + tip * mix) * tone[:, :, None] / 0.6)


def main():
    kit.reset()
    pool()
    planting()
    barbecue()
    hidden = occluders(
        (
            (8.1, 10.4, -0.065, -0.055, -0.5, 11.5),  # lawn and terrace
            (14.7, 16.0, -0.065, -0.055, -0.5, 11.5),
            (10.4, 14.7, -0.065, -0.055, -0.5, 2.1),
            (10.4, 14.7, -0.065, -0.055, 10.5, 11.5),
            (5.25, 8.1, -0.01, 0, 8.0, 11.0),  # terrace under the barbecue
        )
    )
    # Fewer samples than indoors: the garden is large, and foliage hides the noise.
    kit.export(kit.bake(hidden, samples=512), OUT, MATERIALS)
    caustics()
    grass()


main()
