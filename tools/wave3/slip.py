"""Blender yard. Author in metres, Z up, +Y forward. Emit the static hull and
a complete animated variant whose local pivot tracks also drive the game."""
from pathlib import Path
import sys, json
from contextlib import contextmanager
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'eras'))
from yard import *
import yard

parts=[]
original=None
def begin(key,length):
    global original
    original=None
    parts.clear()
    yard.begin(key,length)

def refit(key):
    global original
    parts.clear()
    source=Path(sys.argv[sys.argv.index('--')+1]).resolve()
    out=Path(sys.argv[sys.argv.index('--')+2]).resolve()
    path=source/'animated'/(key+'.blend')
    bpy.ops.wm.open_mainfile(filepath=str(path if path.exists() else source/(key+'.blend')))
    original=max((o for o in bpy.context.scene.objects if o.type=='MESH'),key=lambda o:len(o.data.vertices))
    bpy.context.view_layer.objects.active=original
    base.name=key
    base.out=out
    base.L=original.dimensions.y/2
    base.v,base.f,base.colors=[],[],[]
    random.seed(key)
    return original

@contextmanager
def moving(label,pivot,axis,travel,seconds,delay=0,*,radius=None):
    if radius is not None:assert axis=="ty" and radius>0
    assert axis in ('x','y','z','tx','ty','tz')
    assert seconds in (2,3,4,6,12)
    assert label and label not in [t[0] for t in parts],label
    old=base.v,base.f,base.colors
    base.v,base.f,base.colors=[],[],[]
    try:
        yield
        assert base.f,label
        parts.append((label,V(pivot),axis,travel,seconds,delay,radius,base.v,base.f,base.colors))
    finally:
        base.v,base.f,base.colors=old

def gltf(v):
    return [round(x,6) for x in (v.x,v.z,-v.y)]

def finish(focus,smooth=(),*,parking=None):
    assert len(parts)>=2
    if original is None:
        save(smooth)
    else:
        # Repeat the original 2 s pennant six times within the working cycle.
        for obj in bpy.context.scene.objects:
            if obj.type!='MESH' or not obj.data.shape_keys:continue
            for curve in obj.data.shape_keys.animation_data.action.fcurves:
                keys=[tuple(k.co) for k in curve.keyframe_points]
                for loop in range(1,6):
                    for t,value in keys:
                        point=curve.keyframe_points.insert(t+48*loop,value)
                        point.interpolation='LINEAR'
            obj.data.update()
        bpy.context.preferences.filepaths.save_version=0
        assert all(abs(v)<.001 for v in original.location)

    scene=bpy.context.scene
    scene.frame_start,scene.frame_end,scene.render.fps=0,287,24
    out=base.out/'animated'
    out.mkdir(parents=True,exist_ok=True)
    material=bpy.context.view_layer.objects.active.data.materials[0]
    tracks=[]
    for number,(label,pivot,axis,travel,seconds,delay,radius,verts,faces,colors) in enumerate(parts):
        name='Deck%02d'%number
        mesh=bpy.data.meshes.new(name)
        mesh.from_pydata([V(v)-pivot for v in verts],[],faces)
        mesh.update()
        paint=mesh.color_attributes.new(name='Paint',type='BYTE_COLOR',domain='CORNER')
        paint.data.foreach_set('color_srgb',colors)
        uv=mesh.uv_layers.new(name='Tile 4m')
        for face in mesh.polygons:
            k=max(range(3),key=lambda i:abs(face.normal[i]))
            for j in face.loop_indices:
                p=verts[mesh.loops[j].vertex_index]
                uv.data[j].uv=[p[i]/4 for i in range(3) if k!=i]
        mesh.materials.append(material)
        ob=bpy.data.objects.new(name,mesh)
        scene.collection.objects.link(ob)
        ob.location=pivot
        ob['fitting']=label
        direction=V((0,0,0))
        index='xyz'.index(axis[-1])
        direction[index]=1
        slide=axis.startswith('t')
        spin=not slide and abs(travel)==360
        amplitude=travel if slide else radians(travel)
        for frame in range(0,289,3):
            phase=(frame/24+delay)/seconds
            amount=amplitude*(phase if spin else .5-.5*cos(tau*phase))
            if slide:
                ob.location=pivot+amount*direction
                ob.keyframe_insert('location',frame=frame)
                if radius:
                    # Positive travel along Blender Y rolls about negative X.
                    ob.rotation_euler.x=-amount/radius
                    ob.keyframe_insert('rotation_euler',frame=frame)
            else:
                ob.rotation_euler[index]=amount
                ob.keyframe_insert('rotation_euler',frame=frame)
        action=ob.animation_data.action
        action.name=label
        for fc in action.fcurves:
            for k in fc.keyframe_points:k.interpolation='LINEAR'
        tracks.append(dict(name=name,label=label,pivot=gltf(pivot),axis=gltf(direction),slide=slide,
                           amplitude=amplitude,period=seconds,delay=delay))
        if radius:tracks[-1]['radius']=radius
    scene.frame_set(0)
    bpy.ops.wm.save_as_mainfile(filepath=str(out/(base.name+'.blend')),compress=True)
    bpy.ops.export_scene.gltf(filepath=str(out/(base.name+'.glb')),export_vertex_color='ACTIVE',
        export_animations=True,export_animation_mode='ACTIVE_ACTIONS',export_nla_strips_merged_animation_name='Under way',export_frame_range=False,
        export_force_sampling=True,export_frame_step=3,export_extras=True)
    rig=dict(focus=gltf(V(focus)),tracks=tracks)
    if parking:rig['parking']=[[x,-y] for x,y in parking]
    (base.out/(base.name+'.motion.json')).write_text(json.dumps(rig,indent=2)+'\n')
