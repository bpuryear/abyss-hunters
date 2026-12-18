"""blender -b Krivak-1987.blend --python-exit-code 1 -P tools/krivak-clearance.py"""
from itertools import combinations
import bpy
from mathutils.bvhtree import BVHTree

scene = bpy.context.scene
hull = scene.objects["Hull"]
moving = [obj for obj in scene.objects if obj.type == 'MESH' and obj != hull]
assert len(moving) == 11


def tree(obj):
    return BVHTree.FromPolygons(
        [obj.matrix_world @ v.co for v in obj.data.vertices],
        [p.vertices[:] for p in obj.data.polygons], all_triangles=True)


fixed = tree(hull)
# Exclude the intended joint between each sleeve and its own gunhouse.
pairs = [(a, b) for a, b in combinations(moving, 2) if a.parent != b and b.parent != a]
for frame in range(scene.frame_start, scene.frame_end + 1):
    scene.frame_set(frame)
    parts = {obj: tree(obj) for obj in moving}
    for a, b in pairs:
        assert not parts[a].overlap(parts[b]), (frame, a.name, b.name)
    for obj, part in parts.items():
        for index, deck in part.overlap(fixed):
            # Only the circular base may enter the bottom skirt of the
            # corresponding gunhouse. Check in the rotating parent's frame.
            assert obj.parent == hull, (frame, obj.name, deck)
            assert obj.name in ("Upper", "Lower")
            skirt = [obj.data.vertices[i].co for i in obj.data.polygons[index].vertices]
            assert max(v.z for v in skirt) <= .015, (frame, obj.name, deck)
            poly = hull.data.polygons[deck]
            assert all((hull.data.vertices[i].co - obj.location).length < 1.7
                       for i in poly.vertices), (frame, obj.name, deck)
print('Krivak clearance passed', scene.frame_end - scene.frame_start + 1, 'poses')
