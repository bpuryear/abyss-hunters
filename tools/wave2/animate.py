"""Add a removable studio pennant to the Blender sources and export animated GLBs.
Run after all five yards, passing the hull directory and a separate output folder.
Selected ships carry national ensigns in place of the studio marker.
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
def sample(t,ratio=None,notch=0):
    points=[]
    for i in range(nx+1):
        for j in range(ny+1):
            v=j/ny
            cut=notch*nx/(nx-10) if ratio else .22
            reach=1-cut*(1-abs(2*v-1))
            x,z,y=0.,0.,-v/ratio if ratio else -.46*v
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

designs={'navalCross':('Naval cross',600,360),
         'bundesmarineEnsign':('Bundesmarine ensign',500,300),
         'ensign48':('48-star ensign',494,260),
         'japaneseEnsign':('Japanese naval ensign',900,600),
         'whiteEnsign':('White Ensign',720,360),
         'sovietEnsign':('Soviet ensign',720,480),
         'ensign':('Ensign',494,260)}

def ensign_texture(tree,design):
    # Use the same original artwork as the game. Source is top-down sRGB.
    import numpy as np
    from subprocess import check_output
    script="""import * as designs from './models/ensign.js'
const {data}=designs[process.argv[1]]().image
process.stdout.write(data)"""
    raw=check_output(['node','--input-type=module','-e',script,design],cwd=Path(__file__).resolve().parents[2])
    title,width,height=designs[design]
    image=b.data.images.new(title,width,height)
    px=np.frombuffer(raw,dtype=np.uint8).reshape(height,width,4)[::-1].astype(np.float32)/255
    image.pixels.foreach_set(px.ravel())
    image.pack()
    node=tree.nodes.new('ShaderNodeTexImage')
    node.image=image
    return node

def rig(meta):
    name=meta.name.split('.')[0]
    x,y,z,size=json.loads(meta.read_text())
    design=None
    if name in ('type21','bristol','leander','tribal','river','flower','tclass'):design='whiteEnsign'
    if name in ('grisha','petya','kashin','kresta1','kresta2','kiev','kirov','kynda'):design='sovietEnsign'
    if name in ('z36','viic'):design='navalCross'
    if name in ('ticonderoga','nimitz','forrestal','kittyhawk','brooke','garcia','kidd','adams','knox','longbeach','california','virginia','belknap','leahy','emory','yellowstone'):design='ensign'
    if name in ('gato','essex','casablanca','cimarron','lst'):design='ensign48'
    if name=='rommel':design='bundesmarineEnsign'
    if name=='b1':design='japaneseEnsign'
    ensign=design is not None
    title,width,height=designs[design] if ensign else ('Yard pennant',0,0)
    notch=.3 if design=='bundesmarineEnsign' else 0
    folds=[sample(i/steps,width/height,notch) for i in range(steps)] if ensign else frames
    b.ops.wm.open_mainfile(filepath=str(src/(name+('-rig' if ensign else '')+'.blend')))
    b.context.preferences.filepaths.save_version=0
    sc=b.context.scene
    sc.frame_start=0
    sc.frame_end=288 if ensign else 47
    sc.render.fps=24
    mesh=b.data.meshes.new('Folded fly')
    def local(frame):return [(a,-c,d) for a,d,c in frame]
    mesh.from_pydata(local(folds[0]),[],faces)
    mesh.update()
    flag=b.data.objects.new('Yard pennant' if design=='ensign' else title,mesh)
    sc.collection.objects.link(flag)
    flag.location=(x,-z,y)
    flag.scale=(size,)*3
    if not ensign:tint=mesh.color_attributes.new(name='Cloth',type='BYTE_COLOR',domain='CORNER')
    uv=mesh.uv_layers.new(name='Cloth')
    for face in mesh.polygons:
        face.use_smooth=True
        rgb=bytes.fromhex(colors[bands[face.index//ny]])
        for lid in face.loop_indices:
            i,j=divmod(mesh.loops[lid].vertex_index,ny+1)
            uv.data[lid].uv=(i/nx,1-j/ny if ensign else j/ny)
            if not ensign:tint.data[lid].color_srgb=(*[a/255 for a in rgb],1)
    mat=b.data.materials.new('Signal silk')
    mat.use_nodes=True
    mat.use_backface_culling=False
    tree=mat.node_tree
    if ensign:
        node=ensign_texture(tree,design)
    else:
        node=tree.nodes.new('ShaderNodeVertexColor')
        node.layer_name='Cloth'
    tree.links.new(node.outputs['Color'],tree.nodes.get('Principled BSDF').inputs['Base Color'])
    mesh.materials.append(mat)
    flag.shape_key_add(name='Basis')
    for i,frame in enumerate(folds[1:],1):
        k=flag.shape_key_add(name='Fold %02d'%i,from_mix=False)
        for pt,co in zip(k.data,local(frame)):pt.co=co
        for j in (i-1,i,i+1):
            k.value=float(j==i)
            for cycle in range(6 if ensign else 1):
                k.keyframe_insert('value',frame=3*j+48*cycle)
    act=mesh.shape_keys.animation_data.action
    act.name='Under way'
    for curve in act.fcurves:
        for key in curve.keyframe_points:key.interpolation='LINEAR'
    sc.frame_set(0)
    b.ops.wm.save_as_mainfile(filepath=str(dst/(name+'.blend')),compress=True)
    b.ops.export_scene.gltf(filepath=str(dst/(name+'.glb')),export_vertex_color='ACTIVE',
        **({'export_animation_mode':'SCENE','export_anim_scene_split_object':False} if ensign else {}),
        export_animations=True,export_morph=True,export_frame_range=ensign,
        export_force_sampling=ensign,export_morph_normal=True)
for meta in sorted(src.glob('*.rig.json')):
    if len(args)<3 or meta.name.split('.')[0] in args[2:]:rig(meta)
