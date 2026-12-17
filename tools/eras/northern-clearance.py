"""blender -b --python-exit-code 1 -P tools/eras/northern-clearance.py -- DIRECTORY"""
from itertools import combinations
from math import hypot, tau
from pathlib import Path
import sys

import bpy
from mathutils import Matrix
from mathutils.bvhtree import BVHTree


def geometry(obj):
    return ([v.co.copy() for v in obj.data.vertices],
            [t.vertices[:] for t in obj.data.loop_triangles])


def tree(points, triangles):
    return BVHTree.FromPolygons(points, triangles, all_triangles=True)


def blade_check(obj, count):
    # rotor() emits a hub then one skin and its two caps per blade. The
    # relative positions are constant under every rigid rotation.
    points, triangles = geometry(obj)
    hub, stride = 24*(5+2), 10*(8+2)
    assert len(points) == hub + count*stride
    groups = [[] for _ in range(count)]
    for face in triangles:
        if min(face) >= hub:
            groups[(min(face)-hub)//stride].append(face)
    # Closed shells must face out. Double-sided game materials can hide
    # reversed winding that breaks the editable master in another renderer.
    for i,group in enumerate(groups):
        origin = points[group[0][0]]
        signed = 0.
        for face in group:
            a,b,c = [points[j]-origin for j in face]
            signed += a.dot(b.cross(c))
        assert signed > 0, (obj.name,i,'inside-out blade')
    centre = tree(points,[face for face in triangles if max(face)<hub])
    blades = [tree(points,group) for group in groups]
    for i,blade in enumerate(blades):
        assert blade.overlap(centre), (obj.name,i,'detached blade')
    for a,b in combinations(range(count),2):
        assert not blades[a].overlap(blades[b]), (obj.name,a,b)


def check(path, name, turns, count, radius):
    bpy.ops.wm.open_mainfile(filepath=str(path / (name+'-rig.blend')))
    scene = bpy.context.scene
    assert (scene.frame_start,scene.frame_end,scene.render.fps) == (0,192,24)
    hull = scene.objects[name]
    directions = {'PortScrew':-turns,'StarboardScrew':turns} if name=='typhoon' else {'MainScrew':turns}
    screws = [scene.objects[key] for key in directions]
    assert {o for o in scene.objects if o.type=='MESH'} == {hull,*screws}
    fixed, faces = geometry(hull)
    body = tree(fixed,faces)
    pivots = {o:o.location.copy() for o in screws}
    parts = {o:geometry(o) for o in screws}
    for o in screws:
        assert o.parent == hull and o['turns']==directions[o.name]
        blade_check(o,count)
    # Hub ends at +.216 R, where the bearing starts. Only triangles
    # touching this plane may intersect, within the two collar radii.
    def bearing(front, seat):
        return (all(.03999 <= p.y <= .21601 and hypot(p.x,p.z)<=.20801 for p in front)
                and all(.21599 <= p.y <= .31001 and hypot(p.x,p.z)<=.18601 for p in seat)
                and max(p.y for p in front)>=.21599 and min(p.y for p in seat)<=.21601)

    contacts = 0
    for frame in range(193):
        scene.frame_set(frame)
        assert hull.matrix_world == Matrix.Identity(4)
        moving = []
        for o in screws:
            angle = -directions[o.name]*tau*frame/192
            expected = Matrix.Translation(pivots[o]) @ Matrix.Rotation(angle,4,'Y')
            assert max(abs(a-b) for u,v in zip(o.matrix_world,expected)
                       for a,b in zip(u,v)) < .00002, (name,o.name,frame)
            points, triangles = parts[o]
            rotor = tree([o.matrix_world @ p for p in points], triangles)
            moving.append(rotor)
            hits = rotor.overlap(body)
            assert hits, (name,o.name,frame,'detached hub')
            for i,j in hits:
                contacts += 1
                front = [points[k]/radius for k in triangles[i]]
                seat = [(fixed[k]-pivots[o])/radius for k in faces[j]]
                assert bearing(front,seat), (name,o.name,frame,front,seat)
        for a,b in combinations(moving,2):
            assert not a.overlap(b), (name,frame)
    print(name,'193 poses',contacts,'bearing triangle pairs',flush=True)


folder = Path(sys.argv[sys.argv.index('--')+1]).resolve()
check(folder,'alfa',6,5,2.8)
check(folder,'kilo',4,6,2.44)
check(folder,'typhoon',3,7,3.5)
check(folder,'resolution',3,7,3.3)
