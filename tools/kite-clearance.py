"""Reopen the saved Kite rig and test triangle intersections in Blender metres."""
import bpy
from mathutils.bvhtree import BVHTree


def tree(obj, mast=None):
    points = [obj.matrix_world @ v.co for v in obj.data.vertices]
    faces = [tuple(face.vertices) for face in obj.data.polygons]
    if mast is not None:
        # Only exempt fixed triangles wholly inside the hub's bearing radius.
        outside = [(p.x-mast.x)**2 + (p.y-mast.y)**2 > .15**2 for p in points]
        faces = [face for face in faces if any(outside[i] for i in face)]
    return BVHTree.FromPolygons(points, faces, all_triangles=True)


scene = bpy.context.scene
assert (scene.frame_start, scene.frame_end, scene.render.fps) == (0, 96, 48)
upper, lower = scene.objects["Upper"], scene.objects["Lower"]
assert (upper.location.xy-lower.location.xy).length < 1e-5
body = tree(scene.objects["Hull"], upper.matrix_world.translation)
for frame in range(scene.frame_start, scene.frame_end+1):
    scene.frame_set(frame)
    top, bottom = tree(upper), tree(lower)
    for label, a, b in (("Upper/body", top, body), ("Lower/body", bottom, body),
                        ("Upper/Lower", top, bottom)):
        hits = a.overlap(b)
        assert not hits, (frame, label, len(hits), hits[:5])
print("Kite blade clearance passed at frames 0 through 96")
