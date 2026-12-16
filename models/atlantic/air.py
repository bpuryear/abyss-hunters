"""North Atlantic civil air services, 1987. From repository root:
blender -b -t 2 --python models/atlantic/air.py
Dimensions in metres. Blender +Y is nose. Paint uses sRGB swatches
converted to linear corner colour. Rotor speeds are for inspection.
Set AIR_PREVIEW=1 to render six verification views per aircraft in /tmp.
Kittiwake gear rests at Z -2.01 m. Puffin design waterline is Z -2.3 m.
"""

import itertools
import os
import sys
from math import copysign, cos, pi, radians, sin, sqrt
from pathlib import Path

import bpy
from mathutils import Matrix
from mathutils import Vector as V

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "modular"))
from finish import _unwrap

out = Path("results/atlantic").resolve()
out.mkdir(parents=True, exist_ok=True)
X, Y, Z = V((1, 0, 0)), V((0, 1, 0)), V((0, 0, 1))
white, cream, gray, black = "f6f4e7", "e2dfcd", "829099", "17212c"
metal, dark, rubber = "b8c0bc", "414b51", "222328"
orange, red, yellow = "ff5416", "c33121", "ffbd19"
blue, navy = "116aaa", "123660"
glass, shade, light = "193a4e", "102941", "31627a"
steel = {metal, dark, "656d72"}
windows = {glass, shade, light}
sides = (-1, 1)


def linear(h):
    def f(v):
        return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4

    return (*[f(int(h[i : i + 2], 16) / 255) for i in (0, 2, 4)], 1)


def begin():
    global batches, part, turns
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version = 0
    s = bpy.context.scene
    s.render.fps = 60
    s.frame_start = 0
    s.frame_end = 120
    s.world = bpy.data.worlds.new("Cloud cover")
    s.world.color = (0.07, 0.10, 0.14)
    part = "Airframe"
    batches = {}
    turns = {}


def geo(vertices, faces, c, smooth=False):
    role = "Glass" if c in windows else "Metal" if c in steel else "Paint"
    # Moving assemblies share one pivot and a single satin material.
    if part in turns:
        role = "Rotor"
    pts, polys, paint, smoothing = batches.setdefault((part, role), ([], [], [], []))
    n = len(pts)
    pts.extend(V(p) for p in vertices)
    polys.extend(tuple(n + i for i in f) for f in faces)
    paint.extend([linear(c)] * len(faces))
    smoothing.extend([smooth] * len(faces))


def finish(id):
    mats = {}
    tris = 0
    for (name, role), (pts, faces, colors, smooth) in batches.items():
        if role not in mats:
            m = mats[role] = bpy.data.materials.new(role)
            m.use_nodes = True
            m.use_backface_culling = True
            b = m.node_tree.nodes["Principled BSDF"]
            v = m.node_tree.nodes.new("ShaderNodeVertexColor")
            v.layer_name = "Livery"
            m.node_tree.links.new(v.outputs[0], b.inputs["Base Color"])
            b.inputs["Metallic"].default_value = {"Paint": 0.12, "Glass": 0.22, "Metal": 0.65, "Rotor": 0.29}[
                role
            ]
            b.inputs["Roughness"].default_value = {"Paint": 0.49, "Glass": 0.14, "Metal": 0.34, "Rotor": 0.43}[
                role
            ]
        mesh = bpy.data.meshes.new(name + " " + role)
        obj = bpy.data.objects.new(mesh.name, mesh)
        bpy.context.collection.objects.link(obj)
        pivot = turns[name][0] if name in turns else V()
        mesh.from_pydata([p - pivot for p in pts], [], faces)
        mesh.update()
        mesh.materials.append(mats[role])
        obj.location = pivot
        mesh.polygons.foreach_set("use_smooth", smooth)
        attr = mesh.color_attributes.new(name="Livery", type="FLOAT_COLOR", domain="CORNER")
        attr.data.foreach_set("color", [x for col, f in zip(colors, faces) for _ in f for x in col])
        _unwrap(mesh)
        mesh.update()
        tris += sum(len(f) - 2 for f in faces)
        if name in turns:
            _, axis, count = turns[name]
            for frame in [0, 120]:
                obj.rotation_euler[axis] = frame / 120 * 2 * pi * count
                obj.keyframe_insert(data_path="rotation_euler", frame=frame)
            action = obj.animation_data.action
            action.name = name + " • 2s"
            for curve in action.fcurves:
                for point in curve.keyframe_points:
                    point.interpolation = "LINEAR"
    if tris > 35000:
        raise ValueError(f"{id} exceeds aircraft geometry budget")
    print("TRIANGLES", id, tris)
    s = bpy.context.scene
    s.frame_set(0)
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type == "VIEW_3D":
                space = area.spaces.active
                space.shading.type = "MATERIAL"
                space.overlay.show_overlays = False
                space.region_3d.view_rotation = V((-16, -11, -5)).to_track_quat("-Z", "Y")
                space.region_3d.view_distance = 19
    bpy.ops.wm.save_as_mainfile(filepath=str(out / (id + ".blend")), compress=True)
    bpy.ops.export_scene.gltf(
        filepath=str(out / (id + ".glb")),
        export_format="GLB",
        export_yup=True,
        export_animations=True,
        export_force_sampling=True,
        export_frame_range=True,
        export_animation_mode="ACTIVE_ACTIONS",
        export_nla_strips_merged_animation_name=id.title() + " • spin",
        export_vertex_color="MATERIAL",
    )
    if os.getenv("AIR_PREVIEW"):
        s.render.engine = "BLENDER_WORKBENCH"
        s.display.shading.light = "STUDIO"
        s.display.shading.color_type = "VERTEX"
        s.display.shading.show_backface_culling = True
        s.display.shading.show_cavity = True
        s.display.shading.cavity_type = "BOTH"
        s.display.shading.background_type = "WORLD"
        s.display.render_aa = "5"
        bpy.ops.object.camera_add()
        s.camera = cam = bpy.context.object
        cam.data.type = "ORTHO"
        s.render.resolution_x = 1152
        s.render.resolution_y = 704
        s.render.resolution_percentage = 100
        for idx, dir in enumerate(
            [(18, 13, 6), (-19, -11, 4), (18, 0, 0), (0, 19, 4), (15, 0, 14), (10, 7, -10)]
        ):
            cam.data.ortho_scale = 24 if id == "kittiwake" else 29 if idx == 4 else 22
            cam.location = V(dir)
            cam.rotation_euler = (-V(dir)).to_track_quat("-Z", "Y").to_euler()
            s.render.filepath = f"/tmp/{id}-{idx}.png"
            bpy.ops.render.render(write_still=True)


def strip(rows, c, loop=True, cap=True, smooth=True):
    n = len(rows[0])
    faces = []
    for j in range(len(rows) - 1):
        for i in range(n if loop else n - 1):
            a, b = j * n + i, j * n + (i + 1) % n
            faces.append((a, b, b + n, a + n))
    geo([p for row in rows for p in row], faces, c, smooth)
    if cap:
        geo(rows[0], [tuple(reversed(range(n)))], c)
        geo(rows[-1], [tuple(range(n))], c)


def ellipse(t, e):
    return copysign(abs(sin(t)) ** e, sin(t)), copysign(abs(cos(t)) ** e, cos(t))


def loft(st, c, n=32, e=1, x=0):
    # Each section (y, centre z, radius x, radius z).
    rows = []
    for y, z, w, h in st:
        rows.append([V((x + w * u, y, z + h * v)) for u, v in (ellipse(2 * pi * i / n, e) for i in range(n))])
    strip(rows, c)


def skin(st, e, y, a, d=0.02):
    for p, q in itertools.pairwise(st):
        if p[0] - 0.0001 <= y <= q[0] + 0.0001:
            break
    mix = (y - p[0]) / (q[0] - p[0])
    z, w, h = [a + (b - a) * mix for a, b in zip(p[1:], q[1:])]
    u, v = ellipse(radians(a), e)
    return V((u * (w + d), y, z + v * (h + d)))


def sheet(st, e, side, y0, y1, a0, a1, c, d=0.02, skew=0):
    # Follow station edges and curvature to avoid hovering glazing.
    n = max(2, int((a1 - a0) / 5) + 1)
    cuts = sorted(set([y0, y1] + [p[0] for p in st if y0 < p[0] < y1]))
    rows = []
    for y in cuts:
        row = []
        for i in range(n + 1):
            t = i / n
            row.append(skin(st, e, y + skew * (t - 0.5), side * (a0 + t * (a1 - a0)), d))
        rows.append(row if side > 0 else row[::-1])
    strip(rows, c, False, False)


def basis(axis):
    w = V(axis).normalized()
    u = w.orthogonal().normalized()
    return u, u.cross(w).normalized()


def rod(a, b, r, c=metal, n=8, r2=None):
    a, b = V(a), V(b)
    u, v = basis(b - a)
    rays = [cos(i * 2 * pi / n) * u + sin(i * 2 * pi / n) * v for i in range(n)]
    # u cross v = -axis so increasing angle runs opposite to the loft convention.
    strip([[p + rad * ray for ray in reversed(rays)] for p, rad in [(a, r), (b, r if r2 is None else r2)]], c)


def box(pos, size, c):
    rows = []
    for y in sides:
        row = []
        for x, z in [(1, 1), (1, -1), (-1, -1), (-1, 1)]:
            p = V(tuple(k * v / 2 for k, v in zip((x, y, z), size)))
            row.append(V(pos) + p)
        rows.append(row)
    strip(rows, c, smooth=False)


def bulb(pos, size, c, n=12, k=8):
    x, y, z = pos
    w, l, h = size
    loft(
        [(y + l * sin(a), z, w * cos(a), h * cos(a)) for a in [1.53 * (2 * i / k - 1) for i in range(k + 1)]],
        c,
        n,
        1,
        x,
    )


def section(p, a, b, c, e=1, n=12):
    # A longitudinal profile, axis, half chord, thickness and sweep.
    rows = []
    for d, length, width, sweep in p:
        center = V(a[0]) + d * a[1] + sweep * b
        normal = a[1].cross(b)
        rows.append(
            [
                center + b * length * u + normal * width * v
                for u, v in (ellipse(2 * pi * i / n, e) for i in range(n))
            ]
        )
    strip([row[::-1] for row in rows], c)


def blade(origin, axis, direction, stations, c):
    # Span, forward sweep, chord, thickness, pitch and coning.
    side = axis.cross(direction)
    rows = []
    for r, offset, chord, thick, pitch, cone in stations:
        pos = origin + direction * r + side * offset + axis * cone
        u = side * cos(pitch) + axis * sin(pitch)
        v = axis * cos(pitch) - side * sin(pitch)
        rows.append(
            [
                pos + u * x * chord + v * z * thick
                for x, z in [
                    (0.5, 0),
                    (0.38, 0.42),
                    (0.05, 0.52),
                    (-0.5, 0.05),
                    (-0.5, -0.08),
                    (0.08, -0.44),
                    (0.38, -0.35),
                ]
            ]
        )
    strip(rows, c)


def glazing(st, e, s, y, dy, top, bottom, tint=glass, skew=0):
    sheet(st, e, s, y - dy * 0.5, y + dy * 0.5, top, bottom, black, 0.032, skew)
    sheet(st, e, s, y - dy * 0.5 + 0.037, y + dy * 0.5 - 0.037, top + 1.8, bottom - 1.8, tint, 0.046, skew)
    sheet(
        st,
        e,
        s,
        y - dy * 0.5 + 0.042,
        y + dy * 0.5 - 0.042,
        top + 2,
        bottom - (bottom - top) * 0.76,
        light,
        0.057,
        skew,
    )


def spin(name, pos, axis, cycles, blades, stations, tip, phase=0.18):
    global part
    part = name
    turns[name] = (pos, axis, cycles)
    ax = (X, Y, Z)[axis]
    u = Z if axis != 2 else Y
    rad = stations[-1][0]
    hub = rad * (0.047 if rad > 5 else 0.125)
    rod(pos - ax * hub * 0.37, pos + ax * hub * 0.26, hub, dark, 16)
    rod(pos + ax * hub * 0.25, pos + ax * hub * 0.4, hub * 0.82, metal, 16, hub * 0.6)
    for i in range(blades):
        a = 2 * pi * i / blades + phase
        dr = Matrix.Rotation(a, 3, ax) @ u
        tang = ax.cross(dr)
        start = pos + dr * hub * 0.62
        end = pos + dr * stations[0][0]
        rod(start, end, hub * 0.28, metal)
        rod(end - dr * hub * 0.43, end + dr * hub * 0.28, hub * 0.33, dark)
        rod(start + ax * hub * 0.24, start + ax * hub * 0.42, hub * 0.135, metal)
        if rad > 5:
            rod(end - tang * 0.13, end + tang * 0.13, 0.074, gray)
            rod(end + ax * 0.1, end + tang * 0.3, 0.033, white)
            rod(pos - ax * 0.45 + dr * 0.45, end + tang * 0.3, 0.031, metal)
        blade(pos, ax, dr, stations[:-2], black)
        blade(pos, ax, dr, stations[-3:-1], tip)
        blade(pos, ax, dr, stations[-2:], black)
    part = "Airframe"


def mark(word, base, right, up, w, h, c, project=lambda p: p):
    chars = {
        "S": ["240402222000"],
        "A": ["0004142420", "0222"],
        "R": ["0004242202", "021220"],
        "7": ["042410"],
        "2": ["042422020020"],
        "L": ["040020"],
        "N": ["00042024"],
        "P": ["0004242202"],
        "F": ["000424", "0212"],
        "-": ["0222"],
    }
    for j, ch in enumerate(word):
        for path in chars[ch]:
            pp = [
                V(base) + right * w * (j * 1.42 + int(x) / 2) + up * h * int(z) / 4
                for x, z in zip(path[::2], path[1::2])
            ]
            for a, b in itertools.pairwise(pp):
                if (a - b).length < 1e-5:
                    continue
                offset = (a - b).normalized()
                edge = offset.cross(right.cross(up)).normalized() * 0.08 * w
                a = a + offset * w * 0.07
                b = b - offset * w * 0.07
                # Split long strokes so livery sits flush on curved skins.
                slices = max(1, int((b - a).length / 0.085))
                for i in range(slices):
                    p, q = a.lerp(b, i / slices), a.lerp(b, (i + 1) / slices)
                    geo([project(v) for v in [p - edge, q - edge, q + edge, p + edge]], [(0, 1, 2, 3)], c)


def gear(x, y, z, r):
    p = V((x, y, z))
    for t in sides:
        center = p + X * r * 0.3 * t
        rod(center - X * r * 0.255, center + X * r * 0.255, r, rubber, 20)
        rod(center - X * r * 0.27, center + X * r * 0.27, r * 0.57, gray, 18)
        rod(center - X * r * 0.29, center + X * r * 0.29, r * 0.34, white, 12)
        rod(center - X * r * 0.32, center + X * r * 0.32, r * 0.15, dark)
    rod(p, p + Z * 0.79, 0.079, metal)
    rod(p + Z * 0.29, p + Z * 0.79, 0.117, cream)


def kittiwake():
    begin()
    e = 0.73
    st = [
        (-10.2, 1.13, 0.08, 0.12),
        (-9.83, 1.13, 0.19, 0.25),
        (-8.9, 1.08, 0.27, 0.32),
        (-6.7, 0.94, 0.32, 0.38),
        (-5, 0.79, 0.39, 0.44),
        (-4, 0.67, 0.49, 0.53),
        (-3, 0.51, 0.78, 0.69),
        (-2.19, 0.22, 1.09, 1.01),
        (-1.4, 0.05, 1.26, 1.19),
        (-0.82, 0, 1.285, 1.24),
        (1.1, 0, 1.29, 1.24),
        (2.85, 0, 1.29, 1.24),
        (3.57, 0, 1.28, 1.24),
        (4.15, -0.03, 1.25, 1.185),
        (4.58, -0.08, 1.2, 1.1),
        (5, -0.17, 1.11, 0.98),
        (5.35, -0.29, 0.95, 0.82),
        (5.7, -0.39, 0.72, 0.66),
        (5.95, -0.46, 0.51, 0.48),
        (6.09, -0.48, 0.32, 0.33),
        (6.17, -0.5, 0.07, 0.11),
    ]
    loft(st, white, 44, e)
    for s in sides:
        sheet(st, e, s, -10.17, -6.67, 0, 180, orange, 0.009)
        sheet(st, e, s, -6.3, -5.9, 0, 180, orange, 0.009)
        sheet(st, e, s, -5.72, -5.53, 0, 180, orange, 0.009)
        sheet(st, e, s, -5.51, 5.9, 110, 178, orange, 0.012)
        sheet(st, e, s, -3.2, 4.3, 100, 106, red, 0.016)
        sheet(st, e, s, 3.14, 6.16, 0, 180, orange, 0.019)
        sheet(st, e, s, -1.92, 3.1, 8, 41, orange, 0.017)
        sheet(st, e, s, -2.12, 3.24, 98, 100.3, dark, 0.02)
        # Panoramic cockpit with defogging strip, twin nose panes and eyebrow glass.
        glazing(st, e, s, 4.94, 1.36, 3, 62, glass, -0.02)
        glazing(st, e, s, 4.793, 1.015, 65, 97, shade, -0.179)
        glazing(st, e, s, 5.71, 0.52, 68, 113, glass, -0.1)
        glazing(st, e, s, 3.68, 0.86, 47, 96, glass, 0.04)
        glazing(st, e, s, 3.71, 0.87, 9, 37, shade)
        for i, y in enumerate([-0.93, -0.14, 1.34, 2.48]):
            glazing(st, e, s, y, 0.55 if i != 2 else 0.73, 56, 85, shade if i % 2 else glass)
        # Twin sliding doors and door tracks.
        for y in [0.57, 2.06, 3.16]:
            for a, b in [(49, 68), (68, 92), (92, 117)]:
                rod(skin(st, e, y, s * a, 0.026), skin(st, e, y, s * b, 0.026), 0.012, gray, 6)
        for h, x in [(0.9, 1.04), (-0.70, 1.16)]:
            rod((s * x, -1.2, h), (s * x, 2.12, h), 0.029, dark)
        for y in [1.88, 3.32]:
            a = V((s * 1.312, y, 0.03))
            rod(a, a + Y * 0.163, 0.026, black)
        for y in [0.79, 1.83]:
            rod((s * 1.24, y, -0.78), (s * 1.57, y, -1.04), 0.034, dark)
        box((s * 1.54, 1.31, -1.055), (0.16, 1.21, 0.065), gray)
        box((s * 1.54, 1.31, -1.009), (0.13, 1.17, 0.03), yellow)
        # Twin turbines with rain lips, grille bars and paired hot nozzles.
        x = s * 0.68
        shell = [
            (-2.15, 1.34, 0.23, 0.23),
            (-1.82, 1.43, 0.39, 0.34),
            (-1.37, 1.48, 0.49, 0.42),
            (0.3, 1.51, 0.5, 0.46),
            (1.24, 1.51, 0.49, 0.43),
            (2.27, 1.46, 0.46, 0.43),
            (2.6, 1.44, 0.39, 0.39),
        ]
        loft(shell, orange, 24, 0.77, x)
        rod((x, 2.57, 1.44), (x, 2.69, 1.44), 0.369, metal, 20)
        rod((x, 2.68, 1.44), (x, 2.70, 1.44), 0.319, black, 20)
        for i in range(-3, 4):
            v = i * 0.08
            d = sqrt(0.315**2 - v**2)
            rod((x - d, 2.71, 1.44 + v), (x + d, 2.71, 1.44 + v), 0.011, gray, 5)
        rod((x, -1.8, 1.46), (s * 0.89, -2.47, 1.4), 0.3, dark, 20, 0.26)
        rod((s * 0.89, -2.46, 1.4), (s * 0.9, -2.51, 1.395), 0.262, metal, 20)
        rod((s * 0.9, -2.508, 1.395), (s * 0.91, -2.53, 1.39), 0.222, black, 20)
        for i in range(9):
            y = -1.28 + i * 0.09
            rod((s * 1.15, y, 1.31), (s * 1.175, y - 0.04, 1.59), 0.021, dark, 6)
        # Stub fairings around the fixed coastal landing gear.
        loft(
            [
                (-2.34, -0.47, 0.07, 0.05),
                (-1.62, -0.55, 0.29, 0.22),
                (-0.85, -0.59, 0.34, 0.3),
                (0.17, -0.6, 0.33, 0.3),
                (0.57, -0.6, 0.21, 0.23),
                (0.73, -0.6, 0.035, 0.05),
            ],
            orange,
            18,
            0.86,
            s * 1.52,
        )
        box((s * 1.24, -0.64, -0.56), (0.68, 1.39, 0.28), white)
        rod((s * 0.76, -0.77, -1.09), (s * 1.54, -0.45, -1.67), 0.077, metal)
        gear(s * 1.54, -0.45, -1.66, 0.35)
        bulb((s * 1.824, -0.43, -0.47), (0.068, 0.104, 0.06), red if s < 0 else "40d886")
        # Fin stripe and tailplane.
        section(
            [(0, 0.63, 0.087, 0), (1.44, 0.49, 0.065, -0.14), (1.97, 0.32, 0.045, -0.3)],
            (V((0, -8.67, 1.16)), s * X),
            Y,
            white,
        )
        section([(1.945, 0.33, 0.047, -0.3), (2.16, 0.29, 0.04, -0.34)], (V((0, -8.67, 1.16)), s * X), Y, orange)
        # Cabin registration and door stencil.
        mark("72", (s * 1.309, -0.50 - s * 0.28, -0.206), Y * s, Z, 0.235, 0.28, navy)
        mark("SAR", (s * 1.308, 1.31 - s * 0.51, -0.208), Y * s, Z, 0.26, 0.28, navy)
        # Windscreen wiper follows the compound curvature of the glazing.
        foot = skin(st, e, 5.657, s * 46, 0.059)
        hinge = skin(st, e, 5.45, s * 31, 0.099)
        rod(foot, hinge, 0.019, dark)
        for i in range(6):
            rod(
                skin(st, e, 5.45, s * (10 + 7 * i), 0.067),
                skin(st, e, 5.45, s * (17 + 7 * i), 0.067),
                0.017,
                black,
            )
        for y in (-7.26, -4.48, -3.689):
            sheet(st, e, s, y, y + 0.016, 16, 149, "b37d5d" if y < -7 else gray, 0.016)
        # Circular inspection ports, engine cowl seams, gear access panels.
        for y in (-1.32, -0.91, -0.50):
            p = V((s * 1.821, y, -0.571))
            rod(p, p + X * s * 0.04, 0.078, red, 10)
            rod(p + X * s * 0.035, p + X * s * 0.052, 0.045, dark, 10)
        for y in (-0.33, 1.37, 2.22):
            for i in range(-2, 9):
                arc = [skin(shell, 0.77, y, s * j * 12, 0.009) + X * s * 0.68 for j in (i, i + 1)]
                rod(*arc, 0.012, "c2491b", 6)
    # Two belly access doors.
    for y in (-0.4, 1.68):
        box((0, y, -1.261), (0.772, 1.017, 0.062), red)
        box((0, y, -1.298), (0.703, 0.95, 0.021), orange)
        for x in (-0.301, 0.301):
            rod((x, y - 0.281, -1.309), (x, y + 0.281, -1.309), 0.017, metal)

    bulb((0, 5.95, -0.61), (0.48, 0.37, 0.37), black, 22)
    gear(0, 4.17, -1.735, 0.275)
    bulb((0, 5.17, -1.116), (0.31, 0.34, 0.28), cream)
    rod((0, 5.4, -1.15), (0, 5.52, -1.15), 0.176, black, 16)
    rod((0, 5.51, -1.15), (0, 5.53, -1.15), 0.133, "ffeca5", 16)
    # Starboard winch.
    box((1.16, 1.84, 1.07), (1.16, 0.28, 0.18), white)
    rod((0.9, 1.19, 0.97), (1.65, 1.83, 1.12), 0.041, gray)
    rod((1.72, 1.57, 1.12), (1.72, 2.12, 1.12), 0.19, orange, 16)
    rod((1.73, 1.82, 1.06), (1.73, 1.82, 0.58), 0.012, black, 6)
    bulb((1.73, 1.82, 0.53), (0.066, 0.066, 0.102), yellow)
    # Mast, swashplate and drive spine.
    loft(
        [(-9.1, 1.33, 0.075, 0.073), (-5, 1.18, 0.12, 0.15), (-1.1, 1.38, 0.27, 0.24), (0.5, 1.52, 0.38, 0.42)],
        orange,
        14,
    )
    for z, r, h, c in [
        (1.23, 0.49, 0.52, gray),
        (1.68, 0.35, 0.34, dark),
        (1.95, 0.16, 0.56, metal),
        (2.09, 0.48, 0.075, dark),
        (2.17, 0.41, 0.065, metal),
    ]:
        rod((0, 0.57, z), (0, 0.57, z + h), r, c, 22)
    fin = V((0, -9.3, 0.92))
    section(
        [(-0.6, 0.14, 0.044, 0.23), (0, 0.77, 0.22, 0), (1.17, 0.58, 0.17, -0.67), (2.35, 0.4, 0.116, -1.09)],
        (fin, Z),
        Y,
        orange,
        1,
        16,
    )
    section([(2.34, 0.4, 0.115, -1.09), (2.58, 0.36, 0.096, -1.14)], (fin, Z), Y, white, 1, 16)
    bulb((0, -10.46, 3.53), (0.076, 0.105, 0.076), red)
    rod((-0.11, -10.17, 2.62), (0.54, -10.17, 2.62), 0.149, dark, 16)
    spin(
        "Main disc",
        V((0, 0.57, 2.53)),
        2,
        4,
        5,
        [
            (0.88, 0, 0.278, 0.07, 0.2, 0),
            (1.63, 0, 0.47, 0.064, 0.16, 0.025),
            (7.69, 0.0, 0.46, 0.047, 0.07, 0.22),
            (7.91, -0.02, 0.45, 0.046, 0.06, 0.23),
            (8.25, -0.114, 0.39, 0.045, 0.06, 0.255),
            (8.35, -0.154, 0.33, 0.04, 0.05, 0.263),
        ],
        yellow,
    )
    spin(
        "Tail disc",
        V((0.57, -10.17, 2.62)),
        0,
        -7,
        4,
        [
            (0.21, 0, 0.11, 0.032, 0.22, 0),
            (0.43, 0, 0.193, 0.039, 0.19, 0),
            (1.26, 0, 0.17, 0.023, 0.1, 0.045),
            (1.46, 0, 0.165, 0.022, 0.095, 0.05),
            (1.55, 0, 0.16, 0.02, 0.094, 0.06),
        ],
        white,
    )
    finish("kittiwake")


def floats(s):
    # Step amidships, hard chines, shallow spray rails and kick-up water rudder.
    x = 1.775 * s
    profile = [
        (-4.87, -1.78, 0.115, 0.164),
        (-4.15, -1.81, 0.24, 0.241),
        (-2.21, -1.89, 0.385, 0.325),
        (-0.39, -1.927, 0.465, 0.403),
        (-0.36, -2.013, 0.465, 0.491),
        (1.87, -2.016, 0.462, 0.491),
        (3.82, -1.94, 0.416, 0.46),
        (4.81, -1.842, 0.34, 0.399),
        (5.56, -1.669, 0.21, 0.31),
        (5.96, -1.53, 0.065, 0.155),
    ]
    rows = []
    for y, z, w, d in profile:
        rows.append(
            [
                V((x + u * w, y, z + v * d))
                for u, v in [
                    (0, 1),
                    (0.61, 0.98),
                    (0.865, 0.86),
                    (1, 0.50),
                    (1, -0.53),
                    (0.90, -0.59),
                    (0, -1),
                    (-0.9, -0.59),
                    (-1, -0.53),
                    (-1, 0.5),
                    (-0.865, 0.86),
                    (-0.61, 0.98),
                ]
            ]
        )
    strip(rows, cream, smooth=False)
    for i in (3, 8):
        for p, q in itertools.pairwise(rows):
            a, b = p[3 if i == 3 else 9], q[3 if i == 3 else 9]
            rod(a, b, 0.027, blue, 6)
            a, b = (p[4 if i == 3 else 8], q[4 if i == 3 else 8])
            rod(a, b, 0.022, dark, 6)
    rod((x, -4.58, -1.66), (x, -5.072, -1.63), 0.045, dark)
    rod((x, -4.95, -1.61), (x, -4.95, -2.24), 0.03, metal)
    section(
        [
            (-0.72, 0.143, 0.02, -0.24),
            (-0.58, 0.178, 0.034, -0.18),
            (-0.12, 0.118, 0.031, -0.064),
            (0, 0.085, 0.022, 0),
        ],
        (V((x, -4.95, -1.697)), Z),
        Y,
        navy,
        0.55,
    )
    for y in (-1.32, 2.19):
        # Float mounting crossbars and double A-frames.
        box((x, y, -1.55), (0.48, 0.33, 0.1), gray)
        box((x, y, -1.49), (0.235, 0.24, 0.08), dark)
        rod((0, y, -1.7), (x, y, -1.7), 0.078, metal)
        rod((x, y, -1.49), (s * 0.746, y, -0.65), 0.068, white)
        rod((x, y, -1.49), (s * 0.206, y, -0.955), 0.054, gray)
        rod((x, y, -1.505), (s * 0.691, 0.65, -0.73), 0.023, dark)
    for y in (-2.64, 0.15, 1.22, 3.5):
        z = -1.55 if y < 0 else -1.48
        box((x, y, z), (0.43, 0.29, 0.05), metal)
        box((x, y, z + 0.025), (0.33, 0.19, 0.012), gray)
    # Boarding ladder and a narrow deck plank.
    for y in (2.8, 3.29):
        rod((x, y, -1.527), (s * 0.827, y, -0.60), 0.021, metal)
    for i in range(1, 4):
        box((s * (1.775 - 0.237 * i), 3.05, -1.527 + 0.229 * i), (0.148, 0.55, 0.038), gray)
    box((x, 3.052, -1.494), (0.38, 0.91, 0.056), dark)


def wing(s):
    # Cambered, blunt leading edge and sharp trailing edge.
    foil = [
        (1, 0),
        (0.986, 0.25),
        (0.944, 0.51),
        (0.807, 0.78),
        (0.571, 0.963),
        (0.3, 1),
        (0, 0.856),
        (-0.52, 0.542),
        (-0.95, 0.17),
        (-1, 0.093),
        (-1, 0.04),
        (-0.63, -0.12),
        (-0.35, -0.29),
        (0, -0.565),
        (0.33, -0.656),
        (0.55, -0.633),
        (0.84, -0.463),
        (0.97, -0.255),
    ]
    root = V((0, 0.849, 1.052))
    stations = [
        (0, 1.196, 0.202, 0),
        (1.14, 1.19, 0.194, 0),
        (3.37, 1.175, 0.19, 0),
        (5.65, 1.101, 0.174, -0.046),
        (8.37, 0.958, 0.151, -0.127),
        (9.57, 0.871, 0.13, -0.204),
        (9.86, 0.819, 0.115, -0.212),
        (10.35, 0.748, 0.085, -0.23),
        (10.45, 0.681, 0.05, -0.224),
        (10.53, 0.52, 0.019, -0.197),
    ]
    rows = []
    for d, l, h, dy in stations:
        p = root + V((s * d, dy, d * 0.032))
        ring = [p + V((0, l * u, h * v)) for u, v in foil]
        rows.append(ring if s > 0 else ring[::-1])
    strip(rows[:6], white)
    strip(rows[5:7], blue)
    strip(rows[6:], yellow)
    for i in (7, 11):
        i = i if s > 0 else len(foil) - 1 - i
        for a, b in itertools.pairwise(rows[1:]):
            rod(a[i], b[i], 0.011, gray, 5)
    for d in (1.46, 2.53, 4.07, 5.52, 6.7, 8.82):
        p = root + V((s * d, -0.798, d * 0.032 - 0.045))
        bulb(p, (0.047, 0.417, 0.068), gray, 8, 5)
        rod(p - Y * 0.1 - Z * 0.049, p + Y * 0.39, 0.021, dark)
    # Wing strut to the lower longeron.
    a = V((s * 0.84, 0.68, -0.617))
    b = V((s * 5.77, 0.863, 1.22))
    section([(0, 0.131, 0.037, 0), ((b - a).length, 0.12, 0.03, 0)], (a, (b - a).normalized()), Y, white)
    rod((s * 4.55, 0.829, 0.767), (s * 4.48, 1.047, 1.21), 0.024, gray)
    bulb((s * 10.45, 1.065, 1.388), (0.099, 0.19, 0.068), red if s < 0 else "40d886")
    # Fuel access points on the upper surface.
    for d in (4.26, 5.06, 6.43):
        pos = root + V((s * d, 0.227, d * 0.032 + 0.171 if d < 5.2 else d * 0.032 + 0.157))
        rod(pos - Z * 0.027, pos + Z * 0.011, 0.126, gray, 12)
        rod(pos + Z * 0.011, pos + Z * 0.02, 0.094, dark, 12)
        box(pos + Z * 0.024, (0.121, 0.023, 0.011), metal)
    if s > 0:
        # Project the registration onto the upper wing using the same
        # span stations and airfoil as the mesh.
        def on_foil(p):
            x, y, _z = p
            for a, b in itertools.pairwise(stations):
                if a[0] <= x <= b[0]:
                    break
            t = (x - a[0]) / (b[0] - a[0])
            length, h, dy = [i + t * (j - i) for i, j in zip(a[1:], b[1:])]
            u = (y - root.y - dy) / length
            for (u0, v0), (u1, v1) in itertools.pairwise(foil):
                if u0 >= u >= u1:
                    break
            return V((x, y, root.z + x * 0.032 + h * (v0 + (v1 - v0) * (u - u0) / (u1 - u0)) + 0.006))

        mark("LN-PFA", (6.12, 0.435, 0), X, Y, 0.372, 0.653, navy, on_foil)


def powerplant(s):
    x = s * 3.2
    st = [
        (-1.043, 1.137, 0.071, 0.085),
        (-0.47, 1.093, 0.274, 0.284),
        (0.38, 1.054, 0.417, 0.445),
        (1.369, 1.045, 0.458, 0.513),
        (2.238, 1.06, 0.46, 0.515),
        (2.77, 1.076, 0.434, 0.491),
        (3.115, 1.084, 0.357, 0.401),
        (3.255, 1.092, 0.305, 0.328),
    ]
    loft(st[:5], blue, 24, 0.91, x)
    loft(st[4:6], yellow, 24, 0.91, x)
    loft(st[5:], blue, 24, 0.91, x)
    rod((x, 3.25, 1.094), (x, 3.305, 1.094), 0.288, navy, 24)
    rod((x, 3.3, 1.094), (x, 3.385, 1.094), 0.189, dark, 20)
    for j in sides:
        a = V((x + j * 0.25, 2, 0.99))
        b = a + V((j * 0.325, -0.532, -0.16))
        rod(a, b, 0.133, dark, 16)
        rod(b, b + (b - a) * 0.14, 0.136, metal, 16)
        rod(b + (b - a) * 0.13, b + (b - a) * 0.16, 0.106, black, 16)
    bulb((x, 2.857, 0.733), (0.234, 0.482, 0.194), blue, 16)
    rod((x, 3.152, 0.706), (x, 3.269, 0.706), 0.13, gray, 16)
    rod((x, 3.261, 0.706), (x, 3.28, 0.706), 0.105, black, 16)
    loft(
        [
            (3.399, 1.094, 0.212, 0.212),
            (3.63, 1.094, 0.184, 0.184),
            (3.764, 1.094, 0.113, 0.113),
            (3.827, 1.094, 0.024, 0.024),
        ],
        metal,
        24,
        1,
        x,
    )
    spin(
        "Port propeller" if s < 0 else "Starboard propeller",
        V((x, 3.466, 1.094)),
        1,
        9,
        3,
        [
            (0.2, 0, 0.135, 0.033, 0.54, 0),
            (0.52, 0.048, 0.23, 0.045, 0.414, 0.02),
            (1.28, 0.01, 0.19, 0.033, 0.181, 0.025),
            (1.40, 0, 0.153, 0.025, 0.13, 0.034),
            (1.48, -0.01, 0.102, 0.02, 0.12, 0.034),
        ],
        yellow,
        phase=0.18 if s < 0 else 1.13,
    )


def puffin():
    begin()
    e = 0.777
    st = [
        (-8.16, 0.662, 0.066, 0.105),
        (-7.81, 0.65, 0.18, 0.226),
        (-6.29, 0.54, 0.333, 0.43),
        (-5.21, 0.398, 0.501, 0.609),
        (-3.632, 0.202, 0.73, 0.819),
        (-2.42, 0.046, 0.91, 1.016),
        (-1.66, 0.012, 0.98, 1.059),
        (0.29, 0, 0.996, 1.085),
        (2.697, 0, 0.996, 1.085),
        (3.67, 0.004, 0.992, 1.073),
        (4.03, 0.004, 0.975, 1.043),
        (4.35, -0.074, 0.952, 0.954),
        (4.912, -0.22, 0.875, 0.781),
        (5.226, -0.338, 0.813, 0.634),
        (5.74, -0.374, 0.709, 0.538),
        (6.197, -0.398, 0.553, 0.43),
        (6.57, -0.403, 0.346, 0.305),
        (6.755, -0.411, 0.068, 0.071),
    ]
    loft(st, white, 44, e)
    for s in sides:
        sheet(st, e, s, -7.97, 6.692, 95, 180, blue, 0.011)
        sheet(st, e, s, -7.91, 6.67, 106, 180, navy, 0.018)
        sheet(st, e, s, -7.9, 6.62, 97, 101, yellow, 0.02)
        sheet(st, e, s, -2.388, 3.676, 53, 86, blue, 0.012)
        sheet(st, e, s, 5.06, 6.62, 0, 57, black, 0.021)
        glazing(st, e, s, 4.611, 0.914, 3, 58, glass)
        glazing(st, e, s, 4.42, 0.879, 61, 86, shade, 0.26)
        glazing(st, e, s, 3.76, 0.318, 57, 86, glass, 0.14)
        for i in range(9):
            y = 3.064 - i * 0.64
            glazing(st, e, s, y, 0.427, 58, 84, shade if i % 2 else glass)
        for y in (2.643, 3.484, -1.747, -0.409):
            for a, b in [(45, 62), (62, 87), (87, 112)]:
                rod(skin(st, e, y, s * a, 0.034), skin(st, e, y, s * b, 0.034), 0.012, gray, 6)
        for a, b in ((2.643, 3.484), (-1.747, -0.409)):
            for phi in (45, 112):
                rod(skin(st, e, a, s * phi, 0.023), skin(st, e, b, s * phi, 0.023), 0.012, gray, 6)
        for y in (2.743, -0.683):
            rod((s * 1.036, y, -0.035), (s * 1.036, y + 0.154, -0.035), 0.021, dark)
        # Small galley vents aft of the passenger windows.
        for i in range(7):
            y = -2.947 + 0.057 * i
            rod(skin(st, e, y, s * 47, 0.022), skin(st, e, y, s * 58, 0.022), 0.017, dark, 6)

        # Registration along the taper of the rear hull.
        def on_hull(p, s=s):
            return skin(st, e, p.y, s * (90 - 53.125 * p.z), 0.012)

        mark("LN-PFA", (0, -3.548 - 0.871 * s, 0), Y * s, Z, 0.215, 0.32, navy, on_hull)
        wing(s)
        floats(s)
        powerplant(s)
        tail = (V((0, -6.946, 0.839)), X * s)
        section([(0, 0.848, 0.107, 0), (2.838, 0.538, 0.077, -0.258)], tail, Y, white, 1, 16)
        section(
            [(2.831, 0.542, 0.078, -0.257), (3.239, 0.482, 0.061, -0.307), (3.3, 0.385, 0.034, -0.289)],
            tail,
            Y,
            yellow,
            1,
            16,
        )
        # Small end fins in the slipstream.
        section(
            [(-0.415, 0.273, 0.03, 0.098), (0.046, 0.552, 0.063, 0), (0.504, 0.232, 0.028, -0.175)],
            (V((s * 2.838, -7.192, 0.84)), Z),
            Y,
            blue,
        )
    tail = (V((0, -6.656, 0.57)), Z)
    section(
        [(0, 1.277, 0.194, 0), (0.637, 0.978, 0.156, -0.323), (1.681, 0.754, 0.126, -0.568)], tail, Y, blue, 1, 20
    )
    section([(1.67, 0.754, 0.126, -0.568), (1.874, 0.703, 0.12, -0.628)], tail, Y, white, 1, 20)
    section(
        [(1.862, 0.703, 0.12, -0.628), (2.755, 0.517, 0.081, -0.781), (2.818, 0.464, 0.066, -0.783)],
        tail,
        Y,
        yellow,
        1,
        20,
    )
    for s in sides:
        for a, b in zip(
            [(-7.597, 1.137, 0.104), (-7.64, 2.249, 0.105)], [(-7.64, 2.249, 0.105), (-7.739, 3.353, 0.064)]
        ):
            rod((s * a[2], a[0], a[1]), (s * b[2], b[0], b[1]), 0.012, navy, 6)
    bulb((0, -7.77, 3.398), (0.056, 0.108, 0.061), red)
    rod((0, -1.6, 0.987), (0, -1.73, 1.604), 0.033, dark, 8, 0.011)
    rod((0, -1.717, 1.572), (0, -6.91, 3.271), 0.008, dark, 6)
    bulb((0, 6.653, -0.422), (0.21, 0.179, 0.2), navy)
    finish("puffin")


if __name__ == "__main__":
    kittiwake()
    puffin()
