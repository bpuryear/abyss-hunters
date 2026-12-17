"""Blender half of atlas1987.mjs. Convert game (x,y,z) to Blender (x,-z,y)."""
import json
import math
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Vector


def rotate(values):
    return np.array(values, dtype=np.float32).reshape(-1, 3)[:, [0, 2, 1]] * [1, -1, 1]


def paint(roughness, metalness=0):
    material = bpy.data.materials.new("Exterior paint")
    material.use_nodes = True
    material.use_backface_culling = True
    tree = material.node_tree
    bsdf = tree.nodes["Principled BSDF"]
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metalness
    node = tree.nodes.new("ShaderNodeVertexColor")
    node.layer_name = "Paint"
    node.location = (-550, 300)
    tree.links.new(node.outputs["Color"], bsdf.inputs["Base Color"])
    return material


def exterior(name, material, positions, normals, colors, frames=()):
    mesh = bpy.data.meshes.new(name)
    # Weld hull points while preserving per-corner paint boundaries and normals.
    # Keep both sides of the thin pennant separate for glTF morph normals.
    if frames:
        points, indices = positions, np.arange(len(positions))
    else:
        points, indices = np.unique(positions, axis=0, return_inverse=True)
    faces = indices.reshape(-1, 3)
    keep = np.all(faces != np.roll(faces, 1, axis=1), axis=1)
    mesh.from_pydata(points.tolist(), [], faces[keep].tolist())
    corners = np.repeat(keep, 3)
    layer = mesh.color_attributes.new(name="Paint", type="FLOAT_COLOR", domain="CORNER")
    rgba = np.ones((len(mesh.loops), 4), dtype=np.float32)
    rgba[:, :3] = colors[corners]
    layer.data.foreach_set("color", rgba.ravel())
    mesh.materials.append(material)
    if not frames:
        mesh.polygons.foreach_set("use_smooth", np.ones(len(mesh.polygons), dtype=bool))
        mesh.edges.foreach_set("use_edge_sharp", np.ones(len(mesh.edges), dtype=bool))
        mesh.normals_split_custom_set(normals[corners].tolist())

    # Repeatable box projection, one tile per four metres. Shared UVs for
    # continuous side panels, deliberate overlap for tiling detail materials.
    uv = mesh.uv_layers.new(name="Tile 4m")
    triangles = positions[corners].reshape(-1, 3, 3)
    face_normals = np.cross(triangles[:, 1]-triangles[:, 0], triangles[:, 2]-triangles[:, 0])
    axes = np.argmax(abs(face_normals), axis=1)
    coords = np.empty((len(axes), 3, 2), dtype=np.float32)
    for axis, pair in enumerate(((1, 2), (0, 2), (0, 1))):
        coords[axes == axis] = triangles[axes == axis][:, :, pair] / 4
    uv.data.foreach_set("uv", coords.ravel())
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    if frames:
        obj.shape_key_add(name="Basis")
        for i, frame in enumerate(frames[1:-1], 1):
            key = obj.shape_key_add(name=f"Wind {i:02d}")
            key.data.foreach_set("co", rotate(frame).astype(np.float32).ravel())
            for offset in range(0, bpy.context.scene.frame_end, len(frames)-1):
                for time in (i-1, i, i+1):
                    key.value = float(time == i)
                    key.keyframe_insert("value", frame=offset+time)
        mesh.shape_keys.animation_data.action.name = "Pennant in wind"
    return obj


def build(data, path):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version = 0
    scene = bpy.context.scene
    scene.unit_settings.system = 'METRIC'
    scene.render.fps = 24
    hook = data.get("hook")
    scene.frame_start, scene.frame_end = 0, 144 if hook else 48
    scene["Orientation"] = "Bow +Y, starboard +X, up +Z. GLB bow -Z, up +Y. Metres."
    positions = rotate(data["position"])
    normals = rotate(data["normal"])
    colors = np.array(data["color"]).reshape(-1, 3)
    frames = data["frames"]
    start = len(positions) - (len(frames[0]) // 3 if frames else 0)
    mat = paint(data["roughness"])
    fixed = np.ones(start, dtype=bool)
    if hook:
        section = slice(hook["start"], hook["end"])
        fixed[section] = False
    hull = exterior(data["name"], mat, positions[:start][fixed], normals[:start][fixed], colors[:start][fixed])
    if hook:
        # Rigid pendulum with a six-second cycle. The two line heads share
        # the local X pivot, so the top of the fall stays on the crane.
        pivot = rotate(hook["pivot"])[0]
        lift = exterior("Hoist", mat, positions[section]-pivot, normals[section], colors[section])
        lift.location = pivot
        lift.parent = hull
        for frame in range(145):
            lift.rotation_euler.x = .055*math.sin(math.tau*frame/144)
            lift.keyframe_insert("rotation_euler", frame=frame)
        lift.animation_data.action.name = "Hanging block"
    screw = data.get("screw")
    if screw:
        bronze = paint(screw["roughness"], screw["metalness"])
        shaft = exterior("Screw", bronze, rotate(screw["position"]), rotate(screw["normal"]),
                         np.array(screw["color"]).reshape(-1, 3))
        shaft.parent = hull
        pivot = Vector(rotate(screw["pivot"])[0])
        shaft.location = pivot
        # Game +Z maps to Blender -Y. Bake a full turn for glTF quaternion sampling.
        for frame in (0, scene.frame_end):
            shaft.rotation_euler.y = -math.tau * frame / scene.frame_end
            shaft.keyframe_insert("rotation_euler", index=1, frame=frame)
        action = shaft.animation_data.action
        action.name = "Screw revolution"
        for point in action.fcurves[0].keyframe_points:
            point.interpolation = 'LINEAR'
    if frames:
        flag = exterior(data["name"]+" pennant", mat, positions[start:], normals[start:],
                        colors[start:], frames)
        flag.parent = hull
    scene.frame_set(0)
    bpy.context.view_layer.objects.active = hull
    for area in bpy.context.screen.areas:
        if area.type == 'VIEW_3D':
            space = area.spaces.active
            space.shading.color_type = 'VERTEX'
            space.overlay.show_overlays = False
            view = space.region_3d
            view.view_location = Vector((positions.max(0)+positions.min(0))/2)
            view.view_distance = float(np.ptp(positions[:, 1])) * 1.35
            view.view_rotation = Vector((1, .45, .32)).to_track_quat('Z', 'Y')
    bpy.ops.wm.save_as_mainfile(filepath=str(path.with_suffix(".blend")), compress=True)
    if screw:
        # Export the reopened file so the GLB checks also cover saved mesh and paint.
        bpy.ops.wm.open_mainfile(filepath=str(path.with_suffix(".blend")))
        scene = bpy.context.scene
        shaft = scene.objects["Screw"]
        assert shaft.parent == scene.objects[data["name"]]
        assert scene.render.fps == 24 and scene.frame_end == 48
        for frame in range(49):
            scene.frame_set(frame)
            angle = math.tau * frame / 48
            assert (shaft.matrix_world.translation - pivot).length < .0001
            spoke = shaft.matrix_world.to_3x3() @ Vector((1, 0, 0))
            assert (spoke - Vector((math.cos(angle), 0, math.sin(angle)))).length < .0001
        scene.frame_set(0)
    bpy.ops.export_scene.gltf(filepath=str(path.with_suffix(".glb")), export_format='GLB',
                              export_vertex_color='ACTIVE', export_animations=bool(frames or screw),
                              export_animation_mode='SCENE', export_frame_range=True)


source, output, *ids = sys.argv[sys.argv.index("--")+1:]
for code in ids:
    build(json.loads((Path(source)/(code+".json")).read_text()), Path(output)/code)
