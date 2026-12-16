"""Assemble the scheduled 1987 exteriors in Blender 4.3. See quay-blend.mjs."""
import json
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Vector


def xyz(point):
    x, y, z = point
    return x, -z, y


def fitting(hull, collection, material, part):
    mesh = bpy.data.meshes.new(hull.name + " " + part["name"])
    indices = part["indices"]
    faces = [indices[i:i+3] for i in range(0, len(indices), 3)]
    mesh.from_pydata(list(map(xyz, part["points"])), [], faces)
    mesh.shade_smooth()
    mesh.normals_split_custom_set_from_vertices(list(map(xyz, part["normals"])))
    paint = mesh.color_attributes.new(name="Paint", type="FLOAT_COLOR", domain="POINT")
    for vertex, rgb in zip(paint.data, part["paint"]):
        vertex.color = (*rgb, 1)
    mesh.materials.append(material)
    obj = bpy.data.objects.new(mesh.name, mesh)
    collection.objects.link(obj)
    obj.location = xyz(part["pivot"])
    for axis, channel in ((0, "pitch"), (2, "yaw")):
        angles = part[channel]
        obj.rotation_euler[axis] = angles[0]
        if len(set(angles)) > 1:
            for frame, angle in enumerate(angles):
                obj.rotation_euler[axis] = angle
                obj.keyframe_insert("rotation_euler", index=axis, frame=frame)
            obj.animation_data.action.name = obj.name + (" pitch" if axis == 0 else " turn")
    return obj


def assemble(ship, offset):
    with bpy.data.libraries.load(str(Path(source) / (ship["id"] + ".blend"))) as (src, dst):
        dst.objects = src.objects
    hull, flag = sorted(dst.objects, key=lambda obj: obj.parent is not None)
    collection = bpy.data.collections.new(hull.name)
    scene.collection.children.link(collection)
    collection.objects.link(hull)
    collection.objects.link(flag)
    hull.location.x = offset
    hull["Roster slot"] = ship["id"]
    # Most wind curves contain just three keys. Extend each to the full
    # two-second period before repeating so the poses stay in phase.
    for curve in flag.data.shape_keys.animation_data.action.fcurves:
        for frame in (0, 2 * fps):
            curve.keyframe_points.insert(frame, 0)
        curve.modifiers.new("CYCLES")
    material = hull.active_material.copy()
    material.name = hull.name + " fittings"
    material.use_backface_culling = False
    material.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = .72
    objects = [fitting(hull, collection, material, part) for part in ship["parts"]]
    for obj, part in zip(objects, ship["parts"]):
        obj.parent = hull if part["parent"] < 0 else objects[part["parent"]]


def verify():
    scene = bpy.context.scene
    assert len(scene.objects) == sum(2 + len(ship["parts"]) for ship in ships) and not bpy.data.libraries
    assert (scene.frame_start, scene.frame_end, scene.render.fps) == (0, 12 * fps - 1, fps)
    # Basis change from Three's Y-up, -Z forward to Blender's Z-up, +Y forward.
    basis = np.array(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
    for ship in ships:
        hull = next(obj for obj in scene.objects if obj.get("Roster slot") == ship["id"])
        flag = next(obj for obj in hull.children if obj.data.shape_keys)
        cloth = np.array(ship["cloth"]).reshape(2 * fps, -1, 3) @ basis[:3, :3].T
        assert len(flag.data.vertices) == cloth.shape[1]
        coords = np.empty(cloth.shape[1:], dtype=np.float32)
        objects = [scene.objects[hull.name + " " + part["name"]] for part in ship["parts"]]
        transforms = []
        for obj, part in zip(objects, ship["parts"]):
            parent = hull if part["parent"] < 0 else objects[part["parent"]]
            assert obj.parent == parent
            assert (obj.location - Vector(xyz(part["pivot"]))).length < .0001
            assert len(obj.data.polygons) * 3 == len(part["indices"])
            assert len(obj.data.color_attributes["Paint"].data) == len(part["points"])
            if part["name"] != "plinth":
                channel = "pitch" if part["name"] == "crest" else "yaw"
                assert len(set(part[channel])) > 1
            # Three serializes matrices in column-major order.
            world = np.array(part["world"]).reshape(-1, 4, 4).transpose(0, 2, 1)
            assert np.allclose(world[0], world[-1], atol=1e-7, rtol=0)
            transforms.append(basis @ world @ basis.T)
        poses = []
        for frame in range(12 * fps + 1):
            scene.frame_set(frame)
            pose = tuple(key.value for key in flag.data.shape_keys.key_blocks)
            if frame < 2 * fps:
                poses.append(pose)
            else:
                assert pose == poses[frame % (2 * fps)]
            local = hull.matrix_world.inverted()
            evaluated = flag.evaluated_get(bpy.context.evaluated_depsgraph_get())
            evaluated.data.vertices.foreach_get("co", coords.ravel())
            matrix = np.array(local @ evaluated.matrix_world)
            actual = coords @ matrix[:3, :3].T + matrix[:3, 3]
            assert np.max(abs(actual - cloth[frame % (2 * fps)])) < .0001, (flag.name, frame)
            for obj, part, expected in zip(objects, ship["parts"], transforms):
                assert abs(obj.rotation_euler.z - part["yaw"][frame]) < .000001
                assert abs(obj.rotation_euler.x - part["pitch"][frame]) < .000001
                actual = np.array(local @ obj.matrix_world)
                assert np.max(abs(actual - expected[frame])) < .0001, (obj.name, frame)
        assert len(set(poses)) == 2 * fps
        print(hull.name, "verified fitting poses and six pennant cycles")


source, output = sys.argv[sys.argv.index("--") + 1:]
data = json.load(sys.stdin)
fps, ships = data["fps"], data["ships"]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
scene = bpy.context.scene
scene.name = "Norwegian Sea • 1987"
scene.unit_settings.system = 'METRIC'
scene.render.fps = fps
scene.frame_start, scene.frame_end = 0, 12 * fps - 1
offsets = (-65, 0, 58) if len(ships) == 3 else [65 * (i - (len(ships)-1)/2) for i in range(len(ships))]
for ship, offset in zip(ships, offsets):
    assemble(ship, offset)
scene.frame_set(0)
for area in bpy.context.screen.areas:
    if area.type == 'VIEW_3D':
        space = area.spaces.active
        space.shading.color_type = 'VERTEX'
        space.overlay.show_overlays = False
        view = space.region_3d
        view.view_location = Vector((-5, 0, 6))
        view.view_distance = 383
        view.view_rotation = Vector((.95, -.6, .87)).to_track_quat('Z', 'Y')
bpy.ops.wm.save_as_mainfile(filepath=output, compress=True)
bpy.ops.wm.open_mainfile(filepath=output)
verify()

# The assembly stays spaced for inspection. Each GLB has its own origin
# and one complete loop, including the endpoint for interpolating players.
scene = bpy.context.scene
scene.frame_end = 12 * fps
scene.frame_set(0)
for collection in scene.collection.children:
    bpy.ops.object.select_all(action='DESELECT')
    for obj in collection.objects:
        obj.select_set(True)
    hull = next(obj for obj in collection.objects if 'Roster slot' in obj)
    hull.location.x = 0
    bpy.context.view_layer.objects.active = hull
    path = Path(output).with_name(hull['Roster slot'] + '-rig.glb')
    bpy.ops.export_scene.gltf(filepath=str(path), export_format='GLB',
                              export_vertex_color='ACTIVE', use_selection=True,
                              export_animations=True, export_animation_mode='SCENE',
                              export_anim_scene_split_object=False, export_frame_range=True)
