"""Homarus gammarus, blue morph. Dimensions in millimetres until mesh creation.
Run blender -t 2 -b --factory-startup --python-exit-code 1 -P models/fauna/lobster.py
"""

from collections import defaultdict
from functools import lru_cache
from math import cos, pi, sin, tau
from pathlib import Path
from random import Random

import bpy
from mathutils import Vector as V

OUT = Path(__file__).resolve().parents[2] / "results/fauna"
OUT.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
scene = bpy.context.scene
scene.unit_settings.system = "METRIC"
scene.render.fps = 24
scene.frame_start = 0
scene.frame_end = 144
rng = Random(5961)
parts = defaultdict(lambda: ([], [], [], []))
motion = {}
UP = V((0, 0, 1))
ink = "102033"
deep = "112a3e"
blue = "214463"
azure = "4076a4"
cobalt = "224874"
ochre = "c28136"
rust = "9b4835"
ivory = "efd6a0"
shell = "cbb991"
gold = "edaf55"
orange = "d96f43"
current = "Carapace"


@lru_cache(None)
def rgb(c):
    return V(tuple(((int(c[i : i + 2], 16) / 255 + 0.055) / 1.055) ** 2.4 for i in [0, 2, 4]))


def vertex(q, c, uv):
    v, _, tint, uvs = parts[current]
    v.append(tuple(q))
    tint.append(tuple(c) + (1.0,))
    uvs.append(uv)
    return len(v) - 1


def face(*ids):
    parts[current][1].append(ids)


def bases(t):
    a = t.cross(UP if abs(t.z) < 0.87 else V((0, -1, 0))).normalized()
    return a, a.cross(t)


def spot(q, normal, size, c):
    a, b = bases(normal)
    center = vertex(q + normal * (size * 0.13), rgb(c), (0.5, 0.5))
    ring = []
    for j in range(5):
        x, y = cos(tau * j / 5), sin(tau * j / 5)
        ring.append(
            vertex(
                q + (a * x + b * y * 0.74) * size + normal * 0.09,
                rgb(c),
                (0.5 + 0.48 * x, 0.5 + 0.48 * y),
            )
        )
    for k in range(5):
        face(center, ring[k], ring[k - 1])


def loft(rows, n=10, spots=0, harden=False, base=False):
    # Each closed elliptical section carries its own shell pigment.
    pts = [V(p[:3]) for p in rows]
    u = None
    batch = []
    for i, (x, y, z, w, h, c) in enumerate(rows):
        t = (pts[min(len(pts) - 1, i + 1)] - pts[max(0, i - 1)]).normalized()
        if u is None:
            u = bases(t)[0]
        else:
            u = (u - t * t.dot(u)).normalized()
        b = u.cross(t)
        ring = []
        for j in range(n):
            a = tau * j / n
            side = u * cos(a)
            top = b * sin(a)
            d = side + top
            p = pts[i] + side * w + top * h
            g = rgb(c) * rng.uniform(0.8, 1.13)
            if harden:
                if d.z < -0.32:
                    g = g.lerp(rgb(shell), 0.88 * min(1, (-d.z - 0.32) * 2))
                elif d.z > 0.15:
                    g = g.lerp(rgb(ink), 0.64 * (d.z - 0.15))
                    if rng.random() < 0.23:
                        g = g.lerp(rgb(azure), rng.uniform(0.06, 0.35))
                if -0.34 < d.z < -0.18:
                    g = g.lerp(rgb(ochre), 0.48)
            if base:
                p.z = max(0, p.z)
            ring.append(vertex(p, g, (j / n, i / (len(rows) - 1))))
        ring.append(ring[0])
        if batch:
            last = batch[-1]
            for k in range(n):
                face(last[k], ring[k], ring[k + 1], last[k + 1])
        batch.append(ring)
    face(*batch[0][:-1])
    face(*reversed(batch[-1][:-1]))
    if spots:
        verts = parts[current][0]
        for _ in range(spots):
            i = rng.randrange(1, len(batch) - 2)
            j = rng.randrange(n)
            a, b, c, d = [
                V(verts[k]) for k in (batch[i][j], batch[i + 1][j], batch[i + 1][j + 1], batch[i][j + 1])
            ]
            normal = (b - a).cross(d - a).normalized()
            if normal.z < -0.06:
                continue
            r, s = rng.uniform(0.15, 0.85), rng.uniform(0.15, 0.85)
            q = a.lerp(b, r).lerp(d.lerp(c, r), s)
            radius = min(rng.uniform(0.43, 2.0), 0.39 * (b - a).length, 0.38 * (d - a).length)
            palette = (
                (gold, azure, ivory, ink, gold, ochre, gold)
                if current in ("Crusher", "Cutter")
                else (azure, azure, ivory, ink, ink, ochre, gold)
            )
            spot(q, normal, radius, rng.choice(palette))


def bulb(p, r, c, n=8, m=5):
    x, y, z = p
    if isinstance(r, (int, float)):
        r = (r, r, r)
    a, b, d = r
    loft(
        [
            (x, y + b * sin(t), z, a * cos(t), d * cos(t), c)
            for t in [(j / m - 0.5) * (pi - 0.24) for j in range(m + 1)]
        ],
        n,
    )


def stem(p, q, r, c, r2=None, n=6):
    t = r if r2 is None else r2
    loft([(*p, r, r, c), (*q, t, t, c)], n)


def spike(p, q, r, c=ivory):
    stem(p, q, r, c, 0.21, 5)


def trunk():
    # Paired branchial plates, recessed cervical groove, fore and aft lips.
    loft(
        [
            (0, y, z, w, h, c)
            for y, z, w, h, c in [
                (-6, 58, 34, 31, ink),
                (-1, 59, 42, 38, ivory),
                (2, 59, 45, 39, azure),
                (13, 61, 47, 40, blue),
                (30, 62, 48, 41, deep),
                (45, 63, 48, 41, blue),
                (62, 64, 47, 41, cobalt),
                (75, 65, 46, 40, blue),
                (82, 65, 45, 39, azure),
                (85, 65, 43, 37, ink),
                (88, 65, 44, 38, deep),
                (97, 66, 44, 39, blue),
                (109, 66, 42, 38, cobalt),
                (122, 67, 39, 35, deep),
                (135, 67, 33, 31, blue),
                (143, 66, 28, 27, azure),
                (148, 65, 22, 21, deep),
            ]
        ],
        32,
        669,
        True,
    )
    loft(
        [
            (0, y, z, w, h, c)
            for y, z, w, h, c in [
                (101, 101, 9, 4, deep),
                (123, 100, 12, 6, blue),
                (136, 96, 11, 7, cobalt),
                (156, 94, 6, 5, azure),
                (174, 97, 2.2, 2, deep),
                (181, 100, 0.34, 0.34, gold),
            ]
        ],
        10,
    )
    for s in (-1, 1):
        for i in range(5):
            x, y, z = 9 - i * 1.4, 136 + i * 7, 98 - i * 0.35
            spike((s * x, y, z), (s * (x + 4), y + 7, z + 2.8), 2.3, ochre)
        for i in range(7):
            y = 86 + i * 7
            x = 39 - (i / 7) ** 2 * 9
            loft(
                [
                    (s * x, y, 80, 3.2, 3.2, blue),
                    (s * (x + 5), y + 5, 86, 1.35, 1.35, azure),
                    (s * (x + 6), y + 6, 87, 0.21, 0.21, ivory),
                ],
                6,
            )
        # Amber-rimmed sockets and faceted black compound eyes.
        stem((s * 18, 128, 79), (s * 30, 151, 84), 9, blue, 5.7, 10)
        bulb((s * 30, 150, 84), 7.15, ochre, 10)
        bulb((s * 31, 154, 85), 7.5, "09151e", 14, 8)
        bulb((s * 32, 159, 89.8), 1.8, "becfcf", 6, 3)
        for i in range(4):
            bulb((s * 20, 111 + i * 8, 95 - i * 1.4), 2.2, azure, 6, 3)


def tail():
    global current
    current = "Abdomen"
    # Six articulated tergites, lateral pleura, paired pleopods.
    for i in range(6):
        y = 7 - 30 * i
        w = 38 - 1.4 * i
        z = 55 - 2.8 * i - 0.47 * i * i
        h = 31 - 1.85 * i
        loft(
            [
                (0, y - j, z - j * (0.086 + 0.033 * i), w * r, h * r, c)
                for j, r, c in [
                    (0, 0.86, deep),
                    (6, 0.97, blue),
                    (14, 1.03, blue),
                    (24, 1.05, cobalt),
                    (28, 1.04, deep),
                    (31, 1.025, azure),
                    (32, 1.0, ochre),
                    (33, 0.98, ivory),
                    (36, 0.81, ink),
                ]
            ],
            22,
            67,
            True,
        )
        for s in (-1, 1):
            loft(
                [
                    (s * w * r, y - j, z + k, w * 0.14, b, c)
                    for j, r, k, b, c in [
                        (5, 0.8, -7, 8, blue),
                        (10, 0.89, -10, 14, azure),
                        (22, 0.92, -11, 17, blue),
                        (30, 0.86, -15, 11, deep),
                        (37, 0.83, -21, 0.6, ochre),
                    ]
                ],
                7,
            )
            if i < 5:
                for v in [-1, 1]:
                    stem(
                        (s * 11, y - 9, z - h + 7),
                        (s * (17 + v * 6), y - 34, z - h - 5),
                        3.6,
                        shell,
                        1.05,
                        5,
                    )
    # Uropods and medial telson, split flared tips with raised ribs.
    for k in range(-2, 3):
        a = abs(k)
        x = k * 14.5
        l = [78, 73, 58][a]
        y = -171 + a * 3
        z = 24 - a * 4

        def center(t, x=x, y=y, z=z, length=l):
            return V((x * (0.43 + 1.18 * t), y - length * t, z - (z - 6) * t))

        loft(
            [
                (*center(t), w, h, c)
                for t, w, h, c in [
                    (0, 9, 8, deep),
                    (0.25, 15, 6, cobalt),
                    (0.49, 19, 5, azure),
                    (0.79, 19, 3, deep),
                    (0.91, 18, 2.6, ochre),
                    (0.98, 12, 1.82, orange),
                    (1, 8, 0.98, ivory),
                ]
            ],
            11,
            18,
        )
        for j in [-1, 0, 1]:
            stem(
                center(0.2) + V((j * 5, 0, 5.5)), center(0.88) + V((j * 13, 0, 2.7)), 1.36, azure, 0.6, 5
            )


def legs():
    global current
    current = "Pereiopods"
    for s in (-1, 1):
        for i in range(4):
            y = 105 - i * 29
            f = (1.33 - i) * 29 + s * (4, -10, 5, -7)[i]
            stride = s * (-3, 6, 8, -2)[i]
            root = V((s * 26, y, 41))
            a = V((s * 51, y - 0.22 * f, 34))
            b = V((s * (95 - 3 * i + stride / 2), y + 0.32 * f, 70 - 2 * i - stride / 3))
            c = V((s * (109 - 3 * i + stride * 0.8), y + 0.63 * f, 47))
            d = V((s * (125 - 3 * i + stride), y + f, 26))
            e = V((s * (133 - 3 * i + stride), y + 1.34 * f, 0.18))
            for j, (p, q) in enumerate(zip((root, a, b, c, d), (a, b, c, d, e))):
                r = [9, 7.2, 5.6, 4.5, 3.4][j]
                loft(
                    [
                        (*p.lerp(q, t), r * f1, r * f1 * 0.94, col)
                        for t, f1, col in [
                            (0, 0.74, ivory),
                            (0.14, 1, ochre),
                            (0.24, 1.07, azure),
                            (0.73, 0.98, cobalt),
                            (0.86, 0.87, rust),
                            (1, 0.10 if j == 4 else 0.72, ivory),
                        ]
                    ],
                    7,
                    base=j == 4,
                )
                if j in (1, 2):
                    spike(p.lerp(q, 0.84), (p.lerp(q, 0.84) + V((s * 5, 3, 4))), 1.45, gold)
            if i < 2:
                stem(d, d.lerp(e, 0.52) + V((-s * 4, 0, 1)), 2.7, blue, 2.2)
                spike(d.lerp(e, 0.52) + V((-s * 4, 0, 1)), e + V((-s * 2, 1, 3)), 2.2, ochre)


def chela(s):
    global current
    crusher = s < 0
    current = "Crusher" if crusher else "Cutter"
    # Merus, carpus and manus. The larger palm has a deeper crushing surface.
    x = s * (118 if crusher else 113)
    y = 203 if crusher else 209
    z = 44 if crusher else 59
    w = 47 if crusher else 32
    h = 26 if crusher else 19
    row = [
        (25, 103, 41, 12, deep),
        (39, 127, 42, 16, blue),
        (53, 136, 43, 14, ivory),
        (60, 139, 42, 16, ochre),
        (77, 147, 42, 19, azure),
        (97, 157, 44, 22, blue),
        (108, 162, 46, 15, deep),
        (107, 167, 46, 14, orange),
        (111, 175, 46, 18, blue),
        (114, 184, 47, 23, deep),
        (115, 198, 49, 19, blue),
        (114, y + 3, z, 16, ivory),
    ]
    loft([(s * a, b, c, r, 0.91 * r, col) for a, b, c, r, col in row], 11, 87, True)
    for i in range(5):
        u, v, l = row[4 + i][:3]
        spike((s * u, v, l + 13), (s * (u + 10), v + 5, l + 25), 4.6, gold)
    loft(
        [
            (x - s * k * w, y + j, z + j * 0.045, w * r, h * f, c)
            for j, k, r, f, c in [
                (-4, 0.0, 0.25, 0.58, ochre),
                (2, 0, 0.48, 0.75, azure),
                (15, 0, 0.78, 0.88, blue),
                (30, 0, 0.95, 1, deep),
                (43, 0, 1, 1, blue),
                (61, 0.05, 1, 0.97, cobalt),
                (75, 0.07, 0.96, 0.91, blue),
                (85, 0.11, 0.91, 0.78, deep),
                (95, 0.12, 0.74, 0.65, azure),
                (104, 0.04, 0.45, 0.44, ochre),
                (107, 0, 0.21, 0.19, ivory),
            ]
        ],
        22,
        364,
        True,
    )
    # Opposed cutting edges. Permanent finger curls in at its ivory tip.
    for k in range(7):
        j = 26 + 9 * k
        a = x + s * w * (0.84 - 0.021 * k)
        spike((a, y + j, z + 6), (a + s * 8, y + j + 8, z + 10), 3, ochre)
    reach = 73 if crusher else 94

    def finger(p, d, r):
        return (x + s * w * d, y + 85 + p * reach, z + 4 + p * 5, r * w, r * h)

    loft(
        [
            (*finger(t, k, r), c)
            for t, k, r, c in [
                (-0.18, 0.31, 0.52, blue),
                (0, 0.39, 0.46, blue),
                (0.25, 0.55, 0.34, deep),
                (0.47, 0.6, 0.28, azure),
                (0.65, 0.52, 0.21, ochre),
                (0.84, 0.38, 0.13, orange),
                (1, 0.12, 0.026, ivory),
            ]
        ],
        11,
        28,
        True,
    )

    def teeth(direction):
        n = 6 if crusher else 12
        for i in range(n):
            a = (i + 0.13 * sin(i * 2.4) + 0.44 * (direction < 0)) / (n - 0.55)
            t = 0.21 + 0.59 * a
            u = 0.22 + 0.095 * sin(a * pi) + 0.047 * (direction < 0) * (1 - a)
            p = V(finger(t, direction * u, 0.5)[:3])
            if crusher:
                bulb(p, ((5.45 + 0.8 * cos(i * 3)) * (1 - 0.47 * a), 4.7, 4.65), ivory, 6, 3)
            else:
                length = 5.1 + 1.7 * cos(i * 2.08 + direction) - a * 0.82
                spike(
                    p + V((direction * 6, 0, 0)),
                    p + V((-direction * length, 2 + sin(i), 0)),
                    2.3 + 0.3 * sin(i),
                    ivory,
                )

    teeth(1)
    # Dactyl pivots at a visible condyle.
    pivot = finger(0, -0.54, 0.3)[:3]
    bulb(pivot, (w * 0.36, 16, h * 0.75), ochre, 9)
    current += " • dactyl"
    motion[current] = (
        pivot,
        lambda a, s=s: (0, 0, s * (0.068 - 0.016 * s) * (1 - cos(2 * a + 1.23 * s))),
    )
    loft(
        [
            (*finger(t, k, r), c)
            for t, k, r, c in [
                (-0.17, -0.54, 0.21, deep),
                (0, -0.59, 0.38, azure),
                (0.14, -0.64, 0.41, deep),
                (0.32, -0.66, 0.36, blue),
                (0.5, -0.60, 0.28, azure),
                (0.68, -0.51, 0.2, ochre),
                (0.83, -0.36, 0.12, orange),
                (0.95, -0.13, 0.025, ivory),
            ]
        ],
        10,
        28,
        True,
    )
    teeth(-1)


def feelers():
    global current
    for s in (-1, 1):
        current = "Carapace"
        base = (s * 35, 175, 69)
        loft(
            [
                (*p, r, r, c)
                for p, r, c in [
                    ((s * 20, 134, 63), 9, shell),
                    ((s * 25, 145, 61), 10, deep),
                    ((s * 32, 159, 62), 8, blue),
                    ((s * 34, 161, 65), 7, gold),
                    (base, 5, orange),
                ]
            ],
            9,
        )
        current = "Whip L" if s < 0 else "Whip R"
        motion[current] = (
            base,
            lambda a, s=s: (
                0.052 * sin(a * 2 + 0.72 * s),
                0,
                0.122 * sin(a + 0.8 * s) + 0.05 * sin(a * 3 + s),
            ),
        )
        # Thoracic antennae. Paired curves are deliberately unequal.
        stations = []
        for j in range(47):
            t = j / 46
            r = 3.05 * (1 - t) ** 1.16 + 0.46
            stations.append(
                (
                    s * (35 + 119 * t + 36 * t * t + 14 * s * t),
                    175 + 352 * t - 34 * t * t,
                    69 + (84 + s * 8) * sin(t * 2.74) + 6 * t,
                    r,
                    r,
                    (gold if j < 5 else ochre) if j % 5 == 2 else rust,
                )
            )
        loft(stations, 6)
        current = "Antennules L" if s < 0 else "Antennules R"
        motion[current] = (
            (s * 10, 146, 64),
            lambda a, s=s: (0.087 * sin(5 * a + s), 0, 0.043 * sin(4 * a + s)),
        )
        p = (s * 20, 212, 88)
        stem((s * 10, 146, 64), p, 4, orange, 2.55)
        for side in [-1, 1]:
            loft(
                [
                    (*q, r, r, c)
                    for q, r, c in [
                        (p, 1.7, gold),
                        ((s * (25 + side * 5), 245, 103), 1.35, rust),
                        ((s * (32 + side * 14), 263 + 4 * side, 113), 0.91, orange),
                        ((s * (38 + side * 22), 282 + side * 17, 116), 0.42, ivory),
                    ]
                ],
                5,
            )
        current = "Mouthparts L" if s < 0 else "Mouthparts R"
        pivot = (s * 14, 127, 42)
        motion[current] = (
            pivot,
            lambda a, s=s: (0.116 * sin(7 * a + s), 0.024 * sin(a * 8), 0.088 * sin(7 * a + s)),
        )
        for j in range(3):
            tip = (s * (16 - j * 4), 178 - j * 8, 45 - j * 7)
            loft(
                [
                    (*q, r, r, c)
                    for q, r, c in [
                        (pivot, 4.6, deep),
                        ((s * (20 - j * 3), 144, 40 - j * 5), 5.6, blue),
                        ((s * (22 - j * 4), 158, 37 - j * 6), 4.0, orange),
                        (tip, 2.5, gold),
                    ]
                ],
                6,
            )
            for k in range(4):
                p = V(tip) + V((0, -k * 2, -k))
                spike(p, p + V((-s * 7, 5, 4 - k * 2)), 0.92, ivory)


def build():
    material = bpy.data.materials.new("Pigmented exoskeleton")
    material.use_nodes = True
    tree = material.node_tree
    bsdf = tree.nodes.get("Principled BSDF")
    bsdf.inputs["Roughness"].default_value = 0.36
    vt = tree.nodes.new("ShaderNodeVertexColor")
    vt.layer_name = "Pigment"
    tree.links.new(vt.outputs["Color"], bsdf.inputs["Base Color"])
    total = 0
    for name, (vertices, faces, tint, uvs) in parts.items():
        mesh = bpy.data.meshes.new(name)
        origin = V(motion[name][0] if name in motion else (0, 0, 0))
        mesh.from_pydata([(V(v) - origin) * 0.001 for v in vertices], [], faces)
        mesh.update()
        if mesh.validate():
            raise ValueError("Invalid geometry in " + name)
        cl = mesh.color_attributes.new(name="Pigment", domain="POINT", type="FLOAT_COLOR")
        cl.data.foreach_set("color", [x for rgba in tint for x in rgba])
        uv = mesh.uv_layers.new(name="Shell UV")
        # Wrap each shell panel at the shared longitudinal seam. Map caps
        # separately to avoid zero-area fans. All parts use a tiled UV domain.
        for poly in mesh.polygons:
            points = [uvs[v] for v in poly.vertices]
            cap = len(points) > 4
            wrapped = any(u > 0.5 for u, v in points)
            for j, index in enumerate(poly.loop_indices):
                u, v = points[j]
                if cap:
                    angle = tau * j / len(points)
                    u, v = 0.5 + 0.5 * cos(angle), 0.5 + 0.5 * sin(angle)
                elif wrapped and u == 0:
                    u = 1.0
                uv.data[index].uv = (u, v)
        mesh.polygons.foreach_set("use_smooth", [True] * len(mesh.polygons))
        mesh.materials.append(material)
        obj = bpy.data.objects.new(name, mesh)
        scene.collection.objects.link(obj)
        obj.location = origin * 0.001
        if name in motion:
            for f in range(0, 145, 2):
                obj.rotation_euler = motion[name][1](f * tau / 144)
                obj.keyframe_insert("rotation_euler", frame=f)
        mesh.calc_loop_triangles()
        total += len(mesh.loop_triangles)
        print(name, len(mesh.loop_triangles), min(t.area for t in mesh.loop_triangles))
    print("Lobster total", total)
    scene.frame_set(0)
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type == "VIEW_3D":
                space = area.spaces.active
                space.shading.type = "MATERIAL"
                space.overlay.show_overlays = False
                space.region_3d.view_location = V((0, 0.06, 0.06))
                space.region_3d.view_distance = 0.77
                space.region_3d.view_rotation = V((-0.45, -0.71, -0.71)).to_track_quat("-Z", "Y")
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT / "lobster.blend"), compress=True)
    bpy.ops.export_scene.gltf(
        filepath=str(OUT / "lobster.glb"),
        export_format="GLB",
        export_yup=True,
        export_animations=True,
        export_animation_mode="ACTIVE_ACTIONS",
        export_nla_strips_merged_animation_name="Sounding the current",
        export_force_sampling=True,
        export_texcoords=True,
        export_normals=True,
        export_vertex_color="MATERIAL",
    )


trunk()
tail()
legs()
chela(-1)
chela(1)
feelers()
build()
