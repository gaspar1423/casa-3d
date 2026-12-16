"""Builds the Piso -1 bathroom's vanity in Blender, bakes its soft shadows and
writes assets/models/powder-room.json for src/house/lower/powderRoom.js.

Run with Blender 4.2 or later (helpers in tools/blender_kit.py):
  /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --python tools/make_powder_room.py

Sizes and positions follow the model; the bathroom photo only sets the style.
The toilet (shared with the upstairs bathrooms) and the mirror, which needs a
live reflection, stay in the page's own code.
"""
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from blender_kit import H, cut, cylinder, ellipsoid, lathe, occluders, pipe, span  # noqa: E402
import blender_kit as kit  # noqa: E402

OUT = Path(__file__).resolve().parent.parent / "assets" / "models" / "powder-room.json"

# Room bounds, as src/house/lower/layout.js.
WC_START = -0.15 + (7.6 - 2.3 * 2.5) / 1.5 + 0.15
WC_END = WC_START + 1.45
LEFT, RIGHT = -1.65, -0.15

# Name: (sRGB colour, roughness, metalness). powderRoom.js styles each by name.
MATERIALS = {
    "Vanity lacquer": ("f4efe6", 0.45, 0),
    "Reveal": ("a89a84", 0.8, 0),
    "Oak": ("c09b72", 0.6, 0),
    "Basin ceramic": ("fffcf6", 0.18, 0),
    "Brushed brass": ("d7a451", 0.3, 0.7),
    "Stone": ("ddd2c0", 0.85, 0),
    "Pot ceramic": ("f1ece3", 0.4, 0),
    "Soil": ("3a2c20", 0.95, 0),
    "Pothos leaf": ("5d8c3a", 0.55, 0),
    "Stem": ("5a6e3a", 0.8, 0),
}

X, W, D = -0.93, 1.2, 0.38  # Vanity centre, width and depth.
FRONT = WC_END - D
TOP = 0.765  # Worktop surface.
BOWL_Z = WC_END - 0.22


def vanity():
    """Floating two-drawer unit: fluted fronts with a recessed pull, oak top."""
    span("Vanity", X - W / 2, X + W / 2, 0.2695, 0.7345, WC_END - 0.35, WC_END, "Vanity lacquer", density=0.08)
    span("Vanity top", X - W / 2, X + W / 2, 0.735, TOP, FRONT, WC_END, "Oak", bevel=0.004)
    for y in (0.387, 0.617):
        front = span("Drawer", X - (W - 0.003) / 2, X + (W - 0.003) / 2, y - 0.113, y + 0.113, FRONT + 0.013, FRONT + 0.031, "Vanity lacquer", bevel=0.0015, density=0)
        # No extra vertices on the panel: under the flutes they would bake dark
        # and smear across it; the flutes carry the shading themselves.
        # Finger pull along the top of the drawer, 290 mm wide and 12 mm deep.
        cut(front, span("cutter", X - 0.145, X + 0.145, y + 0.093, y + 0.107, FRONT, FRONT + 0.025, "Reveal", density=0), transfer_materials=True)
        # Half-round flutes, 13.5 mm apart, below the plain band with the pull.
        for i in range(88):
            cylinder("Flute", X + (i - 43.5) * 0.0135, y - 0.0115, FRONT + 0.013, 0.0042, 0.0042, 0.193, "Vanity lacquer", segments=10)


def basin_and_tap():
    lathe(
        "Basin",
        X,
        TOP,
        BOWL_Z,
        [(0, 0), (0.212, 0), (0.229, 0.008), (0.244, 0.031), (0.26, 0.126), (0.258, 0.134), (0.245, 0.134), (0.23, 0.042), (0.207, 0.024), (0.05, 0.014), (0, 0.014)],
        "Basin ceramic",
        segments=72,
        squash=0.55,
    )
    cylinder("Basin waste", X, TOP + 0.016, BOWL_Z, 0.017, 0.017, 0.004, "Brushed brass", segments=24)
    # Tall basin mixer behind the bowl: round body, arched spout, lever on top.
    tz = WC_END - 0.046
    cylinder("Tap body", X, 0.898, tz, 0.017, 0.019, 0.266, "Brushed brass", segments=24, bevel=0.002, density=0.05)
    cylinder("Tap base", X, TOP + 0.004, tz, 0.024, 0.025, 0.008, "Brushed brass", segments=24, bevel=0.002)
    arc = [(X, 0.985 + 0.012 * math.sin(math.pi * t), tz - 0.012 - 0.15 * t) for t in [i / 10 for i in range(11)]]
    pipe("Tap spout", arc + [(X, 0.96, tz - 0.165)], 0.0085, "Brushed brass")
    pipe("Tap lever", [(X, 1.036, tz), (X, 1.04, tz - 0.04), (X, 1.042, tz - 0.085)], 0.0055, "Brushed brass")
    cylinder("Tap cap", X, 1.033, tz, 0.017, 0.017, 0.006, "Brushed brass", segments=24, bevel=0.002)


def dispenser():
    """Stone soap dispenser with a brass pump, on a round stone tray."""
    x, z = -1.39, BOWL_Z
    lathe("Tray", x, TOP, z, [(0, 0), (0.07, 0), (0.078, 0.004), (0.08, 0.012), (0.074, 0.012), (0.07, 0.006), (0, 0.006)], "Stone", segments=48)
    base = TOP + 0.006
    lathe("Dispenser", x, base, z, [(0, 0), (0.034, 0), (0.038, 0.006), (0.038, 0.12), (0.032, 0.132), (0.014, 0.136), (0, 0.136)], "Stone", segments=40)
    cylinder("Pump collar", x, base + 0.142, z, 0.014, 0.014, 0.012, "Brushed brass", segments=20, bevel=0.002)
    cylinder("Pump", x, base + 0.165, z, 0.009, 0.009, 0.035, "Brushed brass", segments=16)
    pipe("Pump nozzle", [(x, base + 0.178, z), (x + 0.045, base + 0.178, z), (x + 0.05, base + 0.172, z)], 0.005, "Brushed brass")


def pothos():
    """Pothos in a ceramic pot, its strands trailing over the front and the end of the vanity."""
    x, z = -0.47, BOWL_Z
    lathe("Pot", x, TOP, z, [(0, 0), (0.063, 0), (0.078, 0.11), (0.081, 0.146), (0.075, 0.146), (0.072, 0.13), (0, 0.13)], "Pot ceramic", segments=40)
    cylinder("Soil", x, TOP + 0.131, z, 0.072, 0.072, 0.004, "Soil", segments=24)
    leaf = lambda px, py, pz, yaw, tilt, s=1.0: ellipsoid("Leaf", px, py, pz, 0.03 * s, 0.004, 0.024 * s, "Pothos leaf", turn=(tilt, yaw), segments=8)
    # A crown of leaves over the pot.
    for i in range(26):
        a = i * 2.399
        r = 0.02 + 0.07 * math.sqrt(i / 26)
        leaf(x + r * math.cos(a), TOP + 0.15 + 0.05 * (1 - r / 0.09) + 0.015 * (i % 3), z + r * math.sin(a), a, 0.5 * math.cos(i), 0.8 + 0.3 * (i % 2))
    # Strands: across the top to the edge, then falling. Edges: front at FRONT, end at X + W / 2.
    strands = [
        ((x - 0.05, FRONT - 0.01), 0.3),
        ((x + 0.02, FRONT - 0.01), 0.22),
        ((x + 0.07, FRONT - 0.01), 0.36),
        ((X + W / 2 + 0.01, z - 0.04), 0.28),
        ((X + W / 2 + 0.01, z + 0.05), 0.18),
    ]
    for s, ((ex, ez), drop) in enumerate(strands):
        pts = []
        for i in range(7):  # over the worktop, sagging onto it
            t = i / 6
            pts.append((x + (ex - x) * t, TOP + 0.13 - 0.1 * t * t + 0.008, z + (ez - z) * t))
        for i in range(1, 9):  # falling, curling slightly outwards
            t = i / 8
            out = 0.02 * math.sin(t * 2 + s)
            dx = out if ez > FRONT else 0.015 * t
            dz = -0.015 * t if ez <= FRONT else out
            pts.append((ex + dx, TOP + 0.02 - drop * t, ez + dz))
        pipe("Stem", pts, 0.0018, "Stem", resolution=1)
        for i, (px, py, pz) in enumerate(pts[2:], 2):
            side = 1 if i % 2 else -1
            yaw = math.atan2(pz - z, px - x) + side * 1.2
            leaf(px + 0.012 * math.cos(yaw), py - 0.01, pz + 0.012 * math.sin(yaw), yaw, 0.9 * side if i > 7 else 0.3 * side, 0.65 + 0.25 * ((i + s) % 3) / 2)


def main():
    kit.reset()
    vanity()
    basin_and_tap()
    dispenser()
    pothos()
    hidden = occluders(
        (
            (LEFT - 0.1, RIGHT + 0.1, -0.01, 0, WC_START - 0.1, WC_END + 0.1),  # floor
            (LEFT - 0.1, RIGHT + 0.1, 0, H, WC_END, WC_END + 0.1),  # wall behind the vanity
            (LEFT - 0.1, RIGHT + 0.1, 0, H, WC_START - 0.1, WC_START),
            (LEFT - 0.1, LEFT, 0, H, WC_START, WC_END),
            (RIGHT, RIGHT + 0.1, 0, H, WC_START, WC_END),
        )
    )
    kit.export(kit.bake(hidden), OUT, MATERIALS)


main()
