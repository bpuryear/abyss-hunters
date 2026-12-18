"""Check US or British rig scenes in Blender at every baked frame."""
from itertools import combinations
from math import tau
from pathlib import Path
import sys

import bpy
from mathutils.bvhtree import BVHTree


# Each bearing skirt and sleeve has its own local bounds in metres.
# Order matches the Blender hierarchy, including both outboard galleries.
limits_by_ship={
    'ugra':[(.35,1.75)]*4,
    'perry':[(.23,1.20),(1.01,.46)],
    'spruance':[(.49,1.16)]*2+[(1.01,.46)]*2,
    'type42':[(.51,1.69),(.22,.79)]+[(.31,.48)]*2,
    'type22':[(.62,1.14)]*2+[(.31,.48)]*2,
}

# Signed revolutions per loop and moving bearing radius in metres.
scanners_by_ship={
    'ugra':[(-1,.55)],
    'perry':[(-1,.54),(-2,.28)],
    'spruance':[(-2,.54),(-1,.54)],
}


def check(ship):
    count=len(limits_by_ship[ship])
    bpy.ops.wm.open_mainfile(filepath=str(folder/(ship+'-rig.blend')))
    scene=bpy.context.scene
    hull=scene.objects[ship+'Hull']
    parts=[hull]
    for i in range(1,count+1):
        house=scene.objects['House'+str(i)]
        barrel=scene.objects['Barrel'+str(i)]
        assert house.parent==hull and barrel.parent==house
        parts.extend((house,barrel))
    scanners={}
    for i,spec in enumerate(scanners_by_ship.get(ship,()),1):
        rotor=scene.objects['Scanner'+str(i)]
        assert rotor.parent==hull
        scanners[rotor]=spec
        parts.append(rotor)
    assert len(parts)==len(scene.objects)
    faces={o:[p.vertices[:] for p in o.data.polygons] for o in parts}
    # Each pair permits its own bearing and the root of its own sleeve.
    # Bounds are in mesh-local metres and include the adjoining bevel.
    allowances={}
    for i,(skirt,root) in enumerate(limits_by_ship[ship],1):
        allowances['House'+str(i)]=skirt
        allowances['Barrel'+str(i)]=root
    trees={}
    limits={}
    for frame in range(289):
        scene.frame_set(frame)
        for rotor,(turns,_) in scanners.items():
            assert abs(rotor.rotation_euler.z-tau*turns*frame/288)<1e-5,(ship,rotor.name,frame)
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
            if b in scanners:
                # The spindle may touch the rotating foot at the pivot plane.
                # Reject hull faces projecting above it, even inside the foot.
                for f in set(i for i,j in hits):
                    for j in faces[hull][f]:
                        assert hull.data.vertices[j].co.z<=b.location.z+.001,info
            for f in set(j for i,j in hits):
                for j in faces[b][f]:
                    v=b.data.vertices[j].co
                    if b in scanners:
                        _,radius=scanners[b]
                        assert v.xy.length<=radius+.001 and v.z>=-.001,(info,v)
                        continue
                    extent=v.z if a==hull else v.xy.length
                    assert extent<=allowances[b.name],(info,extent)
                    limits[b.name]=max(extent,limits.get(b.name,0))
    # Coplanar bearings may touch only at some samples due to rounding.
    assert limits.keys()==allowances.keys(),(ship,limits)
    print(ship, "289 frames clear", limits)


args=sys.argv[sys.argv.index('--')+1:]
folder=Path(args[0]).resolve()
for name in args[1:] or ['perry','spruance']:
    check(name)
