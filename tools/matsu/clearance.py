"""blender -b --python-exit-code 1 -P tools/matsu/clearance.py -- OUTPUT"""
from itertools import combinations
from math import hypot, sin, tau
from pathlib import Path
import sys

import bpy
from mathutils.bvhtree import BVHTree


NAMES = ('ForeGun', 'AftGun', 'AAFore', 'AAAft', 'AAPort', 'AAStarboard',
         'Searchlight', 'PortScrew', 'StarboardScrew')


def tree(obj):
    return BVHTree.FromPolygons(
        [obj.matrix_world @ v.co for v in obj.data.vertices],
        [p.vertices[:] for p in obj.data.polygons], all_triangles=True)


def joint(obj, face, hull, deck):
    # Bound both triangles in pivot-relative Blender metres. A shaft extends
    # forward along +Y, while the other mounts turn about vertical Z.
    part = [obj.data.vertices[i].co for i in obj.data.polygons[face].vertices]
    body = [hull.data.vertices[i].co - obj.location for i in hull.data.polygons[deck].vertices]
    if obj.name.endswith('Screw'):
        return (all(.129 <= v.y <= .291 and hypot(v.x, v.z) <= .291 for v in part)
                and all(.269 <= v.y <= 11.001 and hypot(v.x, v.z) <= .167 for v in body))
    if obj.name == 'Searchlight':
        return (all(-.001 <= v.z <= .211 and hypot(v.x, v.y) <= .371 for v in part)
                and all(-.521 <= v.z <= .001 and hypot(v.x, v.y) <= .251 for v in body))
    if obj.name.startswith('AA'):
        return (all(.179 <= v.z <= .741 and hypot(v.x, v.y) <= .571 for v in part)
                and all(-.001 <= v.z <= .191 and hypot(v.x, v.y) <= .881 for v in body))
    return (all(.359 <= v.z <= .561 and hypot(v.x, v.y) <= 1.201 for v in part)
            and all(-.001 <= v.z <= .361 and hypot(v.x, v.y) <= .861 for v in body))


def describe(obj, face):
    # Report ship coordinates (Y up, +Z aft) for locating the faces in source.
    points = []
    for i in obj.data.polygons[face].vertices:
        x, y, z = obj.matrix_world @ obj.data.vertices[i].co
        points.append((round(x, 4), round(z, 4), round(-y, 4)))
    return obj.name, face, points


def check(path):
    bpy.ops.wm.open_mainfile(filepath=str(path))
    scene = bpy.context.scene
    assert (scene.frame_start, scene.frame_end, scene.render.fps) == (0, 192, 24)
    hull = scene.objects['Hull']
    moving = [scene.objects[name] for name in NAMES]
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
                assert joint(obj, face, hull, deck), (
                    path, frame, describe(obj, face), describe(hull, deck))
        for a, b in combinations(moving, 2):
            for i, j in parts[a].overlap(parts[b]):
                raise AssertionError((path, frame, describe(a, i), describe(b, j)))
    print(path.name, 'clearance passed at 193 poses')


folder = Path(sys.argv[sys.argv.index('--') + 1]).resolve()
for name in ('Matsu.blend', 'Matsu-LOD1.blend'):
    check(folder / name)
