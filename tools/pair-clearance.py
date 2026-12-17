"""blender -b --python-exit-code 1 -P tools/pair-clearance.py -- /tmp/pair-assets"""
from itertools import combinations
from math import hypot, tau
from pathlib import Path
import sys

import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree


def tree(obj):
    return BVHTree.FromPolygons(
        [obj.matrix_world @ v.co for v in obj.data.vertices],
        [p.vertices[:] for p in obj.data.polygons], all_triangles=True)


def joint(obj, index, origin, start, end, radius):
    # Limit the entire contacting triangle to a coaxial cylinder in metres.
    for i in obj.data.polygons[index].vertices:
        v = obj.data.vertices[i].co - origin
        if not (start <= v.y <= end and hypot(v.x, v.z) <= radius):
            return False
    return True


def check(path, name, directions, collar, shaft):
    bpy.ops.wm.open_mainfile(filepath=str(path))
    scene = bpy.context.scene
    assert (scene.frame_start, scene.frame_end) == (0, 48)
    hull = scene.objects[name]
    screws = [scene.objects[key] for key in directions]
    assert {o for o in scene.objects if o.type == 'MESH'} == {hull, *screws}
    assert all(o.parent == hull for o in screws)
    fixed = tree(hull)
    for frame in range(49):
        scene.frame_set(frame)
        moving = {}
        for obj in screws:
            angle = directions[obj.name] * tau * frame / 48
            assert abs(obj.rotation_euler.y - angle) < .0001, (path, frame, obj.name)
            moving[obj] = tree(obj)
            for face, body in moving[obj].overlap(fixed):
                assert (joint(obj, face, Vector(), *collar) and
                        joint(hull, body, obj.location, *shaft)), (
                    path, frame, obj.name, face, hull.name, body)
        for a, b in combinations(screws, 2):
            assert not moving[a].overlap(moving[b]), (path, frame, a.name, b.name)
    print(path.name, 'clearance passed at 49 poses')


folder = Path(sys.argv[sys.argv.index('--') + 1]).resolve()
for suffix in ('.blend', '-LOD1.blend'):
    # Victor's tapered stern spans a single long strip of triangles.
    # Only the forward collar and cap may overlap it, never the blade roots.
    check(folder / ('C04' + suffix), 'Victor III', {'Screw': -1},
          (.639, .841, 1.291), (-1.281, 3.491, 2.091))
    check(folder / ('P9' + suffix), 'Oberon', {'Port': -1, 'Starboard': 1},
          (.289, .381, .315), (.299, 2.371, .319))
