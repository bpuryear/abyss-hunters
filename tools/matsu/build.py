"""blender -b --python-exit-code 1 -P tools/matsu/build.py -- OUTPUT"""
from contextlib import contextmanager
from math import cos, sin, tau
from pathlib import Path
import sys

import bpy
import numpy as np
from mathutils import Vector

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
from antiair import antiair
from battery import battery
from bridge import bridge
from hull import hull
from stacks import stacks
from shade import shade


class Yard:
    """Ship metres, Y up and bow toward -Z. Convert once on entry to Blender."""
    def __init__(self, fine):
        self.fine = fine
        self.faces = {'Hull': []}
        self.rig = {}
        self.current = 'Hull'

    @contextmanager
    def part(self, name, pivot, axis, amplitude, cycles):
        assert self.current == 'Hull' and name not in self.faces
        self.faces[name] = []
        self.current = name
        self.rig[name] = (pivot, axis, amplitude, cycles)
        try:
            yield
        finally:
            self.current = 'Hull'

    def face(self, color, *points, smooth=False):
        for i in range(2, len(points)):
            self.faces[self.current].append((color, smooth, points[0], points[i-1], points[i]))

    def box(self, color, x, y, z, w, h, length, cut=0, rake=0):
        a, b = w/2, length/2
        c = min(a*.99, b*.99, cut)
        line = [(a,-b), (a,b), (-a,b), (-a,-b)]
        if c:
            line = [(a-c,-b), (a,c-b), (a,b-c), (a-c,b),
                    (c-a,b), (-a,b-c), (-a,c-b), (c-a,-b)]
        lo = [(x+u,y,z+v) for u,v in line]
        hi = [(x+u,y+h,z+v+rake) for u,v in line]
        for i in range(len(line)):
            self.face(color, lo[i-1], hi[i-1], hi[i], lo[i])
        self.face(color, *lo)
        self.face(color, *reversed(hi))

    def tube(self, color, a, b, radius, n=6):
        a, b = Vector(a), Vector(b)
        t = (b-a).normalized()
        u = t.orthogonal().normalized()
        v = t.cross(u)
        offsets = [(u*cos(i*tau/n)+v*sin(i*tau/n))*radius for i in range(n)]
        lo, hi = [[tuple(p+d) for d in offsets] for p in (a,b)]
        for i in range(n):
            self.face(color, lo[i-1], lo[i], hi[i], hi[i-1])
        if n > 3:
            self.face(color, *hi)
            self.face(color, *reversed(lo))


def xyz(a):
    x, y, z = a
    return x, -z, y


def linear(code):
    n = int(code.lstrip('#'), 16) if isinstance(code, str) else code
    def channel(c):
        v = c / 255.
        return v/12.92 if v < .04045 else ((v+.055)/1.055)**2.4
    return [channel((n >> shift) & 255) for shift in (16, 8, 0)] + [1.]


def mesh(name, faces, origin, material):
    vertices = np.array([xyz(p) for row in faces for p in row[2:]], dtype='f')
    vertices -= np.array(xyz(origin), dtype='f')
    xyzs, indices = np.unique(vertices, axis=0, return_inverse=True)
    triangles = indices.reshape(-1, 3)
    tri = vertices.reshape(-1,3,3)
    normals = np.cross(tri[:,1]-tri[:,0], tri[:,2]-tri[:,0])
    bad = np.flatnonzero(np.linalg.norm(normals,axis=1)<1e-9)
    if len(bad):
        raise ValueError((name, 'collapsed triangles', len(bad), faces[bad[0]]))
    geo = bpy.data.meshes.new(name)
    geo.from_pydata(xyzs.tolist(), [], triangles.tolist())
    geo.materials.append(material)
    layer = geo.color_attributes.new(name='Paint', type='FLOAT_COLOR', domain='CORNER')
    palette = {code: linear(code) for code in set(f[0] for f in faces)}
    rgba = np.repeat(np.array([palette[f[0]] for f in faces], dtype='f'),3,axis=0)
    geo.update()
    shade(geo, rgba)
    layer.data.foreach_set('color', rgba.ravel())
    geo.polygons.foreach_set('use_smooth', np.array([f[1] for f in faces],dtype=bool))
    # Per-face planar projection for repeatable 2 m material tiles.
    uv = np.empty((len(faces),3,2), dtype='f')
    axis = abs(normals).argmax(axis=1)
    for i, pair in enumerate(((1,2),(0,2),(0,1))):
        uv[axis==i] = tri[axis==i][:,:,pair]*.5
    geo.uv_layers.new(name='Plate 2m').data.foreach_set('uv',uv.ravel())
    geo.update()
    obj = bpy.data.objects.new(name, geo)
    bpy.context.collection.objects.link(obj)
    obj.location = xyz(origin)
    return obj


def build(folder, fine):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version = 0
    scene = bpy.context.scene
    scene.unit_settings.system = 'METRIC'
    scene.frame_start, scene.frame_end, scene.render.fps = 0, 192, 24
    yard = Yard(fine)
    for draw in [hull, bridge, stacks, battery, antiair]:
        draw(yard)
    material = bpy.data.materials.new('Kure grey and linoleum')
    material.use_nodes = True
    material.use_backface_culling = True
    nodes = material.node_tree
    paint = nodes.nodes.new('ShaderNodeVertexColor')
    paint.layer_name = 'Paint'
    paint.location = (-560,300)
    shader = nodes.nodes['Principled BSDF']
    nodes.links.new(paint.outputs['Color'], shader.inputs['Base Color'])
    shader.inputs['Roughness'].default_value = .72
    shader.inputs['Metallic'].default_value = .08
    root = mesh('Hull', yard.faces['Hull'], (0,0,0), material)
    for name, (pivot, axis, amplitude, cycles) in yard.rig.items():
        obj = mesh(name, yard.faces[name], pivot, material)
        obj.parent = root
        obj['axis'], obj['amplitude'], obj['turnCycles'] = axis, amplitude, cycles
        index = {'y':2, 'z':1}[axis]
        for frame in range(193):
            t = frame*tau/192
            obj.rotation_euler[index] = amplitude*sin(cycles*t) if axis=='y' else -amplitude*t
            obj.keyframe_insert('rotation_euler',index=index,frame=frame)
        for curve in obj.animation_data.action.fcurves:
            for key in curve.keyframe_points:
                key.interpolation = 'LINEAR'
    scene.frame_set(0)
    bpy.context.view_layer.objects.active = root
    for area in bpy.context.screen.areas:
        if area.type == 'VIEW_3D':
            space = area.spaces.active
            space.shading.color_type = 'VERTEX'
            space.overlay.show_overlays = False
            view = space.region_3d
            view.view_location = Vector((0,2,5))
            view.view_distance = 120
            view.view_rotation = Vector((1,.45,.33)).to_track_quat('Z','Y')
    path = folder / ('Matsu' if fine else 'Matsu-LOD1')
    print(path, {k:len(v) for k,v in yard.faces.items()})
    bpy.ops.wm.save_as_mainfile(filepath=str(path.with_suffix('.blend')),compress=True)
    bpy.ops.wm.open_mainfile(filepath=str(path.with_suffix('.blend')))
    bpy.ops.export_scene.gltf(filepath=str(path.with_suffix('.glb')), export_format='GLB',
                              export_extras=True, export_vertex_color='ACTIVE',
                              export_animation_mode='SCENE', export_frame_range=True,
                              export_anim_scene_split_object=False)


folder = Path(sys.argv[sys.argv.index('--')+1]).resolve()
folder.mkdir(parents=True,exist_ok=True)
for fine in [True, False]:
    build(folder, fine)
