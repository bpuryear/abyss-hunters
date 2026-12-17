"""blender -b --python-exit-code 1 -P tools/fort-clearance.py -- /tmp/fort-blender"""
from itertools import combinations
from math import hypot, sin, tau
from pathlib import Path
import sys

import bpy
from mathutils.bvhtree import BVHTree


def tree(obj):
    return BVHTree.FromPolygons(
        [obj.matrix_world @ v.co for v in obj.data.vertices],
        [p.vertices[:] for p in obj.data.polygons], all_triangles=True)


def check(path):
    bpy.ops.wm.open_mainfile(filepath=str(path))
    scene = bpy.context.scene
    assert (scene.frame_start, scene.frame_end) == (0, 192)
    hull = scene.objects['Hull']
    moving = [scene.objects[key] for key in ('Screw', 'HookPort', 'HookStarboard', 'BridgeRadar')]
    assert {o for o in scene.objects if o.type == 'MESH'} == {hull, *moving}
    assert all(o.parent == hull for o in moving)
    fixed = tree(hull)
    for frame in range(193):
        scene.frame_set(frame)
        parts = {o: tree(o) for o in moving}
        for a, b in combinations(moving, 2):
            assert not parts[a].overlap(parts[b]), (path, frame, a.name, b.name)
        for obj in moving:
            angle = tau * frame / 192
            if obj.name == 'Screw':
                expected = (0, -3 * angle, 0)
            elif obj.name == 'BridgeRadar':
                expected = (0, 0, 2 * angle)
            else:
                expected = (.06 * sin(2 * angle), 0, 0)
            assert all(abs(a-b) < .0001 for a, b in zip(obj.rotation_euler, expected)), (
                path, frame, obj.name, obj.rotation_euler[:], expected)
            for face, deck in parts[obj].overlap(fixed):
                assert joint(obj, face, hull, deck), (path, frame, obj.name, face, deck)
    print(path.name, 'clearance passed at 193 poses')


def joint(obj, face, hull, deck):
    # Bound both triangles in metres relative to their common pivot.
    part = [obj.data.vertices[i].co for i in obj.data.polygons[face].vertices]
    body = [hull.data.vertices[i].co - obj.location for i in hull.data.polygons[deck].vertices]
    if obj.name == 'BridgeRadar':
        return (all(abs(v.z) < .001 and hypot(v.x, v.y) < .491 for v in part)
                and all(-1.751 <= v.z <= .001 and hypot(v.x, v.y) < .311 for v in body))
    if obj.name == 'Screw':
        # The shaft is one long strip. Only the forward collar can touch it.
        return (all(.279 <= v.y <= .381 and hypot(v.x, v.z) < .641 for v in part)
                and all(.309 <= v.y <= 14.601 and hypot(v.x, v.z) < .431 for v in body))
    # Each entire fall is a single strip. Only its own crane head can touch it.
    side = 1 if part[0].x > 0 else -1
    return (all(-6.171 <= v.z <= .001 and hypot(v.x - side * .19, v.y) < .057 for v in part)
            and all(abs(v.x) < .531 and hypot(v.y, v.z) < .371 for v in body))


folder = Path(sys.argv[sys.argv.index('--') + 1]).resolve()
for suffix in ('.blend', '-LOD1.blend'):
    check(folder / ('P7' + suffix))
