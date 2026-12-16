"""Cold shelf geology. Run blender -b -t 4 -P models/shelf/ridges.py [-- render]."""

import itertools
import random
import sys
from math import cos, sin, tau
from pathlib import Path

import bmesh
import bpy
import numpy as np
from mathutils import Vector as V
from mathutils import noise
from mathutils.bvhtree import BVHTree

OUT = Path(__file__).resolve().parents[2] / "results" / "shelf"
OUT.mkdir(parents=True, exist_ok=True)
u = random.uniform


def clamp(x):
    return min(1, max(0, x))


def block(x, y, z, rx, ry, height, n, rings, angle=0, slab=False):
    """Fractured perimeter, chipped on the bedding planes."""
    base = len(points)
    shape = []
    for i in range(n):
        a = (i + u(-0.17, 0.17)) * tau / n
        r = u(0.88, 1.11)
        if slab:
            r /= (cos(a) ** 4 + sin(a) ** 4) ** 0.25
        shape.append((rx * r * cos(a), ry * r * sin(a)))
    dx, dy = (u(-0.15, 0.15), u(-0.19, 0.19)) if slab else (u(-0.19, 0.30), u(-0.23, 0.23))
    drift = u(0.035, 0.135)
    tint = u(0.72, 1.19)
    # Keep the geology independent from local variations in surface decoration.
    gr = random.Random(int(1e6 * x))
    fault = gr.randrange(1, 3) if slab else (1 if gr.random() < 0.55 or len(rings) == 5 else 4)
    vein = gr.random() < 0.72
    for j, (h, radius, value) in enumerate(rings):
        for i, (sx, sy) in enumerate(shape):
            k = radius * u(0.91, 1.075)
            px = x + k * (sx * cos(angle) - sy * sin(angle))
            py = y + k * (sy * cos(angle) + sx * sin(angle))
            pz = z + height * h
            if slab:
                pz += 0.193 * px - 0.08 * py + 0.078 * sin(2.9 * px + py) + u(-0.026, 0.026)
                px -= 0.22 * h
            else:
                px += pz * drift
                py += pz * 0.05
                pz += clamp(h * 4) * (sx * dx + sy * dy) + u(-0.063, 0.063) * min(1, height)
            points.append((px, py, pz))
            tone.append(value * tint)
    # Cut through the interior of selected fracture planes with calcite inclusions.
    for j in range(1, len(rings)):
        start = base + (j - 1) * n
        sections = [start]
        if j - 1 == fault and vein:
            phase = gr.uniform(0, tau)
            fractions = [
                0.49 + 0.23 * sin(tau * i / n + phase) + gr.uniform(-0.08, 0.08) for i in range(n)
            ]
            widths = [gr.uniform(0.006, 0.028) for i in range(n)]
            for t in (-1, 0, 1):
                sections.append(len(points))
                for i in range(n):
                    v = V(points[start + i])
                    step = V(points[start + i + n]) - v
                    f = fractions[i] + t * min(0.093, widths[i] / step.length)
                    p = v + step * f
                    p.xy = p.xy.lerp(V((x, y)), gr.uniform(-0.022, 0.011)) if not t else p.xy
                    points.append(tuple(p))
                    contrast = clamp(0.42 + sin(i * tau / n - phase) + gr.uniform(-0.21, 0.24))
                    tone.append((0.69 + contrast * 2.63 if t == 0 else gr.uniform(0.45, 0.94)) * tint)
        sections.append(start + n)
        for lo, hi in itertools.pairwise(sections):
            for i in range(n):
                k = (i + 1) % n
                faces.append((lo + i, lo + k, hi + k, hi + i))
    faces.append(tuple(reversed(range(base, base + n))))
    faces.append(tuple(range(base + n * (len(rings) - 1), base + n * len(rings))))


def cobble(x, y, r):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=2 if r > 0.13 else 1, radius=1)
    bm.verts.index_update()
    base = len(points)
    ry, rz = u(0.53, 1), u(0.38, 0.94)
    angle = u(-2, 2)
    light = u(0.7, 1.55)
    for v in bm.verts:
        a, b, c = v.co
        scale = r * u(0.84, 1.15)
        points.append(
            (
                x + scale * (cos(angle) * a - sin(angle) * b * ry),
                y + scale * (sin(angle) * a + cos(angle) * b * ry),
                r * 0.14 + scale * rz * (c + 0.25 * a),
            )
        )
        tone.append(light)
    faces.extend(tuple(base + v.index for v in f.verts) for f in bm.faces)
    bm.free()


def columns():
    for row, line in enumerate(
        [
            [1.1, 2.9, 4.3, 2.1, 3.7, 1.45],
            [2.9, 5.7, 7.8, 5.9, 4.8, 3.25, 1.2],
            [1.1, 4.45, 6.7, 4.35, 3.2, 1.45],
            [0.76, 1.6, 3.25, 2.3, 1.0, 0.53],
        ]
    ):
        for i, h in enumerate(line):
            x = (i - (len(line) - 1) / 2) * 1.35 + u(-0.14, 0.14)
            y = (row - 1.5) * 1.14 + u(-0.2, 0.2)
            r = u(0.69, 0.92)
            rings = [(0, 1.24, 0.59), (0.13, 1.09, 0.84)]
            if h > 1.8:
                k = u(0.38, 0.66)
                rings += [(k - 0.043, 1, 0.99), (k, 0.89, 0.55), (k + 0.039, 1.02, 1.03)]
            rings += [(0.88, 0.98, 0.94), (0.975, 0.92, 1.14), (1, 0.65, 1.02)]
            block(x, y, -0.59, r, r * 1.02, h + 0.59, random.randint(6, 9), rings, u(-0.43, 0.41))
    for _ in range(32):
        a = u(0, tau)
        cobble(4.45 * cos(a), 2.58 * sin(a), u(0.1, 0.56))


def ledge():
    for i, (z, h, width, y, depth) in enumerate(
        [
            (-1, 1.69, 2.78, 0.19, 1.53),
            (0.39, 0.48, 2.41, 0.26, 1.29),
            (0.65, 0.64, 2.27, 0.21, 1.02),
            (1.13, 0.32, 2.53, 0.14, 1.15),
            (1.32, 0.69, 2.86, -0.25, 1.54),
            (1.83, 0.32, 2.75, -0.29, 1.57),
            (2.01, 0.45, 2.24, -0.21, 1.34),
            (2.3, 0.29, 1.76, -0.12, 1.18),
        ]
    ):
        joint = 0.41 + 0.22 * sin(i * 0.65)
        for offset, f in [(-1 + joint, joint), (joint, 1 - joint)]:
            block(
                offset * width,
                y,
                z,
                f * width + 0.13,
                depth,
                h,
                19,
                [(0, 0.86, 0.46), (0.18, 0.98, 0.8), (0.59, 1, 1), (0.91, 0.97, 1.11), (1, 0.79, 0.89)],
                -0.12,
                True,
            )
    for _ in range(23):
        a = u(0, tau)
        cobble(2.64 * cos(a), 1.46 * sin(a), u(0.1, 0.48))


def shingle():
    for x, y, r in [
        (-0.44, 0.16, 0.59),
        (0.24, 0.25, 0.43),
        (0.7, 0.11, 0.25),
        (-0.85, -0.24, 0.25),
        (0.9, -0.21, 0.28),
    ]:
        cobble(x, y, r)
    for _ in range(71):
        a = u(0, tau)
        d = u(0.45, 1.5)
        cobble(d * cos(a), 0.68 * d * sin(a), u(0.04, 0.22) * (1.42 - 0.41 * d))


def encrust(name):
    """Scatter groups of acorn barnacles where the rock has an exposed face."""
    tree = BVHTree.FromPolygons(points, faces)
    rng = random.Random(220)
    scale = {"columns": 0.081, "ledge": 0.055, "shingle": 0.021}[name]
    count = {"columns": 8, "ledge": 8, "shingle": 12}[name]
    seeds = list(points)
    placed = []
    for _ in range(180):
        p = V(rng.choice(seeds))
        if p.z < 1.8 * scale or any((p - q).length < scale * 8 for q in placed):
            continue
        d = V((p.x * 0.58, p.y * 1.5, rng.uniform(0.18, 1.8))).normalized()
        center, n, _, _ = tree.ray_cast(p + d * 4, -d, 5)
        if center is None or center.z < scale * 1.5 or n.dot(d) < 0.36:
            continue
        placed.append(center)
        bitangent = n.orthogonal().normalized()
        tangent = n.cross(bitangent)
        for j in range(6):
            a = j * tau / 5
            offset = (cos(a) * bitangent + sin(a) * tangent) * scale * (2 if j else 0)
            pos, w, _, _ = tree.ray_cast(center + offset + n * (4 * scale), -n, 6 * scale)
            if not pos or w.dot(n) < 0.43:
                continue
            x = w.orthogonal().normalized()
            y = w.cross(x)
            r = scale * rng.uniform(0.5, 1.15)
            k = len(points)
            for radius, h, t in [(1, -0.31, -0.33), (0.60, 0.74, -0.77), (0.39, 0.67, -0.13)]:
                for i in range(5):
                    b = i * tau / 5
                    points.append(tuple(pos + r * (radius * (x * cos(b) + y * sin(b)) + w * h)))
                    tone.append(t)
            faces.append(tuple(reversed(range(k, k + 5))))
            for start in (k, k + 5):
                for i in range(5):
                    b = start + (i + 1) % 5
                    faces.append((start + i, b, b + 5, start + i + 5))
            faces.append(tuple(range(k + 10, k + 15)))
        if len(placed) >= count:
            break


def paint(mesh):
    # Hemispherical visibility bakes the crevices into the stone albedo.
    tree = BVHTree.FromPolygons(points, faces)
    rays = [V((cos(i * 2.4), sin(i * 2.4), (i - 14) / 10)).normalized() for i in range(30)]
    colors = mesh.color_attributes.new(name="Minerals", type="FLOAT_COLOR", domain="POINT")
    for v in mesh.vertices:
        p, n = v.co, v.normal
        free, total = 0, 0
        for d in rays:
            weight = n.dot(d)
            if weight <= 0:
                continue
            total += weight
            dist = tree.ray_cast(p + n * 0.006, d, 1.6)[3]
            free += weight * (1 if dist is None else clamp(dist / 1.6))
        ao = (0.29 + 0.71 * free / total) * (0.48 + 0.52 * clamp(p.z * 4 + 0.18))
        w = noise.noise(p * 1.8)
        c = V((0.085, 0.117, 0.129))
        c = c.lerp(V((0.28, 0.125, 0.062)), clamp(1.8 * w - 0.39))
        c = c.lerp(V((0.192, 0.106, 0.17)), clamp(-1.85 * w - 0.46))
        c = c.lerp(V((0.21, 0.248, 0.16)), clamp(n.z * 0.77 + noise.noise(p * 3) - 0.27))
        chalk = abs(sin(5 * (p.z - 0.19 * p.x + 0.08 * p.y) + 0.39 * w))
        c = c.lerp(V((0.47, 0.44, 0.359)), 0.62 * clamp(1 - chalk * 8))
        if tone[v.index] < 0:
            c = V((0.76, 0.68, 0.51))
        colors.data[v.index].color = (
            *[clamp(1.52 * a * abs(tone[v.index]) * ao * u(0.9, 1.1)) for a in c],
            1,
        )
    uv = mesh.uv_layers.new(name="Grain")
    for f in mesh.polygons:
        axis = max(range(3), key=lambda i: abs(f.normal[i]))
        for li in f.loop_indices:
            p = mesh.vertices[mesh.loops[li].vertex_index].co
            uv.data[li].uv = (p[(axis + 1) % 3] / 1.9, p[(axis + 2) % 3] / 1.9)


def aggregate():
    """Periodic spectral noise keeps the mineral grain seamless when repeated."""
    n = 384
    rng = np.random.default_rng(134)
    x, y = np.meshgrid(np.fft.fftfreq(n) * n, np.fft.fftfreq(n) * n)

    def field(stretch):
        spectrum = np.fft.fft2(rng.normal(size=(n, n)))
        values = np.fft.ifft2(spectrum * (12 + x * x + (y * stretch) ** 2) ** (-0.66)).real
        return values / values.std()

    stone = field(0.68)
    vein = field(0.21)
    flecks = rng.normal(size=(n, n))
    cracks = np.exp(-(((vein + 0.63) / 0.087) ** 2)) * np.clip(stone + 0.6, 0, 1)
    grit = 0.815 + 0.086 * stone + 0.043 * vein + 0.064 * flecks - 0.246 * cracks
    patina = 0.14 * np.clip(field(1.15) - 1.0, 0, 1)
    rgba = np.stack([grit, grit - 0.51 * patina, grit - patina, np.ones_like(grit)], axis=2)
    image = bpy.data.images.new("Granular basalt", width=n, height=n, alpha=False)
    image.pixels.foreach_set(np.clip(rgba, 0, 1).astype(np.float32).ravel())
    image.pack()
    return image


def build(name, make, span):
    global points, faces, tone
    points, faces, tone = [], [], []
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version = 0
    random.seed(192)
    make()
    encrust(name)
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(points, [], faces)
    mesh.update()
    mesh.shade_smooth()
    mesh.set_sharp_from_angle(angle=0.67)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    paint(mesh)
    mat = bpy.data.materials.new("Shelf stone")
    mat.use_nodes = True
    mat.use_backface_culling = True
    tree = mat.node_tree
    pbr = tree.nodes["Principled BSDF"]
    pbr.inputs["Roughness"].default_value = 0.89
    attr = tree.nodes.new("ShaderNodeVertexColor")
    attr.layer_name = "Minerals"
    tex = tree.nodes.new("ShaderNodeTexImage")
    tex.image = aggregate()
    mix = tree.nodes.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    mix.blend_type = "MULTIPLY"
    mix.inputs[0].default_value = 1
    tex.location = (-780, 190)
    attr.location = (-780, -160)
    mix.location = (-415, 190)
    tree.links.new(tex.outputs["Color"], mix.inputs[6])
    tree.links.new(attr.outputs["Color"], mix.inputs[7])
    tree.links.new(mix.outputs[2], pbr.inputs["Base Color"])
    mesh.materials.append(mat)
    bpy.context.view_layer.update()
    print(name, tuple(obj.dimensions), max(p[2] for p in points), len(mesh.loop_triangles))
    bpy.ops.export_scene.gltf(
        filepath=str(OUT / (name + ".glb")),
        export_vertex_color="ACTIVE",
        export_image_format="JPEG",
        export_jpeg_quality=89,
    )
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT / (name + ".blend")), compress=True)
    if "render" in sys.argv:
        scene = bpy.context.scene
        scene.render.engine = "CYCLES"
        scene.cycles.samples = 10
        scene.cycles.use_denoising = False
        scene.render.resolution_x, scene.render.resolution_y = 780, 608
        scene.world = bpy.data.worlds.new("Blue")
        scene.world.color = (0.29, 0.42, 0.54)
        bpy.ops.mesh.primitive_plane_add(size=100)
        bpy.ops.object.light_add(type="SUN", rotation=(0.48, -0.56, 0.4))
        bpy.context.object.data.energy = 3.2
        aim = V((0, 0, max(p[2] for p in points) * 0.43))
        bpy.ops.object.camera_add(location=aim + V((0.62, -1.4, 0.59)) * span)
        scene.camera = bpy.context.object
        scene.camera.rotation_euler = (aim - scene.camera.location).to_track_quat("-Z", "Y").to_euler()
        scene.camera.data.lens = 48
        scene.render.filepath = "/tmp/ridges-" + name + ".png"
        bpy.ops.render.render(write_still=True)


build("columns", columns, 13)
build("ledge", ledge, 6.9)
build("shingle", shingle, 3.2)
