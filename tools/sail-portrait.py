"""blender -b Trafalgar-1987.blend -P tools/sail-portrait.py -- output_dir"""
import os
import sys
from pathlib import Path

import bpy
from mathutils import Vector

preview = os.getenv("PREVIEW") == "1"
detail = os.getenv("DETAIL") == "1"
output = Path(sys.argv[sys.argv.index("--") + 1]).resolve()
output.mkdir(parents=True, exist_ok=True)
scene = bpy.context.scene
scene.frame_set(48)
scene.render.engine = 'CYCLES'
scene.cycles.samples = 12 if preview else 64
scene.cycles.use_denoising = False
scene.cycles.max_bounces = 3
scene.render.resolution_x, scene.render.resolution_y = (960, 540) if preview else (1760, 990)
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
scene.render.filepath = str(output / ('bridge.png' if detail else 'portrait.png'))
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'


def place(data, xyz, focus):
    obj = bpy.data.objects.new(data.name, data)
    scene.collection.objects.link(obj)
    obj.location = xyz
    obj.rotation_euler = (Vector(focus) - Vector(xyz)).to_track_quat('-Z', 'Y').to_euler()
    return obj


camera = bpy.data.cameras.new("Portrait")
if detail:
    lens = scene.objects["MastLens"].matrix_world.translation
    focus = lens + Vector((0, -1, -4.6))
    scene.camera = place(camera, focus + Vector((14, 18, 4.2)), focus)
    camera.lens = 35
else:
    scene.camera = place(camera, (75, 79, 43), (0, 7.8, .7))
    camera.lens = 54


def softbox(name, xyz, focus, size, power, color):
    light = bpy.data.lights.new(name, 'AREA')
    light.energy = power
    light.color = color
    light.shape = 'DISK'
    light.size = size
    place(light, xyz, focus)


softbox('Sky', (33, 32, 45), (0, 10, 5), 30, 85000, (1, .91, .79))
softbox('Edge', (-24, -15, 18), (0, 3, 6), 20, 65000, (.32, .76, 1))
softbox('Bounce', (15, -28, -14), (0, -8, 0), 22, 6900, (.17, .54, 1))
softbox('Bow', (-8, 55, 2), (0, 35, 0), 13, 12500, (.48, .76, 1))

# A broad pool of light above the frame, with separate ambient fill.
world = scene.world = bpy.data.worlds.new('Open water')
world.use_nodes = True
tree = world.node_tree
nodes = tree.nodes
link = tree.links.new
bg = nodes['Background']
bg.inputs['Color'].default_value = (.013, .034, .060, 1)
window = nodes.new('ShaderNodeTexCoord')
distance = nodes.new('ShaderNodeVectorMath')
distance.operation = 'DISTANCE'
distance.inputs[1].default_value = (.33, 1.22, 0)
link(window.outputs['Window'], distance.inputs[0])
ramp = nodes.new('ShaderNodeValToRGB')
ramp.color_ramp.elements[0].color = (.15, .49, .68, 1)
ramp.color_ramp.elements.new(.66).color = (.026, .136, .225, 1)
ramp.color_ramp.elements[1].position = .56
ramp.color_ramp.elements[-1].color = (.004, .025, .059, 1)
link(distance.outputs['Value'], ramp.inputs[0])
sky = nodes.new('ShaderNodeBackground')
link(ramp.outputs[0], sky.inputs[0])
mix = nodes.new('ShaderNodeMixShader')
link(nodes.new('ShaderNodeLightPath').outputs['Is Camera Ray'], mix.inputs[0])
link(bg.outputs[0], mix.inputs[1])
link(sky.outputs[0], mix.inputs[2])
link(mix.outputs[0], nodes['World Output'].inputs[0])
bpy.ops.render.render(write_still=True)
