"""ANGLE=fore blender -b Iowa-1987.blend -t 3 --python-exit-code 1 \
-P tools/iowa-guard-portrait.py -- OUTDIR

ANGLE=fore or aft frames one starboard mount. ANGLE=wide includes both.
Use ANGLE=boxes, racks, stern or plan for the missile galleries.
Set FRAME to select a pose or PREVIEW=1 for a half-size framing check.
"""
import os
import sys
from pathlib import Path

import bpy
import _cycles
from mathutils import Vector

output = Path(sys.argv[sys.argv.index("--") + 1]).resolve()
output.mkdir(parents=True, exist_ok=True)
angle = os.getenv("ANGLE", "fore")
preview = os.getenv("PREVIEW") == "1"
scene = bpy.context.scene
scene.frame_set(int(os.getenv("FRAME", "496")))

# Blender maps game coordinates (x, y, z) to (x, -z, y). Match by
# platform position so comparison renders also work on the static export.
guards = [obj.matrix_world.translation for obj in scene.objects
          if obj.name in {"Guard1", "Guard2", "Guard3", "Guard4"}]


def platform(y, original_y):
    if not guards:
        return Vector((6.47, original_y, 8.4 + 11.86))
    base = Vector((7.2, y, 21.9))
    return min(guards, key=lambda p: (p - base).length)


fore, aft = platform(20.8, 7), platform(-10.75, -23)
origin, offset, lens = {
    "fore": (fore, (6, -9, 3.2), 43),
    "aft": (aft, (7, 9, 3.5), 45),
    "wide": ((fore + aft) / 2, (43, -24, 14), 45),
    "boxes": (Vector((7.8, -4.4, 18.6)), (19, 11, 11), 43),
    "racks": (Vector((8.3, -19.7, 18.3)), (13, -3, 5.4), 47),
    "stern": (Vector((8.2, -35.9, 17.2)), (17, -11, 10), 43),
    "plan": (Vector((0, -17, 15)), (49, -15, 70), 34),
}[angle]
target = origin + Vector((0.55, 0, 2.12))

for obj in scene.objects:
    if obj.type == "LIGHT":
        obj.hide_render = True
scene.render.engine = "CYCLES"
scene.cycles.samples = 2 if preview else 5
scene.cycles.use_denoising = _cycles.with_openimagedenoise
if not scene.cycles.use_denoising:
    # Distribution builds may omit OIDN. Use material and surface boundaries
    # to keep the bilateral filter from smearing the small barrel openings.
    layer = bpy.context.view_layer
    layer.use_pass_normal = True
    layer.use_pass_diffuse_color = True
    scene.use_nodes = True
    tree = scene.node_tree
    tree.nodes.clear()
    render = tree.nodes.new("CompositorNodeRLayers")
    guide = tree.nodes.new("CompositorNodeMixRGB")
    guide.blend_type = "ADD"
    guide.inputs[0].default_value = .45
    tree.links.new(render.outputs["DiffCol"], guide.inputs[1])
    tree.links.new(render.outputs["Normal"], guide.inputs[2])
    blur = tree.nodes.new("CompositorNodeBilateralblur")
    blur.sigma_space = 2.5
    blur.sigma_color = .07
    tree.links.new(render.outputs["Image"], blur.inputs[0])
    tree.links.new(guide.outputs[0], blur.inputs[1])
    composite = tree.nodes.new("CompositorNodeComposite")
    tree.links.new(blur.outputs[0], composite.inputs[0])
scene.cycles.max_bounces = 3
scene.render.resolution_x = 1400
scene.render.resolution_y = 900
scene.render.resolution_percentage = 50 if preview else 100
scene.render.film_transparent = False
scene.render.image_settings.file_format = "PNG"
scene.render.filepath = str(output / f"guard-{angle}.png")
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - Medium High Contrast"
scene.world = bpy.data.worlds.new("Sky")
scene.world.color = (0.22, 0.32, 0.48)


def aim(obj):
    obj.rotation_euler = (target - obj.location).to_track_quat("-Z", "Y").to_euler()


bpy.ops.object.camera_add(location=target + Vector(offset))
scene.camera = camera = bpy.context.object
camera.data.lens = lens
aim(camera)
if angle in ("fore", "aft"):
    camera.data.dof.use_dof = True
    camera.data.dof.focus_distance = Vector(offset).length
    camera.data.dof.aperture_fstop = 1.4


def softbox(name, position, size, power, color):
    bpy.ops.object.light_add(type="AREA", location=target + Vector(position))
    light = bpy.context.object
    light.name = name
    light.data.shape = "DISK"
    light.data.size = size
    light.data.energy = power
    light.data.color = color
    aim(light)


side = -1 if angle in ("aft", "stern") else 1
softbox("Key", (23, 9 * side, 23), 14, 17500, (1, .83, .65))
softbox("Rim", (-12, 22 * side, 15), 9, 19000, (.55, .79, 1))
softbox("Fill", (4, -22 * side, 11), 18, 4500, (.79, .89, 1))
bpy.ops.render.render(write_still=True)
