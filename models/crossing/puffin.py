"""PUFFIN • twin-funnel salvage tug. Metres, +Y bow, Z=0 waterline.

blender -b -t 2 -P models/crossing/puffin.py [-- --preview]
Uses the same loft, lettering and fixture conventions as atlantic/fishing.py.
"""

import itertools
import math as m
import sys
from collections import defaultdict
from functools import lru_cache
from pathlib import Path
from random import Random

import bpy
from mathutils import Vector as V

out = Path("results/crossing").resolve()
out.mkdir(exist_ok=True, parents=True)
offwhite = "fff5dc"
cream = "c8ba96"
rubber = "1a2428"
steel = "536264"
galv = "97a2a0"
edge = "303d40"
gold = "eeb440"
orange = "ec5118"
oxide = "81342b"
bronze = "9e7539"
glazing = ["163346", "204052", "1c3948", "285369"]
sides = (-1, 1)
Z = V((0, 0, 1))


@lru_cache(None)
def linear(c):
    return V([((int(c[i : i + 2], 16) / 255 + 0.055) / 1.055) ** 2.4 for i in (0, 2, 4)])


def face(ps, c, smooth=False, mat=None):
    if mat is None:
        mat = "Hull" if section == "Shell" else "Detail"
        if isinstance(c, str):
            if c in glazing:
                mat = "Glass"
            if c == rubber:
                mat = "Rubber"
    verts, faces, colors, smoothing = parts[(section, mat)]
    ids = []
    for p in ps:
        v = tuple(round(q, 6) for q in p)
        ids.append(verts.setdefault(v, len(verts)))
    assert len(set(ids)) == len(ids), (section, ps)
    # Adjacent capped sections occasionally share an identical end polygon.
    signature = section, mat, tuple(sorted(ids))
    if signature in signatures:
        return
    signatures.add(signature)
    faces.append(ids)
    for val in c if isinstance(c, list) else [c] * len(ids):
        colors.extend((*(linear(val) if isinstance(val, str) else val), 1))
    smoothing.append(smooth)


def skin(a, b, c, smooth=False, mat=None):
    for j in range(len(a)):
        face([a[j - 1], a[j], b[j], b[j - 1]], c, smooth, mat)


def prism(a, b, c):
    face(a[::-1], c)
    face(b, c)
    skin(a, b, c)


def box(x, y, z, w, l, h, c):
    a = [(x + i * w / 2, y + j * l / 2, z - h / 2) for i, j in [(-1, -1), (1, -1), (1, 1), (-1, 1)]]
    prism(a, [(i, j, k + h) for i, j, k in a], c)


def rod(a, b, r, c=galv, n=6, end=None, caps=True, mat=None):
    d = V(b) - V(a)
    if d.length < 0.0001:
        return
    u = d.orthogonal().normalized()
    v = d.normalized().cross(u)
    ring = [m.cos(m.tau * j / n) * u + m.sin(m.tau * j / n) * v for j in range(n)]
    A = [V(a) + r * p for p in ring]
    B = [V(b) + (r if end is None else end) * p for p in ring]
    skin(A, B, c, n >= 7, mat)
    if caps:
        face(A[::-1], c)
        face(B, c)


def upright(x, y, z, h, r, c, n=10, end=None):
    rod((x, y, z), (x, y, z + h), r, c, n, end)


def line(a, b, r=0.027, c=edge):
    rod(a, b, r, c, 4, caps=False, mat="Rigging")


def wire(a, b, sag=0.38, r=0.022, c=edge):
    path = [V(a).lerp(V(b), t / 6) - Z * (sag * m.sin(t * m.pi / 6)) for t in range(7)]
    for p, q in itertools.pairwise(path):
        line(p, q, r, c)


def rail(path, h=0.95):
    for p, q in itertools.pairwise(path):
        a, b = V(p), V(q)
        for k in (0.47, 1):
            line(a + Z * (h * k), b + Z * (h * k), 0.031, offwhite)
        count = m.ceil((b - a).length / 1.55)
        for i in range(count):
            foot = a.lerp(b, i / count)
            line(foot, foot + h * Z, 0.038, cream)
    line(path[-1], V(path[-1]) + h * Z, 0.038, cream)


def spool(x, y, z, width, r, c):
    def wrap(dx, l, r, col):
        rod((x + dx - l / 2, y, z), (x + dx + l / 2, y, z), r, col, 12)

    wrap(0, width + 0.4, r * 0.22, steel)
    wrap(0, width, r * 0.81, c)
    for j in range(16):
        wrap((j - 7.5) * width / 16, width * 0.041, r * 0.825, linear(c) * 1.5)
    for s in sides:
        d = s * width / 2
        wrap(d, 0.115, r, gold)
        wrap(d + s * 0.08, 0.06, r * 0.70, edge)
        wrap(d + s * 0.12, 0.08, r * 0.31, galv)
        box(x + d + s * 0.19, y, z - r * 0.54, 0.15, r * 0.55, r * 1.18, steel)


def ring(x, y, z, r, c):
    for i in range(12):
        a, b = m.tau * i / 12, m.tau * (i + 1) / 12
        rod(
            (x, y + r * m.sin(a), z + r * m.cos(a)),
            (x, y + r * m.sin(b), z + r * m.cos(b)),
            0.18 * r,
            offwhite if c == orange and i % 3 == 0 else c,
            6,
            caps=False,
        )


def lettering(s, text, y, z, h, projection, c):
    font = bpy.data.curves.new("Registration", type="FONT")
    font.body = text
    font.align_x = "CENTER"
    font.resolution_u = 3
    obj = bpy.data.objects.new("Registration", font)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.update()
    mesh = obj.to_mesh()
    low = min(v.co.y for v in mesh.vertices)
    scale = h / (max(v.co.y for v in mesh.vertices) - low)
    points = [projection(y + s * scale * v.co.x, z + scale * (v.co.y - low)) for v in mesh.vertices]
    # Font tessellation can leave collinear edges inside numeric glyphs.
    mesh.calc_loop_triangles()
    for poly in mesh.loop_triangles:
        a, b, d = [V(points[k]) for k in poly.vertices]
        if (b - a).cross(d - a).length_squared > 1e-16:
            face([tuple(a), tuple(b), tuple(d)], c)
    obj.to_mesh_clear()
    bpy.data.objects.remove(obj, do_unlink=True)
    bpy.data.curves.remove(font)


def rectangle(y, z, w, l, b):
    u = w / 2
    v = l / 2
    return [
        V((x, y + k, z))
        for x, k in [
            (-u + b, -v),
            (u - b, -v),
            (u, -v + b),
            (u, v - b),
            (u - b, v),
            (-u + b, v),
            (-u, v - b),
            (-u, -v + b),
        ]
    ]


red = "c9442c"
black = "1f3035"
deck = "536963"
L, D = 21, 2.55


def hull():
    global section
    section = "Shell"
    # Rounded stern, raised counter, deep forefoot and flared forecastle.
    rows = []
    for y, w, b, k in [
        (-21, 2.2, 1.5, 0.36),
        (-20.6, 3.41, 2.6, 0.51),
        (-19.4, 4.27, 3.1, 0.68),
        (-17.6, 4.83, 3.7, 0.88),
        (-15, 5.15, 4, 1.54),
        (-12, 5.31, 4.6, 2.96),
        (-9, 5.35, 5, 3.67),
        (-6, 5.35, 5.15, 3.8),
        (-3, 5.35, 5.15, 3.8),
        (0, 5.35, 5.15, 3.8),
        (3, 5.35, 5.15, 3.8),
        (6, 5.35, 5.14, 3.8),
        (9, 5.35, 5, 3.78),
        (11, 5.3, 4.79, 3.73),
        (13, 5.09, 4.42, 3.59),
        (15, 4.56, 3.7, 3.34),
        (17, 3.65, 2.62, 3.07),
        (18.5, 2.56, 1.59, 2.59),
        (19.7, 1.5, 0.74, 1.97),
        (20.5, 0.72, 0.36, 1.5),
        (21, 0.07, 0.04, 0.89),
    ]:
        z = D + 1.6 * (max(0, y - 10) / 11) ** 2
        h = 0.55 + 0.36 * max(0, (y - 10) / 11)

        def p(x, v, y=y, z=z):
            return V((x, y - max(0, 1 - v / z) * max(0, (y - 15) / 6) ** 2 * 1.27, v))

        rows.append(
            [
                p(x, v)
                for x, v in [
                    (0.15 * b, -k),
                    (0.52 * b, -k * 0.94),
                    (0.81 * b, -k * 0.77),
                    (0.96 * b, -k * 0.55),
                    (b, -min(0.25, k * 0.4)),
                    (0.42 * b + 0.58 * w, 0.22),
                    (0.1 * b + 0.9 * w, z * 0.56),
                    (w, z - 0.35),
                    (w, z),
                    (w, z + h),
                    (w * 0.967, z + h),
                    (w * 0.967, z),
                ]
            ]
        )
    colors = ["602421", oxide, "93382b", "8d3a2a", black, red, red, black, red, steel, oxide]

    def cross(v):
        return V((-v.x, v.y, v.z))

    for a, b in itertools.pairwise(rows):
        face([a[0], cross(a[0]), cross(b[0]), b[0]], oxide)
        face([cross(a[-1]), a[-1], b[-1], cross(b[-1])], deck)
        for s in sides:

            def mirror(p, s=s):
                return p if s == 1 else cross(p)

            def plate(ps, c, smooth=False, s=s):
                face([mirror(p) for p in ps][::s], c[::s] if isinstance(c, list) else c, smooth)

            for i, c in enumerate(colors):
                tint = linear(c) * rand.uniform(0.96, 1.04)
                if i in [5, 6, 8]:
                    c = [
                        tint * j
                        for j in {
                            5: [0.53, 0.55, 0.92, 0.96],
                            6: [0.92, 0.96, 0.83, 0.8],
                            8: [0.68, 0.68, 1, 1],
                        }[i]
                    ]
                plate([a[i], b[i], b[i + 1], a[i + 1]], c, i < 9)
            if a[8].y < 20:
                rod(mirror(a[8] - 0.17 * Z), mirror(b[8] - 0.17 * Z), 0.19, rubber, 8)
            if -20 < a[8].y < 15:

                def stain(t, h, a=a, b=b):
                    p = a[6].lerp(b[6], t)
                    return p.lerp(a[7].lerp(b[7], t), h) + V((0.012, 0, 0))

                for j in range(4):
                    t = rand.uniform(0.06, 0.88)
                    plate(
                        [
                            stain(t, rand.random() * 0.72),
                            stain(t + 0.02, 0.65),
                            stain(t + 0.054, 1),
                            stain(t - 0.014, 1),
                        ],
                        [red, "ae3828", "703225", "873927"],
                    )
                e = V((0.016, 0, 0.08))
                l = a[8].lerp(b[8], 0.37) + e
                r = a[8].lerp(b[8], 0.63) + e
                plate([l, r, r + 0.15 * Z, l + 0.15 * Z], black)
            # A scuffed pale gunwale and a layered push pad around the stem.
            rod(mirror(a[9]), mirror(b[9]), 0.069, cream, 6, caps=False)
            if a[8].y >= 18:
                for i in range(3):

                    def bumper(row, i=i):
                        return mirror(row[7].lerp(row[6], 0.22 * i) + V((0.035, 0.075, 0.04)))

                    rod(bumper(a), bumper(b), 0.237, rubber, 10)
                if a[8].y >= 19:
                    rod(bumper(a) - 0.11 * Z, mirror(a[8]) + 0.09 * Z, 0.082, steel, 8)
            if a[8].y == 17:

                def hawse(u, v, d=0.057, a=a, b=b):
                    p = a[6].lerp(b[6], u)
                    q = a[7].lerp(b[7], u)
                    return p.lerp(q, v) + V((d, d * 0.72, 0))

                for k in range(4):
                    u = 0.31 + k * 0.12
                    plate(
                        [hawse(u, -rand.uniform(0.06, 0.75)), hawse(u + 0.031, 0.36), hawse(u - 0.046, 0.41)],
                        [red, oxide, "764325"],
                    )
                for j, (r, col) in enumerate([(1, steel), (0.8, black), (0.56, rubber)]):
                    plate(
                        [
                            hawse(
                                0.5 + 0.351 * r * m.cos(k * m.tau / 16),
                                0.51 + 0.34 * r * m.sin(k * m.tau / 16),
                                0.063 + 0.016 * j,
                            )
                            for k in range(16)
                        ],
                        col,
                    )
            if a[8].y in [-17.6, 15]:
                for j in range(8):
                    # Graduations for the draft scale follow the bilge.
                    i = 4 if j < 3 else 5

                    def tick(t, k, a=a, b=b, i=i, j=j):
                        r = a[i].lerp(b[i], t)
                        q = a[i + 1].lerp(b[i + 1], t)
                        return r.lerp(q, (j * 0.163 - 0.18 + k - r.z) / (q.z - r.z)) + V((0.044, 0, 0))

                    u = 0.35 if j % 2 else 0.42
                    plate([tick(0.25, 0), tick(u, 0), tick(u, 0.05), tick(0.25, 0.05)], offwhite)
    for row, s in [(rows[0], 1), (rows[-1], -1)]:
        for i, c in enumerate(colors[:9]):
            a, b = row[i : i + 2]
            face([cross(a), a, b, cross(b)][::s], c, True)
    for s in sides:
        rail([((p := r[9]).x * s, p.y, p.z) for r in rows[1:]], 0.51)
        section = "Running gear"
        x = 2.04 * s
        rod((x, -11, -2.37), (x, -18, -2.37), 0.35, steel, 12, 0.21)
        rod((x, -17.6, -2.37), (x, -18.55, -2.37), 0.315, bronze, 12, 0.135)
        box(x, -19.3, -2.08, 0.24, 1.36, 2.86, oxide)
        for j in range(4):

            def blade(a, r, j=j, x=x):
                u = m.tau * j / 4 + a
                return (x + r * m.cos(u), -18 + 0.38 * a, -2.37 + r * m.sin(u))

            ps = [
                blade(a, r)
                for a, r in [
                    (0, 0.15),
                    (-0.1, 0.87),
                    (0.03, 1.19),
                    (0.4, 1.31),
                    (0.77, 1.19),
                    (0.83, 0.9),
                    (0.52, 0.17),
                ]
            ]
            prism(ps[::-1], [(i, j + 0.05, k) for i, j, k in ps[::-1]], bronze)


def house():
    global section
    section = "Accommodation"

    def slab(y, z, w, l, h, c, b=0.29):
        prism(rectangle(y, z, w, l, b), rectangle(y, z + h, w, l, b), c)

    slab(4, 2.49, 8, 13, 2.93, offwhite)
    slab(4, 2.53, 8.08, 13.08, 0.34, black)
    slab(4, 5.32, 8.55, 13.52, 0.22, steel)
    slab(5, 5.5, 6, 8, 2.35, "fbbf57")
    slab(4, 5.48, 8.58, 13.55, 0.057, cream)
    slab(5.3, 7.88, 9.025, 9.33, 0.07, cream, 0.78)
    slab(5.3, 7.68, 9, 9.3, 0.29, black, 0.78)
    for i in range(-2, 3):
        for y, z in [(10.51, 4.35), (9.02, 6.63), (-2.52, 4.35)]:
            box(i * 1.15, y, z, 0.86, 0.1, 0.79, black)
            box(i * 1.15, y, z, 0.69, 0.125, 0.62, glazing[2])
    for s in sides:
        rail([(4.11 * s, 1.2, 5.54), (4.11 * s, 10.25, 5.54), (0, 10.55, 5.54)])
        rail([(4.35 * s, 1.55, 7.97), (4.35 * s, 9, 7.97), (3.53 * s, 9.78, 7.97), (0, 9.78, 7.97)])
        for y in [0, 2, 4, 6, 8]:
            box(s * 4, y, 4.32, 0.11, 1.02, 0.91, steel)
            box(s * 4.06, y, 4.32, 0.048, 0.86, 0.74, glazing[0])
        box(s * 4, 9.58, 3.78, 0.13, 1.07, 2.25, galv)
        box(s * 4.08, 9.58, 4.31, 0.08, 0.63, 0.61, glazing[2])
        box(s * 4.12, 9.28, 3.64, 0.11, 0.29, 0.06, black)
        ring(s * 4.19, 1, 3.7, 0.43, orange)
        box(s * 3, 3.19, 6.57, 0.09, 3.3, 1.51, black)
        for j in range(7):
            box(3.08 * s, 3.19, 6 + j * 0.2, 0.16, 3.14, 0.086, steel)
        box(3 * s, 7, 6.63, 0.09, 3.15, 0.92, black)
        lettering(s, "PUFFIN", 7, 6.34, 0.57, lambda y, z, s=s: (s * 3.064, y, z), offwhite)
    section = "Wheelhouse"

    def shape(h, k):
        return rectangle(5.4, h, 7.6 * k, 6.2 * k, 1.19 * k)

    for h, k, z, r, c in [
        (7.91, 0.94, 8.71, 0.94, offwhite),
        (8.71, 0.94, 8.86, 0.95, orange),
        (8.86, 0.95, 10.31, 1.06, black),
        (10.31, 1.06, 10.5, 1.12, offwhite),
        (10.5, 1.12, 10.73, 1.12, orange),
        (10.73, 1.1, 10.8, 1.1, "b4b9ad"),
    ]:
        a, b = shape(h, k), shape(z, r)
        prism(a, b, c)
        if h != 8.86:
            continue
        for j, n in enumerate([5, 1, 4, 1] * 2):
            l, u = a[j], a[(j + 1) % 8]
            f, g = b[j], b[(j + 1) % 8]
            d = (u - l).cross(f - l).normalized()
            for i in range(n):

                def window(t, v, l=l, u=u, i=i, n=n, f=f, g=g, d=d):
                    return l.lerp(u, (i + t) / n).lerp(f.lerp(g, (i + t) / n), v) + 0.028 * d

                face(
                    [window(0.09, 0.065), window(0.91, 0.065), window(0.91, 0.93), window(0.09, 0.93)],
                    glazing[(i + j) % 4],
                )
                rod(window(0, -0.05), window(0, 1.04), 0.069, offwhite, 6)
    for s in sides:
        for h, z, r, c in [
            (3, 8, 0.76, black),
            (8, 9.47, 0.79, gold),
            (9.47, 10.39, 0.76, black),
            (10.39, 10.58, 0.83, rubber),
        ]:

            def stack(v, s=s):
                return (s * 2.62, -1 - (v - 3) * 0.29, v)

            rod(stack(h), stack(z), r, c, 16, caps=h < 9)
        # Recessed, soot-darkened flues in the raked exhaust trunks.
        up = V((0, -0.29, 1)).normalized()
        u = up.orthogonal().normalized()
        v = up.cross(u)

        def rim(depth, r, up=up, u=u, v=v):
            return [
                V(stack(10.58)) - up * depth + r * (m.cos(i * m.pi / 8) * u + m.sin(i * m.pi / 8) * v)
                for i in range(16)
            ]

        skin(rim(0, 0.83), rim(0, 0.68), steel)
        skin(rim(0, 0.68), rim(0.74, 0.68), "121a1b")
        face(rim(0.74, 0.68), "101316")
        for h in (6.35, 7.71):
            rod(stack(h), stack(h + 0.078), 0.79, edge, 16, caps=False)
        wire(stack(8.01), (s * 4.05, -2.45, 5.54), 0.036, 0.025, steel)
        wire(stack(8.01), (s * 3.96, -0.84, 5.54), 0.036, 0.025, steel)
        rod((s * 1.72, 5.4, 10.77), (0, 5.4, 14.4), 0.095, offwhite)
        wire((0, 5.4, 16), (s * 3.31, 2.83, 10.76))
        box(s * 4, 6.97, 10.96, 0.37, 0.57, 0.42, "219955" if s > 0 else red)
        rod((2.1 * s, 7.3, 11.09), (2.1 * s, 8, 11.09), 0.35, black, 10)
        rod((2.1 * s, 8, 11.09), (2.1 * s, 8.08, 11.09), 0.28, offwhite, 10)
    upright(0, 5.4, 10.8, 5.36, 0.21, offwhite, 10, 0.116)
    upright(0, 5.4, 16, 1.76, 0.052, black)
    for h in [12, 14]:
        rod((-2, 5.4, h), (2, 5.4, h), 0.082, offwhite)
    box(0, 5.4, 15, 2.76, 0.35, 0.26, offwhite)


def working_deck():
    global section
    section = "Tow gear"
    for j in range(-14, 15):
        box(j * 0.243, -11.54, 2.59, 0.23, 9, 0.12, rand.choice(["876044", "a77e53", "937151", "9b7659"]))
    box(0, -5.15, 2.72, 5.4, 3.55, 0.38, black)
    spool(0, -5.15, 4.32, 4, 1.46, steel)
    box(0, -17, 2.76, 4.1, 2.16, 0.42, black)
    rod((-1.8, -17, 3.49), (1.8, -17, 3.49), 0.53, galv, 14)
    rod((-4, -10, 6), (4, -10, 6), 0.21, red, 10)
    for s in sides:
        box(1.83 * s, -17, 3.39, 0.4, 1.35, 1.62, gold)
        for y in [-12, -7]:
            rod((4 * s, y, D), (4 * s, -10, 6), 0.225, red, 10)
        rod((4 * s, -10, 6), (2.9 * s, -10, 6), 0.262, gold, 10)
        for y in [-14, 15]:
            x = 2.8 * s
            base = 2.53 if y < 0 else 2.97
            box(x, y, base, 1.21, 2.48, 0.78, black)
            for d in sides:
                upright(x, y + d * 0.63, base + 0.34, 0.94, 0.298, steel)
                upright(x, y + d * 0.63, base + 1.26, 0.13, 0.39, gold)
    section = "Fenders"
    for s in sides:
        for station in range(-14, 11, 3):
            y = station + rand.uniform(-0.158, 0.158)
            x = s * (5.53 - max(0, -y - 9) * 0.035)
            z = 1.36 + 0.117 * m.cos(y) + rand.uniform(-0.095, 0.095)

            def tyre(i, j, x=x, y=y, z=z):
                u, v = m.tau * i / 16, m.tau * j / 8
                r = 0.625 + 0.238 * m.cos(v)
                return (x + 0.246 * m.sin(v), y + r * m.cos(u), z + r * m.sin(u))

            for i in range(16):
                for j in range(8):
                    face([tyre(i, j), tyre(i + 1, j), tyre(i + 1, j + 1), tyre(i, j + 1)], rubber, True)
            for d in sides:
                line((x + 0.15 * s, y + 0.36 * d, z + 0.48), (x - 0.27 * s, y + 0.77 * d, 3.1), 0.054, cream)


def raft(s):
    # Rounded glass-fibre shell with orange end caps in a pair of saddles.
    x, z = 3.64 * s, 6.23

    def hoop(y, r):
        return [V((x + r * m.cos(i * m.pi / 7), y, z - r * m.sin(i * m.pi / 7))) for i in range(14)]

    case = [(2.10, 0.24), (2.16, 0.36), (2.28, 0.415), (4.29, 0.415), (4.41, 0.36), (4.47, 0.24)]
    face(hoop(*case[0])[::-1], orange)
    for i, (a, b) in enumerate(itertools.pairwise(case)):
        skin(hoop(*a), hoop(*b), offwhite if i == 2 else orange, True)
    face(hoop(*case[-1]), orange)
    for y in (2.55, 4.02):
        box(x, y, 5.64, 0.83, 0.24, 0.21, steel)
        for d in sides:
            rod((x + d * 0.36, y, 5.71), (x + d * 0.26, y, 5.90), 0.086, red, 6)
        rod((x, y - 0.068, z), (x, y + 0.068, z), 0.435, edge, 14)
        box(x + s * 0.43, y, z, 0.05, 0.18, 0.16, galv)


def ventilator(s):
    # Engine room cowls face aft. Swept circular elbows leave the space
    # between the stacks clear for the access ladder and grilles.
    x, y = s * 1.14, -1.30
    upright(x, y, 5.53, 0.21, 0.431, steel)
    upright(x, y, 5.74, 1.82, 0.312, offwhite, 12)
    upright(x, y, 6.21, 0.13, 0.341, red, 12)
    upright(x, y, 7.46, 0.10, 0.353, steel, 12)

    def circle(t, r, lip=0):
        center = V((x, y - 0.73 * (1 - m.cos(t)) - lip, 7.56 + 0.73 * m.sin(t)))
        u, v = V((r, 0, 0)), V((0, r * m.cos(t), r * m.sin(t)))
        return [center + m.cos(i * m.pi / 6) * u + m.sin(i * m.pi / 6) * v for i in range(12)]

    elbow = [circle(i * m.pi / 10, 0.312 + 0.018 * i) for i in range(6)]
    for a, b in itertools.pairwise(elbow):
        skin(a, b, offwhite, True)
    lip = circle(m.pi / 2, 0.534, 0.27)
    mouth = circle(m.pi / 2, 0.471, 0.27)
    throat = circle(m.pi / 2, 0.325, -0.17)
    skin(elbow[-1], lip, offwhite, True)
    skin(lip, mouth, orange)
    skin(mouth, throat, red, True)
    face(throat, "602622")


def fittings():
    global section
    section = "Deck fittings"
    # Aft ladder through the opening in the bridge rail.
    for s in sides:
        x = 0.36 * s
        upright(x, 0.47, 5.53, 3.39, 0.055, gold, 6)
        rod((x, 0.47, 8.92), (0.47 * s, 0.83, 8.92), 0.055, gold)
        for z in (5.87, 7.79):
            rod((x, 0.47, z), (x, 1.0 if z < 6 else 0.65, z), 0.042, steel)
    for i in range(8):
        z = 5.82 + i * 0.30
        rod((-0.36, 0.47, z), (0.36, 0.47, z), 0.049, galv, 6, caps=False)
    # Anchor windlass and chain leads on the crown of the forecastle.
    box(0, 14, 2.93, 3.36, 2.26, 0.52, black)
    spool(0, 14, 3.87, 1.63, 0.73, galv)
    for s in sides:
        x = s * 1.31
        rod((s * 0.73, 14, 3.87), (s * 1.76, 14, 3.87), 0.394, black, 12)
        for d in sides:
            rod((x + 0.175 * d, 14, 3.87), (x + 0.264 * d, 14, 3.87), 0.516, gold, 12)
        rod((x, 14, 4.22), (s * 1.81, 17.06, 3.47), 0.116, steel, 8)
        upright(1.81 * s, 17, 3.12, 0.39, 0.325, black)
        upright(1.81 * s, 17, 3.51, 0.103, 0.41, galv)
        # External stairs to the boat deck and aft safety rails.
        for d in sides:
            p = (s * (4.58 + d * 0.39), -2.05, 2.6)
            q = (s * (4.58 + d * 0.39), 0.42, 5.53)
            rod(p, q, 0.081, steel)
            line(V(p) + 0.85 * Z, V(q) + 0.85 * Z, 0.042, offwhite)
            for t in (0, 0.5, 1):
                r = V(p).lerp(V(q), t)
                line(r, r + 0.85 * Z, 0.043, offwhite)
        for k in range(10):
            box(s * 4.58, -2.05 + 0.247 * (k + 1), 2.6 + 0.293 * (k + 1), 0.84, 0.32, 0.071, galv)
        box(s * 4.52, 0.75, 5.457, 0.872, 0.88, 0.154, steel)
        raft(s)
        ventilator(s)
        # High work lamps aimed down the timber deck.
        x = 3.7 * s
        # Carry the head on a visible yoke against the dark water.
        box(x, -10, 6.29, 0.46, 0.38, 0.18, red)
        for side in sides:
            box(x + side * 0.216, -10, 6.525, 0.09, 0.21, 0.39, gold)
        rod((x, -9.84, 6.76), (x, -10.19, 6.61), 0.247, gold, 8)
        rod((x, -10.18, 6.61), (x, -10.25, 6.58), 0.253, black, 8)
        rod((x, -10.25, 6.58), (x, -10.28, 6.567), 0.201, offwhite, 8)
        # Rescue ring hung on the aft bridge rail.
        ring(4.435 * s, 2.51, 8.43, 0.407, orange)
        # Towing arch gussets and deck shoes.
        for y in (-12, -7):
            box(s * 4, y, 2.69, 0.71, 0.91, 0.23, black)
            box(s * 4, y, 2.84, 0.63, 0.79, 0.141, red)
        for d in sides:
            rod((s * 4, -10 + 0.69 * d, 5.04), (s * 3.1, -10, 6), 0.099, red)
        box(s * 3.87, -10, 5.83, 0.54, 0.47, 0.66, red)
        # Stern warping ends, bollards and heaving line coils.
        x = 2.55 * s
        y = -18.49
        upright(x, y, D, 0.56, 0.56, black)
        upright(x, y, 3.08, 0.13, 0.48, gold)
        upright(x, y, 3.18, 0.51, 0.342, steel)
        upright(x, y, 3.66, 0.13, 0.45, gold)
        for k in range(4):
            upright(x, y, 3.21 + 0.094 * k, 0.078, 0.405, cream, 14)
        for k in range(5):
            r = 0.28 + 0.099 * k

            def coil(i, s=s, r=r):
                return (s * 2.07 + r * m.cos(m.tau * i / 16), -9 + r * m.sin(m.tau * i / 16) * 1.41, 2.7)

            for j in range(16):
                rod(coil(j), coil(j + 1), 0.047, cream, 5, caps=False)
        # Radar support, yard lights and VHF whips.
        rod((s * 1.63, 5.4, 14), (0, 5.4, 13.07), 0.058, offwhite)
        for h in [12, 14]:
            upright(s * 1.94, 5.4, h, 0.31, 0.109, red if h == 14 else galv)
            upright(s * 1.94, 5.4, h + 0.29, 0.056, 0.13, black)
        upright(2.7 * s, 4.09, 10.79, 0.36, 0.14, black)
        upright(2.7 * s, 4.09, 11.15, 2.21, 0.039, offwhite, 5, 0.014)
        # Engineering access and open grilles behind the bridge.
        box(1.21 * s, 0.973, 6.64, 1.33, 0.11, 1.09, steel)
        for k in range(5):
            box(1.21 * s, 0.894, 6.28 + 0.18 * k, 1.19, 0.109, 0.086, black)
        rail([(s * 4.35, 1.55, 7.97), (s * 3.51, 0.83, 7.97), (s * 0.47, 0.83, 7.97)])
        rail([(4.11 * s, -2.12, 5.54), (4.11 * s, -2.58, 5.54), (s * 3.43, -2.58, 5.54)])
        rail([(1.83 * s, -2.58, 5.54), (0, -2.58, 5.54)])
        rail([(4.11 * s, -2.12, 5.54), (4.11 * s, 0.2, 5.54)])
        box(3.19 * s, -2.51, 3.87, 1.03, 0.13, 2.21, galv)
        box(3.19 * s, -2.59, 4.33, 0.63, 0.071, 0.59, glazing[2])
    lettering(1, "PUFFIN", 0, 1.28, 0.675, lambda x, z: (x, -21.028, z), offwhite)
    lettering(1, "KELDA", 0, 0.745, 0.35, lambda x, z: (x, -21.028, z), cream)
    box(0, -20.12, 2.71, 3.44, 1.02, 0.306, steel)
    rod((-1.54, -20.22, 3.18), (1.54, -20.22, 3.18), 0.343, black, 12)
    for s in sides:
        box(1.55 * s, -20.22, 3.26, 0.27, 0.99, 0.921, red)
        upright(1.55 * s, -20.22, 3.72, 0.17, 0.19, gold)
    upright(0, 18.85, 3.48, 2.49, 0.094, offwhite)
    upright(0, 18.85, 5.96, 0.267, 0.151, black)
    wire((0, 18.85, 5.91), (0, 5.4, 16.07), 0.73, 0.024)
    upright(0, 5.4, 16.13, 0.276, 0.19, red)
    box(0, 5.4, 14.73, 0.58, 0.48, 0.34, galv)


def bake_shade():
    # Short-range diffuse occlusion at the actual mesh corners. A long
    # deck plank and a tyre tread need different normals at shared edges.
    from mathutils.bvhtree import BVHTree

    vs, fs = [], []
    for obj in bpy.context.selected_objects:
        mesh = obj.data
        start = len(vs)
        vs.extend(v.co.copy() for v in mesh.vertices)
        fs.extend([start + i for i in poly.vertices] for poly in mesh.polygons)
    scene = BVHTree.FromPolygons(vs, fs)
    directions = []
    for j in range(40):
        z = (j + 0.5) / 20 - 1
        t = j * 2.39996323
        r = m.sqrt(1 - z * z)
        directions.append(V((m.cos(t) * r, m.sin(t) * r, z)))
    cache = {}
    for obj in bpy.context.selected_objects:
        mesh = obj.data
        attr = mesh.color_attributes["Finish"]
        for loop in mesh.loops:
            n = loop.normal
            v = mesh.vertices[loop.vertex_index].co
            key = (*v, *(round(c, 2) for c in n))
            if key not in cache:
                p = v + n * 0.027
                weight = 0
                for d in directions:
                    cos = n.dot(d)
                    if cos < 0.05:
                        continue
                    dist = scene.ray_cast(p, d, 1.8)[3]
                    if dist is not None:
                        weight += cos * (1 - dist / 1.8)
                cache[key] = max(0.47, 1 - 0.052 * weight)
            c = attr.data[loop.index]
            c.color = (*(channel * cache[key] for channel in c.color[:3]), 1)


def write(name):
    mats = {}
    tri = 0
    for (section, mname), (verts, faces, colors, smoothing) in parts.items():
        if mname not in mats:
            mat = bpy.data.materials.new(mname)
            mats[mname] = mat
            mat.use_nodes = True
            bsdf = mat.node_tree.nodes.get("Principled BSDF")
            bsdf.inputs["Roughness"].default_value = 0.19 if mname == "Glass" else 0.65
            bsdf.inputs["Metallic"].default_value = 0.26 if mname == "Glass" else 0.085
            node = mat.node_tree.nodes.new("ShaderNodeVertexColor")
            node.layer_name = "Finish"
            mat.node_tree.links.new(node.outputs[0], bsdf.inputs["Base Color"])
        mesh = bpy.data.meshes.new(name + "_" + section + "_" + mname)
        mesh.from_pydata(list(verts), [], faces, shade_flat=False)
        mesh.polygons.foreach_set("use_smooth", smoothing)
        attr = mesh.color_attributes.new(name="Finish", type="FLOAT_COLOR", domain="CORNER")
        attr.data.foreach_set("color", colors)
        mesh.materials.append(mats[mname])
        assert not mesh.validate(), mesh.name
        tri += len(mesh.loops) - len(mesh.polygons) * 2
        obj = bpy.data.objects.new(mesh.name, mesh)
        bpy.context.collection.objects.link(obj)
        obj.select_set(True)
        bpy.context.view_layer.objects.active = obj
    bake_shade()
    print(name, "triangles", tri, flush=True)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=1.08, island_margin=0.0006, scale_to_bounds=True)
    bpy.ops.object.mode_set(mode="OBJECT")
    bpy.context.preferences.filepaths.save_version = 0
    assert 19000 <= tri <= 32000
    for obj in bpy.context.selected_objects:
        mesh = obj.data
        assert min(triangle.area for triangle in mesh.loop_triangles) > 1e-8, obj.name
    bpy.ops.wm.save_as_mainfile(filepath=str(out / (name + ".blend")), compress=True)
    bpy.ops.export_scene.gltf(
        filepath=str(out / (name + ".glb")),
        export_format="GLB",
        export_yup=True,
        export_vertex_color="MATERIAL",
        export_animations=False,
    )
    if "--preview" in sys.argv:
        preview(name)


def preview(name):
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_WORKBENCH"
    scene.render.resolution_x = 1400
    scene.render.resolution_y = 910
    scene.display.shading.light = "STUDIO"
    scene.display.shading.color_type = "VERTEX"
    scene.display.shading.show_cavity = True
    scene.display.shading.cavity_type = "BOTH"
    scene.display.render_aa = "5"
    bpy.ops.object.camera_add()
    camera = bpy.context.object
    scene.camera = camera
    camera.data.type = "ORTHO"
    camera.data.ortho_scale = 2.25 * L
    for angle, position in [("fore", (46, 32, 16)), ("aft", (-33, -40, 26)), ("stern", (20, -46, 15))]:
        camera.location = position
        camera.rotation_euler = (V((0, 0, 5.2)) - V(position)).to_track_quat("-Z", "Y").to_euler()
        scene.render.filepath = "/tmp/" + name + "-" + angle + ".png"
        bpy.ops.render.render(write_still=True)


bpy.ops.wm.read_factory_settings(use_empty=True)
signatures = set()
parts = defaultdict(lambda: ({}, [], [], []))
rand = Random(1987)
hull()
house()
working_deck()
fittings()
write("puffin_tug")
