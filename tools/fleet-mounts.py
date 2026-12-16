"""Build the editable grid and export individual loops. See fleet-mounts.mjs."""
import json
import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector


def xyz(point):
    x, y, z = point
    return x, -z, y


def build_part(part, parent, collection):
    mesh = bpy.data.meshes.new(part["name"])
    indices = part["indices"]
    mesh.from_pydata(list(map(xyz, part["points"])), [],
                     [indices[i:i+3] for i in range(0, len(indices), 3)])
    mesh.shade_smooth()
    mesh.normals_split_custom_set_from_vertices(list(map(xyz, part["normals"])))
    paint = mesh.color_attributes.new(name="Paint", type="FLOAT_COLOR", domain="POINT")
    for vertex, rgb in zip(paint.data, part["paint"]):
        vertex.color = (*rgb, 1)
    mesh.materials.append(material)
    obj = bpy.data.objects.new(part["name"], mesh)
    collection.objects.link(obj)
    obj.parent = parent
    obj.location = xyz(part["pivot"])
    if parent:
        axis = 0 if parent.parent else 2
        angles = part["angles"]
        assert len(set(angles)) > 1
        for frame, angle in enumerate(angles):
            obj.rotation_euler[axis] = angle
            obj.keyframe_insert("rotation_euler", index=axis, frame=frame)
        action = obj.animation_data.action
        action.name = obj.name + (" lift" if axis == 0 else " turn")
        for key in action.fcurves[0].keyframe_points:
            key.interpolation = "LINEAR"
    return obj


output = Path(sys.argv[-1])
data = json.load(sys.stdin)
frames, mounts = data["frames"], data["mounts"]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
scene = bpy.context.scene
scene.name = "Fleet mounts 1987"
scene.render.fps = data["fps"]
scene.frame_start, scene.frame_end = 0, frames - 1
material = bpy.data.materials.new("Deck paint")
material.use_nodes = True
tree = material.node_tree
paint = tree.nodes.new("ShaderNodeVertexColor")
paint.layer_name = "Paint"
paint.location = (-480, 240)
shader = tree.nodes["Principled BSDF"]
shader.inputs["Roughness"].default_value = .72
tree.links.new(paint.outputs["Color"], shader.inputs["Base Color"])

cols = math.ceil(math.sqrt(len(mounts)))
rows = math.ceil(len(mounts) / cols)
for slot, mount in enumerate(mounts):
    collection = bpy.data.collections.new(mount["id"])
    scene.collection.children.link(collection)
    parent = None
    for part in mount["parts"]:
        parent = build_part(part, parent, collection)
    base = collection.objects[0]
    base["Roster slot"] = mount["id"]
    base.location = (5 * (slot % cols - (cols-1)/2), 5 * ((rows-1)/2 - slot // cols), 0)
scene.frame_set(0)
for area in bpy.context.screen.areas:
    if area.type == 'VIEW_3D':
        space = area.spaces.active
        space.shading.color_type = 'VERTEX'
        space.overlay.show_overlays = False
        view = space.region_3d
        view.view_location = Vector((0, 0, 1))
        view.view_distance = 7 * cols
        view.view_rotation = Vector((0, -.65, 1)).to_track_quat('Z', 'Y')

path = str(output / "Fleet-Mounts.blend")
bpy.ops.wm.save_as_mainfile(filepath=path, compress=True)
bpy.ops.wm.open_mainfile(filepath=path)
scene = bpy.context.scene
assert len(scene.objects) == 3 * len(mounts)
# Include the closing key only in the portable clip's playback range.
scene.frame_end = frames
scene.frame_set(0)
for collection in scene.collection.children:
    bpy.ops.object.select_all(action='DESELECT')
    for obj in collection.objects:
        obj.select_set(True)
    base = next(obj for obj in collection.objects if not obj.parent)
    base.location = (0, 0, 0)
    bpy.context.view_layer.objects.active = base
    path = output / (base["Roster slot"] + ".glb")
    bpy.ops.export_scene.gltf(filepath=str(path), export_format='GLB',
                              export_vertex_color='ACTIVE', use_selection=True,
                              export_animations=True, export_animation_mode='SCENE',
                              export_anim_scene_split_object=False, export_frame_range=True)
