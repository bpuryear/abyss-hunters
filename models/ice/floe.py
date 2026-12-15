"""Rafted pack ice. blender -b -t 2 -P models/ice/floe.py [-- render]"""

import random
import sys
from math import ceil, cos, exp, sin, tau
from pathlib import Path

import bpy
from mathutils import Euler, noise
from mathutils import Vector as V
from mathutils.bvhtree import BVHTree

OUT = Path(__file__).resolve().parents[2] / "results" / "ice"
OUT.mkdir(parents=True, exist_ok=True)
random.seed(4021)
noise.seed_set(4021)
u = random.uniform
verts, faces, paint = [], [], []
deep = V((0.045, 0.18, 0.23))
blue = V((0.093, 0.438, 0.527))
foam = V((0.51, 0.79, 0.85))
snow = V((0.865, 0.936, 1.0))


def clamp(a):
    return min(1.0, max(0.0, a))


def cell(site, sites, border):
    """Clip drift-ice plates along shared fracture lines."""
    for other in sites:
        if site == other:
            continue
        d = other - site
        mid = (site + other) / 2
        clipped = []
        for p, q in zip(border, border[1:] + border[:1]):
            a, b = (p - mid).dot(d), (q - mid).dot(d)
            if a < 0:
                clipped.append(p)
            if (a < 0) != (b < 0):
                clipped.append(p.lerp(q, a / (a - b)))
        border = clipped
    return [p for i, p in enumerate(border) if (p - border[i - 1]).length > 0.09]


def build_plate(center, points, levels, rotation):
    """Each level supplies height, radial shrinkage and scattering colour."""
    n = len(points)
    tone = u(0.87, 1.04)
    first = len(verts)
    for j, (height, radius, color, variation, heave) in enumerate(levels):
        for i, point in enumerate(points):
            k = radius + u(-variation, variation)
            p = V((k * point.x, k * point.y, height + u(-heave, heave)))
            verts.append(rotation @ p + center)
            paint.append(color * (tone * u(0.9, 1.06)))
            if j:
                a, b = first + (j - 1) * n + i, first + (j - 1) * n + (i + 1) % n
                faces.append((a, b, b + n, a + n))
    # Use centre fans so dented rims stay broken even on wide, flat slabs.
    for ring, sign in [(first, -1), (len(verts) - n, 1)]:
        pivot = len(verts)
        verts.append(center + rotation @ V((0, 0, levels[-1 if sign == 1 else 0][0])))
        paint.append(paint[ring])
        for i in range(n):
            faces.append((ring + i, ring + (i + sign) % n, pivot))


def field():
    edge = [
        V(p)
        for p in [
            (-8, -4),
            (-6.3, -8.3),
            (-1.3, -12.3),
            (3, -12),
            (6.9, -8),
            (8.1, -2),
            (7.6, 3),
            (5.1, 8.5),
            (0.5, 11.9),
            (-5.4, 10),
            (-8, 5),
        ]
    ]
    sites = [
        V(p)
        for p in [
            (-6, -6),
            (-4, -9),
            (-1, -11),
            (3, -9),
            (5, -7),
            (0, -6),
            (-5, -2),
            (2.8, -3),
            (6.6, -4),
            (7, -1),
            (-0.6, 0),
            (-6, 3),
            (4.2, 2),
            (6, 5),
            (-1.5, 5),
            (-5.5, 7),
            (-3, 9.8),
            (2, 9),
        ]
    ]
    for site in sites:
        poly = cell(site, sites, edge)
        c = sum(poly, V((0, 0))) / len(poly)
        points = []
        for a, b in zip(poly, poly[1:] + poly[:1]):
            steps = ceil((b - a).length / 0.53)
            for i in range(steps):
                p = a.lerp(b, i / steps)
                p += V((noise.noise(V((*p, 0)) * 1.3), noise.noise(V((*p, 9)) * 1.3))) * 0.20
                points.append((p - c) * u(0.915, 0.98))
        # Shear opens a lead on the west flank while the east plates overlap.
        if site.x < -4 and 0 < site.y < 5:
            c += V((-0.67, 1.06))
            for p in points:
                p.y -= p.x * 0.19
        if site.x > 4 and site.y < 0:
            c.y += -0.6 if site.y > -2 else -0.23
        top = u(0.35, 0.66)
        keel = u(1.6, 3.1)
        levels = [
            (-keel, 0.73, deep, 0.14, 0.21),
            (-0.68, 1.01, blue, 0.073, 0.16),
            (-0.08, 0.98, blue * 0.72, 0.038, 0.072),
            (top - 0.19, 1.0, blue.lerp(foam, u(0.02, 0.35)), 0.022, 0.033),
            (top - 0.12, 1.0, foam * 0.87, 0.019, 0.028),
            (top - 0.061, 0.976, snow, 0.014, 0.025),
            (top, 0.943, snow, 0.032, 0.027),
            (top + 0.029, 0.75, snow, 0.07, 0.043),
            (top + 0.054, 0.44, snow, 0.09, 0.05),
        ]
        build_plate(
            V((*c, 0)), points, levels, Euler((u(-0.048, 0.048), u(-0.066, 0.066), 0)).to_matrix()
        )


def chip(x, y, z, rx, ry, h, angle, roll, pitch, detail=True):
    n = random.randint(6, 9) if detail else 5
    points = []
    for i in range(n):
        a = (i + u(-0.24, 0.24)) * tau / n
        r = u(0.76, 1.18) / (cos(a) ** 6 + sin(a) ** 6) ** (1 / 6)
        points.append(V((rx * r * cos(a), ry * r * sin(a))))
    tint = blue.lerp(foam, u(0.02, 0.67))
    if detail:
        levels = [
            (-h, 0.81, blue, 0.13, 0.09 * h),
            (-0.68 * h, 0.98, tint, 0.047, 0.10 * h),
            (0.16 * h, 1, tint, 0.064, 0.12 * h),
            (0.67 * h, 0.98, tint.lerp(foam, 0.36), 0.045, 0.098 * h),
            (0.87 * h, 0.94, snow, 0.048, 0.075 * h),
            (h, 0.72, snow, 0.13, 0.09 * h),
        ]
    else:
        levels = [
            (-h, 0.84, blue, 0.14, 0.13 * h),
            (0.45 * h, 1, tint, 0.06, 0.14 * h),
            (h, 0.8, snow, 0.1, 0.16 * h),
        ]
    build_plate(V((x, y, z)), points, levels, Euler((roll, pitch, angle)).to_matrix())


def ridge():
    # Rafted sheets overlap at the seam. Opposing thrusts expose blocky blue faces.
    for y, x, rx, ry, angle, pitch, z in [
        (-8.7, -1.8, 2, 1.35, 0.22, -0.22, 0.36),
        (-5.2, -3.15, 2.7, 2.3, -0.34, -0.29, 0.57),
        (-2, -2.42, 3, 1.83, -0.23, -0.43, 0.68),
        (1, -1.3, 3.15, 1.92, -0.49, -0.40, 0.72),
        (4.7, 0.66, 2.5, 1.5, -0.16, -0.28, 0.46),
        (7.4, 1.7, 1.65, 1.5, 0.42, -0.19, 0.31),
        (-6, 1.5, 1.5, 1.72, 0.12, 0.33, 0.52),
        (-2.6, 1.45, 2.15, 1.74, 0.09, 0.52, 0.55),
        (1.4, 2.83, 2.84, 1.72, -0.33, 0.19, 0.52),
        (4.64, 3.29, 2, 1.84, -0.5, 0.27, 0.53),
    ]:
        chip(x, y, z, rx, ry, 0.35, angle, 0.032, pitch)
    for i in range(73):
        y = u(-9.5, 9)
        f = 0.36 + 0.64 * exp(-(((y + 0.65) / 5.2) ** 2))
        x = 0.29 * y + 0.51 * sin(y * 0.87) + u(-1.16, 1.16)
        r = u(0.39, 1.35) * f
        chip(
            x,
            y,
            f * u(0.55, 1.09),
            r * 1.42,
            r * 0.86,
            r * u(0.23, 0.46),
            u(-1.1, 0.81),
            u(-0.5, 0.51),
            random.choice((-1, 1)) * u(0.22, 1.36),
        )
        if i % 2 == 0:
            chip(x, y, -2, 2 * r, r, r, u(-1, 1), u(-1, 1), u(-1, 1), False)
    tree = BVHTree.FromPolygons(verts, faces)
    for i in range(104):
        y = u(-9.5, 9)
        x = 0.29 * y + u(-2.1, 2.1)
        r = u(0.13, 0.39)
        # Embed the rubble in its parent sheet, including on the tilted ridges.
        z = surface(tree, x, y)
        sink = u(0.15, 0.31)
        chip(x, y, z - sink * r, r, r * 0.7, r * 0.49, u(-2, 2), u(-1, 1), u(-1, 1), False)


def surface(tree, x, y):
    loc, _, _, _ = tree.ray_cast(V((x, y, 5)), V((0, 0, -1)))
    return max(0, loc.z) if loc else 0


def spall():
    # Clumps of fractured rubble along leads, with long tails of windblown snow.
    tree = BVHTree.FromPolygons(verts, faces)
    for _ in range(42):
        x = random.choice((-1, 1)) * u(2.45, 8.5)
        y = u(-9.5, 9.5)
        z = surface(tree, x, y)
        if z < 0.1 or z > 0.79:
            continue
        for _ in range(random.randint(3, 8)):
            a, b = x + u(-0.42, 0.42), y + u(-0.64, 0.64)
            r = u(0.064, 0.31)
            chip(
                a,
                b,
                surface(tree, a, b) - r * 0.16,
                r,
                r * 0.66,
                r * 0.48,
                u(-2, 2),
                u(-0.48, 0.48),
                u(-0.5, 0.5),
                False,
            )
    for _ in range(120):
        x, y = u(-8, 8), u(-11, 11)
        z = surface(tree, x, y)
        if z < 0.125 or z > 0.68:
            continue
        r = u(0.18, 0.78)
        a = u(-0.81, -0.47)
        if any(
            abs(surface(tree, x + i * r * cos(a), y + i * r * sin(a)) - z) > 0.047 for i in (-1, 1)
        ):
            continue
        first = len(paint)
        chip(x, y, z - 0.028, r, r * u(0.16, 0.37), 0.064, a, 0, 0, False)
        paint[first:] = [snow * u(0.94, 1.07) for _ in range(first, len(paint))]


def brash():
    for i in range(39):
        a = i * tau / 39 + u(-0.07, 0.07)
        x, y = 8.14 * cos(a), 11.61 * sin(a)
        r = u(0.45, 1.38)
        chip(
            x,
            y,
            -0.23,
            r,
            r * u(0.56, 1.41),
            r * 0.57,
            a + u(-1, 1),
            u(-0.26, 0.26),
            u(-0.32, 0.32),
        )
        for _ in range(random.randint(3, 9)):
            r = u(0.09, 0.48)
            chip(
                x + u(-1.69, 1.69),
                y + u(-2, 2),
                -0.14 * r,
                r,
                r * u(0.43, 0.97),
                r * u(0.27, 0.58),
                u(-3, 3),
                u(-0.39, 0.39),
                u(-0.42, 0.42),
                False,
            )


def finish(mesh):
    mesh.shade_smooth()
    mesh.set_sharp_from_angle(angle=0.75)
    uv = mesh.uv_layers.new(name="Ice")
    for f in mesh.polygons:
        a = max(range(3), key=lambda i: abs(f.normal[i]))
        for i in f.loop_indices:
            p = verts[mesh.loops[i].vertex_index]
            uv.data[i].uv = (p[(a + 1) % 3] / 2, p[(a + 2) % 3] / 2)
    # Short-range occlusion for the overhangs and deep fissures.
    tree = BVHTree.FromPolygons(verts, faces)
    colors = mesh.color_attributes.new(name="Scatter", type="FLOAT_COLOR", domain="POINT")
    rays = []
    for i in range(48):
        z = (i + 0.5) / 24 - 1
        r = (1 - z * z) ** 0.5
        rays.append(V((r * cos(2.4 * i), r * sin(2.4 * i), z)))
    for v in mesh.vertices:
        n, p = v.normal, v.co
        shade = 0
        for ray in rays:
            w = ray.dot(n)
            if w <= 0:
                continue
            d = tree.ray_cast(p + 0.018 * n, ray, 1.35)[3]
            if d is not None:
                shade += w * (1 - d / 1.35)
        ao = clamp(shade / 12)
        tint = paint[v.index]
        # Wind exposes streaks of compacted blue ice between drifts.
        grain = V((p.x - 0.63 * p.y, 4 * (p.y + 0.63 * p.x), 2 * p.z))
        scour = clamp((noise.noise(grain * 0.53) + noise.noise(p * 0.76) * 0.69 - 0.04) * 0.84)
        tint = tint.lerp(blue, scour * 0.42 * clamp(n.z) * clamp(1.2 - p.z))
        colors.data[v.index].color = (
            *[clamp(a * (1 - b * ao)) for a, b in zip(tint, (0.78, 0.63, 0.51))],
            1,
        )
    mat = bpy.data.materials.new("Snow and blue ice")
    mat.use_nodes = True
    mat.use_backface_culling = True
    tree = mat.node_tree
    pbr = tree.nodes["Principled BSDF"]
    pbr.inputs["Roughness"].default_value = 0.61
    attr = tree.nodes.new("ShaderNodeVertexColor")
    attr.layer_name = "Scatter"
    attr.location = (-420, 180)
    tree.links.new(attr.outputs[0], pbr.inputs["Base Color"])
    mesh.materials.append(mat)


def render():
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 10
    scene.cycles.use_denoising = False
    scene.world = bpy.data.worlds.new("Sky")
    scene.world.color = (0.43, 0.53, 0.64)
    bpy.ops.mesh.primitive_plane_add(size=500)
    sea = bpy.data.materials.new("Sea")
    sea.diffuse_color = (0.011, 0.064, 0.094, 1)
    bpy.context.object.data.materials.append(sea)
    bpy.ops.object.light_add(type="SUN", rotation=(0.83, -0.6, 1.6))
    bpy.context.object.data.energy = 3.6
    bpy.ops.object.camera_add()
    scene.camera = cam = bpy.context.object
    for name, pos, h in [("low", (34, -20, 5.2), 420), ("high", (-29, -16, 27), 842)]:
        scene.render.resolution_x, scene.render.resolution_y = 1120, h
        cam.location = pos
        cam.rotation_euler = (V((0, 0, 0.35)) - cam.location).to_track_quat("-Z", "Y").to_euler()
        cam.data.lens = 45
        scene.render.filepath = "/tmp/floe-" + name + ".png"
        bpy.ops.render.render(write_still=True)


bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
field()
ridge()
brash()
spall()
for _ in range(24):
    r = u(0.05, 0.28)
    chip(
        u(-8.3, -5.9),
        u(0.52, 1.82),
        -0.1 * r,
        r,
        r * 0.66,
        r * 0.46,
        u(-2, 2),
        u(-0.42, 0.42),
        u(-0.52, 0.52),
        False,
    )
mesh = bpy.data.meshes.new("Rafted ice")
mesh.from_pydata(verts, [], faces)
mesh.update()
obj = bpy.data.objects.new("Floe", mesh)
bpy.context.collection.objects.link(obj)
bpy.context.view_layer.objects.active = obj
obj.select_set(True)
finish(mesh)
bpy.context.view_layer.update()
print(tuple(obj.dimensions), len(mesh.loop_triangles))
bpy.ops.export_scene.gltf(filepath=str(OUT / "floe.glb"), export_vertex_color="ACTIVE")
bpy.ops.wm.save_as_mainfile(filepath=str(OUT / "floe.blend"), compress=True)
if "render" in sys.argv:
    render()
