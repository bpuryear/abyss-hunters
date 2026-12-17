"""Render the Iowa export in memory. Run blender -b Iowa.blend -t 3 -P
tools/iowa-portrait.py -- OUTDIR with DETAIL=1 for the main battery, TWINS=1
for the forward starboard 5-inch mounts, or PREVIEW=1
for a quick framing check.
"""
import os
import sys
from pathlib import Path

import bpy
from mathutils import Vector

output = Path(sys.argv[sys.argv.index("--") + 1]).resolve()
output.mkdir(parents=True, exist_ok=True)
twins = os.getenv("TWINS") == "1"
detail = os.getenv("DETAIL") == "1"
preview = os.getenv("PREVIEW") == "1"

scene = bpy.context.scene
scene.frame_set(496 if detail or twins else 362)
for obj in scene.objects:
    if obj.type == "LIGHT":
        obj.hide_render = True
scene.render.engine = "CYCLES"
scene.cycles.samples = 8 if preview else 32
scene.cycles.use_denoising = False
scene.cycles.max_bounces = 3
scene.render.resolution_x = 2400
scene.render.resolution_y = 1440 if detail or twins else 1200
scene.render.resolution_percentage = 38 if preview else 80
scene.render.film_transparent = False
scene.render.image_settings.file_format = "PNG"
filename = "twins.png" if twins else "battery.png" if detail else "iowa.png"
scene.render.filepath = str(output / filename)
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - Medium High Contrast"
scene.world = bpy.data.worlds.new("Overcast")
scene.world.color = (0.22, 0.32, 0.48)


def point(obj, target):
    obj.rotation_euler = (Vector(target) - obj.location).to_track_quat("-Z", "Y").to_euler()


if twins:
    eye, target, lens = (34, 44, 25), (13, 26.3, 12.2), 49
elif detail:
    eye, target, lens = (14, 126, 36), (-4, 78, 12), 39
else:
    eye, target, lens = (260, 260, 138), (0, 30, 8), 58
bpy.ops.object.camera_add(location=eye)
scene.camera = camera = bpy.context.object
camera.data.clip_end = 3000
camera.data.lens = lens
point(camera, target)

bpy.ops.mesh.primitive_plane_add(size=5000, location=(0, 0, -10.25))
mat = bpy.data.materials.new("Soundstage")
mat.use_nodes = True
shader = mat.node_tree.nodes["Principled BSDF"]
shader.inputs["Base Color"].default_value = (0.012, 0.031, 0.046, 1)
shader.inputs["Roughness"].default_value = 0.95
bpy.context.object.data.materials.append(mat)


def softbox(name, position, size, power, color):
    bpy.ops.object.light_add(type="AREA", location=position)
    light = bpy.context.object
    light.name = name
    light.data.shape = "DISK"
    light.data.size = size
    light.data.energy = power
    light.data.color = color
    point(light, (0, 0, 0))


softbox("Key", (120, -75, 150), 95, 490000, (1, 0.83, 0.65))
softbox("Rim", (-115, -95, 82), 100, 320000, (0.52, 0.77, 1))
softbox("Bow", (-35, 152, 70), 48, 148000, (1, 0.91, 0.76))
bpy.ops.render.render(write_still=True)
