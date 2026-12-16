"""Builds the Piso -1 laundry in Blender, bakes its soft shadows and writes
assets/models/laundry.json for src/house/lower/laundry.js.

Run with Blender 4.2 or later (helpers in tools/blender_kit.py):
  /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --python tools/make_laundry.py

Sizes and positions follow the model (sink, washer, dryer, in that order, as
confirmed); the laundry photo only sets the style. The heat pump in the corner
stays in the page's own code.
"""
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from blender_kit import H, cut, cylinder, ellipsoid, lathe, occluders, pipe, span, trailing_plant  # noqa: E402
import blender_kit as kit  # noqa: E402

OUT = Path(__file__).resolve().parent.parent / "assets" / "models" / "laundry.json"

# Name: (sRGB colour, roughness, metalness). laundry.js styles each by name.
MATERIALS = {
    "Appliance white": ("f7f6f1", 0.3, 0),
    "Cabinet white": ("faf9f5", 0.4, 0),
    "Ceramic tub": ("fbfaf5", 0.2, 0),
    "Reveal": ("b5b0a6", 0.8, 0),
    "Chrome": ("cdd0d2", 0.15, 0.9),
    "Drum steel": ("c9cdd0", 0.32, 0.75),
    "Door glass": ("2f3336", 0.05, 0),
    "Door bezel": ("2a2b2c", 0.35, 0),
    "Display": ("1c2224", 0.2, 0),
    "Grille": ("4a4a47", 0.7, 0),
    "Foot": ("5a5a57", 0.6, 0),
    "Oak": ("c09b72", 0.6, 0),
    "Brushed brass": ("cba65d", 0.27, 0.74),
    "Wicker": ("b78a56", 0.85, 0),
    "Wicker dark": ("92663d", 0.9, 0),
    "Towel": ("f5ebd8", 0.98, 0),
    "Bottle": ("ece6da", 0.35, 0),
    "Marble": ("e7e3dc", 0.3, 0),
    "Pot ceramic": ("ece5d8", 0.4, 0),
    "Soil": ("3a2c20", 0.95, 0),
    "Pothos leaf": ("5d8c3a", 0.55, 0),
    "Stem": ("5a6e3a", 0.8, 0),
}

FRONT = -2.037  # Front face of the washer and dryer.
WORKTOP = 0.895


def machine(x, dryer=False):
    """Front-loading washer or heat-pump dryer, 596 × 830 × 600 mm on four feet."""
    body = span("Machine", x - 0.298, x + 0.298, 0.02, 0.85, FRONT - 0.6, FRONT, "Appliance white", bevel=0.012)
    # The drum seen through the door: a stainless cavity carved into the body.
    # It reaches past the front: a cutter flush with a face leaves that face uncut.
    drum = cylinder("cutter", x, 0.415, FRONT - 0.12, 0.2, 0.2, 0.28, "Drum steel", axis="z", segments=48)
    cut(body, drum, transfer_materials=True)
    for i in range(3):  # paddles inside the drum
        a = i * math.tau / 3 + 0.4
        px, py = x + 0.18 * math.cos(a), 0.415 + 0.18 * math.sin(a)
        span("Drum paddle", px - 0.015, px + 0.015, py - 0.015, py + 0.015, FRONT - 0.24, FRONT - 0.05, "Drum steel", bevel=0.006, density=0)
    # Door: chrome ring, dark bezel and a domed, tinted glass.
    ring = [(x + 0.215 * math.cos(a), 0.415 + 0.215 * math.sin(a), FRONT + 0.03) for a in [i * math.tau / 64 for i in range(64)]]
    pipe("Door ring", ring, 0.022, "Chrome", closed=True)
    bezel = [(x + 0.192 * math.cos(a), 0.415 + 0.192 * math.sin(a), FRONT + 0.032) for a in [i * math.tau / 64 for i in range(64)]]
    pipe("Door bezel", bezel, 0.012, "Door bezel", closed=True)
    ellipsoid("Door glass", x, 0.415, FRONT + 0.03, 0.188, 0.188, 0.035, "Door glass", segments=40)
    # Control panel: seam, detergent drawer, programme knob and display.
    span("Panel seam", x - 0.29, x + 0.29, 0.704, 0.707, FRONT, FRONT + 0.001, "Reveal", density=0)
    if not dryer:
        span("Detergent drawer", x - 0.265, x - 0.1, 0.744, 0.796, FRONT, FRONT + 0.008, "Appliance white", bevel=0.004, density=0)
        span("Drawer pull", x - 0.24, x - 0.18, 0.746, 0.752, FRONT + 0.008, FRONT + 0.009, "Reveal", density=0)
    else:
        span("Water tank", x - 0.265, x - 0.1, 0.744, 0.796, FRONT, FRONT + 0.006, "Appliance white", bevel=0.004, density=0)
    cylinder("Knob ring", x - 0.015, 0.77, FRONT + 0.006, 0.036, 0.036, 0.012, "Chrome", axis="z", segments=32, bevel=0.002)
    cylinder("Knob", x - 0.015, 0.77, FRONT + 0.02, 0.029, 0.03, 0.02, "Appliance white", axis="z", segments=32, bevel=0.003)
    span("Knob mark", x - 0.017, x - 0.013, 0.784, 0.794, FRONT + 0.03, FRONT + 0.031, "Display", density=0)
    span("Display", x + 0.067, x + 0.243, 0.738, 0.803, FRONT, FRONT + 0.003, "Display", bevel=0.002, density=0)
    # Kick panel: filter hatch on the washer, vent grille on the dryer.
    if dryer:
        span("Grille frame", x + 0.1, x + 0.236, 0.045, 0.14, FRONT, FRONT + 0.003, "Appliance white", bevel=0.002, density=0)
        for i in range(8):
            for j in range(5):
                gx, gy = x + 0.112 + i * 0.016, 0.058 + j * 0.017
                span("Grille hole", gx, gx + 0.01, gy, gy + 0.01, FRONT + 0.003, FRONT + 0.004, "Grille", density=0)
    else:
        span("Filter hatch", x + 0.09, x + 0.25, 0.05, 0.12, FRONT, FRONT + 0.002, "Appliance white", bevel=0.002, density=0)
        span("Hatch seam", x + 0.09, x + 0.25, 0.049, 0.052, FRONT, FRONT + 0.0025, "Reveal", density=0)
    for fx in (x - 0.24, x + 0.24):
        for fz in (FRONT - 0.55, FRONT - 0.05):
            cylinder("Foot", fx, 0.012, fz, 0.018, 0.02, 0.024, "Foot", segments=16)


def sink_unit(x=-1.12):
    """Freestanding cabinet with a deep ceramic tub, ribbed draining ledge and brass tap."""
    span("Cabinet plinth", x - 0.27, x + 0.27, 0, 0.095, -2.6, -2.11, "Cabinet white", density=0.1)
    span("Cabinet", x - 0.288, x + 0.288, 0.095, 0.709, -2.625, -2.075, "Cabinet white", density=0.08)
    span("Cabinet reveal", x - 0.286, x + 0.286, 0.1, 0.705, -2.075, -2.074, "Reveal", density=0.1)
    span("Cabinet door", x - 0.285, x + 0.285, 0.102, 0.7, -2.074, -2.05, "Cabinet white", bevel=0.002)
    tub = span("Tub", x - 0.3, x + 0.3, 0.709, WORKTOP, -2.64, -2.04, "Ceramic tub", bevel=0.012)
    basin = span("cutter", x - 0.2525, x + 0.2525, 0.735, 1.0, -2.556, -2.27, "Ceramic tub", bevel=0.03, density=0)
    cut(tub, basin)
    ledge = span("cutter", x - 0.2525, x + 0.2525, 0.865, 1.0, -2.262, -2.085, "Ceramic tub", bevel=0.01, density=0)
    cut(tub, ledge)
    for i in range(-9, 10):
        span("Rib", x + i * 0.025 - 0.0045, x + i * 0.025 + 0.0045, 0.865, 0.876, -2.25, -2.097, "Ceramic tub", bevel=0.004, density=0)
    cylinder("Waste", x, 0.737, -2.39, 0.025, 0.025, 0.004, "Chrome", segments=24)
    # Swan-neck tap behind the basin.
    tz = -2.59
    cylinder("Tap base", x, WORKTOP + 0.006, tz, 0.022, 0.024, 0.012, "Brushed brass", segments=24, bevel=0.002)
    r = 0.09
    arc = [(x, 1.12 + r * math.sin(a), tz + r - r * math.cos(a)) for a in [math.pi * i / 16 for i in range(17)]]
    pipe("Tap neck", [(x, WORKTOP + 0.01, tz)] + arc + [(x, 1.06, tz + 2 * r)], 0.0145, "Brushed brass")
    cylinder("Tap aerator", x, 1.058, tz + 2 * r, 0.016, 0.016, 0.012, "Brushed brass", segments=20)
    pipe("Tap lever", [(x + 0.014, 0.95, tz), (x + 0.07, 0.955, tz)], 0.006, "Brushed brass")


def basket(x, y, z, w, d, h, name="Basket"):
    """Woven wicker basket: round weavers over a dark inner wall, stakes between."""
    span(name, x - w / 2 + 0.006, x + w / 2 - 0.006, y, y + 0.008, z - d / 2 + 0.006, z + d / 2 - 0.006, "Wicker dark", density=0)
    t = 0.004  # The inner wall, seen between the weavers.
    for sx in (-1, 1):
        span("Basket wall", x + sx * (w / 2 - 0.012) - t / 2, x + sx * (w / 2 - 0.012) + t / 2, y, y + h - 0.004, z - d / 2 + 0.012, z + d / 2 - 0.012, "Wicker dark", density=0)
    for sz in (-1, 1):
        span("Basket wall", x - w / 2 + 0.012, x + w / 2 - 0.012, y, y + h - 0.004, z + sz * (d / 2 - 0.012) - t / 2, z + sz * (d / 2 - 0.012) + t / 2, "Wicker dark", density=0)
    rows = int((h - 0.012) / 0.0125)
    for j in range(rows):
        yy = y + 0.012 + j * 0.0125
        for sx in (-1, 1):
            cylinder("Weaver", x + sx * (w / 2 - 0.006), yy, z, 0.0068, 0.0068, d - 0.012, "Wicker", axis="z", segments=8)
        for sz in (-1, 1):
            cylinder("Weaver", x, yy, z + sz * (d / 2 - 0.006), 0.0068, 0.0068, w - 0.012, "Wicker", axis="x", segments=8)
    # Upright stakes the weavers wrap round, standing just proud of them.
    for i in range(int(w / 0.032) + 1):
        sx = x - w / 2 + 0.012 + i * (w - 0.024) / int(w / 0.032)
        for sz in (-1, 1):
            cylinder("Stake", sx, y + h / 2, z + sz * (d / 2 + 0.0005), 0.0032, 0.0032, h - 0.006, "Wicker dark", segments=6)
    for i in range(int(d / 0.032) + 1):
        sz = z - d / 2 + 0.012 + i * (d - 0.024) / int(d / 0.032)
        for sx in (-1, 1):
            cylinder("Stake", x + sx * (w / 2 + 0.0005), y + h / 2, sz, 0.0032, 0.0032, h - 0.006, "Wicker dark", segments=6)
    rim = [(x - w / 2 + 0.004, y + h, z - d / 2 + 0.004), (x + w / 2 - 0.004, y + h, z - d / 2 + 0.004), (x + w / 2 - 0.004, y + h, z + d / 2 - 0.004), (x - w / 2 + 0.004, y + h, z + d / 2 - 0.004)]
    pipe("Basket rim", rim, 0.008, "Wicker", closed=True)


def counter():
    span("Worktop", -0.82, 0.45, 0.865, WORKTOP, -2.646, -1.99, "Oak", bevel=0.003)
    # Woven tray of rolled towels on the washer side.
    basket(-0.5, WORKTOP, -2.29, 0.4, 0.3, 0.11, "Tray")
    for i, dx in enumerate((-0.11, 0, 0.11)):
        cylinder("Rolled towel", -0.5 + dx, WORKTOP + 0.058 + 0.008 * (i % 2), -2.29, 0.048, 0.048, 0.24, "Towel", axis="z", segments=24, bevel=0.012)
    # Folded towels on the dryer side.
    for i, (w, y) in enumerate(((0.37, WORKTOP + 0.001), (0.345, WORKTOP + 0.082))):
        span("Folded towel", 0.12 - w / 2, 0.12 + w / 2, y, y + 0.079, -2.495, -2.145, "Towel", bevel=0.025)


def shelf():
    span("Shelf", -1.645, 0.645, 1.706, 1.754, -2.645, -2.365, "Oak", bevel=0.003)
    for bx in (-0.69, -0.3):
        basket(bx, 1.754, -2.5, 0.35, 0.23, 0.18)
    # Bottles on a round marble tray.
    lathe("Tray", 0.145, 1.754, -2.5, [(0, 0), (0.12, 0), (0.13, 0.006), (0.13, 0.014), (0.123, 0.014), (0.12, 0.009), (0, 0.009)], "Marble", segments=48)
    base = 1.763
    for bx, h, pump in ((0.08, 0.235, False), (0.21, 0.195, True)):
        lathe("Bottle", bx, base, -2.5, [(0, 0), (0.046, 0), (0.05, 0.01), (0.05, h * 0.78), (0.03, h * 0.93), (0.02, h), (0, h)], "Bottle", segments=40)
        if pump:
            cylinder("Pump collar", bx, base + h + 0.008, -2.5, 0.02, 0.02, 0.016, "Brushed brass", segments=20, bevel=0.002)
            cylinder("Pump", bx, base + h + 0.032, -2.5, 0.009, 0.009, 0.034, "Brushed brass", segments=16)
            pipe("Pump nozzle", [(bx, base + h + 0.046, -2.5), (bx + 0.045, base + h + 0.046, -2.5), (bx + 0.05, base + h + 0.04, -2.5)], 0.005, "Brushed brass")
        else:
            cylinder("Cap", bx, base + h + 0.022, -2.5, 0.021, 0.021, 0.044, "Bottle", segments=24, bevel=0.003)
    # Pothos falling in front of the shelf, towards the tap.
    x, z = -1.19, -2.49
    trailing_plant(
        x,
        1.754,
        z,
        [(0, 0), (0.077, 0), (0.094, 0.12), (0.098, 0.156), (0.091, 0.156), (0.087, 0.14), (0, 0.14)],
        0.14,
        [
            ((x - 0.07, -2.36), 0.55, (0, 1)),
            ((x + 0.01, -2.36), 0.42, (0, 1)),
            ((x + 0.07, -2.36), 0.5, (0, 1)),
            ((x + 0.12, -2.36), 0.3, (0, 1)),
        ],
    )


def main():
    kit.reset()
    sink_unit()
    machine(-0.5)
    machine(0.12, dryer=True)
    counter()
    shelf()
    hidden = occluders(
        (
            (-1.7, 0.7, -0.01, 0, -2.7, -0.1),  # tiled floor
            (-1.7, 0.7, 0, H, -2.75, -2.65),  # appliance wall
            (-1.75, -1.65, 0, H, -2.7, -0.1),  # glazed-door wall
            (0.65, 0.75, 0, H, -2.7, -0.1),
            (-1.7, 0.7, 0, H, -0.15, -0.05),
        )
    )
    kit.export(kit.bake(hidden), OUT, MATERIALS)


main()
