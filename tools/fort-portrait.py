"""Render a portrait from the Fort Grange export without changing the file.

VIEW=ship blender -b P7.blend -t 3 -P tools/fort-portrait.py -- OUTDIR
Choose ship, stern, rigs, bridge or bow. Set PREVIEW=1 for a framing check.
"""
import os
import sys
from pathlib import Path

import bpy
from mathutils import Vector

output = Path(sys.argv[sys.argv.index("--") + 1]).resolve()
output.mkdir(parents=True, exist_ok=True)
view = os.getenv("VIEW", "ship")
eye, target, lens = {
    "ship": ((205, 185, 92), (0, 14, 12), 50),
    "stern": ((-45, -121, 41), (0, -63, 12), 38),
    "bridge": ((53, 58, 43), (0, 20, 22), 32),
    "rigs": ((47, -9, 35), (0, -20, 16), 28),
    "bow": ((-36, 115, 39), (0, 58, 12), 31),
}[view]
preview = os.getenv("PREVIEW") == "1"

scene = bpy.context.scene
scene.frame_set(scene.frame_start)
for obj in scene.objects:
    if obj.type == "LIGHT":
        obj.hide_render = True
scene.render.engine = "CYCLES"
scene.cycles.samples = 4 if preview else 12
scene.cycles.use_denoising = False
scene.cycles.max_bounces = 1
scene.render.resolution_x = 2400
scene.render.resolution_y = 1200 if view == "ship" else 1240
scene.render.resolution_percentage = 38 if preview else 80
scene.render.film_transparent = False
scene.render.image_settings.file_format = "PNG"
scene.render.filepath = str(output / f"{view}.png")
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - Medium High Contrast"
scene.world = bpy.data.worlds.new("Overcast")
scene.world.color = (0.22, 0.32, 0.48)


def point(obj, target):
    obj.rotation_euler = (Vector(target) - obj.location).to_track_quat("-Z", "Y").to_euler()


bpy.ops.object.camera_add(location=eye)
scene.camera = camera = bpy.context.object
camera.data.clip_end = 3000
camera.data.lens = lens
point(camera, target)

bpy.ops.mesh.primitive_plane_add(size=5000, location=(0, 0, -9.35))
mat = bpy.data.materials.new("Soundstage")
mat.use_nodes = True
shader = mat.node_tree.nodes["Principled BSDF"]
shader.inputs["Base Color"].default_value = (0.01, 0.038, 0.063, 1)
shader.inputs["Roughness"].default_value = 0.95
shader.inputs["Specular IOR Level"].default_value = 0.05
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


softbox("Key", (110, -95, 140), 58, 530000, (1, 0.83, 0.65))
softbox("Rim", (-110, -64, 74), 76, 250000, (0.52, 0.77, 1))
softbox("Bow", (-35, 152, 70), 48, 232000, (1, 0.91, 0.76))
bpy.ops.render.render(write_still=True)
