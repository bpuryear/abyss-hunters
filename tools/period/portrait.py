"""Render a portrait from a period ship export without changing the file.

VIEW=ship blender -b Matsu.blend -t 3 -P tools/period/portrait.py -- OUTDIR
Choose ship, aa, bridge, screw, bow, twin (Matsu), aft or rig (Dithmarschen). Set PREVIEW=1 for a framing check.
"""
import os
import sys
from pathlib import Path

import bpy
from mathutils import Vector

output = Path(sys.argv[sys.argv.index("--") + 1]).resolve()
output.mkdir(parents=True, exist_ok=True)
view = os.getenv("VIEW", "ship")
oiler = "Derrick" in bpy.context.scene.objects
eye, target, lens = ({
    "ship": ((170, 146, 64), (0, 15, 6), 46),
    "bow": ((15, 88, 16), (0, 69, 9), 40),
    "aa": ((14, -40, 12.6), (8.3, -34, 9), 40),
    "bridge": ((29, 43, 20), (0, 23, 12), 34),
    "screw": ((11, -89, -3.1), (3.7, -79, -5.2), 28),
    "aft": ((32, -71, 23), (0, -50, 12), 37),
    "rig": ((23, -6, 18), (0, 7, 8), 34),
} if oiler else {
    "ship": ((107, 95, 38), (0, 6, 5), 50),
    "twin": ((-9, -43, 7.75), (0, -32.5, 4.05), 36),
    "aa": ((9, -0.4, 9.5), (2.45, -4.99, 6.05), 45),
    "bridge": ((19, 29, 15.5), (0, 15, 9.25), 32),
    "screw": ((6.4, -47, -.73), (1.3, -42, -2), 41),
    "bow": ((5.5, 45, 8.34), (0, 33.85, 6.68), 38),
})[view]
preview = os.getenv("PREVIEW") == "1"

scene = bpy.context.scene
scene.frame_set(scene.frame_start)
for obj in scene.objects:
    if obj.type == "LIGHT":
        obj.hide_render = True
scene.render.engine = "CYCLES"
scene.cycles.samples = 4 if preview else 9
scene.cycles.use_denoising = False
scene.cycles.max_bounces = 1
scene.render.resolution_x = 2400
scene.render.resolution_y = 1200 if view == "ship" else 940
scene.render.resolution_percentage = 38 if preview else 70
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

bpy.ops.mesh.primitive_plane_add(size=5000, location=(0, 0, -10 if oiler else -4.32))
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
if view == "screw":
    softbox("Bounce", (10, -89 if oiler else -55, -3), 7, 4400, (1, .89, .67))
bpy.ops.render.render(write_still=True)
