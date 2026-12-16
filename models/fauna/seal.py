"""Grey seal, female. +Y forward, +Z up. A continuous lateral pelvic stroke."""

from math import cos, pi, radians, sin, sqrt, tau
from pathlib import Path
from random import Random

import bmesh
import bpy
import numpy as np
from mathutils import Vector as V

OUT = Path(__file__).resolve().parents[2] / "results/fauna"
OUT.mkdir(exist_ok=True, parents=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
scene = bpy.context.scene
scene.unit_settings.system = "METRIC"
scene.render.fps = 30
scene.frame_start, scene.frame_end = 0, 54
rng = Random(1987)
# Nonuniform stations in metres, half width, back, belly.
stations = [
    (-0.682, 0.008, -0.02, -0.034),
    (-0.66, 0.033, 0.006, -0.045),
    (-0.623, 0.057, 0.031, -0.056),
    (-0.56, 0.087, 0.069, -0.077),
    (-0.48, 0.118, 0.098, -0.107),
    (-0.35, 0.151, 0.132, -0.139),
    (-0.19, 0.182, 0.163, -0.176),
    (-0.03, 0.202, 0.186, -0.192),
    (0.12, 0.208, 0.192, -0.19),
    (0.245, 0.199, 0.19, -0.176),
    (0.365, 0.178, 0.177, -0.146),
    (0.462, 0.149, 0.163, -0.102),
    (0.551, 0.128, 0.159, -0.059),
    (0.633, 0.122, 0.17, -0.04),
    (0.69, 0.127, 0.179, -0.039),
    (0.745, 0.12, 0.179, -0.031),
    (0.784, 0.107, 0.17, -0.021),
    (0.811, 0.093, 0.161, -0.012),
    (0.85, 0.079, 0.146, -0.003),
    (0.88, 0.075, 0.131, 0.003),
    (0.9, 0.064, 0.119, 0.015),
    (0.917, 0.043, 0.112, 0.046),
    (0.927, 0.021, 0.105, 0.068),
    (0.929, 0.007, 0.099, 0.083),
]
table = np.array(stations)
stations_y = table[:, 0]


def section(y):
    i = max(0, min(len(table) - 2, np.searchsorted(stations_y, y) - 1))
    a, b = max(0, i - 1), min(len(table) - 1, i + 2)
    dy = stations_y[i + 1] - stations_y[i]
    f = max(0, min(1, (y - stations_y[i]) / dy))
    A, B = table[i, 1:], table[i + 1, 1:]
    s = (B - table[a, 1:]) * dy / (stations_y[i + 1] - stations_y[a])
    t = (table[b, 1:] - A) * dy / (stations_y[b] - stations_y[i])
    w, top, bottom = (1 - f) ** 2 * ((1 + 2 * f) * A + f * s) + f * f * (
        (3 - 2 * f) * B + (f - 1) * t
    )
    return w, (top + bottom) * 0.5, (top - bottom) * 0.5


def smooth(a, b, x):
    x = min(1, max(0, (x - a) / (b - a)))
    return x * x * (3 - 2 * x)


def mix(a, b, t):
    return tuple(x + (y - x) * t for x, y in zip(a, b))


def weights(y):
    for i, k in enumerate((-0.56, -0.39, -0.18, 0.02, 0.27, 0.48, 0.683)):
        if y <= k:
            if not i:
                return {"Hips": 1}
            previous = (-0.56, -0.39, -0.18, 0.02, 0.27, 0.48)[i - 1]
            t = (y - previous) / (k - previous)
            return {spine[i - 1]: 1 - t, spine[i]: t}
    return {"Skull": 1}


spine = ["Hips", "Lumbar", "Flank", "Ribs", "Chest", "Neck", "Skull"]
verts, faces, uv, paint, binding, mats = [], [], [], [], [], []


def loft(rings, mat=0, web=False):
    o = len(verts)
    m, n = len(rings), len(rings[0])
    for row in rings:
        for pt, c, mask in row:
            verts.append(tuple(pt))
            paint.append(
                tuple(((max(1, min(255, x)) / 255 + 0.055) / 1.055) ** 2.4 for x in c)
                + (1.0,)
            )
            binding.append(mask)
    for j in range(m - 1):
        for i in range(n):
            p = o + j * n + i
            q = o + j * n + (i + 1) % n
            faces.append((p, p + n, q + n, q))
            mats.append(mat)
            uv.append(
                [
                    (j / (m - 1), i / n),
                    ((j + 1) / (m - 1), i / n),
                    ((j + 1) / (m - 1), (i + 1) / n),
                    (j / (m - 1), (i + 1) / n),
                ]
            )
    for j in [0, m - 1]:
        if web:
            # Bridge dorsal and ventral surfaces at the scalloped toe tips.
            for k in range(n // 2):
                indices = [k, k + 1, (n - k - 1) % n, (n - k) % n]
                vals = [
                    (0.5 + 0.48 * cos(tau * i / n), 0.5 + 0.48 * sin(tau * i / n))
                    for i in dict.fromkeys(indices)
                ]
                faces.append(tuple(o + j * n + i for i in dict.fromkeys(indices)))
                uv.append(vals)
                mats.append(mat)
            continue
        faces.append(tuple(range(o + j * n, o + j * n + n)))
        uv.append(
            [
                (0.5 + 0.48 * cos(tau * i / n), 0.5 + 0.48 * sin(tau * i / n))
                for i in range(n)
            ]
        )
        mats.append(mat)


def tube(path, radii, c, mask, mat=0, n=6):
    rings = []
    for i, p in enumerate(path):
        tangent = (
            V(path[min(len(path) - 1, i + 1)]) - V(path[max(0, i - 1)])
        ).normalized()
        if not i:
            u = tangent.orthogonal().normalized()
        v = tangent.cross(u).normalized()
        u = v.cross(tangent).normalized()
        rings.append(
            [
                (
                    V(p) + radii[i] * (u * cos(tau * j / n) + v * sin(tau * j / n)),
                    c,
                    mask,
                )
                for j in range(n)
            ]
        )
    loft(rings, mat)


def oval(p, r, c, mask, mat=0, n=12, m=7, axis=None):
    rings = []
    for i in range(m):
        f = pi * (0.018 + 0.964 * i / (m - 1))
        row = []
        for j in range(n):
            a = tau * j / n
            pt = V((r[0] * sin(f) * cos(a), r[1] * sin(f) * sin(a), r[2] * cos(f)))
            if axis:
                pt = axis[0] * pt.x + axis[1] * pt.y + axis[2] * pt.z
            row.append((V(p) + pt, c, mask))
        rings.append(row)
    loft(rings, mat)


# A pale, dappled female coat. Spot fields are asymmetric and continuous around
# the UV seam. Short darker guard hairs break up the edges of the markings.
spots = []
for _ in range(245):
    y = rng.uniform(-0.61, 0.82)
    a = rng.uniform(-2.12, 2.12)
    r = rng.uniform(0.015, 0.046) * (0.7 if y > 0.5 else 1)
    w, h, d = section(y)
    spots.append(
        (
            w * sin(a),
            y,
            h + d * cos(a),
            r,
            rng.uniform(0.65, 1.9),
            rng.uniform(0.56, 0.94),
        )
    )
sx, sy, sz, sr, sk, ss = np.array(spots).T


def fur(x, y, z, v):
    shade = smooth(-0.65, 0.4, v)
    base = mix((229, 223, 205), (167, 176, 179), shade)
    base = mix(base, (105, 117, 127), smooth(0.07, 1, v))
    face = smooth(0.56, 0.79, y)
    base = mix(base, mix((218, 217, 197), (142, 146, 145), smooth(-0.3, 1, v)), face)
    u = x + 0.007 * sin(y * 125 + z * 76)
    s = ((sx - u) ** 2 + ((sy - y) / sk) ** 2 + (sz - z) ** 2) ** 0.5 / sr
    spot = np.max(np.clip((1.24 - s) * 1.65, 0, 1) * ss)
    base = mix(base, (45, 53, 60), spot * smooth(-0.77, -0.21, v) * (1 - face * 0.91))
    # Eye socket, pale eyebrow, nasal mask and creamy chin.
    if y > 0.64:
        base = mix(
            base,
            (206, 206, 190),
            0.6 * smooth(0.059, 0.018, ((y - 0.781) ** 2 + (z - 0.148) ** 2) ** 0.5),
        )
        orbit = ((y - 0.786) ** 2 + (z - 0.112) ** 2) ** 0.5
        base = mix(base, (50, 48, 40), 0.97 * smooth(0.05, 0.017, orbit))
        base = mix(
            base, (53, 53, 46), smooth(0.879, 0.929, y) * smooth(0.025, 0.065, z)
        )
        base = mix(base, (230, 223, 201), smooth(0.04, 0.01, z))
    contrast = (
        rng.uniform(0.94, 1.06)
        + 0.024 * cos(61 * y + 47 * x)
        + 0.018 * sin(71 * x + 42 * z)
    )
    return tuple(k * contrast for k in base)


def radius(y, z):
    w, h, d = section(y)
    return w * sqrt(max(0.001, 1 - ((z - h) / d) ** 2))


def torso():
    grid = []
    for y in np.r_[
        np.linspace(-0.682, -0.55, 8, endpoint=False),
        np.linspace(-0.55, 0.65, 70, endpoint=False),
        np.linspace(0.65, 0.889, 21, endpoint=False),
        np.linspace(0.889, 0.929, 7),
    ]:
        w, h, d = section(y)
        row = []
        for j in range(54):
            a = tau * j / 54
            x, z = w * sin(a), h + d * cos(a)
            row.append(((x, y, z), fur(x, y, z, cos(a)), weights(y)))
        grid.append(row)
    loft(grid)


def face(side):
    mask = {"Skull": 1}
    # Convex cornea, iris and eyelids. The whole eye conforms to the muzzle.
    eye = []
    for r, bump, c in [
        (1, -0.008, (110, 105, 94)),
        (1, 0.0008, (112, 107, 95)),
        (0.89, 0.003, (82, 73, 65)),
        (0.81, 0.0019, (29, 27, 29)),
        (0.78, 0.004, (60, 45, 35)),
        (0.63, 0.0065, (38, 32, 26)),
        (0.575, 0.0069, (6, 10, 12)),
        (0.27, 0.0095, (8, 13, 17)),
        (0.045, 0.0101, (9, 13, 17)),
    ]:
        ring = []
        for j in range(24):
            a = tau * j / 24
            y = 0.786 + 0.023 * cos(a) * r
            z = 0.111 + (0.0185 * sin(a) - 0.001 * cos(a)) * r
            x = side * (radius(y, z) + bump)
            ring.append(((x, y, z), c, mask))
        eye.append(ring)
    loft(eye, 1)
    for y, z, r in [(0.791, 0.116, 0.0032), (0.784, 0.115, 0.0014)]:
        oval(
            (side * (radius(y, z) + 0.0094), y, z),
            (r * 0.67, r, r),
            (221, 235, 246),
            mask,
            1,
            8,
            5,
        )
    # Short supraorbital vibrissae.
    for j in range(2):
        y, z = 0.772 + 0.009 * j, 0.15
        p = V((side * radius(y, z), y, z))
        tube(
            [
                p,
                p + V((side * 0.014, -0.004, 0.013)),
                p + V((side * 0.02, -0.018 + j * 0.008, 0.022)),
            ],
            [0.00092, 0.00066, 0.00016],
            (210, 210, 193),
            mask,
            n=5,
        )
    # Ear opening behind eye.
    oval(
        (side * radius(0.675, 0.092), 0.675, 0.092),
        (0.002, 0.0042, 0.005),
        (51, 54, 55),
        mask,
        n=8,
        m=4,
    )
    # Plump muzzle and closed lips.
    pad_start = len(verts)
    oval(
        (0.035 * side, 0.881, 0.062),
        (0.043, 0.044, 0.031),
        (185, 179, 163),
        mask,
        n=20,
        m=12,
    )
    for idx in range(pad_start, len(verts)):
        x, y, z = verts[idx]
        c = mix(
            (0.56, 0.52, 0.435),
            (0.112, 0.104, 0.084),
            smooth(0.867, 0.925, y) * smooth(0.047, 0.085, z),
        )
        paint[idx] = (*c, 1.0)
    lip = []
    for i in range(11):
        f = i / 10
        y = 0.918 - 0.092 * f**1.4
        z = 0.046 - 0.008 * sin(f * pi) - 0.018 * f
        lip.append((side * radius(y, z), y, z))
    tube(lip, [0.0011] + [0.0025] * 8 + [0.0018, 0.0007], (51, 42, 35), mask)
    # Paired nostrils separated by a nasal septum.
    u = V((side * 0.81, -0.56, 0)).normalized()
    v = V((0.52 * side, 0.78, 0.36)).normalized()
    basis = (u, v, u.cross(v))
    oval(
        (side * 0.021, 0.916, 0.097),
        (0.026, 0.009, 0.016),
        (56, 53, 50),
        mask,
        n=16,
        m=9,
        axis=basis,
    )
    tube(
        [
            (side * x, y, z)
            for x, y, z in [
                (0.014, 0.924, 0.09),
                (0.018, 0.923, 0.097),
                (0.024, 0.92, 0.104),
                (0.03, 0.916, 0.11),
            ]
        ],
        [0.0021, 0.0042, 0.0046, 0.0022],
        (12, 13, 16),
        mask,
        n=8,
    )
    # The longer whiskers sweep back into the flow.
    for i in range(3):
        for j in range(5):
            y = 0.865 + 0.011 * j + 0.003 * (i % 2)
            z = 0.048 + 0.009 * i + 0.002 * cos(i + j)
            k = sqrt(
                max(0.01, 1 - ((y - 0.881) / 0.044) ** 2 - ((z - 0.062) / 0.031) ** 2)
            )
            x = 0.035 + 0.043 * k
            p = V((side * x, y, z))
            oval(p, (0.0018, 0.0029, 0.0024), (80, 77, 72), mask, n=6, m=4)
            if (i + j) % 2:
                continue
            f = j / 4 - 0.5
            length = 0.101 + 0.019 * sin(2 * i + j) + 0.026 * f
            path = []
            for h in range(6):
                t = h / 5
                path.append(
                    p
                    + V(
                        (
                            side * length * t * (1 - 0.38 * t),
                            length * t * (0.3 + 0.45 * f - 1.05 * t),
                            length * t * (i * 0.31 - 0.29 + 0.12 * sin(2 * j + i)),
                        )
                    )
                )
            tube(
                path,
                [0.00115, 0.001, 0.00085, 0.00068, 0.00049, 0.00018],
                (218, 213, 190),
                mask,
                n=4,
            )


def flipper(side, front):
    label = ("Wrist" if front else "Foot") + (".L" if side < 0 else ".R")

    # Digit tips stagger across one continuous flipper. Hind feet are turned
    # almost vertical, with elongated outer toes forming two distinct lobes.
    def shape(f, t, above):
        u = (t + 1) * 0.5
        crest = 0.5 + 0.5 * cos(tau * (u * 5 - 0.5))
        if front:
            extension = 0.242 - 0.078 * u - 0.009 * (1 - crest) - 0.016 * abs(t) ** 5
            spread = 0.046 + 0.047 * sin(f * pi * 0.78)
            x = side * (0.135 + extension * f - t * spread * 0.65)
            y = 0.281 - 0.192 * f - t * spread * 0.76
            z = -0.086 - 0.106 * f + 0.025 * f * f - 0.026 * t * f
            thick = (0.048 * (1 - f) ** 1.85 + 0.012 * f + 0.005 * f * crest) * (
                1 - 0.64 * f**7
            )
            z += above * thick
            x += side * above * thick * 0.39
            anchor = "Chest"
        else:
            extension = 0.254 + 0.06 * abs(t) ** 2 + 0.012 * crest - 0.013 * abs(t) ** 7
            spread = 0.034 + 0.079 * sin(f * pi * 0.53)
            x = side * (0.035 + 0.114 * f**1.3 + t * spread * 0.21)
            y = -0.606 - extension * f
            z = -0.024 + t * spread - 0.014 * f
            thick = (0.027 * (1 - f) ** 1.8 + 0.009 * f + 0.004 * crest * f) * (
                1 - 0.75 * f**10
            )
            x += side * above * thick
            z -= above * thick * 0.17
            anchor = "Hips"
        w = smooth(0.02, 0.39, f)
        mask = {anchor: 1 - w, label: w}
        base = mix((116, 124, 125), (51, 55, 59), smooth(0.01, 0.88, f))
        base = mix(base, (129, 128, 122), crest * f * 0.32 + 0.15 * above)
        if front:
            base = mix(base, (169, 170, 164), smooth(0.36, 0, f) * 0.8)
        return ((x, y, z), base, mask)

    grid = []
    for i in range(14):
        row = []
        for j in range(52):
            t = j / 13 - 1 if j <= 26 else 3 - j / 13
            above = sqrt(max(0, 1 - abs(t) ** 4)) * (1 if j <= 26 else -1)
            row.append(shape(i / 13, t, above))
        grid.append(row)
    loft(grid, web=True)
    for i in range(5):
        t = i * 0.4 - 0.8
        p = V(shape(0.957, t, 0.6)[0])
        q = V(shape(1, t, 0.6)[0])
        tube(
            [p, q, q + (q - p) * 0.88 + V((0, 0, -0.004))],
            [0.0036, 0.00265, 0.00055],
            (105, 94, 75),
            {label: 1},
            n=5,
        )


def build_mesh():
    torso()
    for side in (-1, 1):
        face(side)
        flipper(side, True)
        flipper(side, False)
    mesh = bpy.data.meshes.new("Seal • swimming female")
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    layer = mesh.uv_layers.new(name="Longitudinal × circumference")
    for f, values, material in zip(mesh.polygons, uv, mats):
        for i, coord in zip(f.loop_indices, values):
            layer.data[i].uv = coord
        f.material_index = material
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    bm.to_mesh(mesh)
    bm.free()
    for face_ in mesh.polygons:
        face_.use_smooth = True
    attr = mesh.color_attributes.new(name="Fur", domain="POINT", type="FLOAT_COLOR")
    for a, c in zip(attr.data, paint):
        a.color = c
    obj = bpy.data.objects.new("Halichoerus grypus", mesh)
    bpy.context.collection.objects.link(obj)
    for label, rough in [("Dappled fur", 0.45), ("Cornea", 0.12)]:
        mat = bpy.data.materials.new(label)
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        node = mat.node_tree.nodes.new("ShaderNodeVertexColor")
        node.layer_name = "Fur"
        node.location = (-390, 245)
        mat.node_tree.links.new(node.outputs["Color"], bsdf.inputs["Base Color"])
        bsdf.inputs["Roughness"].default_value = rough
        mesh.materials.append(mat)
    mesh.calc_loop_triangles()
    print(
        "Mesh",
        len(mesh.loop_triangles),
        "triangles",
        min(t.area for t in mesh.loop_triangles),
        "min area",
    )
    return obj


def rig(obj):
    arm = bpy.data.armatures.new("Pelvic drive")
    skeleton = bpy.data.objects.new("Seal • cruise", arm)
    bpy.context.collection.objects.link(skeleton)
    bpy.context.view_layer.objects.active = skeleton
    skeleton.select_set(True)
    arm.display_type = "STICK"
    bpy.ops.object.mode_set(mode="EDIT")

    # All bones share rest axes. Non-connected tails make local Z yaw
    # consistent with the animal's dorsal axis on both sides of the girdle.
    def bone(name, xyz, parent):
        b = arm.edit_bones.new(name)
        b.head = xyz
        b.tail = V(xyz) + V((0, 0.086, 0))
        if parent:
            b.parent = arm.edit_bones[parent]

    bone("Ribs", (0, 0.02, 0), None)
    bone("Chest", (0, 0.15, 0), "Ribs")
    bone("Neck", (0, 0.39, 0.021), "Chest")
    bone("Skull", (0, 0.59, 0.048), "Neck")
    bone("Flank", (0, -0.09, 0), "Ribs")
    bone("Lumbar", (0, -0.29, 0), "Flank")
    bone("Hips", (0, -0.48, 0), "Lumbar")
    for s, side in [(-1, ".L"), (1, ".R")]:
        bone("Wrist" + side, (s * 0.161, 0.26, -0.086), "Chest")
        bone("Foot" + side, (s * 0.035, -0.61, -0.024), "Hips")
    bpy.ops.object.mode_set(mode="OBJECT")
    obj.parent = skeleton
    obj.modifiers.new("Swim envelope", "ARMATURE").object = skeleton
    groups = {b.name: obj.vertex_groups.new(name=b.name) for b in arm.bones}
    for i, mask in enumerate(binding):
        for label, w in mask.items():
            if w > 0:
                groups[label].add([i], w, "REPLACE")

    def pose(label, rx, ry, rz):
        b = skeleton.pose.bones[label]
        b.rotation_mode = "XYZ"
        b.rotation_euler = tuple(map(radians, (rx, ry, rz)))
        b.keyframe_insert("rotation_euler", frame=frame)

    for frame in range(scene.frame_end + 1):
        a = tau * frame / scene.frame_end
        pose("Chest", 0.75 * sin(a), 1.6 * sin(a - 0.8), -1.3 * sin(a - 0.26))
        pose("Neck", 1.25 * sin(a + 0.55), -1.8 * sin(a), 1.55 * sin(a + 0.5))
        pose("Skull", 0.95 * sin(a + 1.3), 0.7 * sin(a + 0.2), 0.9 * sin(a - 0.74))
        pose("Flank", 1.4 * sin(2 * a), 0.8 * sin(a), 4.8 * sin(a))
        pose(
            "Lumbar", 1.5 * sin(2 * a - 0.66), 1.1 * sin(a - 0.37), 8.2 * sin(a - 0.54)
        )
        pose("Hips", 2 * sin(2 * a - 1), 1.6 * sin(a - 0.75), 11 * sin(a - 1.19))
        for s, side in [(-1, ".L"), (1, ".R")]:
            pose(
                "Wrist" + side,
                s * 5.3 * sin(a - 0.7),
                6 * sin(a - 0.2),
                s * 2.8 * sin(2 * a - 0.8),
            )
            pose(
                "Foot" + side,
                1.3 * sin(2 * a - 0.7),
                -s * 9 * sin(a - 1.75),
                21 * sin(a - 2.85) + s * 6.2 * sin(2 * a - 1.6),
            )
    skeleton.animation_data.action.name = "Seal • glide and scull"
    scene.frame_set(0)


rig(build_mesh())
bpy.ops.wm.save_as_mainfile(filepath=str(OUT / "seal.blend"), compress=True)
bpy.ops.export_scene.gltf(
    filepath=str(OUT / "seal.glb"),
    export_format="GLB",
    export_animations=True,
    export_animation_mode="ACTIONS",
    export_force_sampling=True,
    export_rest_position_armature=True,
    export_skins=True,
    export_yup=True,
    export_normals=True,
    export_texcoords=True,
    export_vertex_color="MATERIAL",
    export_cameras=False,
    export_lights=False,
)
