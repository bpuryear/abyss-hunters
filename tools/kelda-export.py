"""Blender 4.3 half of kelda-export.mjs. Mesh processing follows iowa-export.py."""
import json
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Vector


def rotate(values):
    # Game to Blender. Keep metres and handedness.
    xyz = np.asarray(values, dtype=np.float32).reshape(-1, 3)[:, [0, 2, 1]]
    xyz[:, 1] *= -1
    return xyz


def paint(roughness, metalness):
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


def exterior(name, points, colors, normals, material):
    # Weld only inside one rigid part. Keep paint and normals on corners.
    mesh = bpy.data.meshes.new(name)
    vertices, indices = np.unique(points, axis=0, return_inverse=True)
    faces = indices.reshape(-1, 3)
    assert np.all(faces != np.roll(faces, 1, axis=1)), name
    mesh.from_pydata(vertices.tolist(), [], faces.tolist())
    layer = mesh.color_attributes.new(name="Paint", type="FLOAT_COLOR", domain="CORNER")
    rgba = np.ones((len(mesh.loops), 4), dtype=np.float32)
    rgba[:, :3] = colors
    layer.data.foreach_set("color", rgba.ravel())
    mesh.materials.append(material)
    mesh.polygons.foreach_set("use_smooth", np.ones(len(mesh.polygons), dtype=bool))
    mesh.edges.foreach_set("use_edge_sharp", np.ones(len(mesh.edges), dtype=bool))
    mesh.normals_split_custom_set(normals.tolist())

    # Local box projection for repeating detail. UV islands overlap.
    uv = mesh.uv_layers.new(name="Tile 4m")
    triangles = points.reshape(-1, 3, 3)
    cross = np.cross(triangles[:, 1]-triangles[:, 0], triangles[:, 2]-triangles[:, 0])
    axes = np.argmax(abs(cross), axis=1)
    coords = np.empty((len(axes), 3, 2), dtype=np.float32)
    for axis, pair in enumerate(((1, 2), (0, 2), (0, 1))):
        coords[axes == axis] = triangles[axes == axis][:, :, pair] / 4
    uv.data.foreach_set("uv", coords.ravel())
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return obj


def build(data, path):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version = 0
    scene = bpy.context.scene
    scene.unit_settings.system = 'METRIC'
    scene.render.fps = data["fps"]
    scene.frame_start = 0
    scene.frame_end = len(data["parts"][1]["angles"])-1
    scene["Orientation"] = "Bow +Y, starboard +X, up +Z. GLB bow -Z, up +Y. Metres."
    points = rotate(data["position"])
    normals = rotate(data["normal"])
    colors = np.asarray(data["color"], dtype=np.float32).reshape(-1, 3)
    material = paint(data["roughness"], data["metalness"])
    for part in data["parts"]:
        name, corners = part["name"], part["corners"]
        pivot = rotate(part["pivot"])[0]
        obj = exterior(name, points[corners]-pivot, colors[corners], normals[corners], material)
        if name == "Hull":
            continue
        obj.parent = scene.objects["Hull"]
        obj.location = pivot
        axis = {"x": 0, "y": 2, "z": 1}[part["axis"]]
        for frame, angle in enumerate(part["angles"]):
            obj.rotation_euler[axis] = -angle if part["axis"] == "z" else angle
            obj.keyframe_insert("rotation_euler", index=axis, frame=frame)
        for curve in obj.animation_data.action.fcurves:
            for point in curve.keyframe_points:
                point.interpolation = 'LINEAR'

    scene.frame_set(0)
    bpy.context.view_layer.objects.active = scene.objects["Hull"]
    for area in bpy.context.screen.areas:
        if area.type == 'VIEW_3D':
            space = area.spaces.active
            space.shading.color_type = 'VERTEX'
            space.overlay.show_overlays = False
            view = space.region_3d
            view.view_location = Vector((points.max(0)+points.min(0))/2)
            view.view_distance = float(np.ptp(points[:, 1])) * 1.35
            view.view_rotation = Vector((1, .45, .32)).to_track_quat('Z', 'Y')
    bpy.ops.wm.save_as_mainfile(filepath=str(path.with_suffix(".blend")), compress=True)
    # Round-trip the saved Blender file before checking its GLB in Three.
    bpy.ops.wm.open_mainfile(filepath=str(path.with_suffix(".blend")))
    bpy.ops.export_scene.gltf(filepath=str(path.with_suffix(".glb")), export_format='GLB',
                              export_vertex_color='ACTIVE', export_animation_mode='SCENE',
                              export_frame_range=True, export_anim_scene_split_object=False)


build(json.load(sys.stdin), Path(sys.argv[sys.argv.index("--")+1]))
