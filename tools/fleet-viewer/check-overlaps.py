"""Sample surface contacts over the art loop, including intentional pivot overlaps.
Run in Blender with -- path/to/props merlin kite skua gannet tern osprey fulmar cormorant.
"""
import bpy as b
import sys,json
from pathlib import Path
from mathutils import Matrix,Vector
from mathutils.bvhtree import BVHTree
props,*names=sys.argv[sys.argv.index('--')+1:]
def load(key):
    with b.data.libraries.load(str(Path(props)/(key+'.blend')),link=False) as (src,dst):
        dst.meshes=src.meshes
    mesh,=dst.meshes
    return [v.co.copy() for v in mesh.vertices], [list(p.vertices) for p in mesh.polygons]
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
