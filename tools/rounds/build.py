"""blender -b -t 2 --python-exit-code 1 -P tools/rounds/build.py -- /tmp/rounds"""
from math import cos, sin, tau, radians
from pathlib import Path
import sys
import bpy
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).parent))
sys.dont_write_bytecode = True
output = Path(sys.argv[-1]).resolve()
output.mkdir(exist_ok=True, parents=True)


class Mesh:
    """One painted rigid part. Artists work in the assembled rest pose, bow along +Y."""

    def __init__(self, name, pivot=(0, 0, 0)):
        self.name, self.pivot = name, Vector(pivot)
        self.vertices, self.faces, self.colors = [], [], []
        self.smooth = []

    def point(self, coords, color):
        self.vertices.append(Vector(coords) - self.pivot)
        self.colors.append(color)
        return len(self.vertices) - 1

    def face(self, points, color):
        paint = [color] * len(points) if isinstance(color, int) else color
        assert len(points) == len(paint)
        self.faces.append([self.point(p, c) for p, c in zip(points, paint)])

    def lathe(self, profile, steps=32):
        prev = None
        for y, r, color in profile:
            ring = [self.point((r*cos(tau*i/steps), y, r*sin(tau*i/steps)), color)
                    for i in range(steps if r else 1)]
            if prev:
                for i in range(steps):
                    j = (i+1) % steps
                    a = [prev[i], prev[j]] if len(prev) > 1 else prev
                    b = [ring[i], ring[j]] if len(ring) > 1 else ring
                    self.smooth.append(len(self.faces))
                    self.faces.append(a[:1] + b + a[1:])
            prev = ring

    def prism(self, points, offset, color):
        base = [Vector(p) for p in points]
        delta = Vector(offset)
        if (base[1]-base[0]).cross(base[2]-base[0]).dot(delta) < 0:
            base.reverse()
        top = [p+delta for p in base]
        self.face(base[::-1], color)
        self.face(top, color)
        for i in range(len(base)):
            self.face([base[i-1], base[i], top[i], top[i-1]], color)

    def box(self, center, size, color):
        x, y, z = center
        w, h, d = size
        self.prism([(x+a*w/2, y+b*h/2, z-d/2) for a, b in
                    ((-1,-1), (1,-1), (1,1), (-1,1))], (0,0,d), color)

    def rod(self, start, end, radius, color, steps=8):
        axis = Vector(end)-Vector(start)
        u = axis.orthogonal().normalized() * radius
        v = axis.normalized().cross(u)
        self.prism([Vector(start) + u*cos(tau*i/steps) + v*sin(tau*i/steps)
                    for i in range(steps)], axis, color)

    def finish(self, paint):
        mesh = bpy.data.meshes.new(self.name)
        mesh.from_pydata(self.vertices, [], self.faces)
        assert not mesh.validate(), self.name
        for i in self.smooth:
            mesh.polygons[i].use_smooth = True
        mesh.set_sharp_from_angle(angle=radians(48))
        attr = mesh.color_attributes.new(name='Paint', type='BYTE_COLOR', domain='POINT')
        for sample, c in zip(attr.data, self.colors):
            sample.color_srgb = tuple(((c >> s) & 255)/255 for s in (16, 8, 0)) + (1,)
        mesh.materials.append(paint)
        mesh.update()
        part = bpy.data.objects.new(self.name, mesh)
        bpy.context.scene.collection.objects.link(part)
        part.location = self.pivot
        return part


def animate(part, axis, start, end, last):
    for f, angle in [(0, start), (last, end)]:
        part.rotation_euler[axis] = angle
        part.keyframe_insert(data_path="rotation_euler", index=axis, frame=f)
    action = part.animation_data.action
    action.name = part.name + ' motion'
    for key in action.fcurves[0].keyframe_points:
        key.interpolation = 'LINEAR'


def build(name, artist, parts, last):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.fps = 24
    scene.frame_start, scene.frame_end = 0, last
    paint = bpy.data.materials.new('Marine enamel')
    paint.use_nodes = True
    paint.use_backface_culling = True
    graph = paint.node_tree
    bsdf = graph.nodes['Principled BSDF']
    bsdf.inputs['Roughness'].default_value = .42
    bsdf.inputs['Metallic'].default_value = .16
    node = graph.nodes.new('ShaderNodeVertexColor')
    node.layer_name = 'Paint'
    graph.links.new(node.outputs['Color'], bsdf.inputs['Base Color'])
    artist.build(*parts)
    objects = [part.finish(paint) for part in parts]
    if name == 'Torpedo':
        animate(objects[1], 1, 0, tau, last)
    else:
        for wing, side in zip(objects[1:], (1,-1)):
            animate(wing, 2, side*radians(58), 0, last)
    scene.frame_set(0)
    for area in bpy.context.screen.areas:
        if area.type == 'VIEW_3D':
            space = area.spaces.active
            space.shading.color_type = 'VERTEX'
            space.overlay.show_overlays = False
            space.region_3d.view_distance = 7.5
            space.region_3d.view_rotation = Vector((1,-.55,.5)).to_track_quat('Z','Y')
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(output / (name+'.blend')), compress=True)
    bpy.ops.wm.open_mainfile(filepath=str(output / (name+'.blend')))
    bpy.ops.export_scene.gltf(filepath=str(output / (name+'.glb')), export_format='GLB',
                              export_vertex_color='ACTIVE', export_animations=True,
                              export_animation_mode='SCENE', export_frame_range=True)


import torpedo
import vertical
build('Torpedo', torpedo, [Mesh('Shell'), Mesh('Rotor')], 48)
build('Vertical', vertical, [Mesh('Shell'), Mesh('Port', (-.27,.14,.04)),
                             Mesh('Starboard', (.27,.14,.04))], 24)
