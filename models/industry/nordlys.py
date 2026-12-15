"""NORDLYS • offshore pilot launch, Norwegian Sea, 1987.

blender -b -t 2 -P models/industry/nordlys.py [-- --preview]
Metres, +Y bow, Z=0 load line. Mesh primitives adapted from crossing/puffin.py.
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

out = Path("results/industry").resolve()
out.mkdir(exist_ok=True, parents=True)
offwhite = "e4ddc3"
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
    return V(
        [((int(c[i : i + 2], 16) / 255 + 0.055) / 1.055) ** 2.4 for i in (0, 2, 4)]
    )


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
    a = [
        (x + i * w / 2, y + j * l / 2, z - h / 2)
        for i, j in [(-1, -1), (1, -1), (1, 1), (-1, 1)]
    ]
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
            line(a + Z * (h * k), b + Z * (h * k), 0.023, galv)
        count = m.ceil((b - a).length / 1.55)
        for i in range(count):
            foot = a.lerp(b, i / count)
            line(foot, foot + h * Z, 0.027, galv)
    line(path[-1], V(path[-1]) + h * Z, 0.027, galv)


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
    points = [
        projection(y + s * scale * v.co.x, z + scale * (v.co.y - low))
        for v in mesh.vertices
    ]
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


L = 8.5
navy = "152d42"
red = "c43224"
saffron = "ea6217"
amber = "ff8220"
ivory = "eee7d2"
deck = "536269"
deep = "10191e"
D = 1.49


def hull():
    global section
    section = "Shell"
    # y, half-beam, waterline, chine, draft, sheer
    table = [
        (-8.5, 1.65, 1.49, 1.43, 0.76, 1.53),
        (-8.31, 1.97, 1.75, 1.66, 0.79, 1.52),
        (-7.71, 2.18, 1.99, 1.88, 0.87, 1.51),
        (-6.43, 2.34, 2.19, 2.07, 1.12, 1.49),
        (-4.5, 2.4, 2.25, 2.15, 1.33, D),
        (-1, 2.40, 2.25, 2.12, 1.45, D),
        (1.8, 2.4, 2.20, 2.05, 1.49, D),
        (3.33, 2.33, 2.06, 1.92, 1.48, 1.55),
        (4.5, 2.18, 1.81, 1.69, 1.42, 1.65),
        (5.65, 1.91, 1.44, 1.33, 1.36, 1.79),
        (6.6, 1.55, 0.99, 0.89, 1.25, 1.95),
        (7.39, 1.11, 0.54, 0.42, 1.08, 2.11),
        (7.98, 0.62, 0.2, 0.14, 0.82, 2.23),
        (8.38, 0.245, 0.077, 0.05, 0.48, 2.31),
        (8.50, 0.045, 0.022, 0.015, 0.11, 2.33),
    ]
    rows = []
    for y, w, wl, b, d, h in table:
        a = max(y - 5, 0) / 3.5
        q = y - 0.52 * a * a
        r = y - 0.92 * a * a
        rows.append(
            [
                (0, r, -d),
                (0.41 * b, r, -d * 0.79),
                (0.8 * b, r, -d * 0.55),
                (b, q, -d * 0.37),
                (wl, q, 0.012),
                (wl + (w - wl) * 0.1, q + 0.06 * a * a, 0.138),
                (wl + (w - wl) * 0.18, q + 0.11 * a * a, 0.219),
                (w * 0.97, y - 0.09 * a * a, h - 0.34),
                (w, y, h - 0.21),
                (w, y, h - 0.105),
                (w - 0.015, y, h),
            ]
        )
    for s in sides:

        def side(p, s=s):
            return (p[0] * s, p[1], p[2])

        def plate(ps, c, smooth=False, s=s):
            if s < 0:
                ps = ps[::-1]
            face([side(p) for p in ps], c, smooth)

        for a, b in itertools.pairwise(rows):
            for i, c in enumerate(
                [
                    oxide,
                    "8d392e",
                    "9e392c",
                    "81322b",
                    rubber,
                    ivory,
                    navy,
                    navy,
                    navy,
                    navy,
                ]
            ):
                plate([a[i], b[i], b[i + 1], a[i + 1]], c, i <= 2 or i > 5)
            x, y, z = a[-1]
            u, v, w = b[-1]
            plate([(0, y, z), a[-1], b[-1], (0, v, w)], deck)
            for j, r in ((8, 0.125), (7, 0.05), (3, 0.041)):
                rod(side(a[j]), side(b[j]), r, rubber if j != 3 else oxide, 10)
            rod(side(a[-1]), side(b[-1]), 0.039, steel, 8)
        for row, forward in [(rows[0], False), (rows[-1], True)]:
            # The side stripes and bottom paint must meet on the transom.
            for j, col in enumerate(
                [
                    oxide,
                    "8d392e",
                    "9e392c",
                    "81322b",
                    rubber,
                    ivory,
                    navy,
                    navy,
                    navy,
                    navy,
                ]
            ):
                q, r = row[j], row[j + 1]
                ps = [q, r, (0, r[1], r[2])]
                if j > 0:
                    ps.append((0, q[1], q[2]))
                plate(ps[::-1] if forward else ps, col)
            u, y, z = side(row[8])
            rod((0, y, z), (u, y, z), 0.12, rubber, 10)
        rail([side((x - 0.16, y, z)) for x, y, z in [v[-1] for v in rows[1:-2]]], 0.77)
        for j in [2, 3, 4, 5, 6, 7]:
            x, y, z = side(rows[j][8])
            rod((x, y, z), (x * 0.969, y, z - 0.87), 0.078, rubber, 8)
        # Painted station number set between the side rubs.
        lettering(
            s,
            "PILOT",
            0.40,
            0.47,
            0.48,
            lambda y, z, s=s: (s * (2.277 + (z - 0.219) * 0.057), y, z),
            ivory,
        )
        for j in range(8):
            z = j * 0.11 - 0.19
            box(
                s * (2.25 + 0.055 * z),
                -3.89,
                z,
                0.025,
                0.145 if j % 2 else 0.235,
                0.018,
                cream,
            )
        for j in range(8):
            box(s * 2.395, -4.35 + j * 0.78, 1.465, 0.028, 0.30, 0.084, deep)
        # Bronze shafts and twin screws under each quarter.
        rod((s * 0.73, -4.1, -0.97), (s * 0.9, -7, -1.15), 0.066, steel)
        rod((s * 0.9, -6.83, -1.15), (s * 0.9, -7.24, -1.15), 0.144, bronze, 12, 0.057)
        for j in range(4):
            a = m.tau * j / 4
            rod(
                (s * 0.9, -7, -1.15),
                (s * 0.9 + 0.362 * m.cos(a), -7.04, -1.15 + 0.362 * m.sin(a)),
                0.049,
                bronze,
                6,
                0.124,
            )
        box(s * 0.91, -7.59, -1.16, 0.093, 0.56, 0.78, steel)
    box(0, -0.05, -1.505, 0.14, 7.5, 0.29, oxide)
    lettering(1, "NORDLYS", 0, 0.548, 0.30, lambda x, z: (x, -8.516, z), ivory)
    lettering(1, "BERGEN", 0, 0.291, 0.15, lambda x, z: (x, -8.516, z), cream)


def cabin():
    global section
    section = "Wheelhouse"

    def shell(z, w, a, b, c=0.24):
        return rectangle((a + b) / 2, z, w, b - a, c)

    # Raised pilot saloon and forward trunk.
    prism(shell(1.42, 3.28, -3.5, 4.6), shell(2.36, 3.07, -3.5, 4.29), saffron)
    prism(shell(2.36, 3.1, -3.53, 4.32), shell(2.43, 3.09, -3.53, 4.32), amber)
    prism(shell(2.40, 3.05, -3.5, 3.11), shell(2.86, 3, -3.45, 2.84), saffron)
    prism(shell(2.86, 3.17, -3.55, 2.98), shell(2.935, 3.18, -3.55, 2.98), edge)
    bottom = shell(2.935, 2.974, -3.43, 2.82, 0.35)
    crown = shell(4.02, 3.10, -3.53, 3.19, 0.42)
    prism(bottom, crown, deep)
    # Bonded glass panels on a reverse-raked screen.
    for i, n in enumerate((1, 3, 1, 6, 1, 3, 1, 6)):
        l, r = bottom[i - 1], bottom[i]
        u, v = crown[i - 1], crown[i]
        out = (r - l).cross(Z).normalized()

        def p(t, h, l=l, r=r, u=u, v=v, out=out):
            return l.lerp(r, t).lerp(u.lerp(v, t), h) + out * 0.019

        for j in range(n):
            lo = (j + 0.044) / n
            hi = (j + 0.956) / n
            pts = [p(lo, 0.062), p(hi, 0.062), p(hi, 0.927), p(lo, 0.927)]
            tint = linear(glazing[(i + j) % 4])
            face(
                pts,
                [
                    tint * 0.85,
                    tint * 0.71,
                    tint * 1.35 + V((0.018, 0.046, 0.062)),
                    tint * 1.66 + V((0.025, 0.061, 0.084)),
                ],
                mat="Glass",
            )
            for a, b in itertools.pairwise(pts + [pts[0]]):
                line(a, b, 0.014, edge)
            if n == 3:
                line(
                    p(lo + 0.09, 0.92) + out * 0.029,
                    p(lo + 0.18, 0.16) + out * 0.029,
                    0.014,
                    rubber,
                )
                line(
                    p(lo + 0.17, 0.19) + out * 0.052,
                    p(lo + 0.17, 0.67) + out * 0.052,
                    0.012,
                    rubber,
                )
            if j > 0:
                rod(p(j / n, 0), p(j / n, 1), 0.041, saffron)
        rod(l, u, 0.048, amber)
    prism(shell(4.015, 3.36, -3.68, 3.32), shell(4.124, 3.35, -3.68, 3.32), saffron)
    prism(shell(4.124, 3.37, -3.69, 3.33), shell(4.18, 3.28, -3.66, 3.30), ivory)
    box(0, 3.69, 2.46, 1.02, 0.89, 0.09, rubber)
    box(0, 3.69, 2.53, 0.86, 0.74, 0.087, galv)
    # Aft entrance, name panel, crew windows and handholds.
    box(0, -3.48, 2.68, 1.02, 0.24, 2.06, edge)
    box(0, -3.612, 2.68, 0.94, 0.064, 2.012, amber)
    box(0, -3.65, 3.18, 0.73, 0.05, 0.81, deep)
    box(0, -3.684, 3.18, 0.642, 0.02, 0.71, glazing[2])
    face(
        [
            (-0.321, -3.699, 2.825),
            (0.321, -3.699, 2.825),
            (0.321, -3.699, 3.535),
            (-0.321, -3.699, 3.535),
        ],
        ["142f3d", "0e1c2d", "38566a", "496679"],
        mat="Glass",
    )
    box(0.285, -3.668, 2.48, 0.19, 0.075, 0.047, steel)
    for s in sides:
        for z in [1.9, 2.46]:
            box(s * 0.45, -3.665, z, 0.09, 0.083, 0.131, galv)
        rod((s * 0.615, -3.67, 2.01), (s * 0.615, -3.67, 3.28), 0.028, offwhite)
        for z in (2.01, 3.28):
            rod((s * 0.615, -3.67, z), (s * 0.615, -3.47, z), 0.026, galv)
        for j in range(7):
            box(s * 0.98, -3.534, 1.88 + j * 0.048, 0.55, 0.05, 0.03, edge)
        for y in [-2.68, -1.48, -0.28, 0.92, 2.12, 3.33]:
            rod((s * 1.555, y, 2.065), (s * 1.599, y, 2.065), 0.178, edge, 14)
            rod((s * 1.599, y, 2.065), (s * 1.61, y, 2.065), 0.138, glazing[2], 14)
        rod((s * 1.56, -3.04, 2.7), (s * 1.56, 2.49, 2.7), 0.034, galv)
        for k in range(6):
            rod((s * 1.56, k - 2.83, 2.7), (s * 1.48, k - 2.83, 2.7), 0.027, galv)
        ring(s * 1.71, -2.38, 2.59, 0.34, orange)
        for y in (-2.7, -2.1):
            rod((s * 1.52, y, 2.62), (s * 1.74, y, 2.62), 0.025, steel)
        lettering(
            s, "NORDLYS", 0.27, 2.48, 0.193, lambda y, z, s=s: (s * 1.535, y, z), ivory
        )
    for j in range(2):
        box(0, -3.86 + j * 0.15, 1.56 + j * 0.13, 1.31, 0.52 - j * 0.22, 0.12, steel)
        box(0, -4.112 + j * 0.26, 1.595 + j * 0.13, 1.3, 0.031, 0.041, gold)


def deckwork():
    global section
    section = "Work deck"
    for s in sides:
        rail([(s * 1.80, -8.28, 1.52), (s * 0.56, -8.28, 1.52)], 0.75)
        # Handrails and pivot points for the stern boarding ladder.
        line((s * 0.47, -8.26, 2.28), (s * 0.47, -8.63, 2.26), 0.029, galv)
        line((s * 0.47, -8.63, 2.26), (s * 0.47, -8.63, 1.28), 0.029, galv)
        rod((s * 0.47, -8.63, 1.34), (s * 0.47, -8.38, 1.34), 0.04, galv)
        for y, x, z in [
            (-7.43, 1.47, 1.52),
            (-4.08, 1.91, 1.49),
            (4.89, 1.34, 1.72),
            (6.21, 0.78, 1.91),
        ]:
            box(s * x, y, z, 0.33, 0.65, 0.055, steel)
            for k in [-0.165, 0.165]:
                upright(s * x, y + k, z, 0.26, 0.079, deep)
                upright(s * x, y + k, z + 0.246, 0.035, 0.113, galv)
        # Uncoiled line stowed by the cleat.
        for j in range(5):

            def coil(i, s=s, j=j):
                k = m.tau * i / 19
                return (
                    s * 1.56 + (0.141 + 0.037 * j) * m.cos(k),
                    -6.1 + (0.29 + 0.04 * j) * m.sin(k),
                    1.54,
                )

            for k in range(19):
                rod(
                    coil(k),
                    coil(k + 1),
                    0.021,
                    "a99062" if j % 2 else "c8aa77",
                    5,
                    caps=False,
                )
        wire(coil(1), (1.46 * s, -7.28, 1.72), 0.066, 0.022, cream)
        # Engine access hatches with chamfered perimeter and hinges.
        for y in [-5.09, -6.58]:
            x = s * 0.507
            box(x, y, 1.533, 0.91, 1.12, 0.057, rubber)
            box(x, y, 1.576, 0.851, 1.06, 0.052, "7c8582")
            box(x, y, 1.607, 0.775, 0.979, 0.017, "4f5e62")
            for z in [-0.38, 0.38]:
                rod(
                    (s * 0.94, y + z - 0.063, 1.59),
                    (s * 0.94, y + z + 0.063, 1.59),
                    0.036,
                    galv,
                )
            box(s * 0.23, y, 1.626, 0.07, 0.15, 0.021, deep)
            box(s * 0.23, y, 1.64, 0.019, 0.11, 0.018, galv)
        # Deck edge safety bands.
        box(s * 1.954, -0.85, 1.502, 0.046, 10.18, 0.012, "e5b539")
    upright(0, -7.81, 1.51, 0.112, 0.258, steel)
    upright(0, -7.81, 1.62, 0.296, 0.17, deep)
    upright(0, -7.81, 1.89, 0.045, 0.215, gold)
    for i in range(4):
        upright(0, -7.81, 1.66 + i * 0.057, 0.045, 0.197, cream)
    # Bow windlass, transit steps up to forward escape hatch.
    box(0, 5.96, 1.928, 1.08, 0.54, 0.217, steel)
    spool(0, 5.96, 2.24, 0.445, 0.234, cream)
    for j in range(3):
        box(0, 5.13 - j * 0.214, 1.814 + j * 0.19, 0.766, 0.261, 0.149, steel)
    rod((0, 7.38, 2.08), (0, 7.38, 3.147), 0.036, ivory, 6, 0.021)
    for s in sides:
        line((0, 7.38, 2.98), (0.872 * s, 7.38, 2.94), 0.022, galv)
        line((0, 7.38, 2.49), (0.826 * s, 7.38, 2.51), 0.022, galv)


def mast():
    global section
    section = "Spar"
    # Twin liferaft canisters, insulated deckhouse vents and grab rails.
    for s in sides:
        x = 1.05 * s
        for y in (-2.66, -1.89):
            box(x, y, 4.27, 0.65, 0.086, 0.166, steel)
        for y, l, r, c, e in [
            (-3.01, 0.17, 0.126, ivory, 0.308),
            (-2.84, 1.16, 0.308, offwhite, None),
            (-1.68, 0.17, 0.308, ivory, 0.126),
        ]:
            rod((x, y, 4.597), (x, y + l, 4.597), r, c, 16, e)
        for y in (-2.66, -1.89):
            rod((x, y, 4.597), (x, y + 0.046, 4.597), 0.322, edge, 16)
        rod((s * 1.497, -3.34, 4.39), (s * 1.497, 2.97, 4.39), 0.026, galv)
        for k in range(7):
            upright(s * 1.497, k - 3.17, 4.166, 0.229, 0.019, galv, 6)
        upright(1.11 * s, 1.71, 4.17, 0.235, 0.247, steel)
        upright(1.11 * s, 1.71, 4.40, 0.024, 0.285, deep)
        upright(1.11 * s, 1.71, 4.423, 0.09, 0.316, ivory, 12, 0.256)
        # Wing lights and whips.
        x = 1.49 * s
        box(x, 0.85, 4.28, 0.26, 0.49, 0.198, deep)
        upright(x, 0.826, 4.378, 0.16, 0.09, "24bb74" if s > 0 else "ef3821")
        upright(x, 0.826, 4.534, 0.033, 0.101, rubber)
        upright(1.317 * s, -0.42, 4.17, 0.35, 0.067, rubber)
        rod((1.317 * s, -0.42, 4.52), (1.41 * s, -0.68, 6.978), 0.022, ivory, 6, 0.007)
        # Working and signal lamp housings.
        rod((s * 1.175, -3.31, 4.19), (s * 1.175, -3.31, 4.46), 0.038, steel)
        box(s * 1.175, -3.31, 4.48, 0.347, 0.189, 0.191, edge)
        box(s * 1.175, -3.41, 4.48, 0.30, 0.039, 0.143, "fee8af")
        rod((s * 0.65, -0.72, 4.18), (s * 0.154, -1.32, 6.59), 0.056, ivory, 8, 0.039)
        rod((s * 0.79, 1.12, 4.18), (0, -1.08, 6.08), 0.045, galv, 8, 0.037)
        line((s * 1.39, -3.12, 4.26), (s * 0.72, -1.216, 6.11), 0.011, steel)
        line((0, -1.19, 5.67), (s * 0.91, -1.22, 6.108), 0.028, galv)
        upright(s * 1.01, -1.22, 6.12, 0.22, 0.067, "ee6933")
        upright(s * 1.01, -1.22, 6.34, 0.055, 0.082, deep)
    box(0, -0.7, 4.29, 1.23, 0.554, 0.22, amber)
    rod((0, -0.71, 4.33), (0, -1.418, 7.053), 0.122, ivory, 10, 0.064)
    rod((-1.13, -1.22, 6.10), (1.13, -1.22, 6.10), 0.046, ivory)
    box(0, -0.73, 5.726, 0.45, 0.82, 0.09, ivory)
    upright(0, -0.612, 5.771, 0.139, 0.193, galv)
    box(0, -0.612, 5.963, 1.48, 0.17, 0.145, ivory)
    for z, c in [(6.558, red), (6.856, ivory), (7.14, ivory)]:
        y = -1.4 + (7 - z) * 0.255
        upright(0, y, z - 0.1, 0.094, 0.115, rubber)
        upright(0, y, z - 0.014, 0.158, 0.085, c)
        upright(0, y, z + 0.142, 0.035, 0.10, steel)
    rod((0, -1.433, 7.14), (0, -1.53, 7.89), 0.022, ivory, 6, 0.013)
    # Large roof code.
    box(0, 2.348, 4.201, 2.216, 0.928, 0.046, navy)
    lettering(1, "PILOT", 0, 2.126, 0.47, lambda x, y: (x, y, 4.236), ivory)
    # Aft ensign staff.
    rod((1.17, -8.22, 1.52), (1.17, -8.77, 3.254), 0.025, "97633e", 8, 0.017)
    upright(1.17, -8.77, 3.232, 0.045, 0.036, gold)
    section = "Ensign"

    def fly(u, v):
        return (
            1.17 + 0.675 * u,
            -8.75 + 0.145 * v - 0.384 * u,
            3.186 - 0.54 * v - 0.178 * u + 0.024 * m.sin(7 * u),
        )

    for i in range(22):
        for j in range(16):
            c = red
            if 6 <= i <= 9 or 6 <= j <= 9:
                c = ivory
            if 7 <= i <= 8 or 7 <= j <= 8:
                c = navy
            quad = [
                fly((i + a) / 22, (j + b) / 16)
                for a, b in [(0, 0), (1, 0), (1, 1), (0, 1)]
            ]
            face(quad, c, True)


def outfitting():
    global section
    section = "Work deck"
    # Chrome pad eyes, equipment box, safety chevrons and engine hatch dogs.
    for s in sides:
        for y in [-5.09, -6.58]:
            for dx in [-0.33, 0.33]:
                for dy in [-0.451, 0.451]:
                    upright(0.507 * s + dx, y + dy, 1.616, 0.013, 0.019, galv, 6)
            for j in range(9):
                box(s * 0.507, y + (j - 4) * 0.102, 1.619, 0.355, 0.023, 0.01, "68797a")
        for j in range(8):
            x = s * (0.076 + j * 0.161)
            box(x, -4.043, 1.631, 0.082, 0.108, 0.024, "a48846")
        # Aft exhaust ports just above the water.
        for y, r, c in [(-8.531, 0.105, steel), (-8.576, 0.076, deep)]:
            rod((s * 1.218, -8.481, 0.453), (s * 1.218, y, 0.453), r, c, 14)
        for z in [1.59, 1.93]:
            line((s * 0.47, -8.26, z), (s * 0.47, -8.63, z), 0.024, galv)
        for y in [-7.096, -5.673, -4.738]:
            box(s * 1.93, y, 1.535, 0.16, 0.28, 0.046, edge)
            rod((s * 1.938, y - 0.1, 1.549), (s * 1.938, y + 0.1, 1.549), 0.019, galv)
        # Local abrasion at rubber contacts.
        for y in (-4.5, -1, 1.8):
            for i in range(8):
                z = rand.uniform(0.48, 1.19)
                x = 2.4 - 0.077 * (1.28 - z) / 0.87 + 0.002
                box(
                    s * x,
                    y,
                    z,
                    0.013,
                    rand.uniform(0.037, 0.124),
                    rand.uniform(0.01, 0.025),
                    rand.choice([edge, "2b3537", "34383b"]),
                )
            for i in range(6):
                z = rand.uniform(0.39, 1.06)
                x = 2.25 + 0.078 * (z - 0.219) / (D - 0.34 - 0.219) + 0.005
                w = rand.uniform(0.026, 0.13)
                box(
                    s * x,
                    y + rand.choice([-1, 1]) * (0.066 + w * 0.43),
                    z,
                    0.006,
                    w,
                    0.016,
                    rand.choice(["46443f", "17263d", "35414a"]),
                )
        # Local wear under the rub rail and a slightly lighter waterline.
        for i in range(58):
            y = rand.uniform(-4.38, 1.73)
            z = rand.choice([rand.uniform(0.136, 0.214), rand.uniform(0.235, 0.293)])
            x = (
                2.265 + 0.012 * (z - 0.138) / 0.081
                if z <= 0.214
                else 2.277 + 0.051 * (z - 0.219) / 0.93
            )
            box(
                s * (x + 0.004),
                y,
                z,
                0.006,
                rand.uniform(0.017, 0.113),
                rand.uniform(0.007, 0.019),
                rand.choice(["5f5144", "776550", "233541"]),
            )
    # Folded transom ladder. Three telescoping lengths ride inside the handrails.
    for s in sides:
        for j in range(3):
            x = s * (0.306 - 0.032 * j)
            y = -8.683 - 0.052 * j
            rod((x, y, 1.285), (x, y, 2.086), 0.034 - j * 0.004, galv, 8)
            rod((x, y, 1.305), (x, y, 1.36), 0.039, steel, 8)
            if j == 0:
                for z in (1.36, 2.067):
                    rod((x, y, z), (0.478 * s, -8.629, z), 0.037, edge, 8)
        rod((s * 0.31, -8.709, 1.399), (s * 0.472, -8.623, 1.394), 0.047, gold, 8)
    for i in range(3):
        z = 1.396 + i * 0.305
        box(0, -8.783, z, 0.51, 0.117, 0.055, galv)
        box(0, -8.836, z, 0.418, 0.026, 0.038, edge)
    box(0, -3.666, 2.672, 0.54, 0.016, 0.189, navy)
    lettering(1, "PILOT", 0, 2.625, 0.092, lambda x, z: (x, -3.681, z), ivory)
    # A rescue ring on the aft wall with retaining clips and grab line.
    x, y, z = -0.993, -3.764, 2.533
    for s in sides:
        rod((x + s * 0.263, -3.461, z), (x + s * 0.263, y, z), 0.024, steel)
    for i in range(24):
        a, b = m.tau * i / 24, m.tau * (i + 1) / 24

        def arc(t, r):
            return (x + r * m.cos(t), y, z + r * m.sin(t))

        rod(
            arc(a, 0.323),
            arc(b, 0.323),
            0.072,
            ivory if i % 6 in [1, 2] else "f9511d",
            8,
            caps=False,
        )
        rod(
            arc(a, 0.418 + 0.022 * m.sin(4 * a)),
            arc(b, 0.418 + 0.022 * m.sin(4 * b)),
            0.011,
            cream,
            5,
            caps=False,
        )
        if i % 6 == 0:
            line(arc(a, 0.32), arc(a, 0.418), 0.016, cream)
    box(0.977, -3.605, 2.542, 0.46, 0.202, 0.39, edge)
    box(0.977, -3.729, 2.542, 0.434, 0.052, 0.362, "528061")
    box(0.977, -3.766, 2.542, 0.078, 0.029, 0.245, ivory)
    box(0.977, -3.766, 2.542, 0.243, 0.029, 0.078, ivory)
    for s in sides:
        # Red/white reflective pennants on the after guard.
        for x in [0.87, 1.42]:
            rod(
                (s * (x - 0.14), -8.28, 2.27),
                (s * (x + 0.14), -8.28, 2.27),
                0.036,
                ivory,
                8,
            )
            rod(
                (s * (x - 0.061), -8.28, 2.27),
                (s * (x + 0.061), -8.28, 2.27),
                0.039,
                red,
                8,
            )
        # Fender rack fastened inside the aft side rail.
        for y in [-4.71, -5.08]:
            x = s * 2.027
            upright(x, y, 1.606, 0.108, 0.036, "334567", 10, 0.123)
            upright(x, y, 1.714, 0.352, 0.124, ivory, 10)
            upright(x, y, 2.066, 0.098, 0.124, "334567", 10, 0.049)
            wire((x, y, 2.159), (s * 2.239, y, 2.267), 0.047, 0.013, cream)
        for x in [1.869, 2.18]:
            rod((s * x, -5.286, 1.835), (s * x, -4.521, 1.835), 0.021, galv)
        for y in [-5.286, -4.521]:
            rod((s * 1.869, y, 1.835), (s * 2.245, y, 1.835), 0.022, galv)
            upright(1.87 * s, y, D, 0.356, 0.022, galv)
        # Bolt heads on the scuttle flanges.
        for j in range(6):
            y = -2.682 + 1.2 * j
            for k in range(8):
                angle = m.tau * k / 8
                rod(
                    (1.599 * s, y + 0.157 * m.cos(angle), 2.065 + 0.157 * m.sin(angle)),
                    (1.608 * s, y + 0.157 * m.cos(angle), 2.065 + 0.157 * m.sin(angle)),
                    0.01,
                    galv,
                    5,
                )
        # Roof task lights and central ventilation opening.
        box(s * 0.899, -3.153, 4.241, 0.226, 0.237, 0.109, steel)
        for i in range(4):
            box(s * 0.899, -3.153 + (i - 1.5) * 0.052, 4.301, 0.184, 0.027, 0.015, deep)
    box(0, -2.147, 4.215, 1.13, 1.21, 0.072, steel)
    box(0, -2.147, 4.27, 1.06, 1.157, 0.079, offwhite)
    box(0, -2.147, 4.313, 0.949, 1.06, 0.032, edge)
    box(0, -2.147, 4.336, 0.866, 0.975, 0.027, glazing[0])
    for j in range(4):
        rod(
            (-0.58, -2.51 + j * 0.244, 4.394),
            (0.58, -2.51 + j * 0.244, 4.394),
            0.021,
            galv,
        )
    for s in sides:
        for y in [-2.514, -1.782]:
            upright(s * 0.558, y, 4.176, 0.223, 0.023, galv, 6)


def flutter(obj):
    # Two quadrature components and their inverses travel away from the staff.
    obj.shape_key_add(name="Halyard")
    for k in range(4):
        angle = k * m.pi / 2
        key = obj.shape_key_add(name="Gust " + str(k))
        for v, d in zip(obj.data.vertices, key.data):
            x, _y, z = v.co
            t = max(0, (x - 1.17) / 0.675)
            phase = angle - 8.6 * t + 0.85 * z
            d.co = (
                v.co
                + V((0.039 * m.sin(phase), 0.084 * m.sin(phase), 0.026 * m.cos(phase)))
                * t
            )
        for frame in range(0, 49, 2):
            key.value = max(0, m.cos(m.tau * frame / 24 - angle))
            key.keyframe_insert("value", frame=frame)
    obj.data.shape_keys.animation_data.action.name = "Nordlys • offshore breeze"
    bpy.context.scene.frame_start = 0
    bpy.context.scene.frame_end = 48
    bpy.context.scene.frame_set(0)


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
                p = v + n * 0.013
                weight = 0
                for d in directions:
                    cos = n.dot(d)
                    if cos < 0.05:
                        continue
                    dist = scene.ray_cast(p, d, 0.75)[3]
                    if dist is not None:
                        weight += cos * (1 - dist / 0.75)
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
            mat.use_backface_culling = False
            bsdf = mat.node_tree.nodes.get("Principled BSDF")
            bsdf.inputs["Roughness"].default_value = 0.19 if mname == "Glass" else 0.65
            bsdf.inputs["Metallic"].default_value = 0.26 if mname == "Glass" else 0.085
            node = mat.node_tree.nodes.new("ShaderNodeVertexColor")
            node.layer_name = "Finish"
            mat.node_tree.links.new(node.outputs[0], bsdf.inputs["Base Color"])
        mesh = bpy.data.meshes.new(name + "_" + section + "_" + mname)
        mesh.from_pydata(list(verts), [], faces, shade_flat=False)
        mesh.polygons.foreach_set("use_smooth", smoothing)
        attr = mesh.color_attributes.new(
            name="Finish", type="FLOAT_COLOR", domain="CORNER"
        )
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
    bpy.ops.uv.smart_project(
        angle_limit=1.08, island_margin=0.0006, scale_to_bounds=True
    )
    bpy.ops.object.mode_set(mode="OBJECT")
    bpy.context.preferences.filepaths.save_version = 0
    assert 10000 <= tri <= 38000
    for obj in bpy.context.selected_objects:
        mesh = obj.data
        assert min(triangle.area for triangle in mesh.loop_triangles) > 1e-8, obj.name
        if "_Ensign_" in obj.name:
            flutter(obj)
    bpy.ops.wm.save_as_mainfile(filepath=str(out / (name + ".blend")), compress=True)
    bpy.ops.export_scene.gltf(
        filepath=str(out / (name + ".glb")),
        export_format="GLB",
        export_yup=True,
        export_vertex_color="MATERIAL",
        export_animations=True,
        export_frame_range=True,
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
    camera.data.ortho_scale = 2.53 * L
    for angle, position in [
        ("fore", (44, 29, 15)),
        ("aft", (-33, -40, 26)),
        ("stern", (7, -46, 17)),
    ]:
        camera.location = position
        camera.rotation_euler = (
            (V((0, 0, 2.72)) - V(position)).to_track_quat("-Z", "Y").to_euler()
        )
        scene.render.filepath = "/tmp/" + name + "-" + angle + ".png"
        bpy.ops.render.render(write_still=True)


bpy.ops.wm.read_factory_settings(use_empty=True)
signatures = set()
parts = defaultdict(lambda: ({}, [], [], []))
rand = Random(1987)
hull()
cabin()
deckwork()
mast()
outfitting()
write("nordlys")
