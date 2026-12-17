"""Blender 4.3.2 · run with -- <parts> <output>"""
import sys
from pathlib import Path
import bpy as b
from mathutils import Vector as V
parts,out=map(Path,sys.argv[sys.argv.index('--')+1:])
out.mkdir(exist_ok=True)
b.ops.wm.read_factory_settings(use_empty=True)
sc=b.context.scene
sc.render.engine='CYCLES'
sc.cycles.samples=10
sc.cycles.max_bounces=3
sc.cycles.use_denoising=False
sc.render.resolution_x,sc.render.resolution_y=840,640
sc.view_settings.view_transform='AgX'
sc.view_settings.look='AgX - Medium High Contrast'
sc.world=b.data.worlds.new('Sky')
sc.world.color=(.28,.36,.43)
def light(x,y,z,power,size,color):
    b.ops.object.light_add(type='AREA',location=(x,y,z))
    ob=b.context.object
    ob.rotation_euler=(V((0,0,1))-ob.location).to_track_quat('-Z','Y').to_euler()
    ob.data.energy=power
    ob.data.shape='DISK'
    ob.data.size=size
    ob.data.color=color
light(-3,2,6.5,620,4,(1,.91,.78))
light(3,-3,4.5,800,3,(.55,.76,1))
light(-1,-3,2,225,2,(.98,.78,.59))
b.ops.mesh.primitive_plane_add(size=60,location=(0,0,-.001))
floor=b.context.object
mat=b.data.materials.new('Atlantic')
mat.diffuse_color=(.022,.04,.054,1)
mat.roughness=.84
floor.data.materials.append(mat)
b.ops.object.camera_add(location=(-5,4,3.7))
cam=sc.camera=b.context.object
cam.data.type='ORTHO'
items=['merlin','kite','skua','tern','gannet','osprey','fulmar','cormorant']
for item in items:
    base='locker' if item=='merlin' else 'skirt' if item in ('kite','skua') else 'light_plinth' if item in ('osprey','gannet') else 'plinth'
    objs=[]
    for name,z in ((base,0),(item,.46),(item+'_top',1.51)):
        with b.data.libraries.load(str(parts/(name+'.blend'))) as (src,dst):
            dst.objects=src.objects
        ob,=dst.objects
        sc.collection.objects.link(ob)
        objs.append(ob)
        ob.location.z=z
        if z>1: ob.rotation_euler.x=.17
    cam.location=(-5,3.6,3.65)
    target=V((0,.12,1.29 if item=='merlin' else .96))
    cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
    b.context.view_layer.update()
    pts=[cam.matrix_world.inverted()@ob.matrix_world@v.co for ob in objs for v in ob.data.vertices]
    low,high=[V([f(a) for a in zip(*pts)]) for f in (min,max)]
    center=(low+high)/2
    cam.location+=cam.rotation_euler.to_matrix()@V((center.x,center.y,0))
    cam.data.ortho_scale=max(high.x-low.x,(high.y-low.y)*840/640)*1.16
    sc.render.filepath=str(out/(item+'.png'))
    b.ops.render.render(write_still=True)
    for ob in objs:b.data.objects.remove(ob,do_unlink=True)
