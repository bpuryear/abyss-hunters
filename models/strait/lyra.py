"""Lyra, fictional 1987 Norwegian coastal light. Metres, Z=0 at sea level.
blender -t 2 -b --factory-startup --python-exit-code 1 -P models/strait/lyra.py
"""

import sys
from math import atan, atan2, cos, pi, sin, sqrt, tau
from pathlib import Path
from random import Random

import bpy
from mathutils import Vector as V

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "results" / "strait"
OUT.mkdir(parents=True, exist_ok=True)
sys.path[:0] = [str(ROOT / "models" / "atlantic"), str(ROOT / "models" / "industry")]
from offshore import (
    BLACK,
    DARK,
    DECK,
    GLASS,
    INK,
    ORANGE,
    RED,
    SALT,
    STEEL,
    WHITE,
    box,
    face,
    hoop,
    ladder,
    line,
    part,
    post,
    rail,
    ring,
    rod,
    tint,
    turned,
)
from valen import bake, load, polar, rb

rng = Random(198704)
spin = "Fresnel carriage"
lamp = "Lyra flash"
chalk = "e0dcd0"
scarlet = "b12d20"
brick = "973223"
verdigris = "477869"
granite = "716e69"
roof = "a63e2c"


def shore(x, y):
    r = sqrt(x * x + y * y)
    a = atan2(y, x)
    fall = max(0, r - (11.9 + 1.1 * sin(a * 4) + 0.8 * cos(a * 6) + 0.24 * sin(a * 12)))
    noise = 0.8 * sin(y * 1.42 + x * 0.48) + 0.56 * sin(x * 1.1 - y * 0.6) + 0.33 * sin(x * 2 + y * 0.8)
    z = 5.38 - 0.66 * fall + (0.085 + min(0.58, 0.15 * fall)) * noise
    if y < 0:
        stairs = 5.47 + 0.348 * (y + 4.4)
        z = min(z, stairs + max(0, abs(x) - 1.17) * 1.94)
    return z


def rock(x, y, z, w, d, h, c):
    # Fractured gneiss with common strike and pale weathered upper faces.
    k = rng.uniform(-0.69, -0.18)
    tilt = rng.uniform(0.04, 0.42)
    roll = rng.uniform(-0.37, 0.43)
    n = rng.randrange(5, 9)
    offset = rng.random()

    def slab(scale, elevation):
        p = []
        for i in range(n):
            a = i * tau / n + offset
            b = scale * rng.uniform(0.68, 1.22)
            u, v = w * b * cos(a), d * b * sin(a)
            t = elevation * h
            p.append(
                (
                    x + u * cos(k) - v * sin(k) - t * tilt,
                    y + v * cos(k) + u * sin(k) - t * roll,
                    z + t + tilt * u + roll * v + h * rng.uniform(-0.16, 0.16),
                )
            )
        return p

    lo = slab(1, -1.4)
    mid = slab(rng.uniform(0.83, 1.09), rng.uniform(-0.2, 0.66))
    hi = slab(rng.uniform(0.36, 0.77), 1)
    for j in range(n):
        for bottom, top, f in [(lo, mid, 0.69), (mid, hi, 1.0)]:
            polygon = (bottom[j - 1], bottom[j], top[j], top[j - 1])
            shade = f * rng.uniform(0.76, 1.13)
            face(polygon, [tint(c, shade * min(1.0, max(0.47, 0.46 + v[2] * 0.45))) for v in polygon])
    face(hi, tint(c, rng.uniform(0.93, 1.24)))
    face(lo[::-1], tint(c, 0.32))


def island():
    part("Lyra skerry")
    n = 108
    base = []
    for j in range(1, 32):
        cur = []
        for i in range(n):
            a = i * tau / n
            r = j * 0.797 + rng.uniform(-0.15, 0.15)
            x, y = r * cos(a), r * sin(a)
            z = shore(x, y)
            q = (x, y, z)
            cur.append(q)
        if not base:
            face(cur, "77704e")
        else:
            for i in range(n):
                x, y, z = cur[i]
                c = (
                    "313c3a"
                    if z < -0.5
                    else "464939"
                    if z < 0.42
                    else "534e48"
                    if z < 1.2
                    else "797570"
                    if z < 4.7
                    else rng.choice(["777148", "787245", "807b51", "777655", "716b53"])
                )
                p, q, r, s = base[i - 1], cur[i - 1], cur[i], base[i]
                for tri in [(p, q, r), (r, s, p)]:
                    face(tri, tint(c, rng.uniform(0.82, 1.1)), z > 4.75)
        base = cur
    # Skirts continue under wave troughs.
    for i in range(n):
        p, q = base[i - 1], base[i]
        face(((*p[:2], -8), (*q[:2], -8), q, p), "363b3a")
    part("Gneiss and lichen")
    for i in range(407):
        x, y = polar(rng.uniform(11.5, 21.3), rng.random() * tau, 0)[:2]
        if (y < 0 and abs(x) < 2.95) or (4 < x < 14 and -3 < y < 6):
            continue
        z = shore(x, y)
        w = rng.uniform(0.62, 2.43)
        c = (
            rng.choice(["837d71", "756e65", "555451", "827f77", "706b67", "686051"])
            if z > 0.57
            else rng.choice(["39413a", "42453d", "4e4a42"])
        )
        rock(x, y, z - 0.21, w, w * rng.uniform(0.32, 0.69), w * rng.uniform(0.24, 0.61), c)
    part("Raised beaches and shingle")
    for i in range(476):
        x, y = polar(rng.uniform(10.5, 21.32), rng.random() * tau, 0)[:2]
        if (y < 0 and abs(x) < 2.01) or (4 < x < 14 and -4 < y < 6):
            continue
        z = shore(x, y)
        if z < -0.38:
            continue
        w = rng.uniform(0.15, 0.67)
        c = rng.choice(["827661", "867c6c", "686761", "716a59", "938872"]) if z > 0.43 else "484b3c"
        rock(x, y, z - 0.02, w, w * rng.uniform(0.35, 0.69), w * rng.uniform(0.24, 0.69), c)
    part("Bladderwrack")
    for i in range(115):
        a = rng.random() * tau
        if sin(a) < 0 and abs(cos(a)) < 0.16:
            continue
        for j in range(92):
            x, y = polar(13 + j * 0.108, a, 0)[:2]
            z = shore(x, y)
            if z < 0.22:
                break
        for k in range(6):
            u, v = rng.uniform(-0.34, 0.34), rng.uniform(-0.36, 0.36)
            t = V((x, y, z - 0.34))
            p = t + V((u, v, 0.49))
            q = p + V((u + 0.07, v * 0.7, rng.uniform(0.036, 0.24)))
            w = V((0.064 * cos(k), 0.064 * sin(k), 0.019))
            c = rng.choice(["414423", "554524", "676332", "574523"])
            for poly in [(t, p - w, p + w), (p - w, q, p + w)]:
                face(poly, c)
                face([v - V((0, 0, 0.01)) for v in poly[::-1]], c)
    part("Sea thrift and marram")
    for i in range(265):
        x, y = polar(rng.uniform(5, 14), rng.random() * tau, 0)[:2]
        if (y < 0 and abs(x) < 1.6) or (x > 1 and -5.0 < y < 5):
            continue
        z = shore(x, y)
        if z < 4.44:
            continue
        for j in range(8):
            a = j * tau / 8
            h = rng.uniform(0.12, 0.43)
            p = V((x, y, z - 0.12))
            u = V((-0.108 * cos(a), 0.107 * sin(a), 0))
            tip = p + V((h * sin(a) + 0.16, h * cos(a), h + 0.11))
            face((p - u, p + u, tip), rng.choice(["7a713e", "958450", "938759", "a49561"]))
        if i % 3 == 0:
            post(x, y, z - 0.14, z + 0.25, 0.026, "5c692c", 4)
            post(x, y, z + 0.23, z + 0.32, 0.078, "bf8286", 6, 0.04)


def light():
    part("Granite underpinning")
    post(0, 0, 3.9, 5.62, 4.58, granite, 48)
    post(0, 0, 5.56, 5.7, 4.63, "9e9a8c", 48)
    # Individually dressed foundation blocks in staggered courses.
    for i in range(5):
        for j in range(26):
            a = (j + 0.5 * (i % 2)) * tau / 26
            rb(
                3.53 - 0.056 * i,
                a,
                5.86 + 0.317 * i,
                0.839 - 0.014 * i,
                0.25,
                0.302,
                rng.choice(["868177", "767572", "9a968b", "928f82"]),
            )
    part("Whitewashed stone and red daymark")
    turned(
        0,
        0,
        [
            (5.69, 3.58, granite),
            (7.2, 3.34, granite),
            (7.41, 3.42, SALT),
            (7.58, 3.42, WHITE),
            (7.72, 3.23, WHITE),
            (11.21, 2.95, chalk),
            (13.65, 2.75, scarlet),
            (16.93, 2.49, chalk),
            (19.37, 2.3, scarlet),
            (21.24, 2.15, chalk),
            (21.41, 2.28, WHITE),
            (21.56, 2.28, chalk),
            (21.63, 2.16, SALT),
            (22.04, 2.21, chalk),
            (22.52, 2.97, WHITE),
            (22.63, 3.06, INK),
            (22.79, 3.06, INK),
        ],
        64,
    )
    for j in range(20):
        a = j * tau / 20
        rb(2.26, a, 21.99, 0.22, 0.38, 0.77, WHITE)
        rod(polar(2.24, a, 21.79), polar(2.9, a, 22.59), 0.141, WHITE, 6)
    # Pairs of lofty casements. Stone surround projects past the wash.
    for j, z in enumerate([9.45, 12.42, 15.29, 18.12, 20.46]):
        for i in range(2):
            a = i * pi + pi / 2 * (j % 2)
            r = 3.23 - (z - 7.72) * 0.08
            rb(r - 0.038, a, z, 0.97, 0.32, 1.5, "bdb8a7")
            rb(r + 0.11, a, z, 0.78, 0.1, 1.31, WHITE)
            rb(r + 0.174, a, z, 0.61, 0.056, 1.17, GLASS[2])
            rb(r + 0.22, a, z, 0.047, 0.042, 1.21, WHITE)
            for h in [-0.19, 0.19]:
                rb(r + 0.22, a, z + h, 0.66, 0.043, 0.043, WHITE)
            rb(r + 0.1, a, z - 0.78, 1.15, 0.47, 0.121, WHITE)
            rb(r + 0.1, a, z + 0.79, 1.04, 0.41, 0.13, WHITE)
    for j in range(150):
        a = rng.random() * tau
        l = rng.uniform(0.1, 0.84)
        z = 21.27 - l * 0.5
        r = 3.23 - 0.08 * (z - 7.72)
        rod(
            polar(r - 0.04 * l, a, 21.27),
            polar(r + 0.04 * l, a, 21.27 - l),
            rng.uniform(0.016, 0.052),
            "b5ab98",
            4,
            0.011,
        )
    part("Entrance porch")
    box((0, -3.33, 7.18), (2.21, 1.48, 2.98), chalk)
    box((0, -4.09, 7.02), (1.53, 0.12, 2.61), WHITE)
    box((0, -4.167, 6.98), (1.29, 0.086, 2.48), DECK)
    for x in [-0.29, 0.29]:
        for z in [6.45, 7.55]:
            box((x, -4.22, z), (0.48, 0.08, 0.89), "294e4a")
    box((-0.48, -4.29, 6.95), (0.17, 0.09, 0.04), "d7ae65")
    box((0, -3.54, 8.73), (2.58, 1.7, 0.2), INK, slope=0.17)
    box((0, -3.54, 8.84), (2.63, 1.75, 0.088), verdigris, slope=0.17)
    part("Gallery")
    pts = ring(0, 0, 22.79, 2.96, 32)
    rail(pts + [pts[0]], 1.05, 1.0, INK, 0.036)
    for z in [22.84, 23.84]:
        hoop((0, 0, z), (0, 0, 1), 2.96, 0.053, INK, 48, 5)
    turned(
        0,
        0,
        [
            (22.77, 1.83, INK),
            (22.94, 1.89, BLACK),
            (23.64, 1.81, scarlet),
            (23.81, 1.89, BLACK),
            (23.9, 1.85, DECK),
        ],
        48,
    )
    part("Lantern and copper dome")
    for j in range(16):
        a = j * tau / 16
        post(*polar(1.78, a, 23.8), 25.92, 0.065, INK, 6)
        rod(polar(1.78, a, 23.89), polar(1.78, a + tau / 16, 25.93), 0.024, STEEL, 5)
        rb(1.78, a, 23.97, 0.18, 0.18, 0.18, STEEL)
    for z in [23.91, 24.89, 25.91]:
        hoop((0, 0, z), (0, 0, 1), 1.79, 0.054, INK, 32, 5)
    turned(
        0,
        0,
        [
            (25.89, 1.84, INK),
            (26, 2.03, INK),
            (26.16, 2.02, "294c46"),
            (26.24, 1.76, verdigris),
            (26.64, 1.42, "336259"),
            (26.96, 0.94, verdigris),
            (27.17, 0.22, "5e8a75"),
            (27.42, 0.2, DECK),
            (27.58, 0.04, "ceb576"),
        ],
        48,
    )
    for i in range(16):
        a = i * tau / 16
        for z, r, h, w in [
            (26.24, 1.76, 26.64, 1.42),
            (26.64, 1.42, 26.96, 0.94),
            (26.96, 0.94, 27.17, 0.22),
        ]:
            line(polar(r, a, z), polar(w, a, h), 0.028, "73a393")
    post(0, 0, 27.45, 28.19, 0.025, INK, 6)
    # Split carriage. A reflective blue shutter gives a dark phase between flashes.
    part(spin)
    for z in [24.03, 25.68]:
        post(0, 0, z, z + 0.12, 1.42, "a07b42", 32)
    for s in [-1, 1]:
        box((0, s * 0.65, 24.92), (2.28, 0.18, 1.52), INK)
        for i in range(16):
            rb(0.99, (i / 15 - 0.5) * 1.46 + pi / 2 * s, 24.89, 0.14, 0.09, 1.44, "30505e")
    part(lamp)
    for s in (-1, 1):
        rod((s * 0.18, 0, 24.91), (s * 1.34, 0, 24.91), 0.66, "f0aa48", 32, 0.71)
        for k in range(8):
            hoop((s * (1.34 + 0.028 * k), 0, 24.91), (1, 0, 0), 0.69 - 0.084 * k, 0.045, "ffeab0", 28, 5)


def cottage():
    part("Keeper cottage")
    x, y = 8.58, 1.0
    box((x, y, 4.89), (7.98, 5.19, 1.61), granite)
    box((x, y, 7.21), (7.66, 4.92, 3.09), chalk)
    for s in [-1, 1]:
        # Gable ends and vertical weatherboards
        a = x + s * 3.83
        face(((a, y - s * 2.46, 8.746), (a, y + s * 2.46, 8.746), (a, y, 10.89)), WHITE)
        for i in range(28):
            b = i * 0.17 - 2.3
            h = 5.16 - abs(b) * 0.86
            box(
                (a + s * 0.016, y + b, 5.72 + h * 0.5),
                (0.046, 0.132, h),
                tint(chalk, rng.uniform(0.86, 1.08)),
            )
        for j in range(44):
            box(
                (x + j * 0.172 - 3.7, y + s * 2.473, 7.21),
                (0.139, 0.039, 3.04),
                tint(chalk, rng.uniform(0.86, 1.08)),
            )
        for t in [-1, 1]:
            box((a, y + t * 2.45, 7.21), (0.184, 0.166, 3.13), WHITE)
        # Multi-light sash windows, red shutters, pale timber frames
        for j in [-1, 0, 1]:
            if s == -1 and j == 0:
                continue
            u = x + 2.31 * j

            def trim(dx, z, dim, depth, c, s=s, u=u):
                box((u + dx, y + s * (2.46 + depth), z), dim, c)

            trim(0, 7.35, (1.45, 0.126, 1.73), 0.061, brick)
            trim(0, 7.35, (1.26, 0.11, 1.57), 0.119, WHITE)
            trim(0, 7.35, (1.11, 0.07, 1.42), 0.166, GLASS[(j + s) % 4])
            trim(0, 7.35, (0.089, 0.064, 1.43), 0.217, WHITE)
            for d in [-0.24, 0.24]:
                trim(0, 7.35 + d, (1.12, 0.067, 0.052), 0.219, WHITE)
            trim(0, 6.49, (1.56, 0.32, 0.091), 0.125, WHITE)
        box((a + s * 0.056, y, 9.21), (0.15, 1.12, 1.24), brick)
        box((a + s * 0.12, y, 9.21), (0.119, 0.92, 1.08), WHITE)
        box((a + s * 0.185, y, 9.21), (0.064, 0.81, 0.97), GLASS[2])
        box((a + s * 0.235, y, 9.21), (0.061, 0.06, 1), WHITE)
        box((a + s * 0.235, y, 9.21), (0.061, 0.86, 0.06), WHITE)
    part("Clay pantiles and rainwater goods")
    for s in [-1, 1]:
        slope = -s * atan(0.865)
        box((x, y + s * 1.405, 9.697), (8.29, 3.75, 0.18), brick, slope=slope)
        for i in range(14):
            d = (i + 0.5) * 0.202
            box(
                (x, y + s * d, 11.02 - 0.865 * d),
                (8.29, 0.276, 0.066),
                tint(roof, rng.uniform(0.77, 1.05)),
                slope=slope,
            )
        for i in range(42):
            u = x + (i - 20.5) * 0.198
            rod(
                (u, y, 11.065),
                (u, y + s * 2.84, 8.603),
                0.055,
                tint("c55638", rng.uniform(0.71, 1.07)),
                6,
            )
        for t in [-1, 1]:
            box((x + t * 4.143, y + s * 1.405, 9.697), (0.09, 3.8, 0.25), WHITE, slope=slope)
        rod((x - 4.12, y + s * 2.82, 8.431), (x + 4.12, y + s * 2.82, 8.431), 0.083, DARK, 8)
        down = x + s * 3.66
        post(down, y + s * 2.61, 5.76, 8.18, 0.068, STEEL)
        rod((down, y + s * 2.61, 8.18), (down, y + s * 2.82, 8.431), 0.068, STEEL)
    rod((x - 4.2, y, 11.05), (x + 4.2, y, 11.05), 0.109, RED)
    box((x + 2.0, y + 0.49, 11.0), (0.7, 0.66, 2.17), brick)
    for i in range(7):
        box((x + 2.0, y + 0.49, 11.03 + i * 0.141), (0.714, 0.674, 0.027), "c67152")
    box((x + 2.0, y + 0.49, 12.13), (0.87, 0.83, 0.169), DARK)
    post(x + 2.0, y + 0.49, 12.2, 12.41, 0.179, INK)
    part("Red cottage door")
    box((x, -1.55, 6.92), (1.58, 0.24, 2.54), WHITE)
    box((x, -1.73, 6.87), (1.23, 0.16, 2.39), scarlet)
    box((x, -1.822, 7.51), (0.94, 0.053, 0.77), WHITE)
    box((x, -1.86, 7.51), (0.82, 0.04, 0.61), GLASS[1])
    for s in [-1, 1]:
        box((x + s * 0.241, -1.84, 6.39), (0.39, 0.078, 1.11), brick)
        post(x + s * 0.78, -2.21, 5.56, 8.25, 0.071, WHITE)
    box((x, -1.94, 8.27), (2.02, 1.27, 0.15), RED, slope=0.28)
    for i in range(3):
        box((x, -1.85 - i * 0.43, 5.59 - i * 0.135), (1.96, 0.53, 0.216), "9a9789")
    for i in range(12):
        box(
            (8.52 - 0.625 * i, -3.41 - 0.09 * i, 5.344),
            (0.604, 1.03, 0.351),
            tint("9e947e", rng.uniform(0.8, 1.1)),
            0.131,
        )


def landing():
    part("Steps to landing")
    # 24 steps at 17.5 cm rise. The foot reaches the harbour apron.
    for i in range(24):
        z = 5.69 - i * 0.175
        y = -4.68 - i * 0.501
        box((0, y, z - 0.529), (2.28, 0.509, 1.06), tint("8f8b7d", rng.uniform(0.83, 1.06)))
        box((0, y - 0.175, z + 0.009), (2.26, 0.153, 0.054), "b3ad96")
    for s in [-1, 1]:
        rail([(s * 1.038, -4.57, 5.69), (s * 1.038, -16.54, 1.49)], 0.97, 1.46, DARK, 0.047)
    part("Pilot stage")
    box((0, -17.98, 0.158), (5.2, 3.07, 2.51), granite)
    for i in range(21):
        box((0, -16.533 - i * 0.145, 1.442), (5.4, 0.137, 0.1), tint("887458", rng.uniform(0.71, 1.18)))
    for s in [-1, 1]:
        rail([(s * 2.52, -19.41, 1.46), (s * 2.52, -16.6, 1.46), (s * 1.04, -16.6, 1.46)], c=STEEL)
        hoop((s * 2.6, -18.1, 2.01), (1, 0, 0), 0.33, 0.1, ORANGE, 20, 6, True)
        for d in [0.97, 2.26]:
            post(s * d, -19.63, -2, 1.85, 0.18, INK)
            post(s * d, -19.63, 1.7, 1.86, 0.19, WHITE)
            hoop((s * d, -19.89, 0.69), (0, 1, 0), 0.36, 0.112, BLACK, 20)
    ladder(0, -19.61, -1.1, 1.91, 0.66, STEEL)


def equipment():
    # Low storm fence, split to leave a cart route to the landing.
    part("Windbreak and aerial")
    for start, count in [((-9.3, -3.6), 9), ((4.4, 6.05), 7)]:
        previous = None
        for i in range(count):
            x = start[0] + i * 0.95
            y = start[1] - 0.42 * i if start[0] < 0 else start[1] - 0.1 * i
            z = shore(x, y)
            post(x, y, z - 0.44, z + 0.98, 0.078, "796b58", 6)
            if previous is not None:
                for h in [0.46, 0.82]:
                    line((x, y, z + h), (previous[0], previous[1], previous[2] + h), 0.056, "9a8d73")
            previous = (x, y, z)
    # Wire dipole, porcelain insulators, side mast and short stays.
    x, y = 5.1, 4.2
    post(x, y, 5.19, 13.79, 0.068, STEEL, 8, 0.032)
    for z in [8.12, 10.45, 12.49, 13.6]:
        post(x, y, z, z + 0.14, 0.081, INK, 8)
    rod((x - 0.75, y, 13.23), (x + 0.75, y, 13.23), 0.042, STEEL)
    for s in [-1, 1]:
        post(x + s * 0.7, y, 12.94, 13.55, 0.024, INK, 6)
        post(x + s * 0.7, y, 13.18, 13.31, 0.069, SALT, 8)
    for u, v in [(2, 5.64), (7.95, 5.28), (4.8, 1.0)]:
        line((x, y, 10.47), (u, v, 5.36), 0.014, DARK)
    part("Water butt and fuel stores")
    x, y = 11.35, 4.48
    box((x, y, 5.24), (1.6, 1.63, 0.65), granite)
    turned(
        x,
        y,
        [
            (5.5, 0.62, BLACK),
            (5.72, 0.69, DECK),
            (6.78, 0.69, "40726b"),
            (6.94, 0.7, DECK),
            (7, 0.48, BLACK),
            (7.03, 0.13, STEEL),
        ],
        24,
    )
    for z in [5.71, 6.21, 6.74]:
        hoop((x, y, z), (0, 0, 1), 0.68, 0.039, STEEL, 24, 5)
    line((12.24, 3.61, 7.16), (x, y, 7.16), 0.071, DARK)
    line((x, y, 7.16), (x, y, 7), 0.071, DARK)
    for i in range(3):
        u = 7.81 + i * 0.73
        box((u, 4.18, 5.31), (0.74, 0.83, 0.45), granite)
        turned(
            u,
            4.18,
            [(5.53, 0.27, DARK), (5.59, 0.31, "5b5340"), (6.34, 0.31, "635b43"), (6.39, 0.32, INK)],
            16,
        )
        for z in [5.62, 5.91, 6.21]:
            hoop((u, 4.18, z), (0, 0, 1), 0.31, 0.022, "b16c3f", 16, 4)
        post(u + 0.13, 4.18, 6.35, 6.45, 0.058, STEEL)
    part("Mooring gear")
    for s in [-1, 1]:
        box((s * 1.83, -18.92, 1.55), (0.62, 0.34, 0.093), INK)
        for z in [1.57, 1.79]:
            post(s * 1.83, -18.92, z, z + 0.08, 0.13, DARK)
        post(s * 1.83, -18.92, 1.6, 1.82, 0.096, INK)
        for i in range(3):
            hoop((s * 1.83, -18.92, 1.61 + i * 0.051), (0, 0, 1), 0.137, 0.028, "a49068", 16, 4)
    for i in range(6):
        hoop(
            (-1.77, -17.86, 1.542 + i * 0.042), (0, 0, 1), 0.384 + 0.024 * sin(i), 0.031, "968062", 20, 5
        )
    box((1.93, -17.12, 1.87), (0.89, 0.66, 0.77), ORANGE)
    box((1.93, -17.12, 2.29), (0.94, 0.7, 0.12), "ba492a")
    for s in [-1, 1]:
        box((1.93 + 0.34 * s, -17.463, 2.17), (0.084, 0.062, 0.171), STEEL)
    box((1.93, -17.467, 1.92), (0.33, 0.046, 0.122), WHITE)


def export():
    pieces = load()
    bake(pieces)
    scene = bpy.context.scene
    scene.render.fps = 24
    scene.frame_end = 240
    optic = pieces[(lamp, "Enamel")]
    m = optic.data.materials[0].copy()
    optic.data.materials[0] = m
    m.name = "Fresnel amber"
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Emission Color"].default_value = (1.0, 0.73, 0.32, 1.0)
    bsdf.inputs["Emission Strength"].default_value = 1.5
    for name in [lamp, spin]:
        o = pieces[(name, "Enamel")]
        for f in (0, 240):
            o.rotation_euler.z = f * tau / 240
            o.keyframe_insert(data_path="rotation_euler", frame=f)
        for curve in o.animation_data.action.fcurves:
            for pt in curve.keyframe_points:
                pt.interpolation = "LINEAR"
    scene.frame_set(0)
    for area in getattr(bpy.context.screen, 'areas', ()):
        if area.type == "VIEW_3D":
            sp = area.spaces.active
            sp.shading.color_type = "VERTEX"
            sp.overlay.show_overlays = False
            sp.region_3d.view_rotation = V((0.55, 1, -0.4)).to_track_quat("-Z", "Y")
            sp.region_3d.view_location = V((0, 0, 10))
            sp.region_3d.view_distance = 59
    print("Triangles", sum(len(p.vertices) - 2 for obj in pieces.values() for p in obj.data.polygons))
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT / "lyra.blend"), compress=True)
    for tag in ["Glazing", "Enamel"]:
        batch = [obj for (name, mat), obj in pieces.items() if tag == mat and name not in (lamp, spin)]
        if len(batch) < 2:
            continue
        bpy.ops.object.select_all(action="DESELECT")
        for obj in batch:
            obj.select_set(True)
        bpy.context.view_layer.objects.active = batch[0]
        bpy.ops.object.join()
        batch[0].name = "Lyra • " + tag
    bpy.ops.export_scene.gltf(
        filepath=str(OUT / "lyra.glb"),
        export_format="GLB",
        export_yup=True,
        export_animations=True,
        export_force_sampling=True,
        export_frame_range=True,
        export_animation_mode="ACTIVE_ACTIONS",
        export_nla_strips_merged_animation_name="Lyra • Fl (2)",
        export_vertex_color="MATERIAL",
    )


if __name__ == "__main__":
    island()
    light()
    cottage()
    landing()
    equipment()
    export()
