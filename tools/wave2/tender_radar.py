"""Tender navigation radar. Keep the drive fixed and turn only the open array."""
from slip import *
from batteries.rig import separate


def scanner(x,y,z):
    post(x,y,z,.53,.12,deck,12)
    post(x,y,z+.12,.42,.51,steel,12,.74)
    post(x,y,z+.63,.34,.12,black,12)

    # The patrol packer expects each rotating part to occupy a contiguous suffix.
    start=len(base.v)
    post(x,y,z+.75,.31,.24,pale,12)
    box(x,y,z+.92,1.16,.47,.25,shade,.09,t=.82)
    box(x,y,z+1.12,5,.34,.37,white,.06)
    box(x,y+.17,z+1.19,4.82,.035,.22,deck)
    for side in sides:
        box(x+side*2.46,y,z+1.11,.12,.36,.39,steel,.02)
        rod((x+side*.28,y-.06,z+.87),(x+side*1.6,y-.06,z+1.15),.057,ash)
    return start


def finish_tender(pin,center,turns):
    assert isinstance(turns,int) and turns
    start=scanner(*center)
    finish(*pin)
    name,out=base.name,base.out
    ob=bpy.data.objects[name]
    ob.select_set(True)
    group=ob.data.attributes.new('_BATTERY','FLOAT','POINT')
    for j in range(start,len(base.v)):
        group.data[j].value=1
    x,y,z=center
    ob['scanners']=json.dumps([dict(base=[x,z,-y],turns=turns)],separators=(',',':'))
    bpy.ops.wm.save_as_mainfile(filepath=str(out/(name+'.blend')),compress=True)
    bpy.ops.export_scene.gltf(filepath=str(out/(name+'.glb')),use_selection=True,
                             export_vertex_color='ACTIVE',export_attributes=True,
                             export_extras=True,export_animations=False)

    scene=bpy.context.scene
    scene.frame_start=0
    scene.frame_end=288
    scene.render.fps=24
    hull=separate(ob,0,name+'Hull',V())
    rotor=separate(ob,1,'Scanner1',V(center))
    rotor.parent=hull
    bpy.context.view_layer.objects.active=hull
    bpy.data.objects.remove(ob,do_unlink=True)
    # Preserve signed, multi-turn travel before glTF samples the rotations.
    for frame in range(scene.frame_end+1):
        rotor.rotation_euler.z=tau*turns*frame/scene.frame_end
        rotor.keyframe_insert(data_path='rotation_euler',index=2,frame=frame)
    for point in rotor.animation_data.action.fcurves[0].keyframe_points:
        point.interpolation='LINEAR'
    scene.frame_set(0)
    bpy.ops.wm.save_as_mainfile(filepath=str(out/(name+'-rig.blend')),compress=True)
    bpy.ops.export_scene.gltf(filepath=str(out/(name+'-rig.glb')),use_selection=True,
                             export_vertex_color='ACTIVE',export_animation_mode='SCENE',
                             export_anim_scene_split_object=False,export_negative_frame='SLIDE')
