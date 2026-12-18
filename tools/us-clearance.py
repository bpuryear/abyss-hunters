"""Check both US rig scenes in Blender at every baked frame."""
from itertools import combinations
from pathlib import Path
import sys

import bpy
from mathutils.bvhtree import BVHTree


def check(ship, count):
    bpy.ops.wm.open_mainfile(filepath=str(folder/(ship+'-rig.blend')))
    scene=bpy.context.scene
    hull=scene.objects[ship+'Hull']
    parts=[hull]
    for i in range(1,count+1):
        house=scene.objects['House'+str(i)]
        barrel=scene.objects['Barrel'+str(i)]
        assert house.parent==hull and barrel.parent==house
        parts.extend((house,barrel))
    assert len(parts)==len(scene.objects)
    faces={o:[p.vertices[:] for p in o.data.polygons] for o in parts}
    # Each pair permits its own bearing and the root of its own sleeve.
    # Bounds are in mesh-local metres and include the adjoining bevel.
    allowances={}
    for i in range(1,count+1):
        if i>count//2:
            skirt,root=1.01,.46
        elif ship=='perry':
            skirt,root=.23,1.20
        else:
            skirt,root=.49,1.16
        allowances['House'+str(i)]=skirt
        allowances['Barrel'+str(i)]=root
    trees={}
    limits={}
    for frame in range(289):
        scene.frame_set(frame)
        for ob in parts:
            if frame and ob==hull:
                continue
            points=[ob.matrix_world @ v.co for v in ob.data.vertices]
            trees[ob]=BVHTree.FromPolygons(points,faces[ob])
        for a,b in combinations(parts,2):
            hits=trees[a].overlap(trees[b])
            info=(ship,frame,a.name,b.name,hits[:1])
            if a!=b.parent:
                assert not hits,info
                continue
            for f in set(j for i,j in hits):
                for j in faces[b][f]:
                    v=b.data.vertices[j].co
                    extent=v.z if a==hull else v.xy.length
                    assert extent<=allowances[b.name],(info,extent)
                    limits[b.name]=max(extent,limits.get(b.name,0))
    # Coplanar bearings may touch only at some samples due to rounding.
    assert limits.keys()==allowances.keys(),(ship,limits)
    print(ship, "289 frames clear", limits)


folder=Path(sys.argv[sys.argv.index('--')+1]).resolve()
check('perry',2)
check('spruance',4)
