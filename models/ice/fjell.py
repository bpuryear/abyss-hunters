"""Nansen Fjord, 1987 research ship. Metres, Z up, +Y forward.
blender -b -t 2 --python-exit-code 1 -P models/ice/fjell.py [-- preview]
"""

from collections import defaultdict
from pathlib import Path
from math import cos, sin, tau, ceil
from random import Random
import runpy
import sys
import bpy
from mathutils import Vector as V

ROOT = Path(__file__).resolve().parents[2]
out = ROOT / "results/ice"
out.mkdir(exist_ok=True, parents=True)
helpers = runpy.run_path(str(ROOT / "models/atlantic/offshore.py"))
part, box, post, rod, rail, wire, loft, face, hoop, turned, ladder, tint = [
    helpers[k]
    for k in "part box post rod rail line loft face hoop turned ladder tint".split()
]
rng = Random(1587)
W, C, B, G, D, K, Y, O, T, R, H = (
    "f6f0dc",
    "c9cabe",
    "15538a",
    "71868e",
    "34464b",
    "132127",
    "f4ae27",
    "ef5422",
    "317477",
    "932f22",
    "464642",
)
sides = (-1, 1)
windows = helpers["GLASS"]


def plan(x, y, z, w, l, b=0.24):
    a, d = w / 2, l / 2
    return [
        (x + u, y + v, z)
        for u, v in [
            (-a, -d + b),
            (-a + b, -d),
            (a - b, -d),
            (a, -d + b),
            (a, d - b),
            (a - b, d),
            (-a + b, d),
            (-a, d - b),
        ]
    ]


def block(x, y, z, w, l, h, c, b=0.24):
    loft(plan(x, y, z, w, l, b), plan(x, y, z + h, w, l, b), c)


def nameplate(s):
    glyphs = dict(
        N="00074047",
        A="0006274640 0343",
        S="471706041343413000",
        E="47070040 0434",
        F="000747 0434",
        J="074741300001",
        O="0007474000",
        R="0007474404 1440",
        D="00073746413000",
    )
    for i, ch in enumerate("NANSEN FJORD"):
        for path in glyphs.get(ch, "").split():
            points = [
                V(
                    (
                        s * 6.271,
                        4.35 + s * (i * 6 + int(u) - 35) * 0.123,
                        2.76 + int(v) * 0.14,
                    )
                )
                for u, v in zip(path[::2], path[1::2])
            ]
            for a, b in zip(points, points[1:]):
                t = (b - a).normalized()
                n = t.cross(V((s, 0, 0))) * 0.066
                face(
                    [
                        a + n - t * 0.04,
                        b + n + t * 0.04,
                        b - n + t * 0.04,
                        a - n - t * 0.04,
                    ],
                    W,
                )


def hull():
    part("Ice belt and raised forecastle")
    # Stern to bow: section ordinate, immersed and sheer half beams, draft, deck and stem rake
    stations = [
        (-31, 4.5, 5.3, 0.52, 3, 0),
        (-30, 4.96, 5.76, 0.8, 3, 0),
        (-27, 5.62, 6.05, 1.44, 3, 0),
        (-24, 5.99, 6.23, 2.38, 3, 0),
        (-20, 6.18, 6.26, 3.73, 3, 0),
        (-16, 6.25, 6.26, 4.35, 3, 0),
        (-10, 6.25, 6.26, 4.4, 3, 0),
        (-4, 6.25, 6.26, 4.4, 3, 0),
        (-3.15, 6.25, 6.26, 4.4, 5.85, 0),
        (5, 6.25, 6.26, 4.4, 5.85, 0),
        (11, 6.25, 6.26, 4.4, 5.85, 0),
        (15, 6.06, 6.2, 4.4, 5.87, 0.18),
        (19, 5.29, 5.89, 4.28, 6.02, 0.6),
        (22, 4.21, 5.31, 4.15, 6.21, 1),
        (25, 2.47, 4.19, 3.98, 6.5, 1.66),
        (27, 1.12, 2.86, 3.66, 6.81, 2.25),
        (28, 0.55, 1.95, 3.29, 7, 2.76),
        (28.6, 0.16, 1.06, 2.87, 7.19, 2.98),
        (28.85, 0.061, 0.084, 2.55, 7.29, 3.15),
    ]

    def shell_width(y, z):
        # Interpolate the two edges of each topside panel at the queried height.
        last = None
        for u, w, b, d, h, r in stations:
            f = (z - 0.51) / (h - 1.02)
            v = u + r * (0.09 + 0.63 * f)
            width = w + (b - w) * f
            if last and v >= y:
                return last[1] + (width - last[1]) * (y - last[0]) / (v - last[0])
            last = v, width
        raise ValueError((y, z))

    for s in sides:
        for i in range(7):
            y = 13.51 + i * 1.44
            z = 4.66 + max(y - 14, 0) * 0.076
            x = shell_width(y, z)
            a = V((s * x, y, z))
            normal = V(
                (s, (shell_width(y - 0.21, z) - shell_width(y + 0.21, z)) / 0.42, 0)
            ).normalized()
            rod(a - 0.15 * normal, a + 0.083 * normal, 0.232, C, 12)
            rod(a + 0.08 * normal, a + 0.102 * normal, 0.176, K, 12)
        for i in range(44):
            y = rng.uniform(11.1, 24.42)
            z = 4.41 + max(y - 14, 0) * 0.072
            length = rng.uniform(0.17, 1.61)

            def patch(y, z):
                return (s * (shell_width(y, z) + 0.048), y, z)

            face(
                [patch(y, z), patch(y + 0.04 * s, z - length), patch(y + 0.088 * s, z)],
                ["344e68", "13497b", "54515a"],
            )
    prev = None
    for y, w, b, d, h, r in stations:
        side = [
            (0.32 * w, y - r * 0.34, -d, R),
            (0.65 * w, y - r * 0.25, -d * 0.938, R),
            (0.84 * w, y - r * 0.14, -d * 0.76, R),
            (0.955 * w, y - r * 0.06, -d * 0.47, R),
            (w, y, 0, R),
            (w, y + 0.04 * r, 0.23, "271e23"),
            (w, y + 0.064 * r, 0.39, K),
            (w, y + 0.09 * r, 0.51, "30799f"),
            (b, y + r * 0.72, h - 0.51, B),
            (b, y + r * 0.8, h - 0.42, "73c5d2"),
            (b, y + r * 0.88, h - 0.27, B),
            (b, y + r, h, W),
        ]
        pts = [(x, y, z) for x, y, z, c in side] + [
            (-x, y, z) for x, y, z, c in reversed(side)
        ]
        if not prev:
            face(pts, B)
        else:
            for j in range(len(pts)):
                n = min(j, len(pts) - j)
                col = T if j == len(side) else side[n][3]
                f = rng.uniform(0.96, 1.035)
                face(
                    [prev[j - 1], pts[j - 1], pts[j], prev[j]],
                    [
                        tint(col, f * g)
                        for g in ([0.78, 0.78, 1, 1] if n == 8 else [1] * 4)
                    ],
                    n < 9,
                )
        prev = pts
    face(prev[::-1], B)
    for s in sides:
        nameplate(s)
        path = [(s * (b - 0.048), y + r, h) for y, w, b, d, h, r in stations]
        rail(path[:8], c=C)
        rail(path[8:])
        for a, b in zip(path[8:], path[9:]):
            wire(a, b, 0.104, W)
        for i in range(12):
            y = i * 1.23 - 2.37
            rod((6.24 * s, y, 4.66), (6.325 * s, y, 4.66), 0.234, C, 12)
            rod((6.31 * s, y, 4.66), (6.34 * s, y, 4.66), 0.173, K, 12)
        for i in range(38):
            y = rng.uniform(-19, 10)
            z = 2.42 if y < -3 else 4.38
            length = rng.uniform(0.18, 0.94)
            face(
                [
                    (6.276 * s, y, z),
                    (6.276 * s, y + 0.08 * s, z - length),
                    (6.276 * s, y + 0.13 * s, z),
                ],
                ["3c4e5c", B, "494756"],
            )
        for i in range(8):
            y = -19 + i * 1.88
            box((s * 6.31, y, 2.34), (0.15, 1.83, 0.25), D)
            box((s * 6.285, y, 1.75), (0.08, 0.77, 0.18), K)
        for y in [-18, -11, -6]:
            hoop((s * 6.5, y, 2.26), (1, 0, 0), 0.545, 0.17, "292928", 16)
            wire((6.51 * s, y, 2.76), (s * 6.19, y, 3.69), 0.04, C)
        for y in (22, 25):
            post(s * 1.33, y, 6.32, 7.23, 0.31, D)
            post(s * 1.33, y, 7.23, 7.34, 0.4, K)
        for k in range(3):
            rod(
                (s * (0.4 + 0.31 * k), 22, 7.2),
                (s * (0.67 + 0.31 * k), 22, 7.2),
                0.61 if k != 1 else 0.43,
                G if k != 1 else K,
                16,
            )
        wire((s * 1.34, 22.5, 6.83), (s * 0.87, 29, 7.43), 0.1, D)
    post(0, 29.5, 7, 10.27, 0.081, W)
    post(0, 29.5, 10.26, 10.46, 0.12, Y)
    part("Skeg and bronze wheel")
    rod((0, -16, -2.5), (0, -27.6, -2.52), 1.12, R, 20, 0.36)
    rod((0, -27.5, -2.52), (0, -28.54, -2.52), 0.43, "b48d50", 16, 0.17)
    for i in range(5):

        def blade(a, r, d):
            t = i * tau / 5 + a
            return (sin(t) * r, -28 + d, cos(t) * r - 2.52)

        loft(
            *[
                [
                    blade(a, r, d + a * 0.26)
                    for a, r in [
                        (-0.42, 0.27),
                        (-0.37, 1.28),
                        (-0.14, 1.74),
                        (0.21, 1.69),
                        (0.4, 1.31),
                        (0.42, 0.27),
                    ]
                ]
                for d in [-0.063, 0.063]
            ],
            "bb8946",
        )
    post(0, -29.5, -3.8, -0.62, 0.273, R)
    block(0, -29.66, -4.24, 0.49, 2.31, 3.04, R, 0.17)


def house():
    part("Laboratories and chart room")
    for z, y, w, l in [(5.85, 6, 10.45, 16.5), (8.6, 7.1, 9.25, 12.4)]:
        block(0, y, z, w, l, 2.68, W, 0.57)
        block(0, y, z + 2.53, w + 0.86, l + 0.94, 0.21, C, 0.66)
        block(0, y, z + 2.74, w + 0.82, l + 0.9, 0.047, T, 0.66)
        path = plan(0, y, z + 2.78, w + 0.75, l + 0.83, 0.66)
        rail(path + [path[0]], 0.9)
        for s in sides:
            for i in range(int(l / 1.48) - 1):
                a = y + l / 2 - 1.31 - i * 1.48
                if i in [2, 6]:
                    box((s * (w / 2 + 0.033), a, z + 1.05), (0.11, 0.87, 2.1), C)
                    box((s * (w / 2 + 0.102), a, z + 1.52), (0.03, 0.53, 0.49), K)
                    box(
                        (s * (w / 2 + 0.117), a + 0.21, z + 0.93),
                        (0.06, 0.27, 0.055),
                        G,
                    )
                else:
                    box((s * (w / 2 + 0.015), a, z + 1.58), (0.071, 0.91, 0.95), D)
                    box(
                        (s * (w / 2 + 0.055), a, z + 1.58),
                        (0.035, 0.755, 0.82),
                        rng.choice(windows),
                    )
            for i in range(4):
                if z > 6 and i == 3:
                    for j in range(6):
                        box(
                            (s * 3.5, y + l / 2 + 0.043, z + 1.22 + 0.135 * j),
                            (0.78, 0.12, 0.078),
                            G,
                        )
                else:
                    box(
                        (s * (i + 0.5), y + l / 2 + 0.027, z + 1.57),
                        (0.76, 0.065, 0.86),
                        windows[i],
                    )
            hoop(
                (s * (w * 0.5 + 0.44), y + 1, z + 3.33),
                (1, 0, 0),
                0.365,
                0.09,
                O,
                16,
                6,
                True,
            )
    part("Negative rake panoramic wheelhouse")
    block(0, 9, 11.35, 11.14, 7, 0.95, W, 1.39)
    rim = plan(0, 9, 12.3, 11.14, 7, 1.39)
    top = plan(0, 9.22, 13.76, 11.5, 7.63, 1.57)
    for k in range(8):
        a, b, c, d = map(V, [rim[k - 1], rim[k], top[k - 1], top[k]])
        n = ceil((a - b).length / 1.29)
        for i in range(n):
            p, q = a.lerp(b, i / n), c.lerp(d, i / n)
            face(
                [p, a.lerp(b, (i + 1) / n), c.lerp(d, (i + 1) / n), q],
                rng.choice(windows),
            )
            wire(p, q, 0.087, C)
        wire(a, b, 0.077, D)
    block(0, 9.25, 13.75, 12.17, 8.18, 0.27, W, 1.7)
    block(0, 9.25, 14.02, 12.02, 8.06, 0.065, "73928a", 1.69)
    for s in sides:
        box((s * 5.98, 9.7, 13.7), (0.37, 0.99, 0.4), D)
        post(s * 6.09, 9.73, 13.58, 13.82, 0.163, "1bab65" if s > 0 else R)
        for y in (6.2, 10.9):
            post(s * 4.1, y, 14.08, 17.9, 0.049, W)
            post(s * 4.1, y, 14.08, 14.51, 0.134, G)
        turned(
            s * 3.7,
            8,
            [
                (14.08, 0.37, C),
                (14.86, 0.36, W),
                (15.08, 0.73, C),
                (15.77, 0.74, W),
                (16.12, 0.59, W),
                (16.32, 0.3, W),
                (16.36, 0.12, W),
            ],
            20,
        )
        for y in [-2.87]:
            ladder(s * 1.83, y, 5.86, 9.38)
    part("Survey mast")
    for s in sides:
        rod((1.32 * s, 8.73, 14), (s * 0.34, 9, 20.73), 0.21, W, 8, 0.12)
        rod((0, 6.22, 14.08), (s * 0.22, 9, 20.2), 0.154, C)
        wire((s * 4.07, 6.4, 14.11), (s * 0.36, 9, 20.72), 0.022, D)
        wire((s * 1.43, 12.43, 14.11), (0, 9, 22.14), 0.023, D)
    for z, w in [(16.4, 5.3), (18.65, 7.5), (20.72, 3.72)]:
        box((0, 9, z), (w, 0.5, 0.17), W)
        for s in sides:
            wire((s * w * 0.45, 9, z), (0, 8.9, z - 1.21), 0.075, C)
            post(s * w * 0.46, 9, z, z + 0.49, 0.054, W)
            post(s * w * 0.46, 9, z + 0.46, z + 0.72, 0.13, O)
    post(0, 9, 14, 23.87, 0.167, C, 10, 0.067)
    ladder(0, 9.32, 14, 20.7)
    for y, z, w in [(10.35, 16.45, 3.97), (10, 20.77, 2.58)]:
        box((0, y - 0.65, z), (1.4, 1.96, 0.18), W)
        post(0, y, z, z + 0.53, 0.36, D)
        box((0, y, z + 0.61), (w, 0.37, 0.33), W, 0.22)
    for z in [21.6, 22.41, 23.78]:
        post(0, 9, z, z + 0.27, 0.174, O)
    part("Twin uptakes")
    for s in sides:
        x = s * 2.6
        for z, h, c in [
            (8.6, 3.7, B),
            (12.3, 0.28, W),
            (12.58, 0.94, O),
            (13.52, 0.77, K),
        ]:
            loft(
                plan(x, -0.9 - 0.21 * (z - 8.6), z, 2.23, 3, 0.46),
                plan(x, -0.9 - 0.21 * (z + h - 8.6), z + h - 0.0001, 2.23, 3, 0.46),
                c,
            )
        for y in [-2.62, -1.57]:
            post(x, y, 14.29, 14.74, 0.409, D, 16)
            post(x, y, 14.74, 14.76, 0.35, K, 16)
        for i in range(7):
            box((x + 1.13 * s, -1.4, 10.3 + i * 0.195), (0.065, 1.67, 0.104), D)


def science():
    part("Survey deck and cable drums")
    for i in range(37):
        x = (i - 18) * 0.264
        box(
            (x, -19.9, 3.023),
            (0.255, 21.44, 0.04),
            rng.choice(["957757", "947c64", "9e8569", "a08666"]),
        )
    for s in sides:
        for x in [s * 1.8, s * 3.71]:
            box((x, -21, 3.074), (0.145, 19.57, 0.061), G)
        x = 2.91 * s
        block(x, -7, 3.01, 4.2, 4.5, 0.47, D)
        for k in sides:
            box((x + k * 1.61, -7, 4.32), (0.29, 2.28, 1.93), Y)
            rod((x + k * 1.42, -7, 4.94), (x + k * 1.24, -7, 4.94), 1.59, Y, 22)
        rod((x - 2, -7, 4.94), (x + 2, -7, 4.94), 0.54, D, 14)
        rod((x - 1.33, -7, 4.94), (x + 1.33, -7, 4.94), 1.23, D, 20)
        for i in range(17):
            hoop((x - 1.18 + i * 0.147, -7, 4.94), (1, 0, 0), 1.22, 0.068, G, 16, 4)
    part("Mobile laboratory")
    block(-3.28, -13.3, 3.04, 3.06, 6.3, 2.57, W, 0.08)
    for i in range(19):
        box((-4.84, -16.21 + 0.32 * i, 4.38), (0.09, 0.14, 2.28), C)
    for i in sides:
        box((-3.28 + i * 0.7, -16.49, 4.29), (1.27, 0.08, 2.33), C)
        box((-3.28 + i * 0.7, -16.54, 4.74), (0.82, 0.06, 0.73), K)
    part("Hydraulic side boom")
    post(4.6, -13, 3, 5.27, 0.82, D, 16)
    post(4.6, -13, 5.25, 6.62, 0.74, Y, 16)
    for start, end in [
        ((4.6, -13, 6.35), (4.6, -16, 9.25)),
        ((4.6, -16, 9.25), (4.6, -22, 6.2)),
    ]:
        rod(start, end, 0.52, Y, 6, 0.33)
        rod((4.13, start[1], start[2]), (5.07, start[1], start[2]), 0.36, D)
    rod((4.61, -13, 5.27), (4.61, -17, 8.73), 0.19, G)
    wire((4.6, -22, 6.2), (4.6, -22, 4.67), 0.051, K)
    hoop((4.6, -22, 4.47), (1, 0, 0), 0.21, 0.082, O)
    part("Stern gantry")
    for s in sides:
        x = s * 4.39
        block(x, -28.27, 3, 0.99, 3, 0.84, D)
        a = (x, -29.35, 3.76)
        b = (s * 2.98, -28.86, 12.11)
        rod(a, b, 0.55, Y, 6, 0.38)
        rod((x, -26.94, 3.76), b, 0.34, Y, 6, 0.22)
        rod((x, -24.92, 3), (s * 3.65, -28.01, 8.16), 0.244, D, 10, 0.173)
        rod((x - 0.66, -29.35, 3.77), (x + 0.66, -29.35, 3.77), 0.38, O)
        rod((s * 3.38, -28.99, 10.02), (s * 1.04, -28.86, 12.09), 0.216, Y)
        wire((s * 3.01, -28.86, 12.51), (s * 5.86, -17.5, 3.07), 0.047, D)
    box((0, -28.86, 12.17), (7.1, 0.87, 0.88), Y)
    for s in sides:
        rod((s * 0.2, -28.86, 11.78), (s * 0.34, -28.86, 11.78), 0.69, O, 16)
    rod((-0.2, -28.86, 11.78), (0.2, -28.86, 11.78), 0.57, D, 16)
    part("Wire")
    post(0, -28.31, -1, 0, 0.047, K)
    part("Water sampler")
    for z in [0, 0.37, 2.29]:
        hoop((0, -28.31, z), (0, 0, 1), 1.32, 0.082, Y, 24)
    post(0, -28.31, 0, 2.48, 0.5, D)
    for i in range(16):
        a = i * tau / 16
        x, y = 0.97 * cos(a), -28.31 + 0.97 * sin(a)
        post(x, y, 0.29, 2.21, 0.172, O, 8)
        for z in [0.24, 2.12]:
            post(x, y, z, z + 0.14, 0.186, K, 8)
        if i % 2 == 0:
            x, y = 1.32 * cos(a), -28.31 + 1.32 * sin(a)
            post(x, y, 0, 2.3, 0.056, Y, 6)
            wire((x, y, 2.3), (0, -28.31, 3.21), 0.04, D)
            wire((x, y, 0), (0, -28.31, 0), 0.064, Y)


def detail():
    part("Fairleads, marked hatch, bow gear")
    block(0, 17.87, 5.98, 3.58, 3.49, 0.53, "385661")
    block(0, 17.87, 6.51, 3.68, 3.59, 0.13, "69958e")
    for y in [16.7, 17.37, 18.04, 18.71, 19.23]:
        box((0, y, 6.69), (3.5, 0.074, 0.115), C)
    for s in sides:
        for y in (17.45, 20.2):
            x = s * 4.31
            post(x, y, 5.91, 6.59, 0.28, W)
            post(x, y, 6.59, 6.72, 0.38, C)
            post(x, y, 6.72, 6.78, 0.33, D)
        post(s * 3.44, 24.19, 6.21, 6.97, 0.29, D)
        post(s * 3.44, 24.19, 6.97, 7.09, 0.382, K)
        box((s * 1.28, 21.99, 6.45), (1.8, 1.33, 0.46), D)
        rod((s * 1.35, 22, 7.2), (s * 1.95, 22, 7.2), 0.27, K)
        rod((s * 1.91, 22, 7.2), (s * 2.05, 22, 7.2), 0.47, G)
        rod((s * 2.05, 22, 7.2), (s * 2.23, 22, 7.2), 0.18, R)
        for x in [1.28, 3.84]:
            box((s * x, -31.057, 2.25), (1.48, 0.12, 0.52), D)
            box((s * x, -31.133, 2.25), (1.21, 0.065, 0.31), K)
        box((s * 3.84, -31.049, 1.06), (1.93, 0.14, 0.19), G)
        for i in range(7):
            box((s * 2.84, -31.015, 0.39 + i * 0.22), (0.27, 0.038, 0.049), C)
        # Fairlead and toe strips around the anchor recess
        for x, y, z in [(5.04, 22.94, 4.22)]:
            rod((s * (x - 0.55), y, z), (s * (x + 0.13), y, z), 0.56, C, 20)
            rod((s * (x + 0.1), y, z), (s * (x + 0.16), y, z), 0.44, K, 20)
            rod((s * (x + 0.18), y, z), (s * (x + 0.45), y - 0.31, z - 1.44), 0.148, D)
            for k in sides:
                rod(
                    (s * (x + 0.45), y - 0.31, z - 1.44),
                    (s * (x + 0.45 - 0.35 * k), y - 0.31 + k * 0.73, z - 0.98),
                    0.18,
                    D,
                    6,
                    0.276,
                )
        for y in [17.7, 20.47]:
            rod((s * 5.74, y, 6.14), (s * 6.05, y, 6.14), 0.19, W)
    part("Aft bulkhead and service access")
    for s in sides:
        for y, z, w in [
            (-2.27, 5.85, 3.11),
            (0.872, 8.62, 2.17),
        ]:
            for k in range(3):
                box((s * (k + 0.5) * 0.97, y, z + 1.51), (0.75, 0.081, 0.81), D)
                box(
                    (s * (k + 0.5) * 0.97, y - 0.055, z + 1.51),
                    (0.66, 0.032, 0.715),
                    windows[k],
                )
        box((s * 3.91, -2.31, 6.93), (0.97, 0.105, 2.11), C)
        box((s * 3.91, -2.39, 7.46), (0.58, 0.062, 0.54), windows[2])
        box((s * 3.91, -2.38, 6.88), (0.38, 0.065, 0.067), D)
        ladder(s * 5.54, -3.85, 3, 6.89, 0.49)
        for z in [3.43, 4.44, 5.44]:
            wire((s * 5.54, -3.85, z), (s * 5.54, -3.25, z), 0.098, C)
        for i in range(4):
            box((s * (0.78 + 1.09 * i), -3.88, 4.5), (1, 0.13, 0.9), C, slope=-0.29)
            box((s * (0.78 + 1.09 * i), -3.98, 4.5), (0.87, 0.13, 0.74), D, slope=-0.29)
        for i in range(2):
            x = s * (1.21 + i * 1.14)
            rod((x, 1.42, 11.88), (x, 3.94, 11.88), 0.449, C, 16)
            for y in [1.72, 3.62]:
                rod((x, y, 11.88), (x, y + 0.092, 11.88), 0.461, D, 16)
                box((x, y, 11.42), (0.79, 0.14, 0.17), D)
        for j in range(3):
            y = -17.42 - j * 1.19
            x = s * 4.25
            if s > 0:
                continue
            post(x, y, 3.04, 4.37, 0.43, O, 12)
            for z in [3.15, 3.9, 4.21]:
                post(x, y, z, z + 0.073, 0.45, C, 12)
    part("Lab intake and deck stores")
    for i in range(2):
        x = -3.03 - i * 1.16
        box((x, -11.41, 5.78), (1.05, 1.69, 0.36), G)
        post(x, -11.41, 5.96, 6, 0.43, D, 16)
        for j in range(7):
            box((x, -11.77 + j * 0.12, 6.019), (0.79, 0.05, 0.039), C)
    for i in range(4):
        y = -15.54 + i * 1.37
        box((-4.91, y, 4.66), (0.14, 0.91, 0.81), D)
        box((-5, y, 4.66), (0.057, 0.79, 0.69), windows[i])
    for j in range(2):
        for i in range(5):
            x = 1.38 + i * 0.57
            y = -11.38 + j * 0.67
            post(x, y, 3.1, 3.69, 0.244, O)
            post(x, y, 3.69, 3.8, 0.202, Y)
        for z in [3.21, 3.56]:
            box((2.52, y - 0.33, z), (3.06, 0.085, 0.12), G)
        box((2.52, y, 3.123), (3.16, 0.68, 0.14), H)
        for s in sides:
            post(2.52 + s * 1.52, y - 0.33, 3.11, 3.78, 0.068, D)
    for i in range(4):
        for s in sides:
            x = s * 2.68
            y = -20.3 - i * 1.12
            box((x, y, 3.079), (0.9, 0.07, 0.042), Y)
    part("Registry pennant")
    pole = V((0, 8.95, 22.77))
    for j, col in enumerate([W, O, B]):
        for i in range(12):

            def point(u, v):
                return pole + V(
                    (
                        0.125 * sin(u * 0.74),
                        -u * 0.232,
                        -v * 0.41 - 0.24 * u * 0.083 - 0.064 * sin(u * 0.73),
                    )
                )

            face(
                [point(i, j), point(i + 1, j), point(i + 1, j + 1), point(i, j + 1)],
                col,
            )


def export():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version = 0
    scene = bpy.context.scene
    scene.unit_settings.system = "METRIC"
    scene.render.fps = 24
    scene.frame_start = 0
    scene.frame_end = 240
    materials = {}
    for tag in ["Enamel", "Glazing"]:
        mat = materials[tag] = bpy.data.materials.new(tag)
        mat.use_nodes = True
        shader = mat.node_tree.nodes["Principled BSDF"]
        shader.inputs["Roughness"].default_value = 0.2 if tag == "Glazing" else 0.6
        shader.inputs["Metallic"].default_value = 0.24 if tag == "Glazing" else 0.09
        paint = mat.node_tree.nodes.new("ShaderNodeVertexColor")
        paint.layer_name = "Pigment"
        mat.node_tree.links.new(paint.outputs[0], shader.inputs["Base Color"])

    def create(name, tag, items):
        helpers["mesh_object"](name, items, materials[tag])
        ob = bpy.data.objects[name]
        if name in motion:
            for i in range(61):
                z = 4.81 - 1.46 * cos(i * tau / 60)
                if name == "Wire":
                    ob.location.z = 11.78
                    ob.scale.z = 11.78 - z - 3.21
                    ob.keyframe_insert(data_path="scale", frame=i * 4)
                else:
                    ob.location.z = z
                    ob.keyframe_insert(data_path="location", frame=i * 4)

    batch = defaultdict(list)
    motion = ["Water sampler", "Wire"]
    for (name, tag), items in helpers["buffers"].items():
        create(name if name in motion else name + " " + tag, tag, items)
        batch[name if name in motion else "Fjell " + tag, tag].extend(items)
    scene.frame_set(0)
    for area in getattr(bpy.context.screen, 'areas', ()):
        if area.type == "VIEW_3D":
            area.spaces.active.shading.color_type = "VERTEX"
            area.spaces.active.region_3d.view_distance = 64
    bpy.ops.wm.save_as_mainfile(filepath=str(out / "fjell.blend"), compress=True)
    for ob in list(scene.objects):
        bpy.data.objects.remove(ob, do_unlink=True)
    for action in list(bpy.data.actions):
        bpy.data.actions.remove(action)
    for (name, tag), items in batch.items():
        create(name, tag, items)
    scene.frame_set(0)
    for ob in scene.objects:
        m = ob.data
        m.calc_loop_triangles()
        print(
            ob.name,
            len(m.loop_triangles),
            "triangles",
            sum(t.area < 1e-10 for t in m.loop_triangles),
            "degenerate",
        )
    bpy.ops.export_scene.gltf(
        filepath=str(out / "fjell.glb"),
        export_format="GLB",
        export_yup=True,
        export_vertex_color="MATERIAL",
        export_animation_mode="ACTIVE_ACTIONS",
        export_nla_strips_merged_animation_name="Sampler lift",
    )
    if "preview" not in sys.argv:
        return
    scene.render.engine = "BLENDER_WORKBENCH"
    scene.render.resolution_percentage = 100
    scene.render.resolution_x, scene.render.resolution_y = 1280, 850
    scene.display.shading.light = "STUDIO"
    scene.display.shading.color_type = "VERTEX"
    scene.display.shading.show_cavity = True
    scene.display.shading.cavity_type = "WORLD"
    scene.view_settings.view_transform = "Standard"
    scene.world = bpy.data.worlds.new("Sky")
    scene.world.color = (0.23, 0.31, 0.38)
    scene.display.shading.background_type = "WORLD"
    bpy.ops.object.camera_add()
    cam = scene.camera = bpy.context.object
    cam.data.type = "ORTHO"
    cam.data.ortho_scale = 77
    for j, p in enumerate(((1.4, 0.91, 0.48), (-1.3, -1, 0.79))):
        scene.frame_set(j * 120)
        cam.location = V(p) * 70 + V((0, 0, 7))
        cam.rotation_euler = (-V(p)).to_track_quat("-Z", "Y").to_euler()
        scene.render.filepath = f"/tmp/fjell-{j}.png"
        bpy.ops.render.render(write_still=True)


hull()
house()
science()
detail()
export()
