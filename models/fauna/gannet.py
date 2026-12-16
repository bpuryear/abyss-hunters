"""Adult northern gannet (Morus bassanus), gliding. Blender 4.3.
blender -b -t 2 -P models/fauna/gannet.py -- /tmp/gannet
Stations in millimetres, shoulder at origin, bill pointing down -Y.
"""
import sys
from pathlib import Path
from math import cos, sin, tau

import bpy
import bmesh


# Linear reflectances. Slight tonal steps separate the flight feathers in a bank.
PALETTE = {
    'Chalk': (.874, .88, .85),
    'Pearl': (.765, .795, .795),
    'Silver': (.685, .728, .744),
    'Apricot': (.915, .746, .47),
    'Straw': (.895, .833, .70),
    'Coal': (.018, .021, .028),
    'Slate': (.041, .049, .062),
    'Mask': (.006, .009, .014),
    'Horn': (.378, .51, .58),
    'Iris': (.16, .49, .63),
}

vertices, faces, colors = [], [], []


def loft(rows, paint):
    """Closed sections with uniform topology. Orient each island after reflection."""
    start = len(vertices)
    n = len(rows[0])
    for i, row in enumerate(rows):
        p = len(vertices)
        vertices.extend(tuple(c * .001 for c in v) for v in row)
        if i:
            for j in range(n):
                a, b = p + j, p + (j + 1) % n
                faces.append((a - n, b - n, b, a))
                colors.append(paint(i, j) if callable(paint) else paint)
    faces.extend([tuple(range(start, start+n)), tuple(reversed(range(p, p+n)))])
    colors.extend([colors[-n*(len(rows)-1)], colors[-1]])


def circle(n):
    return [(sin(tau*i/n), cos(tau*i/n)) for i in range(n)]


def body():
    # Crown, narrow nape, keel and long caudal taper. Y, breadth/2, top, bottom.
    stations = [
        (-344, 19, 24, -12), (-334, 29, 38, -24), (-318, 37, 49, -31),
        (-295, 41, 54, -34), (-268, 39, 50, -33), (-242, 35, 42, -32),
        (-210, 36, 36, -38), (-174, 44, 36, -54), (-128, 62, 44, -80),
        (-72, 80, 53, -99), (-8, 89, 59, -111), (62, 88, 57, -108),
        (129, 77, 46, -96), (196, 59, 32, -65), (258, 39, 17, -34),
        (304, 24, 7, -18), (334, 9, 0, -9)]
    def plumage(i, j):
        arc = min(j, 13-j)
        if i < 8 and arc < 4 and i+arc < 10:
            if i < 6 and arc < 3 and i+arc < 7:
                return 'Apricot'
            return 'Straw'
        if i < 5 and arc == 6:
            return 'Mask'
        return 'Chalk' if arc < 5 else 'Pearl'
    loft([[(x*w, y, (a+b+z*(a-b))/2) for x,z in circle(14)]
          for y,w,a,b in stations], plumage)

    # Long spear-shaped bill with a dark commissure and hooked culmen.
    bill = [(-468, .8, -24, -27), (-461, 3, -16, -26), (-430, 9, -5, -23),
            (-371, 18, 15, -20), (-346, 23, 26, -18), (-334, 25, 27, -14),
            (-323, 18, 20, -10)]
    profile = [(0,1),(.69,.83),(.96,.44),(1,.39),(.99,.32),(.65,.09),
               (0,0),(-.65,.09),(-.99,.32),(-1,.39),(-.96,.44),(-.69,.83)]
    loft([[(x*w,y,b+z*(a-b)) for x,z in profile] for y,w,a,b in bill],
         lambda i,j: 'Mask' if i >= 5 or j in (3,8) else
         'Horn' if 2 <= j <= 9 else 'Silver')


def face_and_feet(s):
    # Concentric elliptical rings follow the cheek back from the bill.
    rings = [(24,-333,22,14), (35,-322,14,11), (37,-320,8,8), (38,-320,5,5)]
    loft([[(s*(x+.42*a*ry), y+a*ry, 12+b*rz) for a,b in circle(8)]
          for x,y,ry,rz in rings], lambda i,j: 'Iris' if i == 3 else 'Mask')
    loft([[(s*(x+.42*a*r), -320+a*r, 12+b*r) for a,b in circle(8)]
          for x,r in [(37,5.4),(39,4.2)]], 'Mask')
    # Webbed feet tucked close under the tail in flight.
    loft([[(s*(x+a*w),y,z+b*h) for a,b in circle(6)]
          for x,y,z,w,h in [(34,183,-41,10,9),(34,236,-36,9,7),
                            (31,278,-29,15,5),(27,327,-24,19,2),
                            (26,337,-22,13,1)]], 'Slate')


# Span, leading edge, aft edge of coverts, elevation, thickness scale.
WING = [(44,-63,146,3,36), (86,-63,151,12,30), (161,-45,159,27,24),
        (254,-26,160,43,20), (330,-37,139,52,18), (429,-68,110,56,17),
        (507,-86,87,53,15), (541,-88,78,50,14), (582,-80,74,44,13),
        (625,-64,76,36,12), (688,-38,86,24,10), (748,-7,98,15,8),
        (804,27,108,9,6), (848,60,117,6,4), (884,92,121,5,2),
        (911,118,126,6,1)]
FOIL = [(0,0),(.055,.63),(.24,1),(.57,.74),(.86,.21),(1,-.11),
        (.85,-.1),(.54,.04),(.21,-.24),(.04,-.34)]


def wing(s):
    def surface(i,j):
        if i >= 10:
            return 'Coal' if j <= 5 else 'Slate'
        return 'Chalk' if j < 4 else 'Pearl'
    loft([[(s*x, front+(back-front)*u, z+h*v) for u,v in FOIL]
          for x,front,back,z,h in WING], surface)

    # Closed overlapping vanes, with increasing rake from elbow to outer hand.
    for k,x in enumerate(range(100, 861, 40)):
        for left,right in zip(WING,WING[1:]):
            if left[0] <= x <= right[0]:
                t = (x-left[0])/(right[0]-left[0])
                _,front,back,z,h = [a+t*(b-a) for a,b in zip(left,right)]
                break
        u = max(0, (x-395)/465)
        # Small groups overlap, thinning toward the dark outer hand.
        y = front*.24 + back*.76
        dx = -9+74*u
        dy = back-y+15+14*u-21*u**4+2.4*sin(1.42*k)
        w = 31-20*u**4+1.2*sin(1.9*k)
        shade = ('Coal','Slate') if x >= 580 else ('Pearl','Silver')
        loft([[(s*(x+dx*f+a*w*width), y+dy*f-a*w*width*u*.47,
                z+(1-f)*h*.15-f*(1+2*u)+b*width*2.8-a*.8)
               for a,b in circle(4)]
              for f,width in [(0,.76),(.85,1),(1,.62)]],
             shade[k in (1, 2, 6, 10, 11, 14, 18)])


def tail():
    # Wedge formed by the long central pair of rectrices.
    for k in range(-5,5):
        u = (k+.5)/4.5
        length = 221-81*abs(u)**1.6
        loft([[(u*(22+64*f)+a*w,233+length*f,
                -7+7*f-11*abs(u)*f+h*b)
               for a,b in circle(4)]
              for f,w,h in [(0,9,6),(.76,15,5),(1,8,1)]],
             'Chalk' if k%3 else 'Pearl')


def build(out):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version = 0
    body()
    tail()
    for side in (-1,1):
        face_and_feet(side)
        wing(side)
    mesh = bpy.data.meshes.new('Morus bassanus')
    mesh.from_pydata(vertices, [], faces)
    obj = bpy.data.objects.new('Northern gannet', mesh)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    for name,rgb in PALETTE.items():
        mat = bpy.data.materials.new(name)
        mat.use_nodes = True
        mat.diffuse_color = (*rgb,1)
        shader = mat.node_tree.nodes.get('Principled BSDF')
        shader.inputs['Base Color'].default_value = mat.diffuse_color
        shader.inputs['Roughness'].default_value = .78
        mesh.materials.append(mat)
    for poly,name in zip(mesh.polygons,colors):
        poly.material_index = mesh.materials.find(name)
        poly.use_smooth = len(poly.vertices) == 4
    bm = bmesh.new()
    bm.from_mesh(mesh)
    assert all(e.is_manifold for e in bm.edges)
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    bm.to_mesh(mesh)
    bm.free()
    print('Triangles', sum(len(p.vertices)-2 for p in mesh.polygons))
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=1.2, island_margin=.002)
    bpy.ops.object.mode_set(mode='OBJECT')
    out.mkdir(parents=True,exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(out/'gannet.blend'),compress=True)
    bpy.ops.export_scene.gltf(filepath=str(out/'gannet.glb'),export_format='GLB',
        export_yup=True,export_animations=False,export_texcoords=True,
        export_normals=True,export_cameras=False,export_lights=False)


if __name__ == '__main__':
    build(Path(sys.argv[sys.argv.index('--')+1]).resolve())
