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
    # These rigs have fixed sockets on the hull, except for the fender.
    # Its ropes run through two moving mitts without piercing the hands.
    supported = model in {'castle', 'island', 'hunt', 'hvid', 'agdlek', 'sierra', 'akula', 'slava', 'estienne',
                          'belo', 'coutinho', 'cacine', 'gabriel', 'kaiser', 'sliva',
                          'tarantul', 'osa', 'nanuchka', 'zhuk', 'stenka', 'turya'}
    if supported:
        hull, = [o for o in scene.objects if o.type == 'MESH' and not o.get('fitting')]
        body = surfaces(hull)
    if model == 'agdlek':
        grips = [o for o in parts if o['fitting'] in ('After sleeve', 'Forward sleeve')]
        assert len(grips) == 2 and any(o['fitting'] == 'Cork fender' for o in parts)
    collisions = {}
    for frame in range(0, 288, 3):
        scene.frame_set(frame)
        trees = [(o['fitting'], surfaces(o)) for o in parts]
        if supported:
            for name, tree in trees:
                if model == 'agdlek' and name == 'Cork fender':
                    # Check proximity on both sides of the bridle in metres.
                    # The collision check below also rejects a pierced glove.
                    for hand in grips:
                        if not any(tree.find_nearest(hand.matrix_world @ v.co, .02)[0] is not None
                                   for v in hand.data.vertices):
                            raise ValueError(f'{model} {hand.name} lost the line at frame {frame}')
                    continue
                if not tree.overlap(body):
                    raise ValueError(f'{model} {name} lost hull contact at frame {frame}')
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
