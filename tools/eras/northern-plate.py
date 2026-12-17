"""blender -b -P tools/eras/northern-plate.py -- EXPORTS OUTPUT.png"""
import os
from pathlib import Path
import sys
import bpy
from mathutils import Vector

directory,output = map(Path,sys.argv[sys.argv.index('--')+1:])
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
sc.render.resolution_x,sc.render.resolution_y = 2400,1650
sc.render.resolution_percentage = 38 if os.getenv('VIEW')=='preview' else 100
sc.render.filepath = str(output)
sc.render.image_settings.file_format = 'PNG'
sc.cycles.samples = 5 if sc.render.resolution_percentage < 100 else 96
sc.cycles.use_denoising = False
sc.cycles.adaptive_threshold = .025
sc.cycles.max_bounces = 2
sc.view_settings.view_transform='AgX'
sc.view_settings.look='AgX - Medium High Contrast'
sc.world = bpy.data.worlds.new('Polar night')
sc.world.color = (.16,.23,.34)

# One orthographic projection gives all four hulls the same scale.
for name,x,y in [('typhoon',-54,-12),('resolution',-9,3),('alfa',24,13),('kilo',53,16)]:
    with bpy.data.libraries.load(str(directory/(name+'-rig.blend')),link=False) as (src,dst):
        dst.objects = src.objects
    for ob in dst.objects:
        sc.collection.objects.link(ob)
        if not ob.parent:
            ob.location = (x,y,0)
sc.frame_set(17)


def point(o,target):
    o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()


bpy.ops.object.camera_add(location=(208,149,208))
cam = sc.camera = bpy.context.object
cam.data.type = 'ORTHO'
cam.data.clip_end = 1000
point(cam,(0,0,0))
bpy.context.view_layer.update()
points = [cam.matrix_world.inverted() @ ob.matrix_world @ v.co
          for ob in sc.objects if ob.type=='MESH' for v in ob.data.vertices]
x,y,_=zip(*points)
cam.location += cam.rotation_euler.to_matrix() @ Vector(((max(x)+min(x))/2,(max(y)+min(y))/2,0))
cam.data.ortho_scale = max(max(x)-min(x),(max(y)-min(y))*2400/1650)*1.10

bpy.ops.mesh.primitive_plane_add(size=1800,location=(0,0,-16))
floor = bpy.context.object
mat = bpy.data.materials.new('Background')
mat.use_nodes=True
shader=mat.node_tree.nodes['Principled BSDF']
shader.inputs['Base Color'].default_value=(.013,.042,.067,1)
shader.inputs['Roughness'].default_value=.89
shader.inputs['Specular IOR Level'].default_value=.05
floor.data.materials.append(mat)


def light(position,energy,size,tint):
    bpy.ops.object.light_add(type='AREA',location=position)
    ob = bpy.context.object
    ob.data.shape='DISK'
    ob.data.size=size
    ob.data.energy=energy
    ob.data.color=tint
    point(ob,(0,0,0))


light((-118,-40,125),680000,66,(.51,.79,1))
light((100,-72,91),340000,50,(1,.76,.55))
light((-36,129,103),370000,82,(.72,.88,1))
bpy.ops.render.render(write_still=True)
