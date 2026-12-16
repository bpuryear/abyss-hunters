"""Validate the animated fittings on 04A. Pass the animated export directory after --."""
import sys
from pathlib import Path
import bpy
from mathutils.bvhtree import BVHTree


def contacts(path, expected):
    bpy.ops.wm.open_mainfile(filepath=str(path), load_ui=False, use_scripts=False)
    scene = bpy.context.scene
    meshes = [o for o in scene.objects if o.type == 'MESH']
    hull, = [o for o in meshes if o.name == path.stem]
    parts = [o for o in meshes if o != hull]
    assert len(parts) == expected and not hull.animation_data
    # Test the evaluated world-space surfaces. A moving mesh includes its
    # hanger or axle, so each assembly should meet a fixed support.
    for frame in range(0, 288, 12):
        scene.frame_set(frame)
        graph = bpy.context.evaluated_depsgraph_get()

        def tree(obj):
            mesh = obj.evaluated_get(graph)
            points = [mesh.matrix_world @ v.co for v in mesh.data.vertices]
            return BVHTree.FromPolygons(points, [p.vertices[:] for p in mesh.data.polygons])

        fixed = tree(hull)
        checked = {}
        for obj in parts:
            moving = tree(obj)
            label = obj['fitting']
            assert moving.overlap(fixed), (path.stem, frame, label, 'detached')
            for name, other in checked.items():
                assert not moving.overlap(other), (path.stem, frame, label, name)
            checked[label] = moving
    print(path.stem, len(parts), 'assemblies checked at 24 poses')


base = Path(sys.argv[sys.argv.index('--') + 1]).resolve()
for key, count in [('tide', 8), ('regent', 4), ('hecla', 4)]:
    contacts(base / (key + '.blend'), count)
