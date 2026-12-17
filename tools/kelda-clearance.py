"""blender -b --python-exit-code 1 -P tools/kelda-clearance.py -- /tmp/kelda"""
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
    moving = [scene.objects[key] for key in ('Screw', 'Hose1', 'Hose2', 'Hose3', 'Hose4', 'Scanner')]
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
            elif obj.name == 'Scanner':
                expected = (0, 0, angle)
            else:
                phase = -.24 * obj.location.y
                swing = .032 * sin(2 * angle + phase) + .012 * sin(angle - phase)
                expected = (swing, 0, 0)
            assert all(abs(a-b) < .0001 for a, b in zip(obj.rotation_euler, expected)), (
                path, frame, obj.name, obj.rotation_euler[:], expected)
            for face, deck in parts[obj].overlap(fixed):
                assert joint(obj, face, hull, deck), (path, frame, obj.name, face, deck)
    print(path.name, 'clearance passed at 193 poses')


def joint(obj, face, hull, deck):
    # Bound both triangles in metres relative to their common pivot.
    part = [obj.data.vertices[i].co for i in obj.data.polygons[face].vertices]
    body = [hull.data.vertices[i].co - obj.location for i in hull.data.polygons[deck].vertices]
    if obj.name == 'Scanner':
        return (all(abs(v.z) < .001 and hypot(v.x, v.y) < .587 for v in part)
                and all(-.981 <= v.z <= .001 and hypot(v.x, v.y) < .321 for v in body))
    if obj.name == 'Screw':
        # The shaft is one long strip. Only the forward collar can touch it.
        return (all(.249 <= v.y <= .371 and hypot(v.x, v.z) < .571 for v in part)
                and all(.269 <= v.y <= 11.251 and hypot(v.x, v.z) < .441 for v in body))
    # Each hose has two ends. Require contact at the same hanger, including
    # the short feed pipe that extends inboard from the inner hanger.
    side = 1 if part[0].x > 0 else -1
    width = .621 if side * obj.location.x < 0 else .291
    return (all(abs(v.x - side * .89) < .241 and hypot(v.y, v.z) < 1.261 for v in part)
            and all(abs(v.x - side * .89) < width and hypot(v.y, v.z) < .359 for v in body))


folder = Path(sys.argv[sys.argv.index('--') + 1]).resolve()
for suffix in ('.blend', '-LOD1.blend'):
    check(folder / ('C05' + suffix))
