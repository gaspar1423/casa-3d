"""Builds the Piso -1 living and dining furniture in Blender, bakes its soft
shadows and writes assets/models/living.json for src/house/lower/living.js.

Run with Blender 4.2 or later (helpers in tools/blender_kit.py):
  /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --python tools/make_living.py

Sizes and positions follow the model, which decides what exists and where; the
living-room photo only sets the style. The sofa, chairs, rug, curtains and floor
lamp stay in the page's own code.
"""
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from blender_kit import H, Matrix, box, bpy, cut, cylinder, ellipsoid, lathe, occluders, pipe, span, to_blender  # noqa: E402
import blender_kit as kit  # noqa: E402

OUT = Path(__file__).resolve().parent.parent / "assets" / "models" / "living.json"

# Name: (sRGB colour, roughness, metalness). living.js styles each by name.
MATERIALS = {
    "Oak": ("c09b72", 0.6, 0),
    "Reveal": ("6b5a45", 0.8, 0),
    "Fireplace steel": ("26282a", 0.45, 0.6),
    "Firebox": ("151413", 0.9, 0),
    "Log": ("3b2a1e", 0.9, 0),
    "Ember": ("ff6a1f", 0.9, 0),
    "Flame": ("e0782a", 0.9, 0),
    "TV frame": ("1c1d1e", 0.4, 0.3),
    "Screen": ("293936", 0.08, 0),
    "Ceramic": ("ece5d8", 0.4, 0),
    "Stoneware": ("d6c7b0", 0.8, 0),
    "Porcelain": ("d4c4ad", 0.37, 0),
    "Leaf": ("7f9a72", 0.75, 0),
    "Olive leaf": ("8f9d7a", 0.7, 0),
    "Stem": ("6a5a43", 0.8, 0),
    "Book sage": ("889d8b", 0.85, 0),
    "Book cream": ("e7ddc8", 0.85, 0),
    "Book oak": ("c09b72", 0.85, 0),
    "Apple": ("a74732", 0.45, 0),
    "Pear": ("a7ad64", 0.5, 0),
    "Orange": ("d89547", 0.55, 0),
}


def turn_about_y(obj, x, z, angle):
    """Rotates an object about the vertical axis through (x, z), as the page's rotation.y."""
    c = to_blender(x, 0, z)
    obj.matrix_world = Matrix.Translation(c) @ Matrix.Rotation(angle, 4, "Z") @ Matrix.Translation(-c) @ obj.matrix_world


# ---------------------------------------------------------------- furniture
def table(name, x, z, w, d, h):
    """Oak table: a 70 mm top with eased edges on four square legs."""
    box(name + " top", x, h - 0.035, z, w, 0.07, d, "Oak", bevel=0.006)
    for i in (-1, 1):
        for j in (-1, 1):
            box(name + " leg", x + i * (w / 2 - 0.09), (h - 0.07) / 2, z + j * (d / 2 - 0.09), 0.066, h - 0.07, 0.066, "Oak", bevel=0.004, density=0.1)


def book(x, y, z, w, d, h, cover, angle=0.0):
    pages = box("Book pages", x, y + h / 2, z, w - 0.006, h - 0.006, d - 0.005, "Book cream", density=0)
    covers = [box("Book cover", x, level, z, w, 0.004, d, cover, density=0) for level in (y + 0.002, y + h - 0.002)]
    for o in [pages, *covers]:
        turn_about_y(o, x, z, angle)


def branch_vase(x, y, z, radius, height, branches, reach, leaf_mat="Olive leaf", seed=1):
    """Round ceramic vase holding arching branches of small leaves."""
    lathe(
        "Vase",
        x,
        y,
        z,
        [(0, 0), (radius * 0.55, 0), (radius * 0.95, height * 0.3), (radius, height * 0.5), (radius * 0.8, height * 0.82), (radius * 0.42, height * 0.95), (radius * 0.4, height), (radius * 0.34, height), (0, height * 0.9)],
        "Ceramic",
    )
    top = y + height
    for b in range(branches):
        yaw = b * math.tau / branches + seed
        lean = 0.35 + 0.25 * ((b * 7 + seed) % 3) / 2
        length = reach * (0.75 + 0.25 * ((b * 5 + seed) % 4) / 3)
        pts = []
        for i in range(9):
            t = i / 8
            r = length * math.sin(lean) * t + 0.04 * length * t * t
            pts.append((x + r * math.cos(yaw), top - 0.05 + length * math.cos(lean) * t - 0.12 * length * t * t, z + r * math.sin(yaw)))
        pipe("Stem", pts, 0.0022, "Stem", resolution=1)
        for i in range(2, 9):
            px, py, pz = pts[i]
            for side in (-1, 1):
                a = yaw + side * 1.1 + 0.3 * math.sin(i * 3 + b)
                ellipsoid("Leaf", px + 0.014 * math.cos(a), py + 0.004, pz + 0.014 * math.sin(a), 0.022, 0.0025, 0.007, leaf_mat, turn=(0.4 * side, a), segments=6)


def fireplace(x, z):
    """Suspended steel fireplace on its flue, open towards the dining table, with a fire inside."""
    base = 0.77
    profile = [(0, 0), (0.12, 0.004), (0.24, 0.035), (0.315, 0.1), (0.34, 0.19), (0.33, 0.29), (0.28, 0.39), (0.19, 0.48), (0.11, 0.545), (0.088, 0.57), (0, 0.57)]
    body = lathe("Fireplace", x, base, z, profile, "Fireplace steel", segments=64)
    # The opening: a rounded box carved into the body towards -z, its walls lined as a firebox.
    cutter = span("cutter", x - 0.2, x + 0.2, base + 0.12, base + 0.36, z - 0.5, z + 0.08, "Firebox", density=0)
    cut(body, cutter, transfer_materials=True)
    span("Fire bed", x - 0.19, x + 0.19, base + 0.12, base + 0.13, z - 0.2, z + 0.06, "Firebox", density=0)
    for dx, dz, angle in ((-0.06, -0.06, 0.25), (0.05, -0.02, -0.3), (0, 0.02, 0.05)):
        log = cylinder("Log", x + dx, base + 0.155, z + dz, 0.028, 0.03, 0.3, "Log", axis="x", segments=12)
        turn_about_y(log, x + dx, z + dz, angle)
    for dx in (-0.08, -0.03, 0.02, 0.07):
        ellipsoid("Ember", x + dx, base + 0.15, z - 0.07, 0.035, 0.012, 0.03, "Ember", segments=10)
    for dx, h, s in ((-0.09, 0.08, 0.025), (-0.035, 0.12, 0.032), (0.02, 0.14, 0.035), (0.08, 0.09, 0.026)):
        ellipsoid("Flame", x + dx, base + 0.17 + h / 2, z - 0.05, s, h / 2, s * 0.7, "Flame", segments=12)
    cylinder("Flue", x, (base + 0.565 + H) / 2, z, 0.086, 0.086, H - base - 0.565, "Fireplace steel", segments=32, density=0.1)
    cylinder("Flue collar", x, H - 0.02, z, 0.11, 0.11, 0.04, "Fireplace steel", segments=32, bevel=0.003)


def tv_wall(x, z):
    """Low oak media unit with four handleless doors, and a slim wall-mounted television."""
    w, d, h = 2.85, 0.38, 0.4
    front = z - d / 2
    span("Media plinth", x - w / 2 + 0.04, x + w / 2 - 0.04, 0, 0.04, front + 0.04, z + d / 2, "Reveal", density=0.1)
    span("Media unit", x - w / 2, x + w / 2, 0.04, h, front + 0.019, z + d / 2, "Oak", bevel=0.003, density=0.1)
    span("Media reveal", x - w / 2 + 0.003, x + w / 2 - 0.003, 0.045, h - 0.005, front + 0.017, front + 0.019, "Reveal", density=0.1)
    leaf = w / 4
    for i in range(4):
        cx = x - w / 2 + (i + 0.5) * leaf
        span("Media door", cx - leaf / 2 + 0.0015, cx + leaf / 2 - 0.0015, 0.045, h - 0.005, front, front + 0.018, "Oak", bevel=0.0015)
    # Television: 1.22 × 0.69 m, 4 cm deep, 3 cm off the wall.
    span("TV", 2.01, 3.23, 0.775, 1.465, 10.2185, 10.2615, "TV frame", bevel=0.004, density=0.08)
    span("TV screen", 2.016, 3.224, 0.781, 1.459, 10.2179, 10.2185, "Screen", density=0)
    # Styling on the unit, as in the photo.
    branch_vase(3.55, h, z - 0.02, 0.07, 0.2, 7, 0.32, leaf_mat="Leaf", seed=2)
    book(1.6, h, z, 0.28, 0.21, 0.035, "Book sage", 0.05)
    book(1.6, h + 0.035, z, 0.24, 0.18, 0.03, "Book cream", -0.12)
    lathe("Bowl", 1.62, h + 0.065, z, [(0, 0), (0.03, 0), (0.06, 0.03), (0.065, 0.045), (0.06, 0.045), (0.028, 0.006), (0, 0.006)], "Stoneware")


def shelves():
    """Corner oak shelves with books and ceramics."""
    for y in (0.35, 0.77, 1.19, 1.61, 2.03):
        box("Shelf", -1.5, y, 8.1, 0.28, 0.035, 2.93, "Oak", bevel=0.003, density=0.1)
        box("Shelf", -0.78, y, 9.64, 1.43, 0.035, 0.28, "Oak", bevel=0.003, density=0.1)
    covers = ["Book sage", "Book oak", "Book cream"]
    for i in range(9):
        h = 0.31 + (i % 3) * 0.024
        box("Book", -0.99 + 0.053 * i, 0.7875 + h / 2, 9.62, 0.043, h, 0.19, covers[i % 3], bevel=0.002, density=0)
    vase = lambda x, y, z, r, h, m="Ceramic": lathe("Vase", x, y, z, [(0, 0), (r * 0.6, 0), (r, h * 0.35), (r * 0.9, h * 0.7), (r * 0.45, h * 0.9), (r * 0.42, h), (r * 0.36, h), (0, h * 0.85)], m)
    bowl = lambda x, y, z, r, m="Stoneware": lathe("Bowl", x, y, z, [(0, 0), (r * 0.5, 0), (r * 0.92, r * 0.45), (r, r * 0.62), (r * 0.93, r * 0.62), (r * 0.45, r * 0.08), (0, r * 0.08)], m)
    jar = lambda x, y, z, r, h, m="Stoneware": lathe("Jar", x, y, z, [(0, 0), (r, 0), (r, h * 0.9), (r * 0.7, h), (r * 0.3, h * 1.08), (0, h * 1.08)], m)
    top = lambda y: y + 0.0175
    # Back shelves (z 9.64), from the top down.
    vase(-0.3, top(2.03), 9.64, 0.07, 0.26)
    jar(-0.62, top(2.03), 9.64, 0.05, 0.12)
    bowl(-0.35, top(1.61), 9.64, 0.11)
    vase(-0.78, top(1.61), 9.64, 0.05, 0.16, "Stoneware")
    vase(-0.92, top(1.61), 9.64, 0.04, 0.12)
    vase(-0.4, top(1.19), 9.64, 0.08, 0.22)
    bowl(-0.98, top(1.19), 9.64, 0.09, "Ceramic")
    vase(-0.3, top(0.77), 9.64, 0.06, 0.2, "Stoneware")
    jar(-0.5, top(0.35), 9.64, 0.07, 0.18)
    bowl(-1.0, top(0.35), 9.64, 0.12, "Ceramic")
    # Side shelves (x -1.5).
    vase(-1.5, top(1.61), 8.6, 0.06, 0.24)
    vase(-1.5, top(1.61), 8.42, 0.045, 0.14, "Stoneware")
    bowl(-1.5, top(1.19), 8.0, 0.1)
    vase(-1.5, top(1.19), 7.3, 0.07, 0.2)
    jar(-1.5, top(0.77), 8.8, 0.06, 0.15)
    vase(-1.5, top(0.77), 7.0, 0.05, 0.18, "Stoneware")
    bowl(-1.5, top(0.35), 9.0, 0.12, "Ceramic")
    # A trailing plant on the top shelf, strands falling over the edge.
    px, pz, py = -1.5, 9.2, top(2.03)
    lathe("Plant pot", px, py, pz, [(0, 0), (0.06, 0), (0.075, 0.12), (0.07, 0.12), (0, 0.11)], "Ceramic")
    for s in range(9):
        a = s * 2.1
        out = (0.03 + 0.02 * (s % 3)) * math.cos(a)
        pts = [(px + 0.04 * math.cos(a) * min(1, t * 2) + (0.12 if t > 0.25 else 0) * max(0, t - 0.25), py + 0.14 - 0.9 * max(0, t - 0.25) ** 1.2 * (0.6 + 0.08 * (s % 4)), pz + 0.04 * math.sin(a) + out * t) for t in [i / 10 for i in range(11)]]
        pipe("Stem", pts, 0.0018, "Stem", resolution=1)
        for i, (lx, ly, lz) in enumerate(pts[1:], 1):
            ellipsoid("Leaf", lx + 0.01, ly, lz + 0.008 * (-1) ** i, 0.018, 0.004, 0.014, "Leaf", turn=(0.6 * (-1) ** i, a + i), segments=6)


def dining():
    table("Dining table", 2.7, 5.3, 2.25, 1.04, 0.75)
    # Fruit bowl and a round vase of olive branches.
    lathe("Fruit bowl", 2.72, 0.75, 5.32, [(0, 0), (0.09, 0), (0.16, 0.032), (0.21, 0.088), (0.204, 0.094), (0.15, 0.046), (0.08, 0.011), (0, 0.011)], "Porcelain", segments=48)
    for dx, dz, r, m in ((-0.063, 0, 0.053, "Apple"), (0.047, -0.064, 0.048, "Orange"), (0.058, 0.054, 0.052, "Pear"), (-0.012, 0.075, 0.043, "Apple")):
        ellipsoid("Fruit", 2.72 + dx, 0.827, 5.32 + dz, r, r * 0.98, r, m)
        cylinder("Fruit stalk", 2.72 + dx, 0.827 + r, 5.32 + dz, 0.002, 0.003, 0.013, "Stem", segments=6)
    branch_vase(2.27, 0.75, 5.24, 0.1, 0.2, 9, 0.42, seed=1)


def coffee_table():
    table("Coffee table", 2.23, 8.79, 0.91, 0.58, 0.33)
    book(2.12, 0.331, 8.81, 0.25, 0.18, 0.035, "Book sage", 0.09)
    book(2.13, 0.366, 8.81, 0.21, 0.16, 0.024, "Book cream", -0.11)


def main():
    kit.reset()
    fireplace(0.42, 9.86)
    tv_wall(2.62, 10.05)
    shelves()
    dining()
    coffee_table()
    hidden = occluders(
        (
            (-1.8, 5.4, -0.01, 0, 3.5, 10.4),  # floor
            (0, 5.4, 0, H, 10.29, 10.4),  # back wall behind the television
            (-1.75, -1.65, 0, H, 5.78, 9.98),  # left wall behind the side shelves
        )
    )
    # The back wall turns from (-1.65, 9.89) to (0, 10.29) behind the corner shelves.
    slant = span("occluder", -0.85, 0.85, 0, H, -0.05, 0.05, "occluder", density=0.25, smooth=False)
    slant.matrix_world = Matrix.Translation(to_blender(-0.825, 0, 10.09 + 0.05)) @ Matrix.Rotation(-math.atan2(0.4, 1.65), 4, "Z")
    hidden.append(slant)
    kit.export(kit.bake(hidden), OUT, MATERIALS)


main()
