"""Blender 4.3 half of mast-export.mjs. Adapted from the fleet atlas exporter."""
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


def paint(roughness):
    material = bpy.data.materials.new("Exterior paint")
    material.use_nodes = True
    material.use_backface_culling = True
    tree = material.node_tree
    bsdf = tree.nodes["Principled BSDF"]
    bsdf.inputs["Roughness"].default_value = roughness
    node = tree.nodes.new("ShaderNodeVertexColor")
    node.layer_name = "Paint"
    node.location = (-550, 300)
    tree.links.new(node.outputs["Color"], bsdf.inputs["Base Color"])
    return material


def exterior(data, rest, raised):
    mesh = bpy.data.meshes.new(data["name"])
    # Weld only if the vertices coincide at BOTH limits. Paint and split
    # normals live on corners so a shared edge can still have a hard seam.
    points, indices = np.unique(np.column_stack((rest, raised)), axis=0, return_inverse=True)
    faces = indices.reshape(-1, 3)
    assert np.all(faces != np.roll(faces, 1, axis=1))
    mesh.from_pydata(points[:, :3].tolist(), [], faces.tolist())
    layer = mesh.color_attributes.new(name="Paint", type="FLOAT_COLOR", domain="CORNER")
    rgba = np.ones((len(mesh.loops), 4), dtype=np.float32)
    rgba[:, :3] = np.asarray(data["color"]).reshape(-1, 3)
    layer.data.foreach_set("color", rgba.ravel())
    mesh.materials.append(paint(data["roughness"]))
    mesh.polygons.foreach_set("use_smooth", np.ones(len(mesh.polygons), dtype=bool))
    mesh.edges.foreach_set("use_edge_sharp", np.ones(len(mesh.edges), dtype=bool))
    mesh.normals_split_custom_set(rotate(data["normal"]).tolist())

    # Overlapping box projection for repeating detail, laid out extended.
    uv = mesh.uv_layers.new(name="Tile 4m")
    triangles = raised.reshape(-1, 3, 3)
    normals = np.cross(triangles[:, 1]-triangles[:, 0], triangles[:, 2]-triangles[:, 0])
    axes = np.argmax(abs(normals), axis=1)
    coords = np.empty((len(axes), 3, 2), dtype=np.float32)
    for axis, pair in enumerate(((1, 2), (0, 2), (0, 1))):
        coords[axes == axis] = triangles[axes == axis][:, :, pair] / 4
    uv.data.foreach_set("uv", coords.ravel())
    mesh.update()
    hull = bpy.data.objects.new(data["name"], mesh)
    bpy.context.collection.objects.link(hull)
    hull.shape_key_add(name="Stowed")
    key = hull.shape_key_add(name="Raised")
    key.data.foreach_set("co", points[:, 3:].ravel())
    moving = np.flatnonzero(points[:, 2] != points[:, 5])
    hull.vertex_groups.new(name="Moving mast").add(moving.tolist(), 1, 'REPLACE')
    return hull, key


def build(data, path):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version = 0
    scene = bpy.context.scene
    scene.unit_settings.system = 'METRIC'
    scene.render.fps = 24
    scene.frame_start, scene.frame_end = 0, 96
    scene["Orientation"] = "Bow +Y, starboard +X, up +Z. GLB bow -Z, up +Y. Metres."
    rest, raised = rotate(data["rest"]), rotate(data["raised"])
    hull, key = exterior(data, rest, raised)
    lens = bpy.data.objects.new("MastLens", None)
    bpy.context.collection.objects.link(lens)
    lens.parent = hull
    lens.empty_display_type = 'ARROWS'
    lens.empty_display_size = .35
    low, high = rotate(data["lens"])
    for frame, value in ((0, 0), (48, 1), (96, 0)):
        key.value = value
        key.keyframe_insert("value", frame=frame)
        lens.location = high if value else low
        lens.keyframe_insert("location", frame=frame)
        scene.timeline_markers.new("Raised" if value else "Stowed", frame=frame)
    for target in (hull.data.shape_keys, lens):
        for curve in target.animation_data.action.fcurves:
            for point in curve.keyframe_points:
                point.interpolation = 'LINEAR'
    scene.frame_set(0)
    bpy.context.view_layer.objects.active = hull
    hull.active_shape_key_index = 1
    for area in bpy.context.screen.areas:
        if area.type == 'VIEW_3D':
            space = area.spaces.active
            space.shading.color_type = 'VERTEX'
            space.overlay.show_overlays = False
            view = space.region_3d
            view.view_location = Vector((raised.max(0)+raised.min(0))/2)
            view.view_distance = float(np.ptp(raised[:, 1])) * 1.35
            view.view_rotation = Vector((1, .45, .32)).to_track_quat('Z', 'Y')
    bpy.ops.wm.save_as_mainfile(filepath=str(path.with_suffix(".blend")), compress=True)
    bpy.ops.export_scene.gltf(filepath=str(path.with_suffix(".glb")), export_format='GLB',
                              export_vertex_color='ACTIVE', export_morph_normal=False,
                              export_animation_mode='SCENE', export_frame_range=True,
                              export_anim_scene_split_object=False)


source, output, *ids = sys.argv[sys.argv.index("--")+1:]
for code in ids:
    build(json.loads((Path(source)/(code+".json")).read_text()), Path(output)/code)
