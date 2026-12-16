"""Drift arch. Rebuild with Blender 4.3, NumPy and SciPy.
blender -b -t 2 -P models/ice/berg.py
"""

from pathlib import Path

import bmesh
import bpy
import numpy as np
from scipy.ndimage import label, zoom

OUT = Path(__file__).resolve().parents[2] / "results/ice"
OUT.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(4302)
low, high = np.minimum, np.maximum


def blend(a, b, radius):
    return low(a, b) - low(0, abs(a - b) - radius) ** 2 / (4 * radius)


def sculpt():
    # More samples where wind and waves work on the exposed face.
    grid = (
        np.linspace(-36, 36, 321, dtype="f"),
        np.linspace(-24, 24, 211, dtype="f"),
        np.r_[np.linspace(-48, -4, 63), np.linspace(-3.78, 20, 109)].astype("f"),
    )
    x, y, z = np.ix_(*grid)
    shape = np.array(list(map(len, grid)))

    def noise(a, b, c):
        src = rng.standard_normal((a, b, c), dtype="f")
        return zoom(src, shape / src.shape, order=1)

    warp = noise(14, 10, 15)
    u = x + 0.29 * warp + 0.13 * noise(39, 31, 24)
    v = y + 0.5 * noise(17, 12, 17) + 0.15 * noise(46, 36, 23)
    w = z + 0.49 * noise(14, 9, 14) + 0.19 * noise(41, 25, 21)

    # Sloping ridges meet in a saddle, with two stepped calving faces.
    def spur(cx, cy, a, b, shear, roof):
        dx = u - cx + 0.09 * w
        dy = v - cy + shear * dx
        wall = (((abs(dx) / a) ** 3 + (abs(dy) / b) ** 3) ** (1 / 3) - 1) * b + 0.08 * w
        return -blend(-wall, roof - w, 1.05)

    ice = spur(
        -9,
        0,
        8.5,
        7.4,
        -0.18,
        low(16.9 - 0.46 * (u + 11) + 0.19 * v, 17.1 + 0.96 * (u + 11) - 0.12 * v),
    )
    ice = blend(
        ice, spur(1.9, 1, 14, 4.8, 0.08, 12.0 - 0.15 * u - 0.37 * abs(v - 1)), 1.4
    )
    ice = blend(
        ice,
        spur(
            12.2,
            -0.8,
            5.6,
            6,
            0.33,
            low(12.8 + u - 12, 10.7 - 0.92 * (u - 12) + 0.23 * v),
        ),
        0.85,
    )
    ice = blend(
        ice, spur(-17.8, -2.3, 5.6, 4.6, -0.42, 8.7 + 0.72 * (u + 17) + 0.18 * v), 0.72
    )
    ice = blend(
        ice, spur(17, 1.2, 5.4, 5.5, 0.12, 5.1 - 0.63 * (u - 17) - 0.39 * v), 0.95
    )
    ice = blend(ice, spur(-9, -6, 4.7, 3.0, 0.2, 10.6 - 0.56 * (u + 9) + 0.4 * v), 0.6)
    # Open tunnel flared toward both mouths and a pair of partly eroded hollows.
    arch = (
        np.hypot((u - 3.35 + 0.24 * w + 0.12 * v) / 6.1, (w - 0.35) / 7.65) - 1
    ) * 6 - 0.052 * v * v
    ice = -blend(-ice, arch, 1.6)
    for cx, cy, h, a, b, r in [
        (-14, -9, 1.2, 4, 5, 5.7),
        (14, 6.9, 1, 3.8, 5, 6),
        (-7, 9, 0.6, 4, 4.2, 8.2),
    ]:
        cave = (((u - cx) / a) ** 2 + ((v - cy) / b) ** 2 + ((w - h) / r) ** 2) ** 0.5
        ice = -blend(-ice, (cave - 1) * b, 0.93)
    for cx, sy, depth, slope in [
        (-16, 0.24, 5, 0.18),
        (-9, -0.35, 10, -0.14),
        (-6, -0.31, 8, -0.13),
        (12, 0.18, 6, 0.22),
        (16, 0.15, 3, 0.19),
    ]:
        split = (
            abs(x + 0.19 * warp - cx + y * sy + slope * (z - depth))
            - 0.054 * (z - depth)
            - 0.31
        )
        ice = high(ice, low(-split, z - depth + 0.25 * warp))
    # A broad wave bench feeds into the deep, rounded and uneven keel.
    ice = high(ice, -w - 12)
    keel = (
        (
            (
                abs((u + 0.15 * w + 1.2) / 30) ** 2.7
                + abs((v - 0.14 * u + 1.4) / 16) ** 2.7
                + abs((w + 17 + 0.18 * u) / 19) ** 2.7
            )
            ** (1 / 2.7)
        )
        - 1
    ) * 17
    keel = high(keel, w + 4.1 + 0.08 * v + 0.04 * u + 0.72 * warp)
    keel = high(keel, -w - 34 + 0.58 * (u - 6) - 0.32 * v)
    keel = high(keel, -w - 35 - 0.47 * (u + 7) + 0.22 * v)
    ice = blend(ice, keel, 4.25)
    bed = z + 0.13 * x + 0.067 * y + 0.28 * warp
    ice += 1.0 * np.exp(-(((z - 0.48) / 0.82) ** 2))
    ice += (0.084 * np.sin(4 * bed) + 0.05 * np.cos(6.2 * bed)) * (0.74 + 0.22 * warp)
    ice += 0.057 * noise(140, 92, 85)
    inside = ice < 0
    labels, _ = label(inside)
    ice[inside & (labels != np.bincount(labels.ravel())[1:].argmax() + 1)] = 0.1
    ice[label(ice > 0)[0] > 1] = -0.1
    # Alternating corners on a cell face would produce four quads per edge.
    # Open these sub-voxel cracks on the side with the least material.
    changed = True
    while changed:
        changed = False
        for axis in range(3):
            view = np.moveaxis(ice, axis, 0)
            solid = view < 0
            a, b, c, d = (
                solid[:, :-1, :-1],
                solid[:, 1:, :-1],
                solid[:, :-1, 1:],
                solid[:, 1:, 1:],
            )
            i, j, k = np.where((a == d) & (b == c) & (a != b))
            if i.size:
                changed = True
                j0 = j + (~a[i, j, k])
                j1 = j + a[i, j, k]
                pick = view[i, j0, k] < view[i, j1, k + 1]
                view[i, np.where(pick, j1, j0), k + pick] = 0.06
        # Opposite corners may still pinch at a single vertex.
        corners = np.zeros(tuple(shape - 1), dtype="B")
        for k, (a, b, c) in enumerate(np.ndindex(2, 2, 2)):
            corners += (
                ice[a : a + shape[0] - 1, b : b + shape[1] - 1, c : c + shape[2] - 1]
                < 0
            ).astype("B") << k
        masks = np.array([129, 66, 36, 24, 126, 189, 219, 231], dtype="B")
        pts = np.array(np.where(np.isin(corners, masks)))
        if pts.size:
            changed = True
            for pos in pts.T:
                i, j, k = pos
                view = ice[i : i + 2, j : j + 2, k : k + 2]
                neg = np.where(view < 0, view, -np.inf)
                view.flat[neg.argmax()] = 0.03
        if changed:
            labels, _ = label(ice < 0)
            keep = np.bincount(labels.ravel())[1:].argmax() + 1
            ice[(labels > 0) & (labels != keep)] = 0.1
    return grid, ice


def contour(grid, field):
    """Place one vertex per intersected cell at the mean edge intercept."""
    shape = tuple(i - 1 for i in field.shape)
    bits = field < 0
    count = np.zeros(shape, dtype="i")
    pos = np.zeros(shape + (3,), dtype="f")
    strips = []
    for axis in range(3):
        a, b = (axis + 1) % 3, (axis + 2) % 3
        lo = [slice(None)] * 3
        hi = lo.copy()
        lo[axis] = slice(None, -1)
        hi[axis] = slice(1, None)
        indices = np.array(np.where(bits[tuple(lo)] != bits[tuple(hi)])).T
        idx = tuple(indices.T)
        assert indices[:, a].min() > 0 and indices[:, b].min() > 0
        point = np.column_stack([g[i] for g, i in zip(grid, idx)])
        d = field[idx]
        i = indices[:, axis]
        point[:, axis] += np.diff(grid[axis])[i] * d / (d - field[tuple(hi)][idx])
        ring = []
        for da, db in [(0, 0), (-1, 0), (-1, -1), (0, -1)]:
            cells = indices.copy()
            cells[:, a] += da
            cells[:, b] += db
            code = tuple(cells.T)
            ring.append(np.ravel_multi_index(code, shape))
            count[code] += 1
            pos[code] += point
        ring = np.array(ring).T
        ring[d > 0] = ring[d > 0, ::-1]
        strips.append(ring)
    used = count > 0
    ids = used.ravel().cumsum() - 1
    points = pos[used] / count[used, None]
    # local longitudinal axis to Blender +Y, hence glTF -Z
    points[:, 2] -= 0.227 * low(points[:, 2], 0)
    return np.column_stack((-points[:, 1], points[:, 0], points[:, 2])), ids[
        np.vstack(strips)
    ]


def mesh_object():
    verts, faces = contour(*sculpt())
    mesh = bpy.data.meshes.new("Arch | glacial ice")
    mesh.from_pydata(verts.tolist(), [], faces.tolist())
    ob = bpy.data.objects.new("Drift arch", mesh)
    bpy.context.collection.objects.link(ob)
    bpy.context.view_layer.objects.active = ob
    ob.select_set(True)
    mod = ob.modifiers.new("Wave smoothing", "SMOOTH")
    mod.factor = 0.46
    mod.iterations = 3
    bpy.ops.object.modifier_apply(modifier=mod.name)
    mod = ob.modifiers.new("Retain fracture edges", "DECIMATE")
    mod.ratio = min(1, 74400 / (2 * len(faces)))
    mod.use_collapse_triangulate = True
    bpy.ops.object.modifier_apply(modifier=mod.name)
    bm = bmesh.new()
    bm.from_mesh(mesh)
    if any(not e.is_contiguous for e in bm.edges) or any(
        not v.is_manifold for v in bm.verts
    ):
        raise ValueError("The ice must have a closed, consistently wound surface.")
    if len(mesh.polygons) >= 80000 or any(
        len(p.vertices) != 3 or p.area < 1e-7 for p in mesh.polygons
    ):
        raise ValueError("Invalid triangle count or collapsed face.")
    total = bm.calc_volume(signed=True)
    if total <= 0:
        raise ValueError("Normals face inward.")
    # The cut lies through the origin, so its cap contributes zero signed
    # tetrahedral volume in the integral for the portion above the water.
    bmesh.ops.bisect_plane(
        bm,
        geom=[*bm.verts, *bm.edges, *bm.faces],
        dist=1e-6,
        plane_co=(0, 0, 0),
        plane_no=(0, 0, 1),
        clear_inner=True,
    )
    print(
        "Above water",
        np.ptp([v.co[:] for v in bm.verts], axis=0),
        "total volume",
        total,
        "submerged",
        1 - bm.calc_volume() / total,
    )
    bm.free()
    print(
        "Bounds",
        np.array(ob.bound_box).min(0),
        np.array(ob.bound_box).max(0),
        "faces",
        len(mesh.polygons),
        "min area",
        min(p.area for p in mesh.polygons),
    )
    return ob


def paint(ob):
    mesh = ob.data
    mesh.polygons.foreach_set("use_smooth", np.ones(len(mesh.polygons), dtype=bool))
    arr = np.empty(3 * len(mesh.vertices), dtype="f")
    mesh.vertices.foreach_get("co", arr)
    y, x, z = arr.reshape(-1, 3).T
    normals = np.empty_like(arr)
    mesh.vertices.foreach_get("normal", normals)
    up = normals[2::3]
    bed = (
        z
        + 0.13 * x
        - 0.067 * y
        + 0.25 * np.sin(0.64 * x + 0.21 * y)
        + 0.12 * np.cos(1.27 * x - 0.22 * y)
    )
    grain = rng.standard_normal(len(x))
    strata = 0.065 * np.sin(4 * bed) + 0.032 * np.cos(7 * bed) + 0.026 * grain
    cove = np.exp(-(((x - 2.65) / 6.7) ** 2) - ((z - 3) / 6.2) ** 2)
    frost = np.clip(
        0.46 + 0.39 * up - 0.37 * cove + 0.14 * np.tanh((z - 2) * 0.45) + strata, 0, 1
    )
    frost *= np.clip(0.55 + 0.09 * z, 0.12, 1)
    blue = np.array([0.01, 0.398, 0.64])
    white = np.array([0.89, 0.96, 1.0])
    rgb = blue + (white - blue) * frost[:, None]
    rgb *= np.clip(0.95 + up * 0.14 + z * 0.019, 0.33, 1)[:, None]
    attr = mesh.color_attributes.new(name="Firn", type="FLOAT_COLOR", domain="POINT")
    attr.data.foreach_set(
        "color", np.column_stack((rgb, np.ones_like(x))).astype("f").ravel()
    )
    mat = bpy.data.materials.new("Blue ice and firn")
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Roughness"].default_value = 0.39
    shader.inputs["IOR"].default_value = 1.31
    paint = mat.node_tree.nodes.new("ShaderNodeVertexColor")
    paint.layer_name = attr.name
    paint.location = (-600, 250)
    mat.node_tree.links.new(paint.outputs["Color"], shader.inputs["Base Color"])
    mesh.materials.append(mat)
    mesh.set_sharp_from_angle(angle=np.radians(47))


bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
ob = mesh_object()
paint(ob)
bpy.ops.object.mode_set(mode="EDIT")
bpy.ops.mesh.select_all(action="SELECT")
bpy.ops.uv.smart_project(angle_limit=1.14, island_margin=0.001)
bpy.ops.object.mode_set(mode="OBJECT")
bpy.ops.wm.save_as_mainfile(filepath=str(OUT / "berg.blend"), compress=True)
bpy.ops.export_scene.gltf(
    filepath=str(OUT / "berg.glb"),
    export_vertex_color="ACTIVE",
    export_animations=False,
)
