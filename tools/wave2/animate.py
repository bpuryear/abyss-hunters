"""Add a removable studio pennant to the Blender sources and export animated GLBs.
Run after all five yards, passing the hull directory and a separate output folder.
This small original design is an art marker with no historical flag assignment.
"""
import bpy as b
import json,sys
from math import sin,cos,tau
from pathlib import Path
args=sys.argv[sys.argv.index('--')+1:]
src,dst=[Path(x).resolve() for x in args[:2]]
dst.mkdir(exist_ok=True,parents=True)
nx,ny,steps=16,4,16
# Advance along unit tangents to avoid changing the distance between stations.
def sample(t):
    points=[]
    for i in range(nx+1):
        for j in range(ny+1):
            v=j/ny
            reach=1-.22*(1-abs(2*v-1))
            x,z,y=0.,0.,-.46*v
            for k in range(i):
                u=(k+.5)/nx
                a=tau*(1.21*u-t+.068*v)
                yaw=.11+.43*sin(a)+.19*u*sin(2*a-.6)
                pitch=-.13*u+.09*sin(a+.74)+.085*u*sin(2*a+.2*v)
                step=(reach if k>=10 else 1)/nx
                x+=step*sin(yaw)*cos(pitch)
                y+=step*sin(pitch)
                z+=step*cos(yaw)*cos(pitch)
            points.append([round(q,6) for q in (x,y,z)])
    return points
frames=[sample(i/steps) for i in range(steps)]
faces=[]
for i in range(nx):
    for j in range(ny):
        a=i*(ny+1)+j
        faces.append([a,a+ny+1,a+ny+2,a+1])
colors=['b62b21','fbce70','fff1da']
bands=[2,0,0,1,1]+[0]*(nx-5)
clip=dict(rows=ny+1,colors=colors,bands=bands,frames=frames,seconds=2)
(dst/'pennant.json').write_text(json.dumps(clip,separators=(',',':'))+'\n')

def rig(meta):
    name=meta.name.split('.')[0]
    x,y,z,size=json.loads(meta.read_text())
    b.ops.wm.open_mainfile(filepath=str(src/(name+'.blend')))
    b.context.preferences.filepaths.save_version=0
    sc=b.context.scene
    sc.frame_start=0
    sc.frame_end=47
    sc.render.fps=24
    mesh=b.data.meshes.new('Folded fly')
    def local(frame):return [(a,-c,d) for a,d,c in frame]
    mesh.from_pydata(local(frames[0]),[],faces)
    mesh.update()
    flag=b.data.objects.new('Yard pennant',mesh)
    sc.collection.objects.link(flag)
    flag.location=(x,-z,y)
    flag.scale=(size,)*3
    tint=mesh.color_attributes.new(name='Cloth',type='BYTE_COLOR',domain='CORNER')
    uv=mesh.uv_layers.new(name='Cloth')
    for face in mesh.polygons:
        face.use_smooth=True
        rgb=bytes.fromhex(colors[bands[face.index//ny]])
        for lid in face.loop_indices:
            i,j=divmod(mesh.loops[lid].vertex_index,ny+1)
            uv.data[lid].uv=(i/nx,j/ny)
            tint.data[lid].color_srgb=(*[a/255 for a in rgb],1)
    mat=b.data.materials.new('Signal silk')
    mat.use_nodes=True
    mat.use_backface_culling=False
    tree=mat.node_tree
    node=tree.nodes.new('ShaderNodeVertexColor')
    node.layer_name='Cloth'
    tree.links.new(node.outputs['Color'],tree.nodes.get('Principled BSDF').inputs['Base Color'])
    mesh.materials.append(mat)
    flag.shape_key_add(name='Basis')
    for i,frame in enumerate(frames[1:],1):
        k=flag.shape_key_add(name='Fold %02d'%i,from_mix=False)
        for pt,co in zip(k.data,local(frame)):pt.co=co
        for j in (i-1,i,i+1):
            k.value=float(j==i)
            k.keyframe_insert('value',frame=3*j)
    act=mesh.shape_keys.animation_data.action
    act.name='Under way'
    for curve in act.fcurves:
        for key in curve.keyframe_points:key.interpolation='LINEAR'
    sc.frame_set(0)
    b.ops.wm.save_as_mainfile(filepath=str(dst/(name+'.blend')),compress=True)
    b.ops.export_scene.gltf(filepath=str(dst/(name+'.glb')),export_vertex_color='ACTIVE',
        export_animations=True,export_morph=True,export_frame_range=False,
        export_force_sampling=False,export_morph_normal=True)
for meta in sorted(src.glob('*.rig.json')):
    if len(args)<3 or meta.name.split('.')[0] in args[2:]:rig(meta)
