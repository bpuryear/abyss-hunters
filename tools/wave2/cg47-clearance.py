"""Check each deck rig in Blender at every baked frame."""
from itertools import combinations
from pathlib import Path
import sys

import bpy
from mathutils.bvhtree import BVHTree


# Each bearing skirt and sleeve has its own local bounds in metres.
limits_by_ship={
    'longbeach':[(2.30,.61)]*2+[(.30,1.04)]*2+[(1.01,.45)]*2,
    'california':[(.69,.32)]*2+[(.35,1.17)]*2+[(1.01,.45)]*2,
    'virginia':[(.36,.49)]*2+[(.35,1.17)]*2+[(1.01,.45)]*2,
    'kynda':[(.681,.59)]*2+[(.36,.18)]+[(.4,.57)]*2+[(.93,.53)]*4,
    'kirov':[(.81,2.22)]*2+[(.93,.53)]*8,
    'kiev':[(.40,.57),(.32,.31),(.32,.31),(.40,.57)]+[(.93,.53)]*8,
    'forrestal':[(.31,.331)]*3+[(1.01,.45)]*3,
    'kittyhawk':[(.31,.331)]*3+[(1.01,.45)]*3,
    'cimarron':[(.33,.15)]+([(.18,.10)]*2+[(.28,.12)]*2+[(.13,.05)]*2)*2,
    'lst':[(.28,.12)]*2+[(.13,.05)]*8,
    'essex':[(.35,.97)]*4+[(.33,.15)]*4+[(.28,.12)]*8,
    'casablanca':[(.33,.15)]+[(.28,.12)]*4,
    'gato':[(.18,.10),(.13,.05),(.13,.05)],
    'b1':[(.18,.10),(.16,.09)],
    'viic':[(.2,.11)]+[(.17,.07)]*2,
    'tclass':[(.2,.11)],
    'flower':[(.31,.19)]+[(.18,.09)]*2+[(.22,.16)]+[(.20,.12)]*2,
    # KC 36 sleeves pass through the raked shield about 1.7 m from the axis.
    'z36':[(.27,1.95)]+[(.27,1.70)]*3+[(.22,.18)]*2+[(.20,.12)],
    'tribal':[(.31,.19)]*4+[(.18,.09)]*2+[(.20,.12)],
    'river':[(.31,.19)]*2+[(.18,.09)]*2+[(.20,.12)],
    'kresta1':[(.36,.18),(.36,.18),(.35,1.66),(.35,1.66)]+[(.93,.53)]*2,
    'kresta2':[(.32,.31),(.32,.31),(.35,1.66),(.35,1.66)]+[(.93,.53)]*4,
    'belknap':[(2.30,.61),(.23,2.0),(1.01,.45),(1.01,.45)],
    'leahy':[(2.30,.61),(2.30,.61),(1.01,.45),(1.01,.45)],
    'leander':[(.61,1.24),(.84,.24),(.15,.09),(.15,.09)],
    'kashin':[(.40,.57),(.36,.18),(.36,.18),(.40,.57)],
    'grisha':[(.47,.25),(.35,1.66),(.81,.85)],
    'petya':[(.40,.57)]*2,
    'type21':[(.51,1.69),(.84,.24),(.15,.09),(.15,.09)],
    'bristol':[(.51,1.69),(.22,.33),(.31,.15),(.31,.15),(.15,.09),(.15,.09)],
    'rommel':[(.23,2.0),(.23,2.0),(.69,.32)],
    'adams':[(.23,2.0),(.23,2.0),(.41,.73)],
    'knox':[(.23,2.0),(.29,.39)],
    'kidd':[(.49,1.17),(.53,.56),(.53,.56),(.49,1.17),(1.01,.45),(1.01,.45)],
    'brooke':[(.43,1.17),(.69,.32)],
    'garcia':[(.43,1.17),(.43,1.17)],
    'nimitz':[(1.01,.45),(.31,.331),(1.01,.45),(.31,.331),(1.01,.45)],
    'ticonderoga':[(.49,1.17),(.53,.56),(.53,.56),(.49,1.17)],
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
    elevator=scene.objects.get('Elevator')
    if ship in ('forrestal','kittyhawk'):
        assert elevator and elevator.parent==hull
        parts.append(elevator)
    if ship in ('kiev','kirov','kynda'):
        scanner=scene.objects['Scanner1']
        assert scanner.parent==hull
        parts.append(scanner)
    assert len(parts)==len(scene.objects)
    faces={o:[p.vertices[:] for p in o.data.polygons] for o in parts}
    # Each pair permits its own bearing and the root of its own sleeve.
    # Bounds are in mesh-local metres and include the adjoining bevel.
    allowances={'Scanner1':.161} if ship=='kiev' else {}
    if ship=='kirov':allowances['Scanner1']=.231
    if ship=='kynda':allowances['Scanner1']=.541
    for i,(skirt,root) in enumerate(limits_by_ship[ship],1):
        allowances['House'+str(i)]=skirt
        allowances['Barrel'+str(i)]=root
    trees={}
    limits={}
    # Beam mounts elevate about local Y, centreline mounts about X.
    beam={b for b in parts[2:count*2+1:2] if any(c.data_path=="rotation_euler" and c.array_index==1
                                       for c in b.animation_data.action.fcurves)}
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
            if a!=b.parent or b==elevator:
                assert not hits,info
                continue
            for f in set(j for i,j in hits):
                for j in faces[b][f]:
                    v=b.data.vertices[j].co
                    extent=v.z if a==hull else (v.xz.length if b in beam else v.yz.length)
                    if ship=='z36' and a!=hull and b.name in ('Barrel1','Barrel2','Barrel3','Barrel4') and extent>.33:
                        # Only allow the gathered jacket where it enters the
                        # face plate. Reject contacts behind or beside it.
                        twin=b.name=='Barrel1'
                        forward=-v.y if b.name in ('Barrel3','Barrel4') else v.y
                        assert forward>=(1.35 if twin else .81) and abs(v.z)<.37,(info,v[:])
                        assert abs(abs(v.x)-(.53 if twin else 0))<.37,(info,v[:])
                    assert extent<=allowances[b.name],(info,extent)
                    limits[b.name]=max(extent,limits.get(b.name,0))
    # Coplanar bearings may touch only at some samples due to rounding.
    assert limits.keys()==allowances.keys(),(ship,limits)
    print(ship, "289 frames clear", limits)


args=sys.argv[sys.argv.index('--')+1:]
folder=Path(args[0]).resolve()
for name in args[1:] or ['ticonderoga']:
    check(name)
