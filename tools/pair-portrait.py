"""Render a portrait from a C04 or P9 export without changing the file.

VIEW=ship blender -b C04.blend -t 3 -P tools/pair-portrait.py -- OUTDIR
Choose ship, stern, sail or bow. Set PREVIEW=1 for a framing check.
"""
import os
import sys
from pathlib import Path

import bpy
from mathutils import Vector

output = Path(sys.argv[sys.argv.index("--") + 1]).resolve()
output.mkdir(parents=True, exist_ok=True)
view = os.getenv("VIEW", "ship")
stem = Path(bpy.data.filepath).stem.upper()
if "C04" in stem:
    shots = {
        "ship": ((108, 100, 51), (0, 11, 2), 58),
        "stern": ((17, -70, 14), (0, -45, 2.5), 32),
        "sail": ((28, 34, 22), (0, 14, 8), 41),
        "bow": ((24, 68, 15), (0, 42, 0), 41),
    }
elif "P9" in stem:
    shots = {
        "ship": ((92, 85, 43), (0, 9.3, 2), 57),
        "stern": ((11, -60, 8.4), (0, -40, -.6), 43),
        "sail": ((28, 26, 22), (0, 6, 8), 47),
        "bow": ((20, 58, 13), (0, 36, 0), 41),
    }
else:
    raise ValueError("Expected C04 or P9 in the blend filename")
eye, target, lens = shots[view]
preview = os.getenv("PREVIEW") == "1"

scene = bpy.context.scene
scene.frame_set(scene.frame_start)
for obj in scene.objects:
    if obj.type == "LIGHT":
        obj.hide_render = True
scene.render.engine = "CYCLES"
scene.cycles.samples = 4 if preview else 18
scene.cycles.use_denoising = False
scene.cycles.max_bounces = 1
scene.render.resolution_x = 2400
scene.render.resolution_y = 1200 if view == "ship" else 1440
scene.render.resolution_percentage = 38 if preview else 80
scene.render.film_transparent = False
scene.render.image_settings.file_format = "PNG"
scene.render.filepath = str(output / f"{view}.png")
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - Medium High Contrast"
scene.world = bpy.data.worlds.new("Overcast")
scene.world.color = (0.32, 0.46, 0.65)


def point(obj, target):
    obj.rotation_euler = (Vector(target) - obj.location).to_track_quat("-Z", "Y").to_euler()


bpy.ops.object.camera_add(location=eye)
scene.camera = camera = bpy.context.object
camera.data.clip_end = 3000
camera.data.lens = lens
point(camera, target)

bpy.ops.mesh.primitive_plane_add(size=5000, location=(0, 0, -8))
mat = bpy.data.materials.new("Soundstage")
mat.use_nodes = True
shader = mat.node_tree.nodes["Principled BSDF"]
shader.inputs["Base Color"].default_value = (0.01, 0.038, 0.063, 1)
shader.inputs["Roughness"].default_value = 0.95
shader.inputs["Specular IOR Level"].default_value = 0.05
bpy.context.object.data.materials.append(mat)


def softbox(name, position, focus, size, power, color):
    bpy.ops.object.light_add(type="AREA", location=position)
    light = bpy.context.object
    light.name = name
    light.data.shape = "DISK"
    light.data.size = size
    light.data.energy = power
    light.data.color = color
    point(light, focus)


softbox("Key", (44, 25, 56), (0, 10, 4), 38, 128000, (1, 0.89, 0.75))
softbox("Rim", (-32, -24, 25), (0, -10, 4), 28, 88000, (0.41, 0.76, 1))
softbox("Bow", (-14, 68, 19), (0, 42, 0), 22, 36000, (0.56, 0.84, 1))
softbox("Screws", (22, -65, 8), (0, -45, 0), 18, 24000, (1, 0.78, 0.53))
bpy.ops.render.render(write_still=True)
