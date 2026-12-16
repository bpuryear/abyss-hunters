"""Atlantic wolffish, Anarhichas lupus. Run with Blender 4.3.
Fractions of a 1.18 m adult, t increases towards tail, Blender +Y forward.
The axial and fin rigs share a single cycle, without root translation.
"""

from bisect import bisect_right
from itertools import pairwise
from math import cos, pi, sin, sqrt, tau
from pathlib import Path
from random import Random

import bmesh
import bpy
from mathutils import Vector

OUT = Path(__file__).resolve().parents[2] / "results/fauna"
OUT.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
rng = Random(467)
L = 1.18
# Distance aft, half beam, dorsal and ventral elevations.
profile = [
    (0.001, 0.004, -0.008, -0.019),
    (0.004, 0.022, 0.008, -0.038),
    (0.009, 0.031, 0.019, -0.048),
    (0.016, 0.043, 0.032, -0.061),
    (0.038, 0.057, 0.050, -0.074),
    (0.065, 0.066, 0.065, -0.078),
    (0.088, 0.074, 0.075, -0.084),
    (0.125, 0.083, 0.082, -0.089),
    (0.166, 0.085, 0.086, -0.091),
    (0.205, 0.075, 0.086, -0.085),
    (0.228, 0.071, 0.083, -0.083),
    (0.268, 0.073, 0.084, -0.087),
    (0.337, 0.072, 0.083, -0.086),
    (0.421, 0.064, 0.080, -0.072),
    (0.50, 0.056, 0.074, -0.057),
    (0.59, 0.046, 0.066, -0.049),
    (0.68, 0.037, 0.060, -0.044),
    (0.77, 0.026, 0.051, -0.036),
    (0.83, 0.017, 0.040, -0.030),
    (0.873, 0.011, 0.026, -0.022),
    (0.897, 0.007, 0.021, -0.017),
    (0.908, 0.002, 0.015, -0.013),
]
abscissa = [r[0] for r in profile]


def clamp(v):
    return min(max(v, 0.0), 1.0)


def smooth(a, b, x):
    v = clamp((x - a) / (b - a))
    return v * v * (3 - 2 * v)


def section(t):
    i = max(0, min(len(profile) - 2, bisect_right(abscissa, t) - 1))
    a, b = profile[i], profile[i + 1]
    lo, hi = profile[max(i - 1, 0)], profile[min(i + 2, len(profile) - 1)]
    d = b[0] - a[0]
    u = clamp((t - a[0]) / d)
    return [
        a[k]
        + (b[k] - a[k]) * u * u * (3 - 2 * u)
        + d
        * (
            u * (1 - u) ** 2 * (b[k] - lo[k]) / (b[0] - lo[0])
            - u * u * (1 - u) * (hi[k] - a[k]) / (hi[0] - a[0])
        )
        for k in range(1, 4)
    ]


def beam(t, z):
    w, hi, lo = section(t)
    return w * sqrt(max(0, 1 - ((2 * z - hi - lo) / (hi - lo)) ** 2))


def mix(a, b, s):
    return tuple(x + (y - x) * s for x, y in zip(a, b))


def shade(a, q):
    return tuple(x * q for x in a)


def point(t, x, z):
    return Vector((x, 0.5 - t, z))


def linear(x):
    c = clamp(x / 255)
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


class Surface:
    def __init__(self):
        self.pts = []
        self.col = []
        self.faces = []
        self.uv = []

    def loft(self, rows, loop=True, cap=True):
        n, m = len(rows), len(rows[0])
        start = len(self.pts)
        for row in rows:
            assert len(row) == m
            for p, c in row:
                self.pts.append(p * L)
                self.col.append(tuple(linear(x) for x in c) + (1.0,))
        for i in range(n - 1):
            for j in range(m if loop else m - 1):
                self.faces.append(
                    [start + (i + a) * m + (j + b) % m for a, b in corners]
                )
                self.uv.append(
                    [
                        ((i + a) / (n - 1), (j + b) / (m if loop else m - 1))
                        for a, b in corners
                    ]
                )
        if loop and cap:
            for k in (0, n - 1):
                self.faces.append([start + k * m + j for j in range(m)])
                self.uv.append(
                    [
                        (0.5 + 0.49 * cos(j * tau / m), 0.5 + 0.49 * sin(j * tau / m))
                        for j in range(m)
                    ]
                )

    def tube(self, points, radii, colour, n=7):
        tangent = (points[1] - points[0]).normalized()
        up = tangent.orthogonal().normalized()
        rows = []
        for i, p in enumerate(points):
            tangent = (
                points[min(i + 1, len(points) - 1)] - points[max(0, i - 1)]
            ).normalized()
            across = tangent.cross(up).normalized()
            up = across.cross(tangent).normalized()
            rows.append(
                [
                    (
                        p
                        + radii[i]
                        * (up * cos(tau * j / n) + across * sin(tau * j / n)),
                        shade(colour, 0.82 + 0.17 * cos(tau * j / n)),
                    )
                    for j in range(n)
                ]
            )
        self.loft(rows)

    def build(self, label, rough=0.42, sheet=False):
        m = bpy.data.meshes.new(label)
        m.from_pydata(self.pts, [], self.faces)
        m.update()
        uv = m.uv_layers.new(name="Span and station")
        for poly, coords in zip(m.polygons, self.uv):
            for loop, xy in zip(poly.loop_indices, coords):
                uv.data[loop].uv = xy
        col = m.color_attributes.new(name="Livery", type="FLOAT_COLOR", domain="POINT")
        m.color_attributes.active_color = col
        for vertex, c in zip(col.data, self.col):
            vertex.color = c
        bm = bmesh.new()
        bm.from_mesh(m)
        bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
        bm.to_mesh(m)
        bm.free()
        for p in m.polygons:
            p.use_smooth = True
        ob = bpy.data.objects.new(label, m)
        bpy.context.collection.objects.link(ob)
        mat = bpy.data.materials.new(label)
        mat.use_nodes = True
        mat.use_backface_culling = not sheet
        nodes = mat.node_tree.nodes
        bsdf = nodes.get("Principled BSDF")
        bsdf.inputs["Roughness"].default_value = rough
        paint = nodes.new("ShaderNodeVertexColor")
        paint.layer_name = "Livery"
        paint.location = (-300, 200)
        mat.node_tree.links.new(paint.outputs["Color"], bsdf.inputs["Base Color"])
        m.materials.append(mat)
        return ob


corners = [(0, 0), (1, 0), (1, 1), (0, 1)]
skin, eyes, fringe, paddles = Surface(), Surface(), Surface(), Surface()
charcoal = (45, 50, 53)
pale = (173, 169, 147)


# Irregular transverse bars, fading out on the belly and below the jaw.
def pigment(t, q, side):
    c = mix((188, 184, 162), (117, 133, 132), smooth(-0.92, -0.08, q))
    c = mix(c, (87, 97, 85), smooth(0.08, 0.91, q))
    u = t + 0.009 * sin(q * 5 + t * 38) + 0.005 * sin(q * 12 - t * 26) + side * 0.002
    for i, v in enumerate(
        [0.231, 0.31, 0.377, 0.462, 0.512, 0.59, 0.65, 0.729, 0.792, 0.842, 0.888]
    ):
        w = 0.023 + 0.006 * sin(61 * v + 4 * q)
        c = mix(
            c,
            (39, 54, 65),
            (0.82 - 0.24 * (i % 3 == 1))
            * smooth(w + 0.014, w - 0.005, abs(v - u))
            * smooth(-0.81 + 0.19 * cos(i), -0.23, q),
        )
    if t < 0.22:
        c = mix(
            c, (65, 76, 74), 0.32 * (1 + sin(78 * t + 5 * q)) * smooth(-0.74, 0.1, q)
        )
    return shade(
        c,
        1
        + 0.055 * sin(167 * t + 5 * q)
        + 0.039 * sin(317 * t - 23 * q)
        + rng.uniform(-0.095, 0.095),
    )


rows = []
for i in range(106):
    t = 0.001 + 0.907 * (i / 105) ** 1.32
    w, hi, lo = section(t)
    ring = []
    for j in range(32):
        a = j * tau / 32
        q = cos(a)
        z = lo + (hi - lo) * (0.5 + 0.5 * q)
        ring.append((point(t, w * sin(a), z), pigment(t, q, 1 if j < 16 else -1)))
    rows.append(ring)
skin.loft(rows)


# Fleshy lips wrap the truncated blunt anterior of the skull.
def lip(v):
    u = abs(v)
    t = 0.003 + 0.124 * u**2.12
    z = -0.009 - 0.034 * u**1.78 + 0.0016 * cos(6 * u) - 0.0007 * sin(13 * v)
    x = beam(t, z) * min(1, 4.0 * u)
    return point(
        t - 0.006 * (1 - u) ** 2, (x + 0.006 * sin(2 * u)) * (1 if v >= 0 else -1), z
    )


samples = [-1 + i / 28 for i in range(57)]


def lip_height(v):
    return 0.002 + 0.0125 * (1 - abs(v) ** 1.34)


skin.loft(
    [
        [(lip(v) + Vector((0, 0, z * lip_height(v))), (40, 23, 21)) for z in (-1, 1)]
        for v in samples
    ],
    False,
)
for sign in [-1, 1]:
    skin.tube(
        [lip(v) + Vector((0, 0, sign * lip_height(v))) for v in samples],
        [
            0.0007
            + (0.0094 if sign > 0 else 0.0084)
            * (1 - abs(v) ** 1.6)
            * (1 + 0.082 * sin(22 * v + sign))
            for v in samples
        ],
        (159, 134, 115) if sign == 1 else (185, 157, 129),
        10,
    )
    # Pale second crease where the lower lip rolls into the chin.
    if sign < 0:
        skin.tube(
            [
                lip(v) + Vector((-0.007 * v, 0.0001, -1.58 * lip_height(v)))
                for v in samples
            ],
            [0.0005 + 0.0043 * (1 - abs(v) ** 2) for v in samples],
            (174, 157, 128),
            7,
        )
    for j, v in enumerate([-0.43, -0.3, -0.215, -0.081, 0.081, 0.215, 0.3, 0.43]):
        v += 0.037 * sign
        # Short worn enamel on the sides, longer canines near the symphysis.
        h = (0.0185 if j in (2, 5) else 0.012) * rng.uniform(0.80, 1.18)
        if sign < 0 and j in (0, 3, 7):
            continue
        p = lip(v) + Vector((0.001 * sin(v * 4), 0.001, sign * lip_height(v) * 0.82))
        skin.tube(
            [
                p,
                p + Vector((0, 0.003, -sign * h * 0.63)),
                p + Vector((-0.002 * v, 0.0016, -sign * h)),
            ],
            [0.0041, 0.003, 0.00195],
            (211, 192, 142),
            8,
        )
for s in [-1, 1]:
    # Curved branchial covers with recessed seams.
    for k in range(2):
        path = []
        for j in range(16):
            z = 0.054 - 0.121 * j / 15 + k * (-0.019 + 0.026 * j / 15)
            t = (
                0.211
                - 0.014 * k
                - (0.036 + 0.004 * k) * ((z + 0.012) / 0.068) ** 2
                + 0.003 * sin(j * 0.41)
            )
            path.append(point(t, s * (beam(t, z) + 0.0003 - 0.001 * k), z))
        radii = [
            (0.00075 - 0.00035 * k) + (0.0035 - 0.0022 * k) * sin(pi * j / 15)
            for j in range(16)
        ]
        skin.tube(path, radii, (52, 61, 56) if k == 0 else (118, 132, 119), 6)
        if k == 0:
            skin.tube(
                [p + Vector((s * 0.0016, 0.0047, 0.0003)) for p in path],
                [r * 1.12 for r in radii],
                (129, 135, 109),
                7,
            )
    # Eye socket, striped golden iris, spherical pupil, corneal gleam.
    t, z = 0.078, 0.038
    p = point(t, s * beam(t, z), z)
    n = Vector((s, 0.5, 0.46)).normalized()
    horizontal = Vector((-0.5 * s, 1, 0)).normalized()
    vertical = n.cross(horizontal) * s
    rings = []
    for r, out, c in [
        (0.024, -0.007, (86, 95, 91)),
        (0.02, 0.003, (119, 123, 100)),
        (0.017, 0.005, (61, 65, 54)),
        (0.016, 0.006, (18, 21, 20)),
        (0.014, 0.008, (196, 157, 68)),
        (0.010, 0.011, (149, 113, 52)),
        (0.0087, 0.012, (8, 15, 19)),
        (0.005, 0.0135, (8, 14, 18)),
        (0.00045, 0.014, (14, 23, 28)),
    ]:
        row = []
        for j in range(20):
            a = j * tau / 20
            row.append(
                (
                    p + n * out + r * (horizontal * cos(a) + vertical * sin(a)),
                    shade(c, rng.uniform(0.80, 1.18)),
                )
            )
        rings.append(row)
    eyes.loft(rings)
    dot = p + n * 0.013 + horizontal * 0.003 + vertical * 0.004
    eyes.tube([dot - n * 0.001, dot + n * 0.0016], [0.002, 0.00145], (242, 255, 251), 8)
    brow = [
        p
        - n * (0.003 + 0.004 * cos(a) ** 2)
        + 0.023 * (horizontal * cos(a) + vertical * sin(a))
        for a in [0.16 + j * 0.23 for j in range(14)]
    ]
    skin.tube(
        brow, [0.002 + 0.004 * sin(pi * j / 13) for j in range(14)], (106, 111, 86)
    )
    dot = point(0.028, s * beam(0.028, 0.019), 0.019)
    snout = Vector((s, 0.8, 0.5)).normalized()
    skin.tube(
        [dot - snout * 0.003, dot + snout * 0.003], [0.007, 0.0046], (108, 108, 86), 9
    )
    skin.tube(
        [dot + snout * 0.002, dot + snout * 0.0032], [0.0036, 0.0033], (29, 26, 23), 9
    )
    # Spots and lateral line pores.
    for j in range(110):
        t = rng.uniform(0.034, 0.826)
        if j < 35:
            t = 0.22 + j * 0.018
            q = 0.35 + 0.10 * sin(t * 8)
        else:
            q = rng.uniform(-0.77, 0.8)
            if 0.045 < t < 0.107 and q > 0.21:
                continue
        w, hi, lo = section(t)
        z = lo + (hi - lo) * (0.5 + 0.5 * q)
        size = rng.uniform(0.00065, 0.0017)
        row = []
        for a in [0, 0.5 * pi, pi, 1.5 * pi]:
            u = t + size * 1.3 * cos(a)
            v = z + size * sin(a)
            row.append(
                (point(u, s * (beam(u, v) + 0.00040), v), pale if j % 3 else charcoal)
            )
        skin.loft([row[:2], row[3:1:-1]], False)

# Continuous long dorsal and anal. Ray lengths track a soft travelling crest.
for s, start, end, count in [(1, 0.156, 0.869, 158), (-1, 0.466, 0.865, 96)]:
    rows = []
    for i in range(count + 1):
        v = i / count
        t = start + (end - start) * v
        w, hi, lo = section(t)
        root = hi if s == 1 else lo
        height = (0.037 if s == 1 else 0.026) * (
            0.26 + 0.74 * sin(v * pi) ** 0.41
        ) + 0.008 * v
        height += 0.0018 * cos(v * 41 + i * 0.7) - 0.005 * smooth(0.88, 1, v)
        row = []
        for j in range(6):
            f = j / 5
            base = pigment(t, 0.68 if s == 1 else -0.19, 1)
            colour = mix(base, (58, 68, 70), 0.52 * f)
            if i % 2 == 0:
                colour = shade(colour, 1.34)
            if j == 5:
                colour = mix(colour, (182, 173, 130), 0.61)
            row.append(
                (
                    point(
                        t + f * (0.018 + 0.023 * v),
                        0.00068 * f * cos(pi * i),
                        root + s * (f * height - 0.004),
                    ),
                    colour,
                )
            )
        rows.append(row)
    fringe.loft(rows, False)

# Rounded caudal fan, base inserted into the peduncle.
rows = []
for j in range(39):
    a = -1 + 2 * j / 38
    row = []
    for i in range(8):
        f = i / 7
        c = mix((83, 90, 85), (45, 59, 69), f)
        if j % 2 == 0:
            c = shade(c, 1.46)
        if i == 7:
            c = (145, 137, 112)
        row.append(
            (
                point(
                    0.876 + f * (0.124 - 0.034 * a * a),
                    0.0009 * f * cos(pi * j),
                    0.001 + a * (0.015 + 0.041 * sin(f * 1.83)),
                ),
                c,
            )
        )
    rows.append(row)
fringe.loft(rows, False)

# Paired pectoral fans only. Wolffish lack pelvic fins.
for s in [-1, 1]:
    rows = []
    for j in range(39):
        a = -1 + j / 19
        row = []
        for i in range(9):
            v = i / 8
            t = 0.219 + 0.011 * a + v * (0.136 - 0.063 * a * a + 0.014 * a)
            x = s * (
                0.057
                + v * (0.075 - 0.045 * a * a)
                + 0.011 * sin(v * pi)
                + 0.00058 * v * cos(pi * j)
            )
            z = (
                -0.028
                + (0.027 + 0.043 * sin(v * 1.93)) * a
                - 0.011 * sin(v * pi)
                + 0.008 * sin(a * 3.6) * v
            )
            c = mix((88, 90, 71), (45, 59, 63), v)
            if j % 2 == 0:
                c = shade(c, 1.29)
            if i == 8:
                c = (141, 130, 101)
            row.append((point(t, x, z), c))
        rows.append(row)
    paddles.loft(rows, False)
parts = [
    skin.build("Wolffish • hide", 0.4, True),
    eyes.build("Wolffish • cornea", 0.18),
    fringe.build("Median fins", 0.46, True),
    paddles.build("Pectoral fins", 0.62, True),
]

# Include lip volume in overall length, tapering the correction to zero at the operculum.
overshoot = max(v.co.y for part in parts for v in part.data.vertices) - L * 0.5
for part in parts:
    for v in part.data.vertices:
        v.co.y -= overshoot * smooth(0.30, 0.50, v.co.y / L)
rig = bpy.data.armatures.new("Atlantic wolffish")
arm = bpy.data.objects.new("Anarhichas lupus", rig)
bpy.context.collection.objects.link(arm)
arm.show_in_front = True
rig.display_type = "STICK"
bpy.context.view_layer.objects.active = arm
arm.select_set(True)
bpy.ops.object.mode_set(mode="EDIT")
stations = [0, 0.218, 0.33, 0.425, 0.52, 0.6, 0.672, 0.746, 0.808, 0.867, 0.913, 1.0]
centers = [(a + b) * 0.5 for a, b in pairwise(stations)]
names = [
    "Cranium",
    "Thorax",
    "Spine 1",
    "Spine 2",
    "Spine 3",
    "Spine 4",
    "Spine 5",
    "Spine 6",
    "Caudal 1",
    "Caudal 2",
    "Tail",
]
bones = []
for i, label in enumerate(names):
    b = rig.edit_bones.new(label)
    b.head = point(stations[i], 0, 0) * L
    b.tail = point(stations[i + 1], 0, 0) * L
    if i:
        b.parent = bones[-1]
        b.use_connect = True
    bones.append(b)
paddle_names = ["Port fin", "Starboard fin"]
for i, s in enumerate((-1, 1)):
    b = rig.edit_bones.new(paddle_names[i])
    b.head = point(0.221, s * 0.06, -0.025) * L
    b.tail = point(0.311, s * 0.06, -0.025) * L
    b.parent = bones[1]
rays = []
for i, t in enumerate(centers):
    neck = min(0.87, max(0.15, t))
    hi = section(neck)[1]
    b = rig.edit_bones.new("Dorsal " + str(i + 1))
    b.head = point(neck, 0, hi) * L
    b.tail = point(neck + 0.035, 0, hi) * L
    b.parent = bones[i]
    rays.append(b.name)
bpy.ops.object.mode_set(mode="OBJECT")
for part in parts:
    part.parent = arm
    part.modifiers.new("Swim", "ARMATURE").object = arm
    groups = {b.name: part.vertex_groups.new(name=b.name) for b in rig.bones}
    for vertex in part.data.vertices:
        x, y, z = vertex.co / L
        t = 0.5 - y
        i = max(0, min(len(centers) - 2, bisect_right(centers, t) - 1))
        f = clamp((t - centers[i]) / (centers[i + 1] - centers[i]))
        strength = 0
        if part == parts[3]:
            strength = smooth(0.062, 0.115, abs(x))
            if strength > 0:
                groups[paddle_names[int(x > 0)]].add(
                    [vertex.index], strength, "REPLACE"
                )
        if part == parts[2] and z > 0.024 and t < 0.918:
            strength = smooth(-0.002, 0.023, z - section(t)[1])
            for j, w in ((i, 1 - f), (i + 1, f)):
                if w * strength > 0:
                    groups[rays[j]].add([vertex.index], w * strength, "REPLACE")
        for j, w in ((i, 1 - f), (i + 1, f)):
            wt = w * (1 - strength)
            if wt > 0:
                groups[names[j]].add([vertex.index], wt, "REPLACE")

scene = bpy.context.scene
scene.render.fps = 30
scene.frame_start = 0
period = 53
scene.frame_end = period
amplitudes = [
    0.016,
    0.032,
    0.056,
    0.069,
    0.084,
    0.094,
    0.112,
    0.123,
    0.132,
    0.162,
    0.237,
]


def bend(label, angle, axis):
    b = arm.pose.bones[label]
    b.rotation_mode = "XYZ"
    b.rotation_euler[axis] = angle
    b.keyframe_insert(data_path="rotation_euler", index=axis, frame=frame)


for frame in range(period + 1):
    p = tau * frame / period
    for j, t in enumerate(centers):
        phase = p - t * 7.9
        bend(names[j], amplitudes[j] * sin(phase - (1.02 if j == 10 else 0)), 2)
        bend(rays[j], 0.21 * sin(phase - 0.45), 1)
    for j, s in enumerate((-1, 1)):
        bend(paddle_names[j], s * 0.189 * sin(p - s * 0.38), 2)
        bend(paddle_names[j], 0.164 * cos(p - s * 0.38), 0)
arm.animation_data.action.name = "Wolffish • cruise and trim"
scene.frame_set(0)
scene.unit_settings.system = "METRIC"
count = 0
for part in parts:
    mesh = part.data
    mesh.calc_loop_triangles()
    print(
        part.name,
        len(mesh.loop_triangles),
        "triangles",
        sum(t.area < 1e-13 for t in mesh.loop_triangles),
        "degenerate",
    )
    count += len(mesh.loop_triangles)
print("Total", count)
bpy.ops.wm.save_as_mainfile(filepath=str(OUT / "wolffish.blend"), compress=True)
bpy.ops.export_scene.gltf(
    filepath=str(OUT / "wolffish.glb"),
    export_format="GLB",
    export_yup=True,
    export_animations=True,
    export_animation_mode="ACTIONS",
    export_armature_object_remove=True,
    export_force_sampling=True,
    export_skins=True,
    export_rest_position_armature=True,
    export_texcoords=True,
    export_normals=True,
    export_vertex_color="ACTIVE",
)
