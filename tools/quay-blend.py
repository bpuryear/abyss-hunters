"""Assemble the scheduled 1987 exteriors in Blender 4.3. See quay-blend.mjs."""
import json
import sys
from pathlib import Path

import bpy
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
    obj.parent = hull
    obj.location = xyz(part["pivot"])
    if len(set(part["yaw"])) > 1:
        for frame, angle in enumerate(part["yaw"]):
            obj.rotation_euler.z = angle
            obj.keyframe_insert("rotation_euler", index=2, frame=frame)
        obj.animation_data.action.name = obj.name + " turn"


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
    for part in ship["parts"]:
        fitting(hull, collection, material, part)


def verify():
    scene = bpy.context.scene
    assert len(scene.objects) == sum(2 + len(ship["parts"]) for ship in ships) and not bpy.data.libraries
    for ship in ships:
        hull = next(obj for obj in scene.objects if obj.get("Roster slot") == ship["id"])
        keys = next(obj.data.shape_keys for obj in hull.children if obj.data.shape_keys)
        for part in ship["parts"]:
            obj = scene.objects[hull.name + " " + part["name"]]
            assert obj.parent == hull
            assert (obj.location - Vector(xyz(part["pivot"]))).length < .0001
            assert len(obj.data.polygons) * 3 == len(part["indices"])
            assert len(obj.data.color_attributes["Paint"].data) == len(part["points"])
            if part["name"] != "plinth":
                assert len(set(part["yaw"])) > 1 and part["yaw"][0] == part["yaw"][-1]
        poses = []
        for frame in range(12 * fps + 1):
            scene.frame_set(frame)
            pose = tuple(key.value for key in keys.key_blocks)
            if frame < 2 * fps:
                poses.append(pose)
            else:
                assert pose == poses[frame % (2 * fps)]
            for part in ship["parts"]:
                obj = scene.objects[hull.name + " " + part["name"]]
                assert abs(obj.rotation_euler.z - part["yaw"][frame]) < .000001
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
