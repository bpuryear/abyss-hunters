"""Shared Blender rigid-motion and mesh intersection checks for period ships."""
from itertools import combinations
from math import sin, tau
from pathlib import Path
import sys

import bpy
from mathutils.bvhtree import BVHTree


def tree(obj):
    return BVHTree.FromPolygons(
        [obj.matrix_world @ v.co for v in obj.data.vertices],
        [p.vertices[:] for p in obj.data.polygons], all_triangles=True)


def at_joint(obj, face, hull, deck, joint):
    # Bound both triangles in pivot-relative Blender metres. A shaft extends
    # forward along +Y, while the other mounts turn about vertical Z.
    part = [obj.data.vertices[i].co for i in obj.data.polygons[face].vertices]
    body = [hull.data.vertices[i].co - obj.location for i in hull.data.polygons[deck].vertices]
    return joint(obj.name, part, body)


def describe(obj, face):
    # Report ship coordinates (Y up, +Z aft) for locating the faces in source.
    points = []
    for i in obj.data.polygons[face].vertices:
        x, y, z = obj.matrix_world @ obj.data.vertices[i].co
        points.append((round(x, 4), round(z, 4), round(-y, 4)))
    return obj.name, face, points


def check(path, names, joint):
    bpy.ops.wm.open_mainfile(filepath=str(path))
    scene = bpy.context.scene
    assert (scene.frame_start, scene.frame_end, scene.render.fps) == (0, 192, 24)
    hull = scene.objects['Hull']
    moving = [scene.objects[name] for name in names]
    assert {o for o in scene.objects if o.type == 'MESH'} == {hull, *moving}
    for obj in moving:
        assert obj.parent == hull and obj.animation_data and obj.animation_data.action, obj.name
        assert obj['axis'] == ('z' if obj.name.endswith('Screw') else 'y'), obj.name
        assert obj['amplitude'] != 0 and (obj['axis'] == 'z' or obj['turnCycles'] > 0), obj.name
        for curve in obj.animation_data.action.fcurves:
            assert all(k.interpolation == 'LINEAR' for k in curve.keyframe_points), obj.name
    fixed = tree(hull)
    for frame in range(193):
        scene.frame_set(frame)
        t = tau * frame / 192
        parts = {}
        for obj in moving:
            amplitude = obj['amplitude']
            if obj['axis'] == 'z':
                expected = (0, -amplitude*t, 0)
            else:
                expected = (0, 0, amplitude*sin(obj['turnCycles']*t))
            assert all(abs(a-b) < .0001 for a, b in zip(obj.rotation_euler, expected)), (
                path, frame, obj.name, obj.rotation_euler[:], expected)
            parts[obj] = tree(obj)
            for face, deck in parts[obj].overlap(fixed):
                assert at_joint(obj, face, hull, deck, joint), (
                    path, frame, describe(obj, face), describe(hull, deck))
        for a, b in combinations(moving, 2):
            for i, j in parts[a].overlap(parts[b]):
                raise AssertionError((path, frame, describe(a, i), describe(b, j)))
    print(path.name, 'clearance passed at 193 poses')


def check_pair(vessel, names, joint):
    folder = Path(sys.argv[sys.argv.index('--') + 1]).resolve()
    for suffix in ('.blend', '-LOD1.blend'):
        check(folder / (vessel + suffix), names, joint)
