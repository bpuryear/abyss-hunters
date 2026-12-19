"""Editable, in-place northern gannet flight study from gannet.py (Blender 4.3).
blender -b -t 2 --python-exit-code 1 -P models/fauna/gannet_flight.py -- /tmp/gannet/gannet.blend
"""
import sys
from math import cos, sin, tau
from pathlib import Path

import bpy
from mathutils import Vector


# Absolute hinge positions in the span/elevation plane from models/gannets.js.
JOINTS = (('Shoulder', .078, .012), ('Elbow', .26, .043), ('Wrist', .535, .05))
SIDES = ((-1, '.L'), (1, '.R'))  # bill faces -Y
FPS = 60
END = 432  # one 0.87 rad/s glide envelope, rounded to the nearest frame


def bind(bird):
    data = bpy.data.armatures.new('Gannet skeleton')
    rig = bpy.data.objects.new('Flight', data)
    bpy.context.collection.objects.link(rig)
    bird.select_set(False)
    rig.select_set(True)
    bpy.context.view_layer.objects.active = rig
    data.display_type = 'STICK'
    bpy.ops.object.mode_set(mode='EDIT')
    root = data.edit_bones.new('Body')
    root.head, root.tail = (0, -.15, 0), (0, .2, 0)
    for side, suffix in SIDES:
        parent = root
        for i, (name, x, z) in enumerate(JOINTS):
            bone = data.edit_bones.new(name + suffix)
            bone.head = (side*x, 0, z)
            tx, tz = JOINTS[i+1][1:] if i+1 < len(JOINTS) else (.911, .006)
            bone.tail = (side*tx, 0, tz)
            bone.parent = parent
            bone.use_connect = parent != root
            bone.align_roll(Vector((0, 1, 0)))
            parent = bone
    bpy.ops.object.mode_set(mode='OBJECT')

    # Each rest vertex follows the outermost hinge it crosses, as in the shader.
    groups = {bone.name: [] for bone in data.bones}
    for v in bird.data.vertices:
        x = abs(v.co.x)
        suffix = '.R' if v.co.x > 0 else '.L'
        name = 'Body'
        if x > .09:
            joint = 2 if x > .535 else 1 if x > .26 else 0
            name = JOINTS[joint][0] + suffix
        groups[name].append(v.index)
    for name, indices in groups.items():
        bird.vertex_groups.new(name=name).add(indices, 1., 'REPLACE')
    bird.parent = rig
    bird.modifiers.new('Flight', 'ARMATURE').object = rig
    return rig


def animate(rig):
    scene = bpy.context.scene
    scene.render.fps = FPS
    scene.frame_start, scene.frame_end = 0, END
    body = rig.pose.bones['Body']
    for frame in range(END+1):
        # Centre a representative 3 Hz burst from seabird-tracks.js within a glide.
        t = (frame - END/2)/FPS
        power = max(0., min(1., 2*cos(.87*t)-.5))
        power *= power*(3-2*power)
        if abs(t) > 1.6 and frame not in (0, END):
            continue
        lift, lag = power*sin(tau*3*t), power*cos(tau*3*t)
        body.location.z = -.016*lift
        body.keyframe_insert(data_path='location', index=2, frame=frame)
        angles = (.38*lift, .12*lift-.10*lag, .18*lift-.33*lag)
        for side, suffix in SIDES:
            for (name, _, _), angle in zip(JOINTS, angles):
                bone = rig.pose.bones[name + suffix]
                bone.rotation_mode = 'XYZ'
                # Local Z points aft, so negative rotation lifts the right wing.
                bone.rotation_euler.z = -side*angle
                bone.keyframe_insert(data_path='rotation_euler', index=2, frame=frame)
    action = rig.animation_data.action
    action.name = 'Northern gannet • glide and beat'
    for curve in action.fcurves:
        curve.modifiers.new('CYCLES')
    scene.frame_set(0)


def build(source):
    if source.name != 'gannet.blend':
        raise ValueError('Expected the gannet.blend rest model from gannet.py')
    bpy.ops.wm.open_mainfile(filepath=str(source))
    bpy.context.preferences.filepaths.save_version = 0
    animate(bind(bpy.data.objects['Northern gannet']))
    bpy.ops.wm.save_as_mainfile(filepath=str(source.with_name('soar.blend')), compress=True)
    bpy.ops.export_scene.gltf(filepath=str(source.with_name('soar.glb')), export_format='GLB',
        export_yup=True, export_animations=True, export_animation_mode='ACTIONS',
        export_force_sampling=True, export_skins=True, export_rest_position_armature=True,
        export_texcoords=True, export_normals=True, export_cameras=False, export_lights=False)


if __name__ == '__main__':
    build(Path(sys.argv[sys.argv.index('--')+1]).resolve())
