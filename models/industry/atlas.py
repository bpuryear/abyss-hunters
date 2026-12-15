"""Atlas · original North Sea sheerleg crane pontoon with working reeved tackle.
Blender 4.3.2. Metres, +Y bow, Z=0 sea. Mesh/UV helpers adapted from the Fjord generator.
"""

from collections import defaultdict
from functools import lru_cache
from itertools import pairwise
from math import ceil, cos, pi, sin, sqrt
from pathlib import Path
from random import Random

import bpy
from mathutils import Vector

OUT = Path(__file__).resolve().parents[2] / "results/industry"
OUT.mkdir(parents=True, exist_ok=True)
ink, rubber, gray, steel, cream = "15232c", "232727", "738086", "adb6b1", "ebe8d5"
red, white, ochre, yellow, cork = "b63425", "f4f2e4", "c08032", "ebad46", "bb8e68"
blue, green, amber, orange, rust = "14455d", "466b62", "ffb144", "eb612b", "894432"
glaze = ("103449", "1b4351", "244853", "163f4d", "254e61")
sides = (-1, 1)


@lru_cache(None)
def rgb(c):
    return Vector([((int(c[i : i + 2], 16) / 255 + 0.055) / 1.055) ** 2.4 for i in [0, 2, 4]])


def tone(c, s):
    return (rgb(c) if isinstance(c, str) else c) * s


def panel(p, c, smooth=False, reverse=False):
    verts, faces, paint, soft = parts["Glass" if isinstance(c, str) and c in glaze else category]
    ids = list(dict.fromkeys(verts.setdefault(tuple(round(k, 5) for k in v), len(verts)) for v in p))
    if len(ids) < 3:
        return
    key = tuple(sorted(ids))
    finish = id(verts)
    if (finish, key) in emitted:
        return
    emitted.add((finish, key))
    if reverse:
        ids.reverse()
    faces.append(ids)
    soft.append(smooth)
    paint.extend([tuple(min(1, k) for k in tone(c, 1)) + (1.0,)] * len(ids))


def connect(a, b, c, soft=False, cap=True):
    for i in range(len(a)):
        panel([a[i - 1], a[i], b[i], b[i - 1]], c, soft)
    if cap:
        panel(a, tone(c, 0.61), reverse=True)
        panel(b, c)


def footprint(x, y, z, w, l, r=0):
    a, b = w / 2, l / 2
    points = [(-a, -b), (a, -b), (a, b), (-a, b)]
    if r:
        points = [
            (-a + r, -b),
            (a - r, -b),
            (a, -b + r),
            (a, b - r),
            (a - r, b),
            (-a + r, b),
            (-a, b - r),
            (-a, -b + r),
        ]
    return [(x + i, y + j, z) for i, j in points]


def box(x, y, z, w, l, h, c, r=0):
    connect(footprint(x, y, z - h / 2, w, l, r), footprint(x, y, z + h / 2, w, l, r), c)


def rod(a, b, r, c, n=8, tip=None, cap=True):
    a, b = Vector(a), Vector(b)
    d = (b - a).normalized()
    u = d.orthogonal().normalized()
    v = d.cross(u)
    ring = [u * cos(2 * pi * i / n) + v * sin(2 * pi * i / n) for i in range(n)]
    connect([a + r * p for p in ring], [b + (tip or r) * p for p in ring], c, n >= 7, cap)


def wire(a, b, c=ink, r=0.036):
    rod(a, b, r, c, 4, cap=False)


def rail(a, b, c=white, step=2.6):
    a, b = Vector(a), Vector(b)
    n = ceil((b - a).length / step)
    for i in range(n + 1):
        u = a.lerp(b, i / n)
        wire(u, u + Vector((0, 0, 1)), c, 0.049)
    for h in [0.49, 0.98]:
        up = Vector((0, 0, h))
        wire(a + up, b + up, c, 0.053 if h > 0.5 else 0.034)


def stripe(x, y, z, u, v, w, h, c):
    # Vertical stencil plane facing outwards.
    panel(
        [
            (x + a * v, y + a * u, z + b * h)
            for a, b in [(-w / 2, -0.5), (w / 2, -0.5), (w / 2, 0.5), (-w / 2, 0.5)]
        ],
        c,
    )


def legend(x, y, z, s, text, h, c, stern=False):
    # Centreline paths on a 6 by 8 signwriter's grid, read bowwards on starboard.
    letters = {
        "A": [[(0, 0), (2.5, 8), (3.5, 8), (6, 0)], [(1, 3), (5, 3)]],
        "T": [[(0, 8), (6, 8)], [(3, 8), (3, 0)]],
        "L": [[(0, 8), (0, 0), (6, 0)]],
        "S": [
            [(6, 7), (5, 8), (1, 8), (0, 7), (0, 5), (1, 4), (5, 4), (6, 3), (6, 1), (5, 0), (1, 0), (0, 1)]
        ],
    }
    for k, char in enumerate(text):
        for path in letters[char]:
            for (a, b), (d, e) in pairwise(path):
                length = sqrt((d - a) ** 2 + (e - b) ** 2)
                dy, dz = (e - b) / length * 0.56, -(d - a) / length * 0.56
                emit = lambda x, y, z: (y, -23.89, z) if stern else (x, y, z)
                panel(
                    [
                        emit(
                            x,
                            y + s * h * ((k - (len(text) - 1) / 2) * 1.04 + (u - 3 + t * dy - l * dz) / 8),
                            z + h * ((v - 4 + t * dz + l * dy) / 8),
                        )
                        for u, v, t, l in [(a, b, 1, -0.5), (d, e, 1, 0.5), (d, e, -1, 0.5), (a, b, -1, -0.5)]
                    ],
                    c,
                    reverse=s < 0,
                )


def bake_shade():
    # Short-range visibility at face corners. Sample inward from the edge so
    # deck seams and hard corners on the hull cast no false self-shadows.
    from mathutils.bvhtree import BVHTree

    meshes = [o.data for o in bpy.context.scene.objects]
    vertices, faces = [], []
    for mesh in meshes:
        offset = len(vertices)
        vertices.extend(v.co for v in mesh.vertices)
        faces.extend([i + offset for i in p.vertices] for p in mesh.polygons if p.area > 0.06)
    tree = BVHTree.FromPolygons(vertices, faces)
    rays = []
    for i in range(18):
        r = sqrt((i + 0.5) / 18)
        rays.append((r * cos(i * 2.4), r * sin(i * 2.4), sqrt(1 - r * r)))
    for mesh in meshes:
        paint = mesh.color_attributes["Finish"].data
        for p in mesh.polygons:
            if p.area < 0.11:
                continue
            normal = p.normal
            u = normal.orthogonal().normalized()
            v = normal.cross(u)
            directions = [u * x + v * y + normal * z for x, y, z in rays]
            for k, vid in zip(p.loop_indices, p.vertices):
                point = mesh.vertices[vid].co.lerp(p.center, 0.085) + normal * 0.039
                occlusion = 0
                for direction in directions:
                    distance = tree.ray_cast(point, direction, 4.6)[3]
                    if distance is not None:
                        occlusion += 1 - distance / 4.6
                factor = 1 - 0.66 * occlusion / len(rays)
                paint[k].color = tuple(a * factor for a in paint[k].color[:3]) + (1.0,)


def write():
    tile = 0
    n = ceil(sqrt(sum(len(f) for _, f, _, _ in parts.values())))
    for key, (verts, faces, paint, soft) in parts.items():
        mesh = bpy.data.meshes.new(name + " " + key)
        mesh.from_pydata(list(verts), [], faces)
        mesh.polygons.foreach_set("use_smooth", soft)
        mesh.update()
        if mesh.validate() or any(poly.area < 1e-9 for poly in mesh.polygons):
            raise ValueError("Invalid geometry in " + mesh.name)
        attr = mesh.color_attributes.new(name="Finish", type="FLOAT_COLOR", domain="CORNER")
        attr.data.foreach_set("color", [v for col in paint for v in col])
        uv = mesh.uv_layers.new(name="Plate")
        # Unshared UV plates, global across finishes for later detailing.
        for p in mesh.polygons:
            normal = p.normal
            u = normal.orthogonal().normalized()
            v = normal.cross(u)
            coords = [mesh.vertices[i].co for i in p.vertices]
            a = [u.dot(t) for t in coords]
            b = [v.dot(t) for t in coords]
            left, base = min(a), min(b)
            scale = 0.92 / max(max(a) - left, max(b) - base, 0.001)
            for i, x, y in zip(p.loop_indices, a, b):
                uv.data[i].uv = (
                    (tile % n + 0.04 + (x - left) * scale) / n,
                    (tile // n + 0.04 + (y - base) * scale) / n,
                )
            tile += 1
        mat = bpy.data.materials.new(key)
        mat.use_nodes = True
        shader = mat.node_tree.nodes.get("Principled BSDF")
        shader.inputs["Metallic"].default_value = 0.24 if key == "Glass" else 0.08
        shader.inputs["Roughness"].default_value = 0.24 if key == "Glass" else 0.62
        node = mat.node_tree.nodes.new("ShaderNodeVertexColor")
        node.layer_name = "Finish"
        mat.node_tree.links.new(node.outputs[0], shader.inputs["Base Color"])
        mesh.materials.append(mat)
        obj = bpy.data.objects.new(key, mesh)
        bpy.context.collection.objects.link(obj)
        print(
            name,
            key,
            sum(len(f) - 2 for f in faces),
            "triangles",
            sum(p.area < 1e-9 for p in mesh.polygons),
            "degenerate faces",
        )
    bake_shade()
    animate()
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT / (name + ".blend")), compress=True)
    bpy.ops.export_scene.gltf(
        filepath=str(OUT / (name + ".glb")),
        export_format="GLB",
        export_yup=True,
        export_vertex_color="MATERIAL",
        export_animations=True,
        export_force_sampling=True,
        export_frame_range=True,
        export_animation_mode="ACTIVE_ACTIONS",
        export_nla_strips_merged_animation_name="Atlas hoist cycle",
    )


bpy.ops.wm.read_factory_settings(use_empty=True)
emitted = set()
parts = defaultdict(lambda: ({}, [], [], []))
rng = Random(1987)
name = "atlas"
V = Vector
gold = "e8a327"
sun = "ffc244"
tar = "242f36"
lead = "404e54"
deck = "636f6d"
roof = "447779"
ivory = "e2d9c2"
wiregrey = "35444a"
H = 3.2


def post(x, y, z, h, r, c, n=8):
    rod((x, y, z), (x, y, z + h), r, c, n)


def pontoon():
    global category
    category = "Pontoon"
    stations = [
        (-3.1, 18.4, 49.5, "842e25"),
        (-1, 19, 54, "95332a"),
        (0.45, 19, 55, "692e29"),
        (0.71, 19, 55.2, "492c29"),
        (2.7, 19, 56, tar),
        (2.88, 19, 56, "a74228"),
        (3.19, 19, 56, tar),
        (H, 19, 56, deck),
    ]
    prev = None
    for z, w, l, c in stations:
        ring = footprint(0, 0, z, w, l, 1.27)
        if prev is None:
            panel(ring, ink, reverse=True)
        else:
            connect(prev, ring, c, cap=False)
        prev = ring
    panel(ring, deck)
    for s in sides:
        legend(s * 9.515, 12, 1.72, s, "ATLAS", 1.22, cream)
        box(9.44 * s, 0, 3.27, 0.17, 53, 0.16, rust)
        for j in range(-5, 6):
            y = {2: 8.46, 3: 15.51}.get(j, 4.8 * j)
            box(s * 9.5, y, 2, 0.22, 0.37, 2.37, ink)
            box(s * 9.5, y, 2.93, 0.25, 0.37, 0.23, gold)
            box(s * 9.39, y, 3.36, 0.19, 1.18, 0.23, ink)
            for i in range(3):
                stripe(
                    s * 9.511,
                    y + s * rng.uniform(0.33, 0.62),
                    2.2,
                    s,
                    0,
                    rng.uniform(0.035, 0.14),
                    rng.uniform(0.35, 1.63),
                    rng.choice([rust, "4b3432", "5f3732"]),
                )
        box(s * 9.55, -0.1, 0.83, 0.22, 53, 0.24, ink)
        for y in [-24, 23]:
            for i in range(9):
                stripe(s * 9.516, y + 0.6, 0.98 + 0.2 * i, s, 0, 0.29 if i % 2 == 0 else 0.17, 0.058, ivory)
        for i in range(40):
            stripe(
                s * 9.512,
                rng.uniform(-26, 26),
                rng.uniform(0.2, 0.62),
                s,
                0,
                rng.uniform(0.12, 1.85),
                rng.uniform(0.04, 0.14),
                rng.choice(["673328", "823626", rust]),
            )
        for y in [-23.5, -15, -4, 7, 17, 25]:
            box(s * 8.1, y, H + 0.09, 1.1, 1.9, 0.18, lead)
            for t in sides:
                post(s * 8.1, y + t * 0.48, H + 0.18, 0.67, 0.23, ink)
                post(s * 8.1, y + t * 0.48, H + 0.85, 0.11, 0.31, ochre)
        rail((s * 9, -25, H), (s * 9, 25, H), gold, 2)
        rail((-8, s * 27.2, H), (8, s * 27.2, H), gold)
        for y in [-22, -8, 4, 19]:
            for t in sides:
                wire((9.61 * s, y + t * 0.25, -0.18), (9.61 * s, y + t * 0.25, H), gold, 0.044)
            for i in range(10):
                wire((9.61 * s, y - 0.25, i * 0.34), (9.61 * s, y + 0.25, i * 0.34), gold, 0.036)
        for i in range(-4, 5):
            box(i * 1.72, s * 27.96, 2, 0.45, 0.24, 2.54, rubber)
            box(i * 1.72, s * 27.96, 2.99, 0.46, 0.26, 0.27, gold)
    for i in range(-4, 5):
        box(i * 1.74, 0, H + 0.008, 0.036, 53, 0.014, lead)
    for j in range(-8, 9):
        box(0, j * 3.1, H + 0.011, 17.8, 0.04, 0.02, lead)
    for s in sides:
        for i in range(14):
            box(6.15 * s, i * 3.74 - 24, H + 0.022, 0.12, 2.61, 0.025, ivory)
    for j in range(4):
        y = 16.5 + 2.58 * j
        box(0, y, H + 0.2, 10, 2.36, 0.38, lead, 0.14)
        box(0, y, H + 0.44, 10.2, 2.42, 0.14, tar, 0.2)
        for i in range(16):
            box(i * 0.62 - 4.65, y, H + 0.53, 0.5, 2.2, 0.05, "70503b")


def house():
    global category
    category = "Accommodation"
    box(0, -19, 5.24, 12.5, 9.4, 4, ivory, 0.42)
    box(0, -19, 3.56, 12.64, 9.5, 0.64, roof, 0.46)
    box(0, -19, 7.31, 13, 10, 0.31, lead, 0.49)
    box(0, -19, 7.49, 13, 10, 0.12, roof, 0.49)
    for s in sides:
        rail((s * 6.19, -23.6, 7.55), (s * 6.19, -18.03, 7.55), cream)
        rail((s * 6.19, -16.37, 7.55), (s * 6.19, -14.3, 7.55), cream)
        rail((-6, -19 + s * 4.76, 7.55), (6, -19 + s * 4.76, 7.55), cream)
        for y in [-21.71, -19.3, -16.95]:
            box(s * 6.27, y, 5.61, 0.08, 1.75, 1.67, ink)
            for i in range(7):
                box(s * 6.34, y, 4.99 + i * 0.207, 0.18, 1.71, 0.066, gray)
        for i in range(7):
            box(i * 1.53 - 4.59, -19 + s * 4.72, 5.87, 0.94, 0.076, 0.93, glaze[i % 4])
        box(s * 4.19, -21, 8.93, 2.14, 3, 2.78, lead, 0.15)
        for t in sides:
            x = 4.19 * s + t * 0.48
            post(x, -21, 10.32, 2.7, 0.36, rust, 12)
            post(x, -21, 12.15, 0.91, 0.39, tar, 12)
            post(x, -21, 13.05, 0.054, 0.33, ink, 12)
    box(0, -17.2, 8.98, 8, 4.15, 2.86, cream, 0.2)
    box(0, -17.2, 9.31, 8.08, 4.23, 1.35, ink, 0.21)
    for s in sides:
        for j in range(7):
            box((j - 3) * 1.08, -17.2 + s * 2.13, 9.31, 0.98, 0.072, 1.21, glaze[(j + 1) % 4])
        for j in range(4):
            box(s * 4.055, -17.2 + (j - 1.5) * 0.94, 9.31, 0.068, 0.86, 1.21, glaze[j])
    box(0, -17.2, 10.49, 8.74, 4.89, 0.22, roof, 0.32)
    post(0, -17.2, 10.6, 5, 0.1, ivory)
    for z, w in [(12, 2.2), (14, 1.5)]:
        rod((-w, -17.2, z), (w, -17.2, z), 0.08, cream)
        for s in sides:
            post(w * s, -17.2, z, 0.31, 0.14, red if s < 0 else green)


def lattice(base, top, span, count):
    a, b = V(base), V(top)
    norm = (b - a).normalized()
    side = V((1, 0, 0)).cross(norm).normalized()
    across = norm.cross(side)

    def corners(i):
        f = i / count
        r = span * (1 - 0.28 * f) * 0.5
        return [a.lerp(b, f) + r * (x * across + y * side) for x, y in [(-1, -1), (1, -1), (1, 1), (-1, 1)]]

    for x, y in zip(corners(0), corners(count)):
        rod(x, y, 0.18, gold, 8, 0.135)
    for i in range(count + 1):
        row = corners(i)
        for j in range(4):
            rod(row[j - 1], row[j], 0.102, ochre, 6, cap=False)
            if i < count:
                k = (i + j) % 2
                rod(row[j - k], corners(i + 1)[j - 1 + k], 0.094, sun if i % 3 else gold, 6, cap=False)
        if i in (0, 1, count // 2, count - 1, count):
            for p in row:
                rod(p - norm * 0.18, p + norm * 0.18, 0.218, ochre, 8)


def derrick():
    global category
    category = "Sheerlegs"
    for s in sides:
        x = 6.75 * s
        box(x, 11, 3.86, 3.43, 4.26, 1.32, lead, 0.28)
        box(x, 11, 4.67, 3.29, 3.45, 0.39, gold)
        for t in sides:
            box(x + t * 1.17, 11, 5.36, 0.31, 2.75, 1.6, ochre)
        rod((x - 1.6, 11, 5.55), (x + 1.6, 11, 5.55), 0.61, tar, 12)
        lattice((x, 11, 5.55), (s * 1.48, 35, 45), 2.25, 14)
        lattice((s * 5.75, -9, 3.42), (s * 4.44, -11.5, 22.5), 1.71, 7)
        for t in sides:
            rod((s * 5.75 + t * 0.54, -1, 3.4), (s * 4.44 + t * 0.54, -11.5, 22.5), 0.18, gold)
            wire((s * 5.05 + t * 0.5, -11.5, 22.5), (s * 7.62 + t * 0.49, -25.18, 4.12), tar, 0.108)
            wire((s * 4.44 + t * 0.5, -11.5, 22.5), (s * 1.68 + t * 0.49, 35, 45.5), wiregrey, 0.108)
            wire((s * 4.44 + t * 0.5, -11.5, 21.8), (s * 1.68 + t * 0.49, 35, 44.8), ink, 0.08)
        box(s * 4.44, -11.5, 22.5, 2.15, 1.85, 1.4, ochre, 0.17)
        for t in sides:
            post(s * 4.44 + t * 0.59, -11.5, 23.2, 0.27, 0.14, red)
        box(s * 3.35, -5.8, 3.61, 4.36, 4.86, 0.84, lead, 0.18)
        for t in sides:
            box(s * 3.35 + t * 1.51, -5.8, 4.74, 0.31, 2.88, 2.06, gold)
        rod((s * 3.35 - 2, -5.8, 5.52), (s * 3.35 + 2, -5.8, 5.52), 0.91, lead, 16)
        category = "Port drum" if s < 0 else "Starboard drum"
        for j in range(19):
            xx = s * 3.35 + (j - 9) * 0.133
            rod((xx - 0.056, -5.8, 5.52), (xx + 0.056, -5.8, 5.52), 1.1, tar, 12)
        # The oxide red and white drum cheeks show haul direction.
        for t in sides:
            x = 3.35 * s + 1.296 * t
            rod((x - 0.054, -5.8, 5.52), (x + 0.054, -5.8, 5.52), 1.319, rust, 18)
            for i in range(6):
                a = 2 * pi * i / 6
                rod(
                    (x + 0.06 * t, -5.8 + 0.86 * cos(a), 5.52 + 0.86 * sin(a)),
                    (x + 0.06 * t, -5.8 + 1.30 * cos(a), 5.52 + 1.30 * sin(a)),
                    0.071,
                    cream,
                    6,
                )
        category = "Sheerlegs"
        wire((s * 3.35, -5.8, 6.6), (s * 0.57, 35, 45.8), wiregrey, 0.066)
    box(0, -11.5, 22.18, 9.01, 1.35, 1.13, gold)
    for s in sides:
        box(1.94 * s, 35, 45, 1.69, 2.02, 1.97, ochre, 0.18)
        rod((1.06 * s, 35, 45.52), (1.22 * s, 35, 45.52), 0.49, tar, 12)
    box(0, 33.54, 44.6, 4.56, 0.78, 1.13, gold, 0.117)
    for q in [0.12, 0.49, 0.87]:
        x = 6.75 - 5.27 * q
        y = 11 + 24 * q
        z = 5.55 + 39.45 * q
        rod((-x, y, z), (x, y, z), 0.32, gold)
    for s in sides:
        wire((s * 6.12, 13.88, 10.28), (-s * 4.17, 22.76, 24.88), ochre, 0.09)
        wire((s * 4.17, 22.76, 24.88), (-s * 2.17, 31.88, 39.87), ochre, 0.09)


TOP = 45.52
LOW = 13.5
R = 0.93
Y = 35
travel = 6.8


def tackle():
    global category
    for mid, key in [(TOP, "Sheaves"), (LOW, "Hook sheaves")]:
        category = key
        for x in [-0.74, -0.22, 0.22, 0.74]:
            rod((x - 0.19, Y, mid), (x + 0.19, Y, mid), R, lead, 20)
            for s in sides:
                xx = x + 0.16 * s
                rod((xx - 0.033, Y, mid), (xx + 0.033, Y, mid), R + 0.064, tar, 20)
                for j in range(6):
                    a = j * pi / 3
                    rod(
                        (xx + s * 0.053, Y, mid),
                        (xx + s * 0.053, Y + 0.84 * cos(a), mid + 0.84 * sin(a)),
                        0.077,
                        gold,
                        6,
                    )
        rod((-1.36, Y, mid), (1.36, Y, mid), 0.26, lead, 14)
        for s in sides:
            rod((1.36 * s, Y, mid), (1.49 * s, Y, mid), 0.19, sun, 12)
    category = "Fall ropes"
    for x in [-0.74, -0.22, 0.22, 0.74]:
        for s in sides:
            post(x, Y + s * R, LOW, TOP - LOW, 0.069, wiregrey, 6)
    category = "Hook block"
    for s in sides:
        box(s * 1.093, Y, LOW - 0.59, 0.24, 1.67, 2.28, gold, 0.18)
        box(s * 1.231, Y, LOW - 0.93, 0.05, 0.73, 1.55, ochre, 0.09)
        rod((1.216 * s, Y, LOW), (1.357 * s, Y, LOW), 0.44, tar, 12)
    box(0, Y, 11.72, 2.52, 2.03, 0.98, tar, 0.16)
    for s in sides:
        for i in range(-1, 2):
            # Inclined warning bars on both main faces of the lower crosshead.
            panel(
                [
                    (i * 0.65 + t + 0.32 * h, Y + s * 1.022, 11.72 + h)
                    for t, h in [(-0.159, -0.47), (0.159, -0.47), (0.159, 0.47), (-0.159, 0.47)]
                ],
                sun,
                reverse=s > 0,
            )
            panel(
                [
                    (s * 1.268, Y + i * 0.51 + t + 0.26 * h, 11.72 + h)
                    for t, h in [(-0.128, -0.47), (0.128, -0.47), (0.128, 0.47), (-0.128, 0.47)]
                ],
                sun,
                reverse=s < 0,
            )
    post(0, Y, 10.69, 0.59, 0.38, lead, 12)
    post(0, Y, 10.91, 0.14, 0.54, ink, 12)
    swivel = 1.04

    def turn(v):
        x, y, z = v
        return V((x * cos(swivel) - (y - Y) * sin(swivel), Y + x * sin(swivel) + (y - Y) * cos(swivel), z))

    path = [
        (0, 10.79, 0.31),
        (-0.047, 10.48, 0.3),
        (-0.45, 10.07, 0.28),
        (-0.69, 9.65, 0.27),
        (-0.58, 9.24, 0.26),
        (-0.29, 9.02, 0.243),
        (0.14, 8.97, 0.234),
        (0.53, 9.16, 0.208),
        (0.68, 9.59, 0.156),
        (0.56, 9.98, 0.057),
    ]
    prev = None
    for i, (x, z, r) in enumerate(path):
        x0, z0, _ = path[max(i - 1, 0)]
        x1, z1, _ = path[min(i + 1, len(path) - 1)]
        tangent = V((x1 - x0, 0, z1 - z0)).normalized()
        perp = tangent.cross(V((0, 1, 0)))
        ring = [
            V((x, Y, z)) + r * (V((0, 1, 0)) * cos(j * pi / 6) + perp * sin(j * pi / 6)) for j in range(12)
        ]
        ring = [turn(v) for v in ring]
        if prev is not None:
            connect(prev, ring, lead, True, False)
        else:
            panel(ring, lead, reverse=True)
        prev = ring
    panel(ring, lead)
    wire((0, Y, 10.35), turn((0.56, Y, 9.92)), sun, 0.048)


def fittings():
    global category
    category = "Deck"
    for s in sides:
        # Access from the side decks. Shallow landings keep clear of the rear stays.
        box(6.87 * s, -17.21, 7.4, 1.1, 1.78, 0.25, roof, 0.09)
        rail((7.36 * s, -18.03, 7.54), (7.36 * s, -16.37, 7.54), cream)
        rail((7.36 * s, -18.03, 7.54), (6.24 * s, -18.03, 7.54), cream)
        for t in sides:
            x = 6.88 * s + t * 0.48
            wire((x, -16.52, 7.44), (x, -12.64, 3.27), steel, 0.09)
            for h in [0.5, 1]:
                wire((x, -16.52, 7.44 + h), (x, -12.64, 3.27 + h), gold, 0.043)
            for j in (0, 4, 8, 12):
                post(x, -16.52 + j * 0.32, 7.44 - j * 0.345, 1.02, 0.046, gold, 6)
        for i in range(1, 13):
            box(s * 6.88, -16.52 + i * 0.319, 7.44 - 0.345 * i, 1, 0.38, 0.104, steel)
        # Companionway, framed glazing, dog handles and shelter over the sills.
        box(4 * s, -17.24, 8.67, 0.28, 1.29, 2.34, lead, 0.075)
        box(4.15 * s, -17.24, 8.66, 0.1, 1.12, 2.18, ivory, 0.05)
        box(4.22 * s, -17.24, 9.13, 0.085, 0.84, 0.84, glaze[1])
        rod((4.26 * s, -16.84, 8.53), (4.26 * s, -17.15, 8.53), 0.052, steel)
        box(4.28 * s, -17.24, 9.97, 0.57, 1.39, 0.086, ochre, 0.04)
        box(4.33 * s, -21, 8.89, 2.27, 3.12, 0.43, ochre, 0.17)
        # Paired ring buoys and stern rails.
        for y in (-18.08, -15.04):
            box(6.31 * s, y, 5.63, 0.147, 0.19, 1.65, rust)
            for j in range(16):
                p = lambda i, s=s, y=y: (6.49 * s, y + 0.433 * cos(pi * i / 8), 5.6 + 0.433 * sin(pi * i / 8))
                rod(p(j), p(j + 1), 0.101, cream if j % 4 == 0 else orange, 6, cap=False)
        box(s * 7.62, -25.33, 3.38, 2.24, 1.57, 0.36, ochre, 0.15)
        for t in sides:
            box(s * 7.62 + t * 0.49, -25.33, 3.81, 0.23, 1.15, 0.81, lead, 0.07)
            rod(
                (s * 7.62 + t * 0.49, -25.18, 4.12), (s * 7.62 + t * 0.49, -24.68, 4.88), 0.16, gray, 8, 0.086
            )
        # Deck-mounted free-standing guiding rollers, cargo straps and tie-downs.
        for y in (18, 23):
            box(s * 5.77, y, 3.36, 0.82, 1.55, 0.32, lead, 0.093)
            for t in sides:
                post(s * 5.77, y + t * 0.392, 3.51, 0.54, 0.225, steel)
                post(s * 5.77, y + t * 0.392, 4.05, 0.1, 0.26, tar)
        for j in range(4):
            box(s * 4.29, 16.5 + j * 2.58, 3.794, 0.105, 2.3, 0.044, "b88749")
        # Winch power units, external brake ribs and oil line.
        box(s * 2.93, 1.04, 3.42, 3.68, 4.82, 0.44, lead, 0.29)
        box(s * 2.93, 0.96, 4.43, 3.27, 4.37, 1.75, "607777", 0.21)
        box(s * 2.93, 0.96, 5.38, 3.41, 4.52, 0.19, "738784", 0.19)
        for j in range(3):
            y = 0.91 + (j - 1) * 1.32
            box(s * 4.57, y, 4.49, 0.063, 1.11, 1.28, tar)
            for i in range(6):
                box(s * 4.62, y, 4.04 + 0.172 * i, 0.09, 1.13, 0.06, gray)
        for t in sides:
            x = 2.93 * s + t * 0.63
            post(x, 0.4, 5.4, 0.46, 0.36, tar)
            rod((x, 0.4, 5.86), (x, -1.89, 5.86), 0.361, gray, 12)
            post(x, -1.89, 3.43, 2.43, 0.36, lead)
            for j in [0, -1.42]:
                rod((x, j, 5.86), (x, j - 0.11, 5.86), 0.42, rust, 12)
        for i in range(3):
            x = s * (2.6 + 0.35 * i)
            rod((x, -2.5, 3.42), (x, -2.5, 4.58), 0.1, steel)
            rod((x, -2.5, 4.58), (x, -3.83, 4.58), 0.1, steel)
            rod((x, -2.5, 3.42), (x, -1, 3.42), 0.1, steel)
        rod((s * 4.95, -5.8, 5.51), (s * 5.41, -5.8, 5.51), 0.83, ochre, 16)
        rod((s * 5.41, -5.8, 5.51), (s * 5.52, -5.8, 5.51), 0.41, lead, 12)
        for j in range(8):
            y = -5.8 + 0.64 * cos(pi * j / 4)
            z = 5.51 + 0.64 * sin(pi * j / 4)
            rod((s * 5.41, y, z), (s * 5.5, y, z), 0.079, tar, 6)
        # Catwalks and access ladder on the rear trestle.
        box(s * 4.43, -11.49, 21.85, 2.86, 3.45, 0.156, lead, 0.14)
        rail((s * 5.76, -13, 21.94), (s * 5.76, -9.9, 21.94), gold, 1.23)
        rail((s * 3.09, -13, 21.94), (s * 3.09, -9.9, 21.94), gold, 1.23)
        rail((s * 3.09, -9.9, 21.94), (s * 5.76, -9.9, 21.94), gold, 1.23)
        for t in sides:
            rod((s * 4.79, -9 + t * 0.31, 3.4), (s * 3.69, -11.5 + t * 0.31, 21.79), 0.065, ochre, 6)
        for j in range(56):
            q = j / 56
            x = s * (4.79 - 1.1 * q)
            y = -9 - 2.5 * q
            wire((x, y - 0.32, 3.4 + 18.39 * q), (x, y + 0.32, 3.4 + 18.39 * q), steel, 0.043)
        post(s * 2.12, 35, 45.9, 1.39, 0.074, lead)
        post(s * 2.12, 35, 47.25, 0.41, 0.153, red)
        # Paired floodlights on the crosshead and walkway.
        for x, y, z in [(s * 1.99, 36, 45.36), (s * 4.43, -10.53, 22.34), (s * 3.43, -14.77, 10.26)]:
            box(x, y, z, 0.87, 0.37, 0.54, ink, 0.045)
            box(x, y + 0.192, z, 0.74, 0.055, 0.42, "ffdc95")
        # Replace flat aft panel with a watertight companionway.
        box(5.63 * s, -23.74, 4.47, 1.04, 0.15, 2.27, lead, 0.054)
        box(5.63 * s, -23.85, 4.47, 0.94, 0.09, 2.13, gray, 0.035)
        box(5.63 * s, -23.92, 5.08, 0.59, 0.09, 0.56, glaze[2])
        rod((5.62 * s, -23.98, 4.42), (5.94 * s, -23.98, 4.42), 0.051, cream)
        box(5.63 * s, -23.94, 5.73, 1.28, 0.51, 0.08, roof)
        # Anchor chains and snaking heavy rope across the bow deck.
        for i in range(4):
            for j in range(18):
                p = lambda k, s=s, i=i: (
                    s * 7.47 + 0.72 * cos(k * pi / 9),
                    20.36 + 0.72 * sin(k * pi / 9),
                    3.31 + i * 0.137,
                )
                rod(p(j), p(j + 1), 0.072, "9c825c", 5, cap=False)
    box(0, -23.76, 4.41, 7.4, 0.21, 1.46, roof, 0.08)
    # Aft name board uses the same signwriter paths as the hull.
    legend(0, 0, 4.41, 1, "ATLAS", 1.02, cream, stern=True)
    # Coiled reserve lifting rope and deck chocks.
    for j in range(2):
        y = 5.5 + 3.12 * j
        box(0, y, 3.4, 6.1, 2.76, 0.32, lead, 0.12)
        for t in sides:
            box(t * 2.4, y, 4.27, 0.29, 2.3, 1.81, ochre, 0.08)
            rod((t * 2.22, y, 4.69), (t * 2.05, y, 4.69), 1.19, rust, 14)
        rod((-2.74, y, 4.69), (2.74, y, 4.69), 0.32, gray, 12)
        for i in range(26):
            x = -2.01 + i * 0.155
            rod((x, y, 4.69), (x + 0.143, y, 4.69), 1.017, wiregrey, 12, cap=False)
    # Service passage aft of the hoist drums.
    box(0, -10.74, 4.61, 7.26, 1.85, 2.65, roof, 0.21)
    box(0, -10.74, 5.99, 7.33, 1.96, 0.14, lead, 0.21)
    for i in range(-3, 4):
        box(i * 0.95, -9.8, 4.76, 0.78, 0.11, 1.43, tar, 0.046)
        for j in range(6):
            box(i * 0.95, -9.7, 4.17 + 0.21 * j, 0.81, 0.094, 0.06, gray)


def animate():
    scene = bpy.context.scene
    scene.render.fps = 24
    scene.frame_start = 0
    scene.frame_end = 576
    origins = {
        "Sheaves": (0, Y, TOP),
        "Fall ropes": (0, Y, TOP),
        "Hook block": (0, Y, LOW),
        "Hook sheaves": (0, Y, LOW),
        "Port drum": (-3.35, -5.8, 5.52),
        "Starboard drum": (3.35, -5.8, 5.52),
    }
    for key, position in origins.items():
        obj = bpy.data.objects[key]
        origin = V(position)
        for v in obj.data.vertices:
            v.co -= origin
        obj.location = origin
        obj.data.update()
        for f in range(0, 577, 6):
            h = travel * (1 - cos(2 * pi * f / 576)) * 0.5
            if key == "Fall ropes":
                obj.scale.z = 1 - h / (TOP - LOW)
                obj.keyframe_insert(data_path="scale", frame=f)
            if key in ("Hook block", "Hook sheaves"):
                obj.location.z = LOW + h
                obj.keyframe_insert(data_path="location", frame=f)
            if key.endswith("drum"):
                # Eight falls hauled by two drums. The drums rotate
                # opposite to paying out rope from their upper edges.
                obj.rotation_euler.x = 4 * h / 1.1
                obj.keyframe_insert(data_path="rotation_euler", frame=f)
            if key in ("Sheaves", "Hook sheaves"):
                obj.rotation_euler.x = (2 if key == "Sheaves" else 1) * h / R
                obj.keyframe_insert(data_path="rotation_euler", frame=f)
    scene.frame_set(0)
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type == "VIEW_3D":
                space = area.spaces.active
                space.shading.type = "MATERIAL"
                space.overlay.show_overlays = False
                space.region_3d.view_location = V((0, 4, 17))
                space.region_3d.view_distance = 86
                space.region_3d.view_rotation = V((71, -33, -19)).to_track_quat("-Z", "Y")


pontoon()
house()
derrick()
tackle()
fittings()
write()
