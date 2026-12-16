"""Check independent moving parts at every keyed pose of the 12-second loop.

blender -b -t 1 --factory-startup --python-exit-code 1 -P tools/wave3/clearance.py -- tools/atlantic12/models whidbey blackswan bogue u175
"""
import sys
from pathlib import Path
from itertools import combinations

import bpy
from mathutils.bvhtree import BVHTree


def surfaces(obj):
    mesh = obj.data
    verts = [obj.matrix_world @ v.co for v in mesh.vertices]
    return BVHTree.FromPolygons(verts, [p.vertices[:] for p in mesh.polygons])


def check(folder, model):
    bpy.ops.wm.open_mainfile(filepath=str(folder / 'animated' / (model + '.blend')))
    scene = bpy.context.scene
    parts = [o for o in scene.objects if o.type == 'MESH' and o.get('fitting')]
    assert len(parts) >= 2, model
    collisions = {}
    for frame in range(0, 288, 3):
        scene.frame_set(frame)
        trees = [(o['fitting'], surfaces(o)) for o in parts]
        for (name, a), (other, b) in combinations(trees, 2):
            if a.overlap(b):
                collisions.setdefault((name, other), []).append(frame)
    if collisions:
        raise ValueError(f'{model} moving surfaces intersect at frames {collisions}')
    print(model, len(parts), 'parts, 96 poses clear', flush=True)


directory, *names = sys.argv[sys.argv.index('--') + 1:]
if not names:
    raise ValueError('Pass the model directory followed by model IDs')
for name in names:
    check(Path(directory).resolve(), name)
