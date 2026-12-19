"""blender -b Invincible-1987.blend --python-exit-code 1 -P tools/invincible-clearance.py"""
from itertools import combinations
import bpy
from mathutils.bvhtree import BVHTree

scene = bpy.context.scene
hull = scene.objects["Hull"]
moving = [scene.objects[name] for name in ("MastheadScanner", "ForeScreen", "DeckRails")]
parked = [scene.objects[name] for name in ("Rescue", "Harrier", "Tractor")]


def tree(obj):
    return BVHTree.FromPolygons([obj.matrix_world @ v.co for v in obj.data.vertices],
                                [p.vertices[:] for p in obj.data.polygons], all_triangles=True)


fixed = tree(hull)
craft = {obj: tree(obj) for obj in parked}
for obj in parked:
    # Tyres sit on deck, with low contact paint and wheel chocks.
    floor = min((obj.matrix_world @ v.co).z for v in obj.data.vertices)
    assert abs(floor - 14.6) < .001, (obj.name, floor)
    for _, j in craft[obj].overlap(fixed):
        deck = hull.data.polygons[j]
        assert max(hull.data.vertices[k].co.z for k in deck.vertices) < 14.85, (obj.name, j)
for a, b in combinations(parked, 2):
    assert not craft[a].overlap(craft[b]), (a.name, b.name)

# In the flight export the blades and heads are separate children. Exclude
# the intended head-to-shaft and hinge contacts, check the swept blades.
blades = [obj for obj in scene.objects if obj.name.startswith("Blade")]
if blades:
    assert len(blades) == 4
    tail = scene.objects["TailRotor"]
    for tick in range(scene.frame_end * 2 + 1):
        scene.frame_set(tick // 2, subframe=(tick % 2) / 2)
        rotors = {obj: tree(obj) for obj in blades + [tail]}
        for a, b in combinations(rotors, 2):
            assert not rotors[a].overlap(rotors[b]), (tick / 2, a.name, b.name)
        for obj, part in rotors.items():
            assert not part.overlap(fixed), (tick / 2, obj.name, "Hull")
            for other in parked:
                if obj == tail and other.name == "Rescue":
                    continue  # The tail hub encloses its shaft.
                assert not part.overlap(craft[other]), (tick / 2, obj.name, other.name)
    print("Blade clearance passed", scene.frame_end * 2 + 1, "samples")

for frame in range(scene.frame_start, scene.frame_end + 1):
    scene.frame_set(frame)
    parts = {obj: tree(obj) for obj in moving}
    for a, b in combinations(moving, 2):
        assert not parts[a].overlap(parts[b]), (frame, a.name, b.name)
    for obj, part in parts.items():
        for other in parked:
            assert not part.overlap(craft[other]), (frame, obj.name, other.name)
        # Only contact at the fixed pedestal is intended.
        for _, j in part.overlap(fixed):
            radius, height = {"DeckRails": (1.63, 1.04), "MastheadScanner": (.41, 1.35), "ForeScreen": (.62, 1.03)}[obj.name]
            poly = [hull.data.vertices[k].co - obj.location for k in hull.data.polygons[j].vertices]
            assert max(v.z for v in poly) <= .001, (frame, obj.name, j)
            assert min(v.z for v in poly) >= -height - .001, (frame, obj.name, j)
            assert max(v.xy.length for v in poly) <= radius + .001, (frame, obj.name, j)
print("Three parked objects and three animated parts cleared", scene.frame_end - scene.frame_start + 1, "frames")
