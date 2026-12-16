"""Builds the Piso -1 kitchen in Blender, bakes its soft shadows and writes
assets/models/kitchen.json for src/house/lower/kitchen.js.

Run with Blender 4.2 or later:
  /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --python tools/make_kitchen.py

Sizes and positions follow the model, which decides what exists and where; the
kitchen photo only sets the style. Coordinates below are the page's
(x right, y up, z towards the living room), in metres, origin at the kitchen's
back-left corner. Only ambient occlusion is baked, not light colour, so the
page's daylight and evening lighting still apply.
"""
import base64
import json
import math
import struct
from pathlib import Path

import addon_utils
import bmesh
import bpy
from mathutils import Matrix, Vector

OUT = Path(__file__).resolve().parent.parent / "assets" / "models" / "kitchen.json"
H = 2.7432  # Ceiling height (src/house/constants.js).
TOP = 0.928  # Sink-run worktop surface.
ISLAND_TOP = 0.9475
DENSITY = 0.05  # Largest spacing between vertices on big faces, for smooth baked shadow.

# Name: (sRGB colour, roughness, metalness). kitchen.js styles each by name.
MATERIALS = {
    "Cream lacquer": ("ebdec7", 0.62, 0),
    "Reveal": ("6d6457", 0.8, 0),
    "Plinth": ("37413e", 0.8, 0),
    "Preto Angola": ("1d1d1e", 0.1, 0),
    "Splashback glass": ("eee0c8", 0.1, 0),
    "Brushed steel": ("e2e3e1", 0.38, 0.7),
    "Polished steel": ("c5c8c6", 0.25, 0.85),
    "Black glass": ("1a1b1c", 0.08, 0),
    "Oven window": ("2a2b2b", 0.1, 0),
    "Cast iron": ("232425", 0.7, 0.2),
    "Display": ("30403f", 0.3, 0),
    "Oak": ("c09b72", 0.6, 0),
    "Porcelain": ("e9e2d4", 0.35, 0),
    "Leaf": ("7f9a72", 0.75, 0),
    "Lemon": ("e5c440", 0.5, 0),
    "Amber glass": ("7a5524", 0.12, 0),
    "Olive oil": ("b9a64e", 0.12, 0),
    "Black cap": ("1f1f1f", 0.5, 0),
}


# ---------------------------------------------------------------- helpers
def to_blender(x, y, z):
    return Vector((x, -z, y))


def material(name):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    return m


def finish_object(bm, name, mat, smooth=True, density=DENSITY, rotation=None, pivot=None):
    """Turns a bmesh into an object, adds vertices on big faces for the bake."""
    if density:
        verts = [v.co for v in bm.verts]
        for axis in range(3):
            lo = min(v[axis] for v in verts)
            hi = max(v[axis] for v in verts)
            cuts = int((hi - lo) / density)
            for i in range(1, cuts + 1):
                co = Vector((0, 0, 0))
                co[axis] = lo + (hi - lo) * i / (cuts + 1)
                no = Vector((0, 0, 0))
                no[axis] = 1
                bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=co, plane_no=no)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    obj = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(obj)
    me.materials.append(material(mat))
    if smooth:
        me.shade_smooth()
        me.set_sharp_from_angle(angle=math.radians(40))
    if rotation is not None:
        # Rotate about `pivot` (page coordinates) around the page's x axis.
        p = to_blender(*pivot)
        obj.matrix_world = Matrix.Translation(p) @ Matrix.Rotation(rotation, 4, "X") @ Matrix.Translation(-p)
    return obj


def box(name, x, y, z, w, h, d, mat, bevel=0.0, density=DENSITY, **kw):
    """A box centred on (x, y, z) in page coordinates, w along x, h along y, d along z."""
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    c = to_blender(x, y, z)
    for v in bm.verts:
        v.co = Vector((v.co.x * w, v.co.y * d, v.co.z * h)) + c
    if bevel:
        edges = [e for e in bm.edges if e.calc_face_angle(0) > 0.5]
        bmesh.ops.bevel(bm, geom=edges, offset=min(bevel, w / 2.2, h / 2.2, d / 2.2), segments=3, affect="EDGES", profile=0.5)
    return finish_object(bm, name, mat, density=density, **kw)


def span(name, x0, x1, y0, y1, z0, z1, mat, **kw):
    """A box between two corners, page coordinates."""
    return box(name, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, mat, **kw)


def cylinder(name, x, y, z, r_top, r_bottom, h, mat, axis="y", segments=24, bevel=0.0):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=segments, radius1=r_bottom, radius2=r_top, depth=h)
    if bevel:
        edges = [e for e in bm.edges if e.calc_face_angle(0) > 1.0]
        bmesh.ops.bevel(bm, geom=edges, offset=bevel, segments=2, affect="EDGES", profile=0.5)
    turn = {"y": Matrix(), "x": Matrix.Rotation(math.pi / 2, 4, "Y"), "z": Matrix.Rotation(math.pi / 2, 4, "X")}[axis]
    bmesh.ops.transform(bm, matrix=Matrix.Translation(to_blender(x, y, z)) @ turn, verts=bm.verts)
    return finish_object(bm, name, mat, density=0)


def lathe(name, x, y, z, profile, mat, segments=40):
    """Spins (radius, height) points around a vertical axis."""
    bm = bmesh.new()
    prev = None
    for r, h in profile:
        v = bm.verts.new((r, 0, h))
        if prev:
            bm.edges.new((prev, v))
        prev = v
    bmesh.ops.spin(bm, geom=bm.verts[:] + bm.edges[:], cent=(0, 0, 0), axis=(0, 0, 1), angle=math.tau, steps=segments, use_merge=True)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bmesh.ops.translate(bm, vec=to_blender(x, y, z), verts=bm.verts)
    return finish_object(bm, name, mat, density=0)


def ellipsoid(name, x, y, z, rx, ry, rz, mat, turn=(0, 0, 0), segments=16):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=segments, v_segments=segments * 5 // 8, radius=1)
    m = Matrix.Translation(to_blender(x, y, z)) @ Matrix.Rotation(turn[1], 4, "Z") @ Matrix.Rotation(turn[0], 4, "X")
    m = m @ Matrix.Diagonal((rx, rz, ry, 1))
    bmesh.ops.transform(bm, matrix=m, verts=bm.verts)
    return finish_object(bm, name, mat, density=0)


def pipe(name, points, radius, mat):
    """A round tube along page-coordinate points."""
    curve = bpy.data.curves.new(name, "CURVE")
    curve.dimensions = "3D"
    curve.bevel_depth = radius
    curve.bevel_resolution = 4
    curve.use_fill_caps = True
    spline = curve.splines.new("POLY")
    spline.points.add(len(points) - 1)
    for p, co in zip(spline.points, points):
        p.co = (*to_blender(*co), 1)
    obj = bpy.data.objects.new(name, curve)
    bpy.context.scene.collection.objects.link(obj)
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(obj.evaluated_get(dg))
    bpy.data.objects.remove(obj)
    mesh_obj = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(mesh_obj)
    me.materials.clear()
    me.materials.append(material(mat))
    me.shade_smooth()
    return mesh_obj


def cut(target, cutter):
    """Boolean difference, applied, then the cutter is removed."""
    mod = target.modifiers.new("cut", "BOOLEAN")
    mod.operation = "DIFFERENCE"
    mod.object = cutter
    mod.solver = "EXACT"
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(target.evaluated_get(dg))
    target.modifiers.clear()
    old = target.data
    target.data = me
    bpy.data.meshes.remove(old)
    bpy.data.objects.remove(cutter)
    me.shade_smooth()
    me.set_sharp_from_angle(angle=math.radians(40))


# ---------------------------------------------------------------- kitchen
def base_run(name, x, z, w, d, doors, facing=1):
    """Handleless base units: recessed plinth, carcass, dark reveal and 18 mm fronts with 3 mm gaps."""
    h, toe = 0.88, 0.095
    span(name + " plinth", x - w / 2 + 0.05, x + w / 2 - 0.05, 0, toe, z - d / 2 + 0.065, z + d / 2 - 0.065, "Plinth")
    box(name + " carcass", x, (h + toe) / 2, z, w, h - toe, d, "Cream lacquer", density=0.1)
    face = z + facing * d / 2
    box(name + " reveal", x, (h + toe) / 2, face + facing * 0.001, w - 0.004, h - toe - 0.025, 0.002, "Reveal", density=0.1)
    leaf = w / doors
    for i in range(doors):
        cx = x - w / 2 + (i + 0.5) * leaf
        box(f"{name} door {i}", cx, (h + toe) / 2, face + facing * 0.011, leaf - 0.003, h - toe - 0.025, 0.018, "Cream lacquer", bevel=0.0015)


def worktop(name, x0, x1, y0, y1, z0, z1, sink=None):
    top = span(name, x0, x1, y0, y1, z0, z1, "Preto Angola", bevel=0.003)
    if sink:
        sx, sz, sw, sd = sink
        bm = bmesh.new()
        bmesh.ops.create_cube(bm, size=1)
        for v in bm.verts:
            v.co = Vector((v.co.x * sw, v.co.y * sd, v.co.z * 0.2)) + to_blender(sx, y1, sz)
        bmesh.ops.bevel(bm, geom=[e for e in bm.edges if abs((e.verts[0].co - e.verts[1].co).z) > 0.1], offset=0.02, segments=4, affect="EDGES")
        cutter = bpy.data.objects.new("cutter", bpy.data.meshes.new("cutter"))
        bm.to_mesh(cutter.data)
        bm.free()
        bpy.context.scene.collection.objects.link(cutter)
        cut(top, cutter)
    return top


def sink(x, z, w, d, depth):
    """Undermount stainless bowl, open at the top, seen from inside."""
    y0 = TOP - 0.048
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts:
        v.co = Vector((v.co.x * w, v.co.y * d, v.co.z * depth)) + to_blender(x, y0 - depth / 2, z)
    bmesh.ops.bevel(bm, geom=[e for e in bm.edges if abs((e.verts[0].co - e.verts[1].co).z) > 0.05], offset=0.02, segments=4, affect="EDGES")
    top_faces = [f for f in bm.faces if f.normal.z > 0.9 and f.calc_center_median().z > y0 - 0.001]
    bmesh.ops.delete(bm, geom=top_faces, context="FACES")
    bmesh.ops.reverse_faces(bm, faces=bm.faces)
    finish_object(bm, "Sink bowl", "Brushed steel", density=0.06)
    cylinder("Sink waste", x, y0 - depth + 0.002, z + d / 4, 0.035, 0.035, 0.004, "Polished steel")
    cylinder("Sink waste centre", x, y0 - depth + 0.004, z + d / 4, 0.012, 0.012, 0.004, "Cast iron")


def tap(x, z):
    """Swan-neck mixer behind the sink, spout over its centre."""
    cylinder("Tap base", x, TOP + 0.012, z, 0.026, 0.028, 0.024, "Polished steel", bevel=0.003)
    r = 0.09
    arc = [(x, TOP + 0.32 + r * math.sin(a), z + r - r * math.cos(a)) for a in [math.pi * i / 16 for i in range(17)]]
    pipe("Tap neck", [(x, TOP + 0.02, z)] + arc + [(x, TOP + 0.26, z + 2 * r)], 0.0135, "Polished steel")
    cylinder("Tap aerator", x, TOP + 0.255, z + 2 * r, 0.015, 0.015, 0.012, "Polished steel")
    span("Tap lever", x + 0.014, x + 0.07, TOP + 0.115, TOP + 0.127, z - 0.006, z + 0.006, "Polished steel", bevel=0.003, density=0)


def hob(x, z):
    """Gas hob on black glass: four burners under two cast-iron grates."""
    box("Hob glass", x, ISLAND_TOP + 0.003, z, 0.59, 0.006, 0.51, "Black glass", bevel=0.002, density=0.1)
    for bx in (x - 0.16, x + 0.16):
        for bz in (z - 0.13, z + 0.12):
            cylinder("Burner crown", bx, ISLAND_TOP + 0.012, bz, 0.04, 0.045, 0.014, "Cast iron", segments=32)
            cylinder("Burner cap", bx, ISLAND_TOP + 0.022, bz, 0.03, 0.033, 0.008, "Polished steel", segments=32)
        # One grate over each pair of burners: a frame and crossing fingers.
        gy = ISLAND_TOP + 0.034
        for gz in (z - 0.24, z + 0.23):
            span("Grate", bx - 0.135, bx + 0.135, gy - 0.004, gy + 0.004, gz - 0.005, gz + 0.005, "Cast iron", bevel=0.002, density=0)
        for gx in (bx - 0.135, bx + 0.135):
            span("Grate", gx - 0.005, gx + 0.005, gy - 0.004, gy + 0.004, z - 0.24, z + 0.23, "Cast iron", bevel=0.002, density=0)
        for bz in (z - 0.13, z + 0.12):
            span("Grate", bx - 0.135, bx + 0.135, gy - 0.004, gy + 0.004, bz - 0.004, bz + 0.004, "Cast iron", bevel=0.002, density=0)
            span("Grate", bx - 0.004, bx + 0.004, gy - 0.004, gy + 0.004, bz - 0.1, bz + 0.1, "Cast iron", bevel=0.002, density=0)
        for gx in (bx - 0.135, bx + 0.135):
            for gz in (z - 0.24, z + 0.23):
                span("Grate foot", gx - 0.006, gx + 0.006, ISLAND_TOP + 0.006, gy, gz - 0.006, gz + 0.006, "Cast iron", density=0)


def fridge():
    """Side-by-side fridge against the side wall, doors facing the kitchen (+x)."""
    span("Fridge body", 0.01, 0.61, 0, 2.12, 1.42, 2.48, "Brushed steel", bevel=0.008)
    span("Fridge door gap", 0.605, 0.625, 0.03, 2.1, 1.941, 1.959, "Reveal", density=0.1)
    for z0, z1 in ((1.425, 1.941), (1.959, 2.475)):
        span("Fridge door", 0.61, 0.634, 0.02, 2.11, z0, z1, "Brushed steel", bevel=0.006)
    for z in (1.905, 1.995):
        cylinder("Fridge handle", 0.676, 1.2, z, 0.011, 0.011, 0.95, "Polished steel", bevel=0.004)
        for y in (0.76, 1.64):
            span("Fridge handle post", 0.634, 0.676, y - 0.012, y + 0.012, z - 0.008, z + 0.008, "Polished steel", bevel=0.003, density=0)
    span("Dispenser frame", 0.634, 0.64, 1.08, 1.46, 2.095, 2.345, "Polished steel", bevel=0.004, density=0)
    span("Dispenser recess", 0.638, 0.642, 1.1, 1.44, 2.11, 2.33, "Black glass", density=0.04)
    span("Dispenser display", 0.642, 0.644, 1.39, 1.425, 2.17, 2.27, "Display", density=0)
    span("Dispenser paddle", 0.62, 0.66, 1.2, 1.3, 2.2, 2.24, "Polished steel", bevel=0.003, density=0)
    span("Dispenser tray", 0.636, 0.68, 1.1, 1.112, 2.13, 2.31, "Polished steel", bevel=0.003, density=0)
    span("Fridge grille", 0.61, 0.632, 0.005, 0.018, 1.43, 2.47, "Cast iron", density=0)


def oven(y0, h, z=0.73, w=0.596):
    """Built-in oven: brushed frame, black glass door with a window, control band, bar handle."""
    span("Oven frame", 0.605, 0.618, y0, y0 + h, z - w / 2, z + w / 2, "Brushed steel", bevel=0.002)
    span("Oven door", 0.618, 0.636, y0 + 0.006, y0 + h - 0.085, z - w / 2 + 0.006, z + w / 2 - 0.006, "Black glass", bevel=0.003)
    span("Oven window", 0.636, 0.6365, y0 + 0.07, y0 + h - 0.2, z - w / 2 + 0.07, z + w / 2 - 0.07, "Oven window", density=0)
    span("Oven controls", 0.618, 0.632, y0 + h - 0.08, y0 + h - 0.006, z - w / 2 + 0.006, z + w / 2 - 0.006, "Black glass", bevel=0.002, density=0)
    span("Oven display", 0.632, 0.6335, y0 + h - 0.06, y0 + h - 0.026, z - 0.06, z + 0.06, "Display", density=0)
    for dz in (-0.2, 0.2):
        cylinder("Oven knob", 0.638, y0 + h - 0.043, z + dz, 0.017, 0.018, 0.014, "Polished steel", axis="x", bevel=0.002)
    hy = y0 + h - 0.125
    cylinder("Oven handle", 0.668, hy, z, 0.009, 0.009, w - 0.08, "Polished steel", axis="z", bevel=0.003)
    for dz in (-1, 1):
        span("Oven handle post", 0.636, 0.668, hy - 0.007, hy + 0.007, z + dz * (w / 2 - 0.06) - 0.007, z + dz * (w / 2 - 0.06) + 0.007, "Polished steel", density=0)


def tall_cupboard():
    span("Tall cupboard", 0.01, 0.61, 0, 2.18, 0.1, 1.34, "Cream lacquer")
    span("Tall cupboard reveal", 0.61, 0.6115, 0.015, 2.165, 0.425, 1.035, "Reveal", density=0.1)
    for y0, y1 in ((0.015, 0.87), (1.936, 2.165)):
        span("Tall cupboard door", 0.6115, 0.6295, y0, y1, 0.4315, 1.0285, "Cream lacquer", bevel=0.0015)
    oven(0.876, 0.594)
    oven(1.476, 0.454)


def wall_units():
    base, return_face, jamb = 1.9, 0.61, -0.075 + 4.22
    run = jamb - return_face
    span("Wall units", return_face, jamb, base, H, 0, 0.35, "Cream lacquer", density=0.1)
    span("Wall units reveal", return_face + 0.002, jamb - 0.002, base + 0.008, H - 0.008, 0.35, 0.352, "Reveal", density=0.1)
    leaf = run / 7
    for i in range(7):
        x = return_face + (i + 0.5) * leaf
        box(f"Wall unit door {i}", x, base + (H - base) / 2, 0.361, leaf - 0.003, H - base - 0.016, 0.018, "Cream lacquer", bevel=0.0015)
    # Back-painted glass between the worktop and the wall units.
    span("Splashback", return_face, jamb, TOP + 0.006, base - 0.006, 0, 0.006, "Splashback glass", bevel=0.001)
    # Units above the fridge and the tall cupboard, returning along the side wall.
    for start, end, bottom, front_start in ((0, 1.42, 2.18, 0.38), (1.42, 2.48, 2.12, 1.42)):
        span("Return units", 0, return_face, bottom, H, start, end, "Cream lacquer", density=0.1)
        span("Return units reveal", return_face, return_face + 0.002, bottom + 0.008, H - 0.008, front_start, end, "Reveal", density=0.1)
        leaf = (end - front_start) / 2
        for i in range(2):
            zc = front_start + (i + 0.5) * leaf
            box("Return unit door", return_face + 0.011, (bottom + H) / 2, zc, 0.018, H - bottom - 0.016, leaf - 0.003, "Cream lacquer", bevel=0.0015)
    span("Corner filler", 0, return_face, base, 2.18, 0, 0.1, "Cream lacquer")


def styling():
    """Worktop styling from the reference photo."""
    for x, w, h, tilt, hole in ((0.98, 0.26, 0.42, 0.1, True), (1.13, 0.22, 0.34, 0.13, False)):
        # Boards lean back against the splashback, pivoting on their back bottom edge.
        back = 0.008 + h * math.sin(tilt)
        board = span("Board", x - w / 2, x + w / 2, TOP, TOP + h, back, back + 0.02, "Oak", bevel=0.005, density=0)
        if hole:
            cut(board, cylinder("hole", x, TOP + h - 0.04, back + 0.01, 0.012, 0.012, 0.1, "Oak", axis="z"))
        pivot = to_blender(0, TOP, back)
        board.matrix_world = Matrix.Translation(pivot) @ Matrix.Rotation(-tilt, 4, "X") @ Matrix.Translation(-pivot)
    lathe("Herb pot", 1.38, TOP, 0.2, [(0, 0), (0.05, 0), (0.07, 0.04), (0.075, 0.1), (0.07, 0.12), (0.064, 0.12), (0.064, 0.105), (0, 0.105)], "Porcelain")
    for i in range(34):
        a = i * 2.399
        r = 0.012 + 0.05 * math.sqrt(i / 34)
        x, z = 1.38 + r * math.cos(a), 0.2 + r * math.sin(a)
        y = TOP + 0.12 + 0.07 * (1 - r / 0.065) + 0.02 * ((i * 7) % 3) / 2
        ellipsoid("Leaf", x, y, z, 0.022, 0.006, 0.012, "Leaf", turn=(0.5 * math.cos(a * 3), a), segments=8)
    for x, mat, h in ((2.98, "Amber glass", 0.24), (3.06, "Olive oil", 0.2)):
        lathe("Bottle", x, TOP, 0.12, [(0, 0), (0.03, 0), (0.031, 0.01), (0.031, h * 0.68), (0.013, h * 0.86), (0.012, h), (0, h)], mat)
        cylinder("Bottle cap", x, TOP + h + 0.012, 0.12, 0.013, 0.013, 0.024, "Black cap", bevel=0.002)
    lathe("Fruit bowl", 3.38, TOP, 0.25, [(0, 0), (0.05, 0), (0.1, 0.035), (0.125, 0.065), (0.119, 0.066), (0.095, 0.04), (0.048, 0.008), (0, 0.008)], "Porcelain")
    for dx, dz, tz in ((-0.045, -0.02, 0.3), (0.045, -0.03, -0.5), (0, 0.045, 1.2), (0.005, -0.005, 0.1)):
        y = TOP + 0.045 + (0.035 if (dx, dz) == (0.005, -0.005) else 0)
        ellipsoid("Lemon", 3.38 + dx, y, 0.25 + dz, 0.042, 0.035, 0.035, "Lemon", turn=(0, tz))


def occluders():
    """Room surfaces that shade the kitchen during the bake but are not exported.

    No ceiling: the dollhouse view hides it, and the tops of the tall units must
    then look lit rather than black.
    """
    hide = []
    for args in (
        (-1, 5.4, -0.01, 0, -0.5, 7),  # floor
        (-0.5, 4.145, 0, H, -0.2, 0),  # back wall up to the office doorway
        (5.095, 5.4, 0, H, -0.2, 0),
        (-0.2, 0, 0, H, 0, 3.68),  # side wall
    ):
        x0, x1, y0, y1, z0, z1 = args
        hide.append(span("occluder", x0, x1, y0, y1, z0, z1, "Reveal", density=0.25, smooth=False))
    return hide


# ---------------------------------------------------------------- bake and export
def bake(exclude):
    addon_utils.enable("cycles", default_set=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 2048
    scene.cycles.use_adaptive_sampling = False
    scene.world.light_settings.distance = 0.6
    scene.render.bake.target = "VERTEX_COLORS"
    targets = [o for o in scene.objects if o.type == "MESH" and o not in exclude]
    for o in scene.objects:
        o.select_set(o in targets)
    for o in targets:
        attr = o.data.color_attributes.new("AO", "BYTE_COLOR", "CORNER")
        o.data.color_attributes.active_color = attr
    bpy.context.view_layer.objects.active = targets[0]
    bpy.ops.object.bake(type="AO")
    return targets


def export(objects):
    parts = {}
    for obj in objects:
        me = obj.data
        me.calc_loop_triangles()
        mw = obj.matrix_world
        rot = mw.to_3x3().normalized()
        ao = me.color_attributes["AO"].data
        normals = me.corner_normals
        name = me.materials[0].name
        part = parts.setdefault(name, {"index": {}, "verts": [], "tris": []})
        for tri in me.loop_triangles:
            # Faces in full shadow are hidden (against a wall, the floor or behind a
            # door). Tops always stay: the dollhouse view looks down on them.
            if tri.normal.z < 0.5 and max(ao[loop].color[0] for loop in tri.loops) < 0.004:
                continue
            ids = []
            for loop in tri.loops:
                co = mw @ me.vertices[me.loops[loop].vertex_index].co
                no = (rot @ normals[loop].vector).normalized()
                # Page coordinates: (x, z, -y) from Blender's z-up axes.
                p = tuple(max(-32767, min(32767, round(c * 5000))) for c in (co.x, co.z, -co.y))
                n = tuple(max(-127, min(127, round(c * 127))) for c in (no.x, no.z, -no.y))
                shade = round(255 * max(0.0, min(1.0, ao[loop].color[0])))
                key = p + n + (shade,)
                if key not in part["index"]:
                    part["index"][key] = len(part["verts"])
                    part["verts"].append(key)
                ids.append(part["index"][key])
            part["tris"].append(ids)
    model = []
    for name, part in parts.items():
        color, rough, metal = MATERIALS[name]
        # Uint16 indices: split any batch past 65 536 vertices.
        tris = part["tris"]
        while tris:
            local, verts, out, rest = {}, [], [], []
            for t in tris:
                new = [i for i in t if i not in local]
                if len(verts) + len(new) > 65535:
                    rest.append(t)
                    continue
                for i in new:
                    local[i] = len(verts)
                    verts.append(part["verts"][i])
                out.extend(local[i] for i in t)
            v = b"".join(struct.pack("<hhhbbbB", *k) for k in verts)
            i = struct.pack(f"<{len(out)}H", *out)
            model.append({"name": name, "color": color, "metal": metal, "rough": rough, "v": base64.b64encode(v).decode(), "i": base64.b64encode(i).decode()})
            tris = rest
    OUT.write_text(json.dumps(model, separators=(",", ":")))
    count = sum(len(p["verts"]) for p in parts.values())
    print(f"Wrote {OUT} · {count} vertices · {OUT.stat().st_size / 1e6:.2f} MB")


def main():
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o)
    # Sink run along the back wall and its worktop with an undermount bowl.
    base_run("Sink run", 2.2, 0.3, 3.03, 0.6, 5)
    worktop("Sink worktop", 0.67, 3.73, 0.88, TOP, -0.01, 0.63, sink=(2.06, 0.31, 0.52, 0.36))
    sink(2.06, 0.31, 0.52, 0.36, 0.2)
    tap(2.06, 0.08)
    # Island with the hob, overhanging towards the stools.
    base_run("Island", 2.78, 2.46, 2.55, 0.95, 4)
    worktop("Island worktop", 1.485, 4.075, 0.8825, ISLAND_TOP, 1.99, 3.19)
    hob(2.78, 2.37)
    fridge()
    tall_cupboard()
    wall_units()
    styling()
    hidden = occluders()
    objects = bake(hidden)
    export(objects)


main()
