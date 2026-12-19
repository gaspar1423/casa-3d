"""Shared Blender helpers for the furniture models: build in page coordinates,
bake ambient occlusion with Cycles into vertex colours, and export the compact
batches that src/house/shared/bakedModel.js reads.

Page coordinates: x right, y up, z towards the living room, in metres.
"""
import base64
import json
import math
import struct

import addon_utils
import bmesh
import bpy
from mathutils import Matrix, Vector

H = 2.7432  # Ceiling height (src/house/constants.js).
DENSITY = 0.05  # Largest spacing between vertices on big faces, for smooth baked shadow.


def reset():
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o)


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


def cylinder(name, x, y, z, r_top, r_bottom, h, mat, axis="y", segments=24, bevel=0.0, density=0):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=segments, radius1=r_bottom, radius2=r_top, depth=h)
    if bevel:
        edges = [e for e in bm.edges if e.calc_face_angle(0) > 1.0]
        bmesh.ops.bevel(bm, geom=edges, offset=bevel, segments=2, affect="EDGES", profile=0.5)
    turn = {"y": Matrix(), "x": Matrix.Rotation(math.pi / 2, 4, "Y"), "z": Matrix.Rotation(math.pi / 2, 4, "X")}[axis]
    bmesh.ops.transform(bm, matrix=Matrix.Translation(to_blender(x, y, z)) @ turn, verts=bm.verts)
    return finish_object(bm, name, mat, density=density)


def lathe(name, x, y, z, profile, mat, segments=40, squash=1.0):
    """Spins (radius, height) points around a vertical axis; `squash` scales
    the result along the page's z, for oval shapes."""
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
    bmesh.ops.scale(bm, vec=(1, squash, 1), verts=bm.verts)
    bmesh.ops.translate(bm, vec=to_blender(x, y, z), verts=bm.verts)
    return finish_object(bm, name, mat, density=0)


def ellipsoid(name, x, y, z, rx, ry, rz, mat, turn=(0, 0, 0), segments=16):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=segments, v_segments=segments * 5 // 8, radius=1)
    m = Matrix.Translation(to_blender(x, y, z)) @ Matrix.Rotation(turn[1], 4, "Z") @ Matrix.Rotation(turn[0], 4, "X")
    m = m @ Matrix.Diagonal((rx, rz, ry, 1))
    bmesh.ops.transform(bm, matrix=m, verts=bm.verts)
    return finish_object(bm, name, mat, density=0)


def pipe(name, points, radius, mat, resolution=4, closed=False):
    """A round tube along page-coordinate points; `closed` joins the ends into a ring."""
    curve = bpy.data.curves.new(name, "CURVE")
    curve.dimensions = "3D"
    curve.bevel_depth = radius
    curve.bevel_resolution = resolution
    curve.use_fill_caps = True
    spline = curve.splines.new("POLY")
    spline.use_cyclic_u = closed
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


def trailing_plant(x, y, z, pot, rim, strands, leaf_size=1.0):
    """A pothos in a ceramic pot standing on a surface at height y.

    `pot` is the pot's lathe profile and `rim` the soil height above y, and
    `leaf_size` scales the leaves. Each
    strand is ((ex, ez), drop, (ox, oz)): it crosses the surface to the edge
    point, then falls `drop` metres, drifting outwards along (ox, oz).
    """
    lathe("Pot", x, y, z, pot, "Pot ceramic", segments=40)
    radius = max(r for r, _ in pot)
    cylinder("Soil", x, y + rim + 0.001, z, radius * 0.88, radius * 0.88, 0.004, "Soil", segments=24)
    leaf = lambda px, py, pz, yaw, tilt, s=1.0: ellipsoid("Leaf", px, py, pz, 0.03 * s * leaf_size, 0.004, 0.024 * s * leaf_size, "Pothos leaf", turn=(tilt, yaw), segments=8)
    # A crown of leaves over the pot.
    for i in range(26):
        a = i * 2.399
        r = 0.02 + radius * 0.85 * math.sqrt(i / 26)
        leaf(x + r * math.cos(a), y + rim + 0.02 + 0.05 * (1 - r / (radius * 1.1)) + 0.015 * (i % 3), z + r * math.sin(a), a, 0.5 * math.cos(i), 0.8 + 0.3 * (i % 2))
    for s, ((ex, ez), drop, (ox, oz)) in enumerate(strands):
        pts = []
        for i in range(7):  # over the surface, sagging onto it
            t = i / 6
            pts.append((x + (ex - x) * t, y + rim - (rim - 0.008) * t * t, z + (ez - z) * t))
        for i in range(1, 9):  # falling, drifting outwards and swaying sideways
            t = i / 8
            sway = 0.02 * math.sin(t * 2 + s)
            pts.append((ex + ox * 0.015 * t - oz * sway, y + 0.02 - drop * t, ez + oz * 0.015 * t + ox * sway))
        pipe("Stem", pts, 0.0018, "Stem", resolution=1)
        for i, (px, py, pz) in enumerate(pts[2:], 2):
            side = 1 if i % 2 else -1
            yaw = math.atan2(pz - z, px - x) + side * 1.2
            leaf(px + 0.012 * math.cos(yaw), py - 0.01, pz + 0.012 * math.sin(yaw), yaw, 0.9 * side if i > 7 else 0.3 * side, 0.65 + 0.25 * ((i + s) % 3) / 2)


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


def cut(target, cutter, transfer_materials=False):
    """Boolean difference, applied, then the cutter is removed. With
    `transfer_materials`, the carved faces take the cutter's material."""
    mod = target.modifiers.new("cut", "BOOLEAN")
    mod.operation = "DIFFERENCE"
    mod.object = cutter
    mod.solver = "EXACT"
    if transfer_materials:
        mod.material_mode = "TRANSFER"
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(target.evaluated_get(dg))
    target.modifiers.clear()
    old = target.data
    target.data = me
    bpy.data.meshes.remove(old)
    bpy.data.objects.remove(cutter)
    me.shade_smooth()
    me.set_sharp_from_angle(angle=math.radians(40))


def occluders(boxes):
    """Room surfaces (x0, x1, y0, y1, z0, z1) that shade the bake but are not exported.

    Never pass the ceiling: the dollhouse view hides it, and the tops of tall
    furniture must then look lit rather than black.
    """
    return [span("occluder", *b, "occluder", density=0.25, smooth=False) for b in boxes]


def bake(exclude, samples=2048):
    addon_utils.enable("cycles", default_set=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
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


def covered(obj, me, tri, dg, gap=0.006):
    """True when rays from the face's centre and near its corners, along its
    normal, all meet a surface within `gap` metres."""
    mw = obj.matrix_world
    normal = (mw.to_3x3() @ tri.normal).normalized()
    corners = [mw @ me.vertices[v].co for v in tri.vertices]
    centre = sum(corners, Vector()) / 3
    for p in [centre] + [c.lerp(centre, 0.15) for c in corners]:
        hit, *_ = bpy.context.scene.ray_cast(dg, p + normal * 1e-4, normal, distance=gap)
        if not hit:
            return False
    return True


def export(objects, path, materials):
    parts = {}
    dg = bpy.context.evaluated_depsgraph_get()
    for obj in objects:
        me = obj.data
        me.calc_loop_triangles()
        mw = obj.matrix_world
        rot = mw.to_3x3().normalized()
        ao = me.color_attributes["AO"].data
        normals = me.corner_normals
        for tri in me.loop_triangles:
            name = me.materials[tri.material_index].name
            part = parts.setdefault(name, {"index": {}, "verts": [], "tris": []})
            # Faces in full shadow with something solid right in front of them are
            # hidden (against a wall, on the floor, behind a door) and left out.
            if max(ao[loop].color[0] for loop in tri.loops) < 0.004 and covered(obj, me, tri, dg):
                continue
            ids = []
            for loop in tri.loops:
                co = mw @ me.vertices[me.loops[loop].vertex_index].co
                no = (rot @ normals[loop].vector).normalized()
                # Page coordinates: (x, z, -y) from Blender's z-up axes.
                p = tuple(round(c * 5000) for c in (co.x, co.z, -co.y))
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
        color, rough, metal = materials[name]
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
            # Positions are 16-bit steps of 0.2 mm (±6.5 m), so each batch is
            # stored relative to the centre of its bounds.
            origin = [(min(k[a] for k in verts) + max(k[a] for k in verts)) // 2 for a in range(3)]
            rel = [tuple(k[a] - origin[a] for a in range(3)) + k[3:] for k in verts]
            assert all(abs(c) <= 32767 for k in rel for c in k[:3]), f"{name} spans more than 13 m"
            v = b"".join(struct.pack("<hhhbbbB", *k) for k in rel)
            i = struct.pack(f"<{len(out)}H", *out)
            model.append({"name": name, "color": color, "metal": metal, "rough": rough, "origin": [c / 5000 for c in origin], "v": base64.b64encode(v).decode(), "i": base64.b64encode(i).decode()})
            tris = rest
    path.write_text(json.dumps(model, separators=(",", ":")))
    count = sum(len(p["verts"]) for p in parts.values())
    print(f"Wrote {path} · {count} vertices · {path.stat().st_size / 1e6:.2f} MB")
