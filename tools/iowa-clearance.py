"""blender -b Iowa-1987.blend --python-exit-code 1 -P tools/iowa-clearance.py"""
from itertools import combinations
import bpy
from mathutils.bvhtree import BVHTree

scene = bpy.context.scene
hull = scene.objects["Hull"]
moving = [obj for obj in scene.objects if obj.type == 'MESH' and obj != hull]
assert len(moving) == 38
assert scene.frame_start == 0 and scene.frame_end == 24 * scene.render.fps
for i in range(1, 5):
    guard = scene.objects[f"Guard{i}"]
    cluster = scene.objects[f"Cluster{i}"]
    assert guard in moving and guard.parent == hull
    assert cluster in moving and cluster.parent == guard


def tree(obj):
    return BVHTree.FromPolygons(
        [obj.matrix_world @ v.co for v in obj.data.vertices],
        [p.vertices[:] for p in obj.data.polygons], all_triangles=True)


fixed = tree(hull)
# Skip only direct joints (sleeve/house or cluster/guard).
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
            # Guards clear their pedestal entirely. No skirt exception.
            assert obj.parent == hull and obj.name.startswith(("Turret", "Twin")), (frame, obj.name, deck)
            twin = obj.name.startswith("Twin")
            skirt = [obj.data.vertices[i].co for i in obj.data.polygons[index].vertices]
            assert max(v.z for v in skirt) <= (.02 if twin else .15), (frame, obj.name, deck)
            poly = hull.data.polygons[deck]
            assert all((hull.data.vertices[i].co - obj.location).length < (2.25 if twin else 7.5)
                       for i in poly.vertices), (frame, obj.name, deck)
print('Iowa clearance passed', scene.frame_end - scene.frame_start + 1, 'poses')
