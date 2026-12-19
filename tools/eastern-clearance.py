"""blender -b -t 2 --python-exit-code 1 -P tools/eastern-clearance.py -- RIG_DIRECTORY"""
from itertools import combinations
from pathlib import Path
import sys

import bpy
from mathutils.bvhtree import BVHTree


def vertices(obj, faces):
    for face in set(faces):
        for i in obj.data.polygons[face].vertices:
            yield obj.data.vertices[i].co


def check(folder, ship):
    bpy.ops.wm.open_mainfile(filepath=str(folder / (ship + '-rig.blend')))
    scene = bpy.context.scene
    hull = scene.objects[ship + 'Hull']
    lower, first, upper, second = [scene.objects[n] for n in
                                   ('House1', 'Barrel1', 'House2', 'Barrel2')]
    houses = [scene.objects['House'+str(i)] for i in range(3, 7)]
    tubes = [scene.objects['Barrel'+str(i)] for i in range(3, 7)]
    parts = [hull, lower, first, upper, second, *houses, *tubes]
    assert len(parts) == len(scene.objects)
    polygons = {o: [p.vertices[:] for p in o.data.polygons] for o in parts}
    trees = {}
    single = ship == 'udaloy'
    skirt, radius, sleeve = (.85, 2.23, 2.2) if single else (.63, 3.53, 1.91)
    gap = float('inf')
    assert (scene.frame_start, scene.frame_end) == (0, 288)
    for frame in range(289):
        scene.frame_set(frame)
        for obj in parts:
            if obj == hull and frame:
                continue
            points = [obj.matrix_world @ v.co for v in obj.data.vertices]
            trees[obj] = BVHTree.FromPolygons(points, polygons[obj])
            if not single and obj == hull:
                # From inside the bridge, the forward wall must intersect
                # the jamb and the outer leaf must sit just beyond it.
                for side in (-1, 1):
                    ray = (0, 1, 0)
                    def hit(y):
                        point = trees[hull].ray_cast((side*4.15, y, 14.4), ray)[0]
                        assert point is not None
                        return point.y
                    jamb = hit(26.8)
                    wall = hit(jamb+.001)
                    assert abs(wall-27) < .001 and 0 < wall-jamb < .06
                    assert abs(hit(wall+.10) - wall - .135) < .001
            if single and obj == lower:
                roof = max(v.z for v in points)
            if single and obj == second:
                # Conservative vertical separation, even when swung off the roof.
                gap = min(gap, min(v.z for v in points) - roof)
                assert gap > 0, (ship, frame, gap)
        for a, b in combinations(parts, 2):
            hits = trees[a].overlap(trees[b])
            info = (ship, frame, a.name, b.name, hits[:1])
            if a != b.parent:
                assert not hits, info
                continue
            assert hits, info
            left, right = zip(*hits)
            if b in houses:
                assert a == hull
                assert all(.79 <= v.z <= .85 for v in vertices(b, right)), info
                assert all((v - b.location).xy.length < .80 and
                           .77 <= v.z - b.location.z < .82
                           for v in vertices(a, left)), info
            elif b in tubes:
                assert all(abs(v.x) <= .88 for v in vertices(a, left)), info
                assert all(abs(v.x) <= .88 for v in vertices(b, right)), info
            elif a == hull:
                # Only the skirt can meet its own fixed circular seat.
                assert all(v.z <= skirt for v in vertices(b, right)), info
                assert all((v - b.location).xy.length <= radius and
                           (.67 if single else .33) <= v.z - b.location.z <= skirt
                           for v in vertices(a, left)), info
            else:
                # Restrict contact to the trunnion/sleeve in barrel-local space.
                assert all(abs(v.y) <= sleeve for v in vertices(b, right)), info
    print(ship, '289 poses clear', f'lower roof margin >= {gap:.3f}' if single else '')


for name in ('udaloy', 'sovremenny'):
    check(Path(sys.argv[sys.argv.index('--') + 1]).resolve(), name)
