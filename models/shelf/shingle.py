"""Blender 4.3.2. Run blender -b -t 2 --python-exit-code 1 -P models/shelf/shingle.py

Two metre-scale patches of partially buried glacial erratics. Local Z=0 is
the sediment surface. The game aligns the whole patch to the seabed.
"""

from math import cos, hypot, sin
from pathlib import Path
from random import Random

import bmesh
import bpy
from mathutils import Vector as V
from mathutils.bvhtree import BVHTree

OUT = Path("results/shelf").resolve()
OUT.mkdir(parents=True, exist_ok=True)
BASALT = V((.163, .192, .201))
OLIVE = V((.243, .257, .164))
IRON = V((.313, .191, .136))
SPAR = V((.535, .487, .394))


class Patch:
    def __init__(self, seed):
        self.uniform = Random(seed).uniform
        self.points = []
        self.faces = []
        self.tones = []
        self.starts = []

    def slab(self, x, y, rx, ry, h, angle, tint, seam=False):
        # A dipping fracture with a chamfer to catch the light. Follow the
        # same angular outline through the three rings of pale mineral.
        shape = [(-1, -.49), (-.42, -1), (.77, -.72), (1, .46), (.68, .87), (-.76, .75)]
        n = len(shape)
        start = len(self.points)
        self.starts.append(start)
        veins = [self.uniform(.37, .65) for _ in shape]
        outline = []
        for a, b in shape:
            u = rx * a * self.uniform(.86, 1.08)
            v = ry * b * self.uniform(.87, 1.12)
            outline.append((u * cos(angle) - v * sin(angle),
                            v * cos(angle) + u * sin(angle),
                            h * (1 + .24 * a - .11 * b + self.uniform(-.06, .06))))
        for row in (range(6) if seam else (0, 4, 5)):
            for i, (u, v, top) in enumerate(outline):
                k = 1
                if row == 0:
                    z, k = -.106, .91
                elif row == 5:
                    z, k = top, self.uniform(.68, .94)
                elif row == 4:
                    z = .80 * top
                else:
                    z = top * veins[i] + .012 * (row - 2)
                self.points.append((x + u*k - .22*z, y + v*k + .1*z, z))
                c = tint.lerp(SPAR, self.uniform(.37, .96)) if row == 2 else tint
                self.tones.append(c * self.uniform(.87, 1.17))
        end = len(self.points) - n
        self.faces.append(tuple(reversed(range(start, start + n))))
        self.faces.append(tuple(range(end, end + n)))
        for j in range(start, end, n):
            for i in range(n):
                a, b = j + i, j + (i + 1) % n
                self.faces.append((a, b, b + n, a + n))

    def pebble(self, x, y, r, tint, angle):
        # Water-rounded clasts, with the long axes roughly along the drift.
        bm = bmesh.new()
        bmesh.ops.create_icosphere(bm, subdivisions=2 if r > .2 else 1, radius=1)
        bm.verts.index_update()
        base = len(self.points)
        self.starts.append(base)
        width = self.uniform(.56, .84)
        height = self.uniform(.48, .73)
        for vert in bm.verts:
            u, v, w = vert.co * (r * self.uniform(.87, 1.12))
            v *= width
            self.points.append((x + u*cos(angle) - v*sin(angle),
                                y + u*sin(angle) + v*cos(angle),
                                height * (w + .17*u) + .08*r))
            self.tones.append(tint * self.uniform(.83, 1.19))
        self.faces.extend(tuple(base + v.index for v in f.verts) for f in bm.faces)
        bm.free()

    def paint(self, mesh):
        # Bake a short skylight occlusion pass plus sediment contact into
        # linear point colours, preserving the top edges for raking light.
        tree = BVHTree.FromPolygons(self.points, self.faces)
        rays = [V((cos(i*2.4), sin(i*2.4), (i+.5)/20)).normalized() for i in range(56)]
        colors = mesh.color_attributes.new(name="Stone", type="FLOAT_COLOR", domain="POINT")
        for v, tint in zip(mesh.vertices, self.tones):
            p, n = v.co, v.normal
            blocked, total = 0., .001
            for ray in rays:
                weight = n.dot(ray)
                if weight <= 0:
                    continue
                total += weight
                distance = tree.ray_cast(p + .002*n, ray, .31)[3]
                if distance is not None:
                    blocked += weight * (1 - distance/.31)
            contact = .19 + .81 * min(1., max(0., (p.z+.024)/.11))
            c = tint * (contact * (1 - .79 * blocked/total))
            colors.data[v.index].color = (*c, 1)
        # Tileable box projection in metres, unused in the packed game mesh.
        uv = mesh.uv_layers.new(name="Stone grain")
        # Second UV channel keeps each loose stone distinct through
        # triangulation and through the exporter's sharp-edge splits.
        islands = mesh.uv_layers.new(name="Stone variation", do_init=False)
        for loop in mesh.loops:
            index = sum(start <= loop.vertex_index for start in self.starts)
            islands.data[loop.index].uv = index / 16, 0
        for face in mesh.polygons:
            axis = max(range(3), key=lambda i: abs(face.normal[i]))
            for li in face.loop_indices:
                p = mesh.vertices[mesh.loops[li].vertex_index].co
                uv.data[li].uv = p[(axis+1)%3], p[(axis+2)%3]

    def save(self, name):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.context.preferences.filepaths.save_version = 0
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata(self.points, [], self.faces)
        bm = bmesh.new()
        bm.from_mesh(mesh)
        bmesh.ops.triangulate(bm, faces=list(bm.faces))
        assert all(e.is_manifold and e.is_contiguous for e in bm.edges)
        assert all(f.calc_area() > 1e-7 for f in bm.faces)
        assert bm.calc_volume(signed=True) > 0
        bm.to_mesh(mesh)
        bm.free()
        mesh.update()
        mesh.shade_smooth()
        mesh.set_sharp_from_angle(angle=.69 if name == "chips" else 1.23)
        self.paint(mesh)
        obj = bpy.data.objects.new(name, mesh)
        bpy.context.collection.objects.link(obj)
        bpy.context.view_layer.objects.active = obj
        obj.select_set(True)
        material = bpy.data.materials.new("Minerals")
        material.use_nodes = True
        material.use_backface_culling = True
        tree = material.node_tree
        attr = tree.nodes.new("ShaderNodeVertexColor")
        attr.layer_name = "Stone"
        attr.location = (-350, 100)
        pbr = tree.nodes["Principled BSDF"]
        tree.links.new(attr.outputs["Color"], pbr.inputs["Base Color"])
        pbr.inputs["Roughness"].default_value = .86
        mesh.materials.append(material)
        bpy.context.view_layer.update()
        radius = max(hypot(x, y) for x, y, z in self.points)
        top = max(p[2] for p in self.points)
        print(name, tuple(obj.dimensions), radius, top, len(mesh.polygons))
        assert radius <= 1.2 and top <= .28 and len(mesh.polygons) < 420
        bpy.ops.export_scene.gltf(filepath=str(OUT / (name + ".glb")), export_vertex_color="ACTIVE")
        bpy.ops.wm.save_as_mainfile(filepath=str(OUT / (name + ".blend")), compress=True)


chips = Patch(17)
chips.slab(-.23, .08, .42, .29, .19, .23, BASALT, True)
chips.slab(.43, .18, .23, .23, .12, .17, OLIVE, True)
chips.slab(.12, -.34, .33, .10, .077, .12, BASALT * 1.32)
chips.slab(-.68, -.25, .19, .11, .102, -.63, BASALT)
for i, (x, y, r) in enumerate([
    (-.3, -.34, .081), (-.46, -.41, .055), (.49, -.14, .137),
    (.63, -.23, .056), (.88, .42, .114), (-.34, .44, .065),
    (.16, .48, .115), (-.85, .21, .179), (-.98, .09, .042),
]):
    chips.pebble(x, y, r, [BASALT, IRON, OLIVE][i % 3], i*.43)
chips.save("chips")

cobbles = Patch(43)
for i, (x, y, r, color) in enumerate([
    (.03, -.09, .337, BASALT), (-.47, .16, .26, OLIVE),
    (.54, -.21, .24, BASALT * 1.36), (.29, .24, .15, IRON),
    (-.46, -.22, .156, BASALT), (-.59, -.09, .072, IRON),
    (-.96, .21, .195, BASALT), (-.11, .28, .12, BASALT * 1.53),
    (.92, .08, .083, OLIVE), (.39, -.47, .105, OLIVE),
    (.57, -.51, .078, BASALT),
]):
    cobbles.pebble(x, y, r, color, .24 + .63*sin(i*2.6))
cobbles.save("cobbles")
