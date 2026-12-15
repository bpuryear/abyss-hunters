"""Bris • imagined 1987 Norwegian live fish carrier. Metres, +Y bow, Z=0 loaded.
Rebuild with blender -b -t 2 --python-exit-code 1 -P models/strait/bris.py.
"""

import runpy
from collections import defaultdict
from itertools import pairwise
from math import ceil, cos, sin, tau
from pathlib import Path
from random import Random
from types import SimpleNamespace

import bpy
from mathutils import Vector as V

ROOT = Path(__file__).resolve().parents[2]
out = ROOT / "results/strait"
out.mkdir(parents=True, exist_ok=True)
art = SimpleNamespace(**runpy.run_path(str(ROOT / "models/atlantic/offshore.py")))
part, box, rod, post, wire, rail, hoop, face, loft, link, turned, tint = (
    art.part,
    art.box,
    art.rod,
    art.post,
    art.line,
    art.rail,
    art.hoop,
    art.face,
    art.loft,
    art.connect,
    art.turned,
    art.tint,
)
ivory, salt, black, glass, orange, grey = (
    art.WHITE,
    art.SALT,
    art.BLACK,
    art.GLASS,
    art.ORANGE,
    art.STEEL,
)
teal, gunwale, red, oxide = "126064", "103f4c", "c23d25", "8a382d"
yellow, mint, deck, iron, bronze = "eea033", "83aba0", "527670", "3d484a", "c08448"
sides = (-1, 1)
rng = Random(198701)
Z = 2.15
half = 4.36


def plan(x, y, z, w, l, r):
    a, b = w / 2, l / 2
    return [
        (x + u, y + v, z)
        for u, v in [
            (-a, -b + r),
            (-a + r, -b),
            (a - r, -b),
            (a, -b + r),
            (a, b - r),
            (a - r, b),
            (-a + r, b),
            (-a, b - r),
        ]
    ]


def bevel(x, y, z, w, l, h, c, r=0.12):
    loft(plan(x, y, z - h / 2, w, l, r), plan(x, y, z + h / 2, w, l, r), c)


def run(points, r, c, n=8):
    # Sweep a round hose along a path, carrying the frame across each turn.
    points = list(map(V, points))
    u = (points[1] - points[0]).orthogonal().normalized()
    prev = None
    for i, p in enumerate(points):
        axis = (
            points[min(i + 1, len(points) - 1)] - points[max(i - 1, 0)]
        ).normalized()
        v = axis.cross(u).normalized()
        u = v.cross(axis).normalized()
        ring = [p + r * (u * cos(tau * j / n) + v * sin(tau * j / n)) for j in range(n)]
        if prev:
            link(prev, ring, c, True)
        else:
            face(ring[::-1], c)
        prev = ring
    face(prev, c)


def badge(s):
    # Hand-lettered BRIS on the straight run of side plating.
    strokes = [
        [
            [(0, 0), (0, 7), (3.6, 7), (4.6, 6), (4.6, 4.6), (3.6, 3.6), (0, 3.6)],
            [(3.6, 3.6), (5, 2.6), (5, 1), (4, 0), (0, 0)],
        ],
        [
            [(0, 0), (0, 7), (4, 7), (5, 6), (5, 4.5), (4, 3.5), (0, 3.5)],
            [(2.4, 3.5), (5, 0)],
        ],
        [[(2.5, 0), (2.5, 7)], [(1, 7), (4, 7)], [(1, 0), (4, 0)]],
        [
            [
                (5, 6),
                (4, 7),
                (1, 7),
                (0, 6),
                (0, 4.5),
                (1, 3.5),
                (4, 3.5),
                (5, 2.5),
                (5, 1),
                (4, 0),
                (1, 0),
                (0, 1),
            ]
        ],
    ]
    for k, paths in enumerate(strokes):
        for path in paths:
            for (u, v), (p, q) in pairwise(path):
                a = V(
                    (
                        s * (half + 0.033),
                        6.13 + s * (k * 7 + u - 13) * 0.116,
                        0.83 + v * 0.116,
                    )
                )
                b = V(
                    (
                        s * (half + 0.033),
                        6.13 + s * (k * 7 + p - 13) * 0.116,
                        0.83 + q * 0.116,
                    )
                )
                n = (b - a).cross(V((s, 0, 0))).normalized() * 0.065
                d = (b - a).normalized() * 0.036
                face([a + n - d, b + n + d, b - n + d, a - n - d], ivory)


def shell():
    part("Raked stem • chine and strakes")
    # y, immersed beam ratio, gunwale beam ratio, keel depth, sheer rise.
    stations = [
        (-19.45687, 0.64, 0.79, 0.40, 0.21),
        (-19, 0.74, 0.865, 0.54, 0.12),
        (-18, 0.83, 0.93, 0.67, 0.055),
        (-16.7, 0.90, 0.97, 0.90, 0.02),
        (-15, 0.956, 0.993, 1.75, 0),
        (-13, 0.996, 1, 2.9, 0),
        (-11, 1, 1, 3.17, 0),
        (-8, 1, 1, 3.2, 0),
        (-4, 1, 1, 3.2, 0),
        (0, 1, 1, 3.2, 0),
        (4, 1, 1, 3.2, 0),
        (8.6, 1, 1, 3.2, 0),
        (10, 0.979, 0.99, 3.2, 0),
        (11.5, 0.929, 0.966, 3.16, 0.12),
        (13, 0.84, 0.911, 3.08, 0.36),
        (14.5, 0.701, 0.826, 2.96, 0.71),
        (16, 0.499, 0.688, 2.77, 1.08),
        (17, 0.323, 0.555, 2.58, 1.39),
        (17.9, 0.169, 0.415, 2.32, 1.68),
        (18.65, 0.062, 0.26, 1.76, 1.98),
        (19.16, 0.025, 0.122, 1.04, 2.18),
        (19.456485, 0.008, 0.016, 0.22, 2.28),
    ]
    rows = []
    for y, w, g, d, r in stations:
        keel = y - max(0, y - 17) * 0.68
        h = Z + r
        f = min(1, max(0.19, (20 - abs(y)) * 0.24))
        row = [
            (u * w * half, keel, -v * d)
            for u, v in [
                (0, 1),
                (0.52 * f, 1),
                (0.72 * f, 0.972),
                (0.59 * f + 0.286, 0.83),
                (0.28 * f + 0.691, 0.56),
                (0.995, 0.22),
                (1, 0.057),
                (1, 0),
            ]
        ]
        for z in [
            0.16,
            0.39,
            0.46,
            h - 0.34,
            h - 0.16,
            h - 0.08,
            h,
            h + 0.75,
            h + 0.835,
        ]:
            t = min(z / h, 1)
            row.append(((w + (g - w) * t) * half, keel + (y - keel) * t, z))
        rows.append(row)
    paint = [
        "662e25",
        "722c22",
        oxide,
        "9d3928",
        "a8402f",
        oxide,
        "452c29",
        "22282a",
        gunwale,
        "67aea2",
        teal,
        ivory,
        teal,
        teal,
        teal,
        gunwale,
    ]
    for s in sides:
        path = []
        for i, (a, b) in enumerate(pairwise(rows)):
            A, B = [[(s * x, y, z) for x, y, z in row] for row in (a, b)]
            for k, c in enumerate(paint):
                poly = [A[k], B[k], B[k + 1], A[k + 1]]
                face(poly[::s], tint(c, rng.uniform(0.965, 1.035)), k < 14)
            if 12 <= i <= 19:
                # Narrow salt scuffs flowing over plate joins and thinning oxide below the fairlead.
                def scuff(u, t, A=A, B=B, s=s):
                    left = V(A[10]).lerp(V(A[11]), t)
                    right = V(B[10]).lerp(V(B[11]), t)
                    return left.lerp(right, u) + V((s * 0.017, 0.014, 0))

                for j in range(7):
                    t = 0.07 + 0.13 * j
                    u = 0.09 + 0.32 * (1 + sin(i * j + 8))
                    h = 0.006 + 0.007 * (1 + cos(i + j))
                    q = u + 0.051 + 0.21 * (1 + sin(j * 41)) * 0.5
                    face(
                        [
                            scuff(u, t),
                            scuff(q, t),
                            scuff(q, t + h * 0.4),
                            scuff(u, t + h),
                        ][::s],
                        tint(teal, 1.35 if j % 3 == 0 else 0.716),
                    )
                if i == 16:
                    for j in range(8):
                        u = 0.17 + 0.082 * j
                        t = 0.51 + 0.18 * cos(j + 8)
                        face(
                            [
                                scuff(u, t),
                                scuff(u + 0.024, t),
                                scuff(u + 0.078, 0.98),
                                scuff(u + 0.016, 0.98),
                            ][::s],
                            "674730" if j % 3 == 0 else "344d42",
                        )
            x, y, z = A[14]
            p, q, r = B[14]
            face([(0, y, z), A[14], B[14], (0, q, r)][::s], deck)
            inner = [
                (x - s * 0.096, y, z),
                (p - s * 0.096, q, r),
                (p - s * 0.096, q, r + 0.835),
                (x - s * 0.096, y, z + 0.835),
            ]
            face(inner[::-s], mint)
            face([inner[-1], A[-1], B[-1], inner[2]][::s], gunwale)
            wire(A[14], B[14], 0.072, gunwale)
            wire(A[-1], B[-1], 0.059, black)
            for j in range(ceil((q - y) / 1.15)):
                u = V(inner[0]).lerp(V(inner[1]), j / ceil((q - y) / 1.15))
                wire(u, u + V((0, 0, 0.79)), 0.061, deck)
            if i >= 12:
                path.append(inner[3])
            if i == len(rows) - 2:
                path.append(inner[2])
        rail(path, 0.39, 1.25, ivory, 0.026, False)
        for y in (-11.2, -7.4, -3.1, 0.9, 4.1, 8.4):
            x = s * (half + 0.012)
            box((x, y, Z + 0.21), (0.046, 0.92, 0.22), black)
            box((x, y, Z + 0.085), (0.066, 1.03, 0.045), grey)
            for i in sides:
                for j in range(4):
                    h = rng.uniform(0.19, 0.77)
                    box(
                        (
                            x,
                            y + 0.423 * i + rng.uniform(-0.093, 0.093),
                            Z + 0.03 - h / 2,
                        ),
                        (0.032, rng.uniform(0.017, 0.046), h),
                        rng.choice(["664533", "8a4b31", "316367"]),
                    )
        for j in range(85):
            y = rng.uniform(-11.8, 8.3)
            z = rng.uniform(0.017, 0.34)
            box(
                (s * (half + 0.011), y, z),
                (0.024, rng.uniform(0.056, 0.46), rng.uniform(0.015, 0.044)),
                rng.choice([iron, gunwale, "505149"]),
            )
        for y in (-10.3, 8.45):
            for j in range(10):
                box(
                    (s * (half + 0.025), y, 0.07 + j * 0.137),
                    (0.027, 0.16 if j % 2 else 0.086, 0.036),
                    ivory,
                )
        badge(s)
        # Suspended truck tyre fenders and wire strops.
        for y in (-11.91, -8.66, -4.54, -0.35, 3.13):
            x = s * (half + 0.162)
            drop = rng.uniform(-0.157, 0.14)
            vec = V((1, 0.076 * sin(1.28 * y), 0.071 * cos(1.71 * y)))
            for k in range(9):
                z = rng.uniform(1.32, 2.39)
                box(
                    (s * (half + 0.012), y + rng.uniform(-0.32, 0.32), z),
                    (0.028, rng.uniform(0.02, 0.083), rng.uniform(0.21, 0.79)),
                    rng.choice([gunwale, "364f47", "685141"]),
                )
            for k in range(13):
                box(
                    (
                        s * (half + 0.012),
                        y + rng.uniform(-0.87, 0.87),
                        rng.uniform(1.82, 1.97),
                    ),
                    (0.026, rng.uniform(0.025, 0.13), rng.uniform(0.013, 0.052)),
                    rng.choice([teal, "97a897"]),
                )
            hoop((x, y, 1.61 + drop), vec, 0.457, 0.145, "272927", 20, 8)
            hoop((x + 0.126 * s, y, 1.61 + drop), vec, 0.402, 0.022, "444746", 18, 4)
            for j in sides:
                run(
                    [
                        (x, y + j * 0.216, 1.96 + drop),
                        (s * 4.49, y + j * 0.24, 2.89),
                        (s * 4.31, y + j * 0.29, 3.06),
                        (s * 4.09, y + j * 0.31, 2.71),
                    ],
                    0.037,
                    bronze,
                    5,
                )
    for i in (0, -1):
        for j, c in enumerate(paint):
            if not j:
                continue
            x, y, z = rows[i][j]
            a, b, h = rows[i][j + 1]
            face(
                [(-x, y, z), (x, y, z), (a, b, h), (-a, b, h)][:: 1 if i == 0 else -1],
                c,
            )
    rail(
        [(-3.37, -19.42, 3.185), (3.37, -19.42, 3.185)], 0.42, 1.4, ivory, 0.032, False
    )


def propeller():
    part("Skeg and rudder")
    rod((0, -12, -2.19), (0, -16.94, -2.19), 0.51, oxide, 16, 0.22)
    post(0, -18.47, -2.64, -0.21, 0.15, oxide)
    bevel(0, -18.51, -2.016, 0.225, 1.36, 2.13, oxide, 0.086)
    for s in sides:
        wire((s * 0.16, -18.42, -2.14), (s * 1.17, -16.18, -0.53), 0.067, oxide)
    part("Screw")
    # Local Y spin, with bronze skew blades plaited into the boss.
    rod((0, 0.45, 0), (0, -0.33, 0), 0.196, bronze, 16, 0.132)
    for j in range(4):
        a = tau * j / 4
        prev = None
        for r, q, w in [
            (0.116, 0, 0.153),
            (0.354, 0.032, 0.247),
            (0.604, 0.069, 0.246),
            (0.787, 0.168, 0.176),
            (0.88, 0.234, 0.072),
            (0.895, 0.261, 0.02),
        ]:
            points = []
            for dx, dy in [
                (-1, 0),
                (-0.45, 0.034),
                (0.46, 0.027),
                (1, 0),
                (0.43, -0.026),
                (-0.41, -0.032),
            ]:
                u = q + w * dx
                points.append(
                    (
                        r * cos(a) - u * sin(a),
                        0.38 * w * dx + dy,
                        r * sin(a) + u * cos(a),
                    )
                )
            if prev:
                link(prev, points, "ce8c42", True)
            prev = points
        face(prev, bronze)


def cabin():
    part("Deckhouse • mess and engine vents")
    bevel(0, -11.72, 3.43, 6.41, 8.84, 2.62, "d9d6bd", 0.41)
    bevel(0, -11.68, 4.8, 7.31, 9.36, 0.24, ivory, 0.57)
    bevel(0, -11.68, 4.94, 7.17, 9.22, 0.077, deck, 0.52)
    for s in sides:
        x = s * 3.21
        box((x, -11.72, 2.49), (0.06, 7.96, 0.47), gunwale)
        for i, y in enumerate([-15, -13.73, -12.22, -10.89, -9.55, -8.32]):
            if i == 1:
                box((x, y, 3.46), (0.13, 0.98, 2.16), grey)
                box((x + s * 0.079, y, 3.46), (0.06, 0.81, 2.03), ivory)
                box((x + s * 0.129, y, 3.91), (0.04, 0.57, 0.52), glass[0])
                box((x + s * 0.155, y + 0.23, 3.41), (0.065, 0.19, 0.05), bronze)
            elif i == 0:
                box((x, y, 3.67), (0.05, 1.02, 1.02), black)
                for k in range(7):
                    box((x + 0.046 * s, y, 3.24 + k * 0.14), (0.09, 1.08, 0.043), mint)
            else:
                box((x, y, 3.86), (0.086, 0.8, 0.86), grey)
                box(
                    (x + s * 0.056, y, 3.86),
                    (0.07, 0.69, 0.75),
                    glass[i % 4] if i != 3 else "d7ac62",
                )
                box((x + s * 0.1, y, 4.32), (0.19, 0.94, 0.056), ivory)
        rail(
            [
                (s * 3.52, -15.62, 4.98),
                (s * 3.52, -12.04, 4.98),
                (s * 3.26, -11.75, 4.98),
            ],
            0.94,
            1.47,
            ivory,
        )
        hoop((s * 3.61, -13.55, 5.55), (1, 0, 0), 0.342, 0.081, orange, 16, 6, True)
        for y in [-10.71, -8.43]:
            wire((s * 3.18, y, 3.78), (s * 3.97, y, 4.99), 0.102, ivory)
        # Inflatable raft canisters high outboard.
        x = 2.63 * s
        box((x, -14.81, 5.13), (1.15, 1.98, 0.28), grey)
        rod((x, -15.68, 5.52), (x, -13.94, 5.52), 0.438, salt, 14)
        for y in [-15.31, -14.31]:
            rod((x, y, 5.52), (x, y + 0.09, 5.52), 0.461, orange, 14)
            wire((x - 0.43, y, 5.09), (x - 0.43, y, 5.79), 0.036, black)
    art.ladder(1.58, -16.29, Z, 5.88)
    rail([(-3.26, -16.24, 4.98), (0.99, -16.24, 4.98)], 0.93, 1.27, ivory)
    for x in [-1.83, -0.55, 0.72]:
        rod((x, -16.12, 3.77), (x, -16.24, 3.77), 0.317, grey, 12)
        rod((x, -16.24, 3.77), (x, -16.27, 3.77), 0.252, glass[1], 12)
    # Lamp bank, washdown reels and access to machinery below the bridge.
    box((0, -7.272, 2.43), (5.57, 0.11, 0.34), teal)
    box((1.63, -7.231, 3.36), (1.081, 0.108, 2.3), iron)
    box((1.63, -7.163, 3.36), (0.956, 0.077, 2.19), salt)
    box((1.63, -7.093, 3.85), (0.61, 0.076, 0.63), glass[1])
    box((1.96, -7.064, 3.31), (0.231, 0.06, 0.056), iron)
    for i in sides:
        wire(
            (1.63 + i * 0.592, -7.046, 2.88),
            (1.63 + i * 0.592, -7.046, 3.98),
            0.029,
            grey,
        )
        for z in [2.88, 3.98]:
            wire(
                (1.63 + i * 0.592, -7.046, z),
                (1.63 + i * 0.592, -7.256, z),
                0.032,
                grey,
            )
        box((1.69 * i, -7.04, 4.521), (1.07, 0.21, 0.208), iron)
        box((1.69 * i, -6.91, 4.521), (0.94, 0.051, 0.14), "fce8b9")
    for x in [-1.58, -0.24]:
        box((x, -7.239, 3.886), (1.04, 0.114, 0.843), grey)
        box((x, -7.156, 3.89), (0.88, 0.064, 0.683), glass[2])
        box((x, -7.105, 4.34), (1.14, 0.166, 0.071), ivory)
    for k in range(5):
        hoop(
            (-0.3, -7.107 + k * 0.062, 2.947), (0, 1, 0), 0.354, 0.047, "b1471b", 14, 5
        )
    rod((-0.3, -7.238, 2.947), (-0.3, -6.87, 2.947), 0.301, iron, 12)
    rod((-0.3, -6.87, 2.947), (-0.3, -6.806, 2.947), 0.42, red, 12)
    hoop((-0.3, -6.781, 2.947), (0, 1, 0), 0.321, 0.033, salt, 16, 4)
    part("Panoramic bridge")
    bevel(0, -9.42, 4.97, 8.13, 5.31, 0.22, ivory, 0.73)
    bevel(0, -9.42, 5.54, 7.34, 4.49, 0.94, ivory, 0.79)
    a = plan(0, -9.42, 5.96, 7.36, 4.49, 0.79)
    b = plan(0, -9.31, 7.13, 7.81, 5.11, 0.89)
    for i, p in enumerate(a):
        A, B, C, D = map(V, (a[i - 1], p, b[i - 1], b[i]))
        n = ceil((A - B).length / 1.11)
        for j in range(n):
            r, l = j / n, (j + 1) / n
            base, top = A.lerp(B, r), C.lerp(D, r)
            left, edge = A.lerp(B, l), C.lerp(D, l)
            col = rng.choice(glass[:4])
            face(
                [base, left, edge, top],
                [col, tint(col, 0.8), tint(col, 1.72), tint(col, 1.35)],
            )
            # A narrow reflected strip down alternating bridge lights.
            if (i + j) % 3 == 1:
                normal = (left - base).cross(top - base).normalized() * 0.019
                face(
                    [
                        base.lerp(left, 0.16) + normal,
                        base.lerp(left, 0.31) + normal,
                        top.lerp(edge, 0.73) + normal,
                        top.lerp(edge, 0.58) + normal,
                    ],
                    glass[-1],
                )
            wire(A.lerp(B, r), C.lerp(D, r), 0.066, ivory)
            if i == 5:
                wire(
                    A.lerp(B, r + 0.12 / n) + V((0, 0.053, 0)),
                    C.lerp(D, r + 0.48 / n) + V((0, 0.053, 0)),
                    0.026,
                    black,
                )
        for t, c in [(0.037, iron), (0.83, "527887"), (0.943, black)]:
            wire(A.lerp(C, t), B.lerp(D, t), 0.045, c)
    bevel(0, -9.32, 7.13, 8.17, 5.56, 0.107, iron, 0.93)
    bevel(0, -9.32, 7.22, 8.18, 5.57, 0.22, ivory, 0.93)
    bevel(0, -9.32, 7.37, 8.21, 5.58, 0.1, teal, 0.93)
    bevel(0, -9.32, 7.445, 8.03, 5.36, 0.058, deck, 0.82)
    for s in sides:
        x = s * 3.62
        box((x, -9, 7.71), (0.49, 1.05, 0.49), ivory)
        post(x, -8.67, 7.96, 8.25, 0.148, red if s < 0 else "248451")
        post(s * 2.67, -10.19, 7.46, 10.52, 0.035, black, 6, 0.015)
        rod((s * 2.61, -7.43, 7.86), (s * 2.61, -6.99, 7.86), 0.241, grey, 10)
        rod((s * 2.61, -6.99, 7.86), (s * 2.61, -6.96, 7.86), 0.206, "f6deb2", 10)
        post(s * 2.61, -7.29, 7.45, 7.86, 0.087, iron)


def stack():
    part("Canted funnel • double exhaust")

    def level(t):
        return plan(
            -0.38,
            -13.52 - 0.56 * t,
            4.98 + 3.66 * t,
            2.57 - 0.34 * t,
            2.91 - 0.48 * t,
            0.37,
        )

    for a, b, c in [
        (0, 0.5, teal),
        (0.5, 0.57, ivory),
        (0.57, 0.68, red),
        (0.68, 0.73, ivory),
        (0.73, 0.85, teal),
        (0.85, 1, black),
    ]:
        link(level(a), level(b), c)
    face(level(1), iron)
    for s in sides:
        x = -0.38 + s * 0.48
        rod((x, -14.02, 8.55), (x, -14.28, 9.31), 0.292, iron, 14)
        rod((x, -14.28, 9.31), (x, -14.29, 9.34), 0.247, black, 14)
        for i in range(6):
            t = 0.05 + 0.05 * i
            x = -0.38 + s * (1.304 - 0.17 * t)
            box((x, -13.52 - 0.56 * t, 4.98 + 3.66 * t), (0.045, 1.55, 0.119), black)
    # Fitted hatch, vent and anti-slip tread on wheelhouse roof.
    bevel(-1.5, -9.97, 7.57, 1.64, 1.55, 0.212, mint, 0.15)
    bevel(-1.5, -9.97, 7.71, 1.73, 1.67, 0.101, salt, 0.153)
    for j in range(5):
        box((-1.5, -10.54 + j * 0.28, 7.79), (1.49, 0.069, 0.082), grey)
    for x in [1.32, 1.96]:
        post(x, -10.27, 7.46, 7.83, 0.186, ivory)
        post(x, -10.27, 7.83, 7.96, 0.267, iron)
        post(x, -10.27, 7.96, 8, 0.279, salt)
    for j in range(6):
        box((0, -8.34 + j * 0.141, 7.481), (3.29, 0.066, 0.019), mint)
    part("Signal mast and rigging")
    rod((0, -9.64, 7.45), (0, -9.93, 13.69), 0.185, ivory, 10, 0.062)
    for z, w in [(9.54, 3.66), (11.21, 2.69), (12.73, 1.21)]:
        y = -9.64 - (z - 7.45) * 0.046
        box((0, y, z), (w, 0.148, 0.143), ivory)
        for s in sides:
            wire((s * w * 0.42, y, z), (0, y, z - 0.76), 0.046, ivory)
            post(s * w * 0.45, y, z, z + 0.227, 0.08, orange if z > 11 else mint)
    for s in sides:
        rod((s * 0.81, -10.41, 7.44), (0, -9.76, 10.32), 0.104, ivory, 7)
        wire((s * 2.78, -8.31, 7.49), (0, -9.87, 12.68), 0.022, iron)
        wire((s * 1.16, -9.81, 11.24), (s * 1.98, -9.53, 7.48), 0.013, iron)
    post(0, -9.93, 13.69, 13.91, 0.115, orange)
    box((0, -9.07, 10.42), (0.61, 1.42, 0.13), salt)
    post(0, -8.57, 10.46, 10.73, 0.26, grey)
    box((0, -8.57, 10.84), (2.21, 0.26, 0.265), ivory)


def wells():
    part("Live wells • coamings, lids and inspection ports")
    for j, y in enumerate((-3.79, 1.66, 7.11)):
        bevel(0, y, 2.38, 4.68, 4.81, 0.55, iron, 0.27)
        bevel(0, y, 2.64, 4.84, 4.94, 0.18, mint, 0.29)
        bevel(0, y, 2.75, 4.78, 4.88, 0.1, gunwale, 0.28)
        for s in sides:
            x = s * 1.18
            bevel(x, y, 2.82, 2.28, 4.72, 0.13, "abc0ad", 0.18)
            for v in [-1.93, -1.42, -0.92, 0.95, 1.45, 1.94]:
                box((x, y + v, 2.925), (2.18, 0.083, 0.104), grey)
            turned(
                x,
                y,
                [
                    (2.86, 0.652, iron),
                    (2.98, 0.652, deck),
                    (3.01, 0.704, iron),
                    (3.08, 0.704, salt),
                    (3.11, 0.64, mint),
                ],
                16,
            )
            hoop((x, y, 3.135), (0, 0, 1), 0.531, 0.035, iron, 16, 5)
            box((x, y, 3.137), (1.02, 0.104, 0.091), salt)
            post(x, y, 3.15, 3.34, 0.068, bronze)
            hoop((x, y, 3.327), (0, 0, 1), 0.196, 0.026, red, 12, 4)
            for k in range(3):
                a = tau * k / 3
                wire(
                    (x, y, 3.327),
                    (x + 0.21 * cos(a), y + 0.21 * sin(a), 3.327),
                    0.02,
                    red,
                )
            for off in (-1.93, -0.68, 0.68, 1.93):
                box((s * 2.41, y + off, 2.638), (0.131, 0.199, 0.46), iron)
                rod(
                    (s * 2.4, y + off - 0.22, 2.875),
                    (s * 2.4, y + off + 0.22, 2.875),
                    0.073,
                    bronze,
                )
            # Valve station feeding each tank, coloured handwheel per circuit.
            x = s * 2.766
            turned(
                x,
                y,
                [
                    (2.15, 0.216, iron),
                    (2.83, 0.216, teal),
                    (2.85, 0.25, mint),
                    (2.93, 0.25, mint),
                    (3.08, 0.12, bronze),
                    (3.33, 0.049, black),
                ],
                12,
            )
            col = [yellow, red, "3872b4"][j]
            hoop((x, y, 3.33), (0, 0, 1), 0.242, 0.027, col, 12, 5)
            for k in range(4):
                a = tau * k / 4
                wire(
                    (x, y, 3.33),
                    (x + 0.24 * cos(a), y + 0.24 * sin(a), 3.33),
                    0.021,
                    col,
                )
    part("Low pressure transport lines")
    for s in sides:
        x = s * 2.77
        run(
            [
                (x, -6.91, 2.15),
                (x, -6.91, 2.36),
                (x, -6.82, 2.53),
                (x, -6.61, 2.6),
                (x, 9.56, 2.6),
                (x, 9.82, 2.52),
                (x, 9.9, 2.35),
                (x, 9.9, 2.15),
            ],
            0.164,
            mint,
            12,
        )
        for i in range(13):
            y = -6.12 + i * 1.23
            rod((x, y, 2.6), (x, y + 0.105, 2.6), 0.191, iron, 10)
            box((x, y, 2.31), (0.36, 0.13, 0.33), grey)
        # Two spare flexible transfer pipes clipped above the bulwark.
        for j in range(2):
            x = s * 3.93
            z = 2.57 + 0.427 * j
            col = "d7ad69" if j == 1 and s == 1 else "2c3938"
            rod((x, -5.19, z), (x, 9.19, z), 0.182, col, 14)
            for i in range(57):
                y = -5.18 + i * 0.254
                rod((x, y, z), (x, y + 0.033, z), 0.193, tint(col, 0.66), 9, cap=False)
            for y in (-5.29, 9.09):
                rod((x, y, z), (x, y + 0.21, z), 0.213, grey, 12)
                for k in [0, 0.14]:
                    rod((x, y + k, z), (x, y + k + 0.05, z), 0.22, bronze, 12)
            rod((x, -5.31, z), (x, -5.29, z), 0.157, black)
            rod((x, 9.30, z), (x, 9.32, z), 0.157, black)
        for y in [-4.79, -1.7, 1.47, 4.6, 8.31]:
            run(
                [
                    (s * 3.67, y, Z),
                    (s * 3.67, y, 3.16),
                    (s * 3.79, y, 3.29),
                    (s * 4.11, y, 3.29),
                    (s * 4.22, y, 3.06),
                    (s * 4.22, y, Z),
                ],
                0.047,
                salt,
                5,
            )


def crane():
    part("Folded transfer boom")
    x = -2.63
    turned(
        x,
        -5.84,
        [
            (2.15, 0.691, teal),
            (3.12, 0.56, teal),
            (3.16, 0.64, iron),
            (3.31, 0.64, iron),
            (3.36, 0.677, yellow),
            (3.59, 0.677, yellow),
            (3.77, 0.525, orange),
            (4.92, 0.428, yellow),
        ],
        16,
    )
    for j in range(16):
        a = j * tau / 16
        post(x + 0.597 * cos(a), -5.84 + 0.597 * sin(a), 3.59, 3.676, 0.043, iron, 6)

    def beam(y, z, Y, T, w, d, c):
        u = V((0, Y - y, T - z)).normalized()
        a = V((w / 2, 0, 0))
        b = u.cross(a.normalized()) * (d / 2)

        def ring(v, r):
            return [
                V((x, v, r)) + p * a + q * b
                for p, q in [(-1, -1), (1, -1), (1, 1), (-1, 1)]
            ]

        loft(ring(y, z), ring(Y, T), c)

    beam(-5.86, 4.68, -3.66, 6.59, 0.637, 0.61, yellow)
    beam(-3.69, 6.59, 0.34, 4.31, 0.57, 0.453, "f4ae31")
    beam(0.19, 4.39, 1.91, 3.77, 0.34, 0.312, iron)
    beam(1.79, 3.81, 2.67, 3.54, 0.24, 0.244, grey)
    for y, z, r in [
        (-5.86, 4.68, 0.405),
        (-3.66, 6.59, 0.39),
        (0.34, 4.31, 0.29),
        (2.64, 3.54, 0.186),
    ]:
        rod((x - 0.38, y, z), (x + 0.38, y, z), r, orange, 12)
        for s in sides:
            rod((x + s * 0.374, y, z), (x + s * 0.424, y, z), r * 0.42, iron, 10)
    for s in sides:
        a = x + 0.382 * s
        rod((a, -5.71, 5.32), (a, -4.74, 6.13), 0.124, orange)
        rod((a, -4.74, 6.13), (a, -3.94, 6.68), 0.079, salt)
        rod((a, -4.01, 5.43), (a, -2.97, 5.23), 0.143, orange)
        rod((a, -2.97, 5.23), (a, -1.75, 5.24), 0.081, salt)
        run(
            [
                (a, -5.81, 4.11),
                (a, -6.32, 4.74),
                (a, -6.06, 5.45),
                (a, -4.17, 6.92),
                (a, -3.79, 7.07),
                (a, -3.28, 6.94),
                (a, 0.47, 4.68),
                (a, 1.31, 4.26),
            ],
            0.045,
            black,
            6,
        )
        box((a, -5.78, 4.23), (0.089, 1.27, 0.219), iron)
    for y, z in [(-4.74, 6.13), (-1.75, 5.24)]:
        rod((x - 0.484, y, z), (x + 0.484, y, z), 0.115, orange, 8)
    # Insulated flexible salmon transfer hose in a cradled arch.
    path = []
    for j in range(42):
        t = j / 41
        path.append(
            (
                x + 0.358 + 0.319 * sin(t * tau * 0.5),
                -5.29 + 7.87 * t,
                3.29 + 1.98 * sin(t * tau * 0.5) ** 1.04,
            )
        )
    run(path, 0.163, "273637", 10)
    for j, p in enumerate(path[:-1]):
        b = V(p).lerp(V(path[j + 1]), 0.221)
        rod(p, b, 0.18, grey if j % 5 == 0 else "474e43", 10, cap=False)
    for y in [-5.33, 2.67]:
        rod((x + 0.358, y - 0.16, 3.29), (x + 0.358, y + 0.17, 3.29), 0.216, bronze, 10)
    wire((x, 2.64, 3.54), (x + 0.332, 2.67, 3.41), 0.076, iron)
    for y, z in [(-3.176, 6.01), (-1.41, 5.256), (0.128, 4.318)]:
        t = (y + 5.29) / 7.87
        a = x + 0.358 + 0.319 * sin(t * tau * 0.5)
        h = 3.29 + 1.98 * sin(t * tau * 0.5) ** 1.04
        wire((x, y, z), (a, y, h), 0.059, grey)
        hoop((a, y, h), (0, 1, 0), 0.188, 0.036, yellow, 12, 5)
    # Power pack on opposite side.
    bevel(3, -6.13, 2.723, 1.25, 1.33, 1.14, grey, 0.15)
    bevel(3, -6.13, 3.326, 1.31, 1.41, 0.12, mint, 0.13)
    for j in range(7):
        box((3.64, -6.13, 2.49 + j * 0.097), (0.047, 0.91, 0.049), black)
    for x in [2.77, 3.18]:
        run(
            [
                (x, -6.33, 3.34),
                (x, -6.33, 3.86),
                (x, -6.17, 3.98),
                (x, -5.92, 3.98),
                (x, -5.78, 3.821),
                (x, -5.78, 3.34),
            ],
            0.092,
            grey,
            8,
        )


def moor():
    part("Raised foredeck • mooring gear")
    for s in sides:
        x = s * 1.42
        bevel(x, 14.38, 3.23, 2.11, 2.79, 0.73, teal, 0.19)
        rod((x - 0.946, 14.46, 4.24), (x + 0.946, 14.46, 4.24), 0.316, iron, 12)
        for k in range(13):
            u = x - 0.65 + 0.1 * k
            rod(
                (u, 14.46, 4.24),
                (u + 0.08, 14.46, 4.24),
                0.512,
                "947148",
                14,
                cap=False,
            )
        for j in sides:
            u = x + j * 0.737
            rod((u - 0.065, 14.46, 4.24), (u + 0.065, 14.46, 4.24), 0.636, grey, 14)
            box((x + j * 0.866, 14.46, 3.91), (0.117, 0.68, 0.78), iron)
        run(
            [
                (x, 14.49, 4.66),
                (x, 15.37, 4.59),
                (s * 1.83, 16.36, 4.21),
                (s * 2.16, 16.64, 4.08),
            ],
            0.079,
            black,
        )
        post(s * 2.15, 16.61, 3.68, 4.16, 0.348, grey)
        post(s * 2.15, 16.61, 4.16, 4.18, 0.274, black)
        # Recessed hawse and oblique steel stock.
        a = V((s * 2.402, 16.51, 3.07))
        n = V((s, 0.49, -0.22)).normalized()
        rod(a - n * 0.45, a + n * 0.225, 0.481, iron, 14)
        rod(a + n * 0.22, a + n * 0.256, 0.372, black, 14)
        rod(a + n * 0.25, a + n * 0.43, 0.139, red, 8)
        q = a + n * 0.43
        rod(q + V((s * 0.171, -0.43, 0)), q + V((-s * 0.171, 0.43, 0)), 0.092, black, 8)
        for x, y, z in [(3.32, 12.69, 2.5), (2.37, -17.48, 2.24)]:
            x *= s
            box((x, y, z + 0.156), (0.67, 1.54, 0.35), teal)
            for v in sides:
                u = y + v * 0.42
                post(x, u, z + 0.27, z + 0.91, 0.187, iron, 10)
                post(x, u, z + 0.91, z + 1.03, 0.238, black, 12)
    bevel(0, 11.45, 2.578, 2.57, 2.09, 0.671, teal, 0.22)
    bevel(0, 11.45, 2.956, 2.73, 2.24, 0.168, salt, 0.22)
    for j in range(6):
        box((0, 10.56 + 0.344 * j, 3.09), (2.38, 0.066, 0.111), grey)
    # Forward signal staff clear of the mooring leads.
    post(0, 17.49, 3.59, 8.11, 0.116, ivory, 10, 0.049)
    post(0, 17.49, 8.11, 8.35, 0.107, orange)
    box((0, 17.49, 6.84), (2.01, 0.128, 0.115), ivory)
    for s in sides:
        wire((0, 17.49, 7.83), (s * 2.91, 15.65, 4.05), 0.023, black)
        wire((s * 0.89, 17.49, 6.89), (0, 17.49, 6.18), 0.033, ivory)
    part("Stern hose drum")
    bevel(-0.34, -17.67, 2.41, 2.97, 1.93, 0.487, iron, 0.14)
    for s in sides:
        box((-0.34 + s * 1.29, -17.67, 3.06), (0.182, 0.73, 1.31), grey)
        rod(
            (-0.34 + s * 1.01, -17.67, 3.62),
            (-0.34 + s * 1.13, -17.67, 3.62),
            1.01,
            teal,
            18,
        )
    rod((-1.82, -17.67, 3.62), (1.14, -17.67, 3.62), 0.248, bronze, 12)
    rod((-1.35, -17.67, 3.62), (0.66, -17.67, 3.62), 0.616, black, 14)
    for k in range(11):
        hoop(
            (-1.25 + 0.18 * k, -17.67, 3.62),
            (1, 0, 0),
            0.724,
            0.098,
            orange if k % 4 == 1 else "b74d27",
            18,
            7,
        )


def flag():
    part("Ensign staff")
    post(0, -15.92, 4.91, 8.04, 0.053, salt, 8, 0.029)
    # 22 by 16 Nordic cross. Break the cloth at the edges of both stripes.
    part("Ensign")

    def vertex(u, v):
        t = u / 22
        return (
            0,
            -15.96 - 0.094 * u,
            7.99 - 0.093 * v - 0.315 * t + 0.104 * t * cos(t * 8),
        )

    cols = [0, 2, 4, 6, 7, 9, 10, 12, 14, 16, 18, 20, 22]
    rows = [0, 3, 6, 7, 9, 10, 13, 16]
    for a, b in pairwise(cols):
        for p, q in pairwise(rows):
            col = (
                "192e4c"
                if a == 7 or p == 7
                else ivory
                if a in (6, 9) or p in (6, 9)
                else "c92635"
            )
            face([vertex(a, p), vertex(b, p), vertex(b, q), vertex(a, q)], col, True)


def finish():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version = 0
    scene = bpy.context.scene
    scene.unit_settings.system = "METRIC"
    scene.render.fps = 30
    scene.frame_start = 0
    scene.frame_end = 24
    materials = {}
    for finish in ["Enamel", "Glazing"]:
        mat = materials[finish] = bpy.data.materials.new(finish)
        mat.use_nodes = True
        shader = mat.node_tree.nodes.get("Principled BSDF")
        shader.inputs["Roughness"].default_value = (
            0.213 if finish == "Glazing" else 0.587
        )
        shader.inputs["Metallic"].default_value = 0.22 if finish == "Glazing" else 0.092
        paint = mat.node_tree.nodes.new("ShaderNodeVertexColor")
        paint.layer_name = "Pigment"
        mat.node_tree.links.new(paint.outputs[0], shader.inputs["Base Color"])

    def create(name, tag, items):
        art.mesh_object(name, items, materials[tag])
        ob = bpy.data.objects[name]
        if name == "Screw":
            ob.location = (0, -17.26, -2.19)
            for k in range(25):
                ob.rotation_euler.y = k * tau / 24
                ob.keyframe_insert(data_path="rotation_euler", frame=k)
            ob.animation_data.action.name = "Bris • under way"
            for curve in ob.animation_data.action.fcurves:
                for key in curve.keyframe_points:
                    key.interpolation = "LINEAR"
        if name == "Ensign":
            # A travelling wave expressed as four positive morph targets, fixed hoist.
            ob.shape_key_add(name="Basis")
            for j in range(4):
                key = ob.shape_key_add(name="Leech " + str(j + 1))
                phase = j * tau / 4
                for p in key.data:
                    t = (-15.96 - p.co.y) / (0.094 * 22)
                    v = (7.99 - p.co.z - 0.315 * t + 0.104 * t * cos(t * 8)) / 0.093
                    p.co.x = t * 0.217 * sin(t * 7 - 0.127 * v - phase)
                    p.co.z += 0.051 * t * cos(t * 5 + 0.16 * v - phase)
                for frame in range(25):
                    key.value = max(0, cos(tau * frame / 24 - phase))
                    key.keyframe_insert(data_path="value", frame=frame)

    batch = defaultdict(list)
    for (group, tag), items in art.buffers.items():
        name = group if group in ("Screw", "Ensign") else group + " • " + tag
        create(name, tag, items)
        batch[(group if group in ("Screw", "Ensign") else "Bris • " + tag, tag)].extend(
            items
        )
    scene.frame_set(0)
    for area in getattr(bpy.context.screen, 'areas', ()):
        if area.type == "VIEW_3D":
            area.spaces.active.shading.color_type = "VERTEX"
            area.spaces.active.region_3d.view_distance = 48
    bpy.ops.wm.save_as_mainfile(filepath=str(out / "bris.blend"), compress=True)
    for ob in list(scene.objects):
        bpy.data.objects.remove(ob, do_unlink=True)
    for action in list(bpy.data.actions):
        bpy.data.actions.remove(action)
    for (name, tag), items in batch.items():
        create(name, tag, items)
    scene.frame_set(0)
    triangles = 0
    for ob in scene.objects:
        m = ob.data
        m.calc_loop_triangles()
        bad = sum(t.area < 1e-10 for t in m.loop_triangles)
        print(ob.name, len(m.loop_triangles), "triangles", bad, "degenerate")
        triangles += len(m.loop_triangles)
    print("Total", triangles)
    bpy.ops.export_scene.gltf(
        filepath=str(out / "bris.glb"),
        export_format="GLB",
        export_yup=True,
        export_vertex_color="MATERIAL",
        export_animations=True,
        export_animation_mode="ACTIVE_ACTIONS",
        export_nla_strips_merged_animation_name="Bris • under way",
        export_force_sampling=True,
        export_texcoords=True,
        export_normals=True,
    )


shell()
propeller()
cabin()
stack()
wells()
crane()
moor()
flag()
finish()
