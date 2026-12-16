"""Build the Asteria research sub. Run blender -b -t 4 -P models/shelf/asteria.py"""

import json
import struct
from itertools import pairwise
from math import cos, pi, sin, tau
from pathlib import Path

import bmesh
import bpy
from mathutils import Vector as V
from mathutils.bvhtree import BVHTree

out = Path(__file__).resolve().parents[2] / "results/shelf"
out.mkdir(exist_ok=True, parents=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
scene = bpy.context.scene
scene.unit_settings.system = "METRIC"
X, Y, Z = V((1, 0, 0)), V((0, 1, 0)), V((0, 0, 1))
blue, navy, edge, ivory, safety = "1756a1", "143656", "3282be", "f7f1d9", "ff6b19"
steel, iron, black, silver, brass = "8299a0", "374452", "142231", "c9d5ce", "dea453"
lens, lit = "082637", "fffad7"
sections = {}
rotor_centers = {}


def section(name):
    global verts, faces, info
    verts, faces, info = sections.setdefault(name, ([], [], []))


def face(indices, paint, smooth=False):
    faces.append(indices)
    info.append((paint, smooth))


def loop(points):
    i = len(verts)
    verts.extend(points)
    return list(range(i, len(verts)))


def bridge(a, b, paint, smooth=False):
    for j in range(len(a)):
        face([a[j - 1], a[j], b[j], b[j - 1]], paint, smooth)


def lathe(p, d, profile, paint, n=20, cap=True):
    d = V(d).normalized()
    u = d.orthogonal().normalized()
    v = d.cross(u)
    rays = [u * cos(i * tau / n) + v * sin(i * tau / n) for i in range(n)]
    prev = []
    for i, (h, r) in enumerate(profile):
        ring = loop(V(p) + d * h + ray * r for ray in rays)
        if i:
            bridge(prev, ring, paint if isinstance(paint, str) else paint[i - 1], True)
        elif cap:
            face(ring[::-1], paint if isinstance(paint, str) else paint[0])
        prev = ring
    if cap:
        face(ring, paint if isinstance(paint, str) else paint[-1])


def rod(p, q, r, paint, n=8):
    d = V(q) - V(p)
    lathe(p, d, [(0, r), (d.length, r)], paint, n)


def rail(points, r, paint, n=8):
    points = list(map(V, points))
    tangents = [(b - a).normalized() for a, b in pairwise(points)]
    u = tangents[0].orthogonal().normalized()
    a = []
    for i, p in enumerate(points):
        tangent = (tangents[max(0, i - 1)] + tangents[min(i, len(tangents) - 1)]).normalized()
        v = tangent.cross(u).normalized()
        u = v.cross(tangent)
        b = loop(p + r * (u * cos(j * tau / n) + v * sin(j * tau / n)) for j in range(n))
        if i:
            bridge(a, b, paint, True)
        else:
            face(b[::-1], paint)
        a = b
    face(b, paint)


def box(p, size, paint, bevel=0, axis=Z):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts:
        v.co = V(tuple(a * b for a, b in zip(v.co, size)))
    if bevel:
        bm.normal_update()
        bmesh.ops.bevel(
            bm,
            geom=list(bm.edges) + list(bm.verts),
            offset=bevel,
            profile=0.5,
            segments=4 if bevel > 0.05 else 1,
            affect="EDGES",
        )
    bm.verts.index_update()
    q = Z.rotation_difference(V(axis).normalized())
    idx = loop(V(p) + q @ v.co for v in bm.verts)
    for f in bm.faces:
        face([idx[v.index] for v in f.verts], paint)
    bm.free()


section("01 • Crew sphere and crown")
c = V((0, 1.18, 0.03))
angles = sorted([i * pi / 24 - pi / 2 for i in range(1, 24)] + [-0.34, -0.24, 0.39, 0.45, 0.58])
lathe(
    c,
    Z,
    [(1.01 * sin(a), 1.01 * cos(a)) for a in angles],
    [
        navy
        if a < -0.34
        else blue
        if a < -0.24
        else ivory
        if a < 0.39
        else blue
        if a < 0.45
        else safety
        if a < 0.58
        else blue
        for a in angles[:-1]
    ],
    48,
)
# Seal the lower pole
lathe(c, Z, [(-1.01, 0.014), (-1.0, 0.15)], navy, 24)
lathe(
    c,
    Z,
    [
        (0.86, 0.52),
        (0.94, 0.52),
        (0.965, 0.49),
        (0.97, 0.455),
        (1.04, 0.455),
        (1.06, 0.43),
        (1.075, 0.39),
        (1.085, 0.38),
    ],
    [navy, steel, iron, safety, ivory, navy, edge],
    32,
)
box((0, 1.18, 1.12), (0.57, 0.08, 0.08), iron, 0.015)
for s in (-1, 1):
    box((s * 0.42, 1.18, 1.02), (0.15, 0.20, 0.13), steel, 0.025)
    rail(
        [(s * 0.30, 1.05, 1.06), (s * 0.30, 1.05, 1.18), (s * 0.30, 1.31, 1.18), (s * 0.30, 1.31, 1.06)],
        0.017,
        brass,
    )
section("02 • Observation ports")
for s in (-1, 0, 1):
    d = V((s * 0.88, 0.475 if s else 1, 0.03)).normalized()
    u = d.cross(Z).normalized()
    v = u.cross(d)
    r = 0.33 if s else 0.463
    lathe(
        c,
        d,
        [
            (0.88, r),
            (0.979, r),
            (1.01, 0.96 * r),
            (1.037, 0.94 * r),
            (1.07, 0.92 * r),
            (1.07, 0.76 * r),
            (1.05, 0.735 * r),
            (1.05, 0.68 * r),
            (1.075, 0.51 * r),
            (1.105, 0.28 * r),
            (1.11925, 0.09 * r),
        ],
        [navy, iron, steel, silver, steel, brass, black, lens, lens, lens],
        32,
    )
    for i in range(12):
        p = c + d * 1.068 + r * 0.842 * (u * cos(i * tau / 12) + v * sin(i * tau / 12))
        rod(p, p + d * 0.014, 0.017, iron, 6)
    for j in (0, 1):
        t = [0.49 + i * 0.105 + 0.98 * j for i in range(7 - j * 4)]
        rail([c + d * 1.086 + r * 0.525 * (u * sin(a) + v * cos(a)) for a in t], 0.006, "69abbb", 5)
for s, side in [(-1, "Port"), (1, "Starboard")]:
    section("03 • " + side + " landing skid")
    x = 0.75 * s
    rail(
        [(x, -2.05, -1.04), (x, -1.87, -1.18), (x, 1.79, -1.18), (x, 2.06, -1.08), (x, 2.21, -0.91)],
        0.08,
        steel,
    )
    box((x, -0.04, -1.251), (0.20, 3.66, 0.055), iron, 0.012)
    for y in (-1.5, 0.01, 1.51):
        box((x, y, -1.13), (0.204, 0.24, 0.125), brass, 0.014)
        rod((x, y, -1.1), (s * 0.66, y, -0.57), 0.065, iron)
    for y, k in [(-1.47, 1), (1.48, -1)]:
        rod((x, y, -1.09), (x, y + k * 0.61, -0.665), 0.04, silver)
    for y in (-1.5, 0.01, 1.51):
        rod((x, y, -1.128), (s * 0.867, y, -1.128), 0.035, iron, 6)
    for y in [-0.62, 0.7]:
        box((x, y, -1.183), (0.17, 0.16, 0.126), safety, 0.024)
    section("04 • Lamp yokes")
    # Unpressurised instrumentation bay on the forward cradle.
    box((s * 0.465, 1.52, -0.824), (0.284, 0.41, 0.142), steel, 0.03)
    for j in range(4):
        box((s * 0.465, 1.729, -0.873 + 0.03 * j), (0.185, 0.014, 0.014), black)
    p = V((s * 0.71, 2.04, -0.37))
    lathe(
        p,
        Y,
        [
            (-0.38, 0.08),
            (-0.31, 0.141),
            (-0.14, 0.141),
            (-0.126, 0.157),
            (-0.064, 0.157),
            (-0.029, 0.15),
            (-0.029, 0.12),
            (0, 0.1),
        ],
        [iron, blue, black, safety, steel, iron, lit],
        20,
    )
    for i in range(5):
        rod(p - Y * (0.30 - i * 0.032), p - Y * (0.29 - i * 0.032), 0.149, iron, 16)
    rod(p - Y * 0.214 - Z * 0.085, (x, 1.93, -1.12), 0.039, steel)
    rail(
        [
            p - Y * 0.32,
            (s * 0.89, 1.62, -0.51),
            (s * 0.93, 1.42, -0.58),
            (s * 0.96, 0.68, -0.49),
            (s * 0.79, 0.16, -0.39),
        ],
        0.019,
        black,
    )
section("05 • Saddle and flotation")
box((0, -0.06, -0.693), (1.62, 3.46, 0.225), navy, 0.08)
for y in (-1.5, 0.01, 1.51):
    box((0, y, -0.812), (1.67, 0.12, 0.106), steel, 0.018)
box((0, -0.77, 0.03), (1.54, 2.45, 1.23), iron, 0.22)
box((0, -0.84, 0.52), (1.50, 2.32, 0.78), blue, 0.165)
box((0, -1.985, 0.015), (0.70, 0.32, 1.28), ivory, 0.079)
box((0, -2.146, 0.19), (0.53, 0.028, 0.37), iron, 0.01)
for i in range(6):
    box((0, -2.165, 0.058 + i * 0.053), (0.465, 0.023, 0.018), steel)
for s in (-1, 1):
    # A scalloped rubber skirt and pipe runs separate the flotation and cabin.
    x = s * 0.815
    box((x, 0.302, 0.284), (0.373, 0.126, 0.762), navy, 0.052)
    for i in range(2):
        z = -0.065 + i * 0.112
        rail(
            [
                (s * 0.97, 0.29, z),
                (s * 1.038, 0.425, z),
                (s * 1.043, 0.558, z + 0.045),
                (s * 0.98, 0.73, z + 0.096),
                (s * 0.863, 0.854, z + 0.099),
            ],
            0.037,
            (iron, steel)[i],
        )
        rod((s * 1.038, 0.478, z + 0.019), (s * 1.041, 0.515, z + 0.031), 0.044, brass)
    rail(
        [
            (s * 0.89, 0.284, 0.496),
            (s * 0.953, 0.365, 0.498),
            (s * 0.958, 0.492, 0.50),
            (s * 0.925, 0.604, 0.508),
            (s * 0.819, 0.677, 0.536),
            (s * 0.718, 0.695, 0.551),
            (s * 0.581, 0.777, 0.584),
        ],
        0.021,
        iron,
    )
    rail(
        [
            (s * 0.74, 0.264, 0.505),
            (s * 0.777, 0.412, 0.543),
            (s * 0.748, 0.536, 0.603),
            (s * 0.65, 0.578, 0.652),
            (s * 0.587, 0.60, 0.669),
            (s * 0.501, 0.714, 0.664),
        ],
        0.015,
        brass,
    )
    # Tangent enamel survey star with a compass point on the sphere.
    d = V((s * 0.991, -0.134, 0.069)).normalized()
    u = Z.cross(d).normalized()
    v = d.cross(u)
    center = c + d * 1.016
    for j in range(4):
        q = u * cos(j * pi / 2) + v * sin(j * pi / 2)
        b = d.cross(q)
        a = center + q * 0.138
        face(loop([center, center + q * 0.041 - b * 0.041, a]), navy)
        face(loop([center, a, center + q * 0.041 + b * 0.041]), safety)
    lathe(center, d, [(0, 0.028), (0.007, 0.028)], brass, 12)

    for y, l, paint in [(-1.43, 0.57, edge), (-0.412, 1.43, blue)]:
        box((x, y, 0.303), (0.47, l, 0.90), paint, 0.108)
        box((s * 1.049, y, 0.149), (0.018, l - 0.21, 0.111), safety)
    box((x, -0.75, -0.27), (0.428, 1.85, 0.264), ivory, 0.08)
    box((s * 1.053, -1.433, 0.451), (0.02, 0.347, 0.32), navy)
    for y in (-1.48, -1.1, -0.418, 0.019):
        box((x, y, -0.269), (0.447, 0.069, 0.28), iron, 0.027)
        box((s * 1.04, y, -0.269), (0.015, 0.033, 0.117), silver)
    for y in (-1.005, 0.176):
        for z in (0.29, 0.586):
            rod((s * 1.041, y, z), (s * 1.06, y, z), 0.018, steel, 8)
    for j in range(5):
        box((s * 1.066, -1.433, 0.33 + 0.06 * j), (0.022, 0.32, 0.022), steel)
    rail(
        [
            (s * 0.574, -1.825, 0.64),
            (s * 0.574, -1.6, 1.005),
            (s * 0.574, -1.48, 1.04),
            (s * 0.574, 0.03, 1.04),
            (s * 0.574, 0.26, 0.70),
        ],
        0.028,
        silver,
    )
    rod((s * 0.574, -0.88, 0.84), (s * 0.574, -0.88, 1.04), 0.023, steel)
    rail(
        [(x, 1.62, -0.62), (s * 1.11, 1.245, -0.49), (s * 1.11, -1.52, -0.49), (x, -1.74, -0.423)], 0.043, steel
    )
    for y in (-1, -0.33, 0.04):
        rod((x, y, -0.68), (s * 1.11, y, -0.49), 0.032, iron)
    # Electrical looms turn down into the aft ducts.
    for offset in (0, 0.065):
        rail(
            [
                (s * (0.589 + offset), -1.76, 0.683),
                (s * (0.589 + offset), -1.847, 0.915),
                (s * (0.589 + offset), -1.989, 0.821),
                (s * (0.589 + offset), -2.044, 0.685),
                (s * (0.58 + offset), -2.092, 0.498),
                (s * (0.58 + offset), -2.09, 0.361),
                (s * (0.635 + offset), -2.062, 0.256),
            ],
            0.023,
            black if offset else brass,
        )
    box((s * 0.614, -2.075, 0.502), (0.173, 0.111, 0.046), silver, 0.013)
    section("06 • Twin ducted propulsors")
    p = V((0.77 * s, -2.3, -0.12))
    lathe(
        p,
        Y,
        [
            (0.55, 0.373),
            (0.451, 0.437),
            (0.123, 0.437),
            (0.083, 0.443),
            (0.019, 0.443),
            (0.002, 0.428),
            (0.002, 0.378),
            (0.024, 0.366),
            (0.48, 0.332),
            (0.55, 0.373),
        ],
        [steel, blue, ivory, safety, silver, steel, iron, navy, iron],
        32,
        False,
    )
    lathe(
        p,
        Y,
        [(0.191, 0.108), (0.55, 0.129), (0.78, 0.126), (0.92, 0.076)],
        [steel, iron, edge],
        16,
    )
    for i in range(12):
        q = p + V((cos(i * tau / 12), 0, sin(i * tau / 12))) * 0.402
        rod(q, q + Y * 0.006, 0.011, iron, 6)
    # The spinner and seven blades turn together. Keep the motor and struts fixed.
    rotor = "AsteriaRotorPort" if s < 0 else "AsteriaRotorStarboard"
    rotor_centers[rotor] = p + 0.141 * Y
    section(rotor)
    lathe(p, Y, [(0.041, 0.039), (0.079, 0.091), (0.19, 0.108)], [brass, iron], 16)
    for i in range(7):
        a = i * tau / 7
        prev = []
        for j, r in enumerate((0.082, 0.199, 0.305, 0.337)):
            t = a + (0, 0.058, 0.271, 0.422)[j]
            u = V((sin(t), 0, cos(t)))
            v = Y.cross(u)
            w = (0.028, 0.056, 0.064, 0.036)[j]
            c0 = p + r * u + 0.141 * Y
            b = loop(
                c0 + v * k * w + Y * (k * 0.024 + h * 0.009) for k, h in [(1, -1), (1, 1), (-1, 1), (-1, -1)]
            )
            if j:
                bridge(prev, b, brass)
            else:
                face(b[::-1], brass)
            prev = b
        face(prev, brass)
    section("06 • Twin ducted propulsors")
    for i in range(4):
        a = (i + 0.5) * tau / 4
        rod(p + Y * 0.26, p + Y * 0.26 + V((sin(a), 0, cos(a))) * 0.375, 0.023, steel)
    section("05 • Saddle and flotation")
# Narrow hand-drawn stencil polygons in local baseline and cap-height coordinates
section("07 • Asteria enamel markings")
glyphs = {
    "A": [[(0, 0), (3, 10), (5, 10), (8, 0), (6, 0), (4, 7), (2, 0)], [(2, 2), (6, 2), (6, 4), (2, 4)]],
    "S": [[(0, 0), (0, 2), (6, 2), (6, 4), (0, 4), (0, 10), (8, 10), (8, 8), (2, 8), (2, 6), (8, 6), (8, 0)]],
    "T": [[(3, 0), (3, 8), (0, 8), (0, 10), (8, 10), (8, 8), (5, 8), (5, 0)]],
    "E": [[(0, 0), (0, 10), (8, 10), (8, 8), (2, 8), (2, 6), (7, 6), (7, 4), (2, 4), (2, 2), (8, 2), (8, 0)]],
    "R": [
        [(0, 0), (0, 10), (2, 10), (2, 0)],
        [
            (2, 10),
            (7, 10),
            (8, 9),
            (8, 5),
            (7, 4),
            (6, 4),
            (8, 0),
            (6, 0),
            (4, 4),
            (2, 4),
            (2, 6),
            (6, 6),
            (6, 8),
            (2, 8),
        ],
    ],
    "I": [[(2, 0), (2, 10), (5, 10), (5, 0)]],
}


def lettering(p, u, v, scale, paint):
    for i, char in enumerate("ASTERIA"):
        for poly in glyphs[char]:
            f = loop(V(p) + scale * (u * (i * 10 + x - 34 + 0.09 * z) + v * z) for x, z in poly)
            if sum(x * poly[j - 1][1] - y * poly[j - 1][0] for j, (x, y) in enumerate(poly)) > 0:
                f.reverse()
            face(f, paint)


for s in (-1, 1):
    lettering((s * 1.052, -0.417, 0.369), s * Y, Z, 0.0158, ivory)
lettering((0, -2.149, 0.445), X, Z, 0.0072, navy)
lettering((0, -1.19, 0.914), X, Y, 0.0078, ivory)
section("08 • Service deck")
for y in (-0.44, -1.69):
    lathe((0, y, 0.898), Z, [(0, 0.261), (0.026, 0.261), (0.04, 0.23), (0.05, 0.203)], [navy, steel, edge])
    box((0, y, 0.96), (0.239, 0.046, 0.036), iron, 0.009)
for s in (-1, 1):
    box((s * 0.373, -0.842, 0.91), (0.179, 1.21, 0.031), navy, 0.014)
    for j in range(14):
        box((s * 0.373, -1.367 + j * 0.08, 0.929), (0.166, 0.032, 0.015), steel)
lathe(
    (-0.312, -1.606, 0.88),
    Z,
    [(0, 0.096), (0.109, 0.096), (0.156, 0.055), (0.312, 0.055), (0.33, 0.083), (0.4, 0.083), (0.426, 0.062)],
    [steel, navy, iron, black, safety, ivory],
    14,
)

for s in (-1, 1):
    box((s * 0.836, -0.417, 0.757), (0.10, 1.18, 0.014), edge)
    for y in (-0.992, -0.635, -0.301, 0.151):
        box((s * 0.845, y, 0.768), (0.117, 0.068, 0.028), steel, 0.01)
        box((s * 0.845, y, 0.778), (0.054, 0.035, 0.019), iron)
    box((s * 0.85, -1.425, 0.758), (0.153, 0.241, 0.019), ivory, 0.006)
    for j in range(4):
        box((s * 0.85, -1.51 + j * 0.05, 0.77), (0.107, 0.021, 0.008), safety if not j else navy)
    for y in (-0.44, -1.69):
        for i in range(4):
            a = (i + 0.5) * pi / 4
            q = V((s * 0.23 * sin(a), y + 0.23 * cos(a), 0.931))
            rod(q, q + 0.016 * Z, 0.016, iron, 6)
    box((s * 0.203, -2.15, -0.388), (0.142, 0.058, 0.13), steel, 0.022)
    rod((s * 0.203, -2.157, -0.388), (s * 0.203, -2.187, -0.388), 0.056, iron, 12)
    rod((s * 0.203, -2.18, -0.388), (s * 0.203, -2.194, -0.388), 0.038, safety, 12)
box((0, -2.147, -0.161), (0.59, 0.022, 0.076), safety, 0.008)
# Telltale fins and lifting bail beside the hatch.
for y in (-0.18, -0.078, 0.024):
    box((0, y, 0.91), (0.323, 0.032, 0.026), edge)
rail(
    [
        (-0.21, 0.136, 0.88),
        (-0.21, 0.136, 1.025),
        (-0.145, 0.136, 1.1),
        (0.145, 0.136, 1.1),
        (0.21, 0.136, 1.025),
        (0.21, 0.136, 0.88),
    ],
    0.035,
    safety,
)


def rgb(color):
    return tuple((int(color[k : k + 2], 16) / 255) ** 2.2 for k in (0, 2, 4)) + (1,)


mats = []
for label, m, r in [
    ("Marine enamel", 0.12, 0.41),
    ("Steel and bronze", 0.52, 0.32),
    ("Acrylic", 0.29, 0.12),
    ("Work lights", 0.05, 0.23),
]:
    mat = bpy.data.materials.new(label)
    mat.use_nodes = True
    mat.use_backface_culling = True
    tree = mat.node_tree
    node = tree.nodes["Principled BSDF"]
    node.inputs["Metallic"].default_value = m
    node.inputs["Roughness"].default_value = r
    if label == "Work lights":
        node.inputs["Emission Color"].default_value = rgb(lit)
        node.inputs["Emission Strength"].default_value = 2
    color = tree.nodes.new("ShaderNodeVertexColor")
    color.layer_name = "Enamel"
    color.location = (-480, 220)
    tree.links.new(color.outputs["Color"], node.inputs["Base Color"])
    mats.append(mat)
# Bake contact occlusion into the enamel. The same small details read in the
# underwater renderer without needing a texture atlas or a screen-space pass.
all_verts, all_faces = [], []
for verts, faces, info in sections.values():
    offset = len(all_verts)
    all_faces.extend([[i + offset for i in f] for f in faces])
    all_verts.extend(verts)
bvh = BVHTree.FromPolygons(all_verts, all_faces)
rays = []
for i in range(34):
    z = (i + 0.5) / 17 - 1
    radius = (1 - z * z) ** 0.5
    rays.append(V((radius * sin(i * 2.4), radius * cos(i * 2.4), z)))


def enamel(color, p, n):
    base = rgb(color)
    if color in [lit, lens]:
        return base
    shade = 0
    origin = p + 0.004 * n
    for d in rays:
        weight = d.dot(n)
        if weight <= 0:
            continue
        distance = bvh.ray_cast(origin, d, 0.28)[3]
        if distance is not None:
            shade += weight * (1 - distance / 0.28)
    light = max(0.48, 1 - shade * 0.069)
    return tuple(c * light for c in base[:3]) + (1,)


for name, (verts, faces, info) in sections.items():
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.validate()
    for mat in mats:
        mesh.materials.append(mat)
    mesh.uv_layers.new(name="Panel projection")
    colors = mesh.color_attributes.new(name="Enamel", type="BYTE_COLOR", domain="CORNER")
    uv = mesh.uv_layers.active
    for poly, (_, smooth) in zip(mesh.polygons, info):
        poly.use_smooth = smooth
    mesh.update()
    normals = [corner.vector.copy() for corner in mesh.corner_normals]
    for poly, (paint, smooth) in zip(mesh.polygons, info):
        poly.material_index = (
            3 if paint == lit else 2 if paint == lens else 1 if paint in (steel, silver, brass, iron) else 0
        )
        axis = max(range(3), key=lambda k: abs(poly.normal[k]))
        for i in poly.loop_indices:
            p = verts[mesh.loops[i].vertex_index]
            uv.data[i].uv = (0.5 + p[(axis + 1) % 3] / 5, 0.5 + p[(axis + 2) % 3] / 5)
            colors.data[i].color = enamel(paint, p, normals[i])
    ob = bpy.data.objects.new(name, mesh)
    scene.collection.objects.link(ob)
    if name in rotor_centers:
        # Project UVs and sample contact lighting in the same frame as the hull,
        # then place the node origin at the rotor bearing for runtime animation.
        ob.location = rotor_centers[name]
        for vertex in mesh.vertices:
            vertex.co -= ob.location
        mesh.update()
    else:
        ob.select_set(True)
        bpy.context.view_layer.objects.active = ob
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type == "VIEW_3D":
            space = area.spaces.active
            space.shading.color_type = "VERTEX"
            space.overlay.show_overlays = False
            space.region_3d.view_distance = 7.3
            space.region_3d.view_rotation = V((5, 7, 3)).to_track_quat("Z", "Y")
bpy.ops.wm.save_as_mainfile(filepath=str(out / "asteria.blend"), compress=True)
bpy.ops.object.join()
bpy.context.object.name = "Asteria"
glb = out / "asteria.glb"
bpy.ops.export_scene.gltf(filepath=str(glb), export_vertex_color="ACTIVE", export_animations=False)
data = glb.read_bytes()
g = json.loads(data[20 : 20 + struct.unpack_from("<I", data, 12)[0]])
nodes = {node["name"]: node for node in g["nodes"]}
for name, pivot in rotor_centers.items():
    node = nodes[name]
    print(name, node)
    assert (V(node["translation"]) - V((pivot.x, pivot.z, -pivot.y))).length < 1e-5
    assert "rotation" not in node and "scale" not in node
    assert len(g["meshes"][node["mesh"]]["primitives"]) == 1
prims = [prim for mesh in g["meshes"] for prim in mesh["primitives"]]
triangles = sum(g["accessors"][p["indices"]]["count"] // 3 for p in prims)
print("draws", len(prims), "triangles", triangles)
assert len(prims) <= 8 and triangles <= 28000
bounds = [g["accessors"][p["attributes"]["POSITION"]] for p in prims]
assert abs(max(a["max"][2] for a in bounds) - 2.3) < 0.0001
assert abs(min(a["min"][2] for a in bounds) + 2.3) < 0.0001
for p in prims:
    assert {"COLOR_0", "NORMAL", "TEXCOORD_0", "POSITION"} <= p["attributes"].keys()
    a = g["accessors"][p["attributes"]["POSITION"]]
    print(a["min"], a["max"])
