"""Single-draw patrol mesh and editable deck hierarchy from the same geometry."""
import bpy, bmesh, json
from math import radians
from mathutils import Vector as V


def place(builder,artist,x,y,z,dx,dy,keys):
    """Author facing local +Y, place at one of the four cardinal headings."""
    v,limits,mounts=builder.v,builder.limits,builder.mounts
    start=len(v)
    artist.draw(builder)
    assert len(limits)==3*len(mounts)+2 and start<limits[-2]<limits[-1]<len(v)
    for i in range(start,len(v)):
        a,b,c=v[i]
        v[i]=(x+dy*a+dx*b,y-dx*a+dy*b,z+c)
    limits.append(len(v))
    a,b,h=builder.pivots[-1]
    entry=dict(base=[x,z,-y],joint=[dy*a+dx*b,h,dx*a-dy*b],
               keys=[[t,yaw,(dx or dy)*pitch] for t,yaw,pitch in keys])
    if dx:entry['side']=dx
    mounts.append(entry)


def separate(ob,part,name,pivot):
    # Copy the finished paint, UVs and split normals into a rigid part.
    data=ob.data.copy()
    bm=bmesh.new()
    bm.from_mesh(data)
    group=bm.verts.layers.float['_BATTERY']
    bmesh.ops.delete(bm,geom=[v for v in bm.verts if v[group]!=part],context='VERTS')
    for v in bm.verts:
        v.co-=pivot
    bm.verts.layers.float.remove(group)
    bm.to_mesh(data)
    bm.free()
    node=bpy.data.objects.new(name,data)
    bpy.context.collection.objects.link(node)
    node.location=pivot
    node.select_set(True)
    return node


def animate(ob,name,mounts,OUT,scanners):
    scene=bpy.context.scene
    scene.frame_start=0
    scene.frame_end=288
    scene.render.fps=24
    ob.select_set(False)
    hull=separate(ob,0,ob.name+'Hull',V())
    for i,mount in enumerate(mounts):
        x,h,v=mount['base']
        base=V((x,-v,h))
        x,h,v=mount['joint']
        joint=V((x,-v,h))
        house=separate(ob,1+2*i,'House'+str(i+1),base)
        house.parent=hull
        barrel=separate(ob,2+2*i,'Barrel'+str(i+1),base+joint)
        barrel.parent=house
        barrel.location=joint
        for t,a,e in mount['keys']:
            # Outboard tubes pitch about Blender Y (negative glTF Z).
            pitch=(barrel,1,-e) if 'side' in mount else (barrel,0,e)
            for part,index,angle in [(house,2,a),pitch]:
                part.rotation_euler[index]=radians(angle)
                part.keyframe_insert(data_path='rotation_euler',index=index,frame=t*24)
        # Horizontal handles at one third give the same smoothstep as patrol.
        for part in (house,barrel):
            for f in part.animation_data.action.fcurves:
                points=f.keyframe_points
                for j,q in enumerate(points):
                    q.handle_left_type=q.handle_right_type='FREE'
                    t,angle=q.co
                    if j:q.handle_left=((2*t+points[j-1].co.x)/3,angle)
                    if j+1<len(points):q.handle_right=((2*t+points[j+1].co.x)/3,angle)
    for i,scanner in enumerate(scanners):
        x,h,v=scanner['base']
        rotor=separate(ob,1+2*len(mounts)+i,'Scanner'+str(i+1),V((x,-v,h)))
        rotor.parent=hull
        # Keep the signed, unwrapped angle until glTF samples the scene.
        for frame,angle in [(0,0),(scene.frame_end,360*scanner['turns'])]:
            rotor.rotation_euler.z=radians(angle)
            rotor.keyframe_insert(data_path='rotation_euler',index=2,frame=frame)
        for point in rotor.animation_data.action.fcurves[0].keyframe_points:
            point.interpolation='LINEAR'
    bpy.context.view_layer.objects.active=hull
    bpy.data.objects.remove(ob,do_unlink=True)
    scene.frame_set(0)
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT/(name+'-rig.blend')),compress=True)
    bpy.ops.export_scene.gltf(filepath=str(OUT/(name+'-rig.glb')),use_selection=True,
                             export_vertex_color='ACTIVE',export_animation_mode='SCENE',
                             export_anim_scene_split_object=False,export_negative_frame='SLIDE')


def export_rig(ob,limits,mounts,OUT,scanners=()):
    m=ob.data
    name=ob.name
    assert len(limits)==3*len(mounts)
    group=m.attributes.new('_BATTERY','FLOAT','POINT')
    # One drawing mesh for the fleet atlas. Each moving component starts
    # with a fresh set of vertices, including the two bearing surfaces.
    for i,(a,b,c) in enumerate(zip(limits[0::3],limits[1::3],limits[2::3])):
        for j in range(a,c):
            group.data[j].value=1+2*i+(j>=b)
    first_scanner=1+2*len(mounts)
    previous=limits[-1] if limits else 0
    for part,scanner in enumerate(scanners,first_scanner):
        start,end=scanner['start'],scanner['end']
        assert previous<=start<end<=len(m.vertices)
        assert isinstance(scanner['turns'],int) and scanner['turns']
        for j in range(start,end):
            group.data[j].value=part
        previous=end
    bm=bmesh.new()
    bm.from_mesh(m)
    layer=bm.verts.layers.float['_BATTERY']
    for part in range(first_scanner+len(scanners)):
        bmesh.ops.remove_doubles(bm,verts=[v for v in bm.verts if v[layer]==part],dist=.00001)
    for edge in bm.edges:
        if edge.is_manifold and edge.calc_face_angle()>radians(44):
            edge.smooth=False
    bm.to_mesh(m)
    bm.free()
    ob['batteries']=json.dumps(mounts,separators=(',',':'))
    if scanners:
        ob['scanners']=json.dumps([dict(base=s['base'],turns=s['turns']) for s in scanners],
                                  separators=(',',':'))
    print(name,len(m.loop_triangles))
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT/(name+'.blend')),compress=True)
    bpy.ops.export_scene.gltf(filepath=str(OUT/(name+'.glb')),export_format='GLB',use_selection=True,export_vertex_color='ACTIVE',
                             export_attributes=True,export_extras=True)
    animate(ob,name,mounts,OUT,scanners)
