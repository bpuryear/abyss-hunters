"""Reject overlapping same-facing rectangular panels.
Sample surface contacts over the art loop, including intentional pivot overlaps.
Run in Blender with -- path/to/props merlin kite skua gannet tern osprey fulmar cormorant.
"""
import bpy as b
import sys,json
from pathlib import Path
from collections import defaultdict
from mathutils import Matrix,Vector
from mathutils.bvhtree import BVHTree
props,*names=sys.argv[sys.argv.index('--')+1:]

def panel_overlaps(mesh):
    """Find same-facing, coplanar rectangular panels within one rigid mesh.

    Round metres to micrometres to absorb float noise. Shared edges and
    opposite-facing joins do not cover the same visible area.
    """
    planes = defaultdict(list)
    hits = []
    for face in mesh.polygons:
        if len(face.vertices) != 4:
            continue
        points = [mesh.vertices[i].co for i in face.vertices]
        axes = [set(round(t, 6) for t in values) for values in zip(*points)]
        if sorted(map(len, axes)) != [1, 2, 2] or face.area == 0:
            continue
        normal = next(i for i, values in enumerate(axes) if len(values) == 1)
        plane = normal, min(axes[normal]), face.normal[normal] > 0
        rect = [sorted(values) for values in axes if len(values) == 2]
        for index, other in planes[plane]:
            if all(min(a[1], b[1]) > max(a[0], b[0]) for a,b in zip(rect, other)):
                hits.append((index, face.index))
        planes[plane].append((face.index, rect))
    return hits


def load(key):
    with b.data.libraries.load(str(Path(props)/(key+'.blend')),link=False) as (src,dst):
        dst.meshes=src.meshes
    mesh,=dst.meshes
    hits = panel_overlaps(mesh)
    assert not hits, (key, "coplanar rectangle pairs", len(hits), hits[:5])
    return [v.co.copy() for v in mesh.vertices], [list(p.vertices) for p in mesh.polygons]
# Standalone studies may contain only a subset of the foundations.
for key in ('plinth', 'light_plinth', 'skirt', 'locker'):
    if (Path(props)/(key+'.blend')).exists():
        load(key)
result={}
for name in names:
    lower=BVHTree.FromPolygons(*load(name))
    verts,faces=load(name+'_top')
    contacts=[]
    for index in range(67):
        lift=-.01+index*.005
        matrix=Matrix.Rotation(lift,3,'X')
        upper=BVHTree.FromPolygons([matrix@v+Vector((0,0,1.05)) for v in verts],faces)
        contacts.append(len(lower.overlap(upper)))
    result[name]=dict(samples=len(contacts),maxOverlap=max(contacts),withOverlap=sum(bool(c) for c in contacts))
print(json.dumps(result))
