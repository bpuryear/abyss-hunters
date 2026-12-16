"""North Atlantic shelf invertebrates. One draw per colony. All units metres.
blender -b -t 4 --factory-startup --python-exit-code 1 -P models/shelf/colonies.py
Append -- --render to inspect the models in /tmp.
"""
from math import cos, sin, pi, tau, sqrt
from pathlib import Path
from random import Random
import sys

import bpy
from mathutils import Vector as V
from mathutils.bvhtree import BVHTree

out = Path(__file__).resolve().parents[2] / 'results/shelf'
out.mkdir(exist_ok=True, parents=True)
rng = Random()
r = rng.uniform
up = V((0, 0, 1))


def radial(a):
    return V((cos(a), sin(a), 0))


def paint(rgb, value=1):
    return tuple(min(1, value * (((rgb >> bit & 255) / 255 + .055) / 1.055)**2.4)
                 for bit in (16, 8, 0)) + (1,)


def point(pos, color, u, v):
    positions.append(pos.copy())
    colors.append(color)
    uv.append((u, v))
    return len(positions) - 1


def stitch(a, b):
    n = max(len(a), len(b))
    for i in range(n):
        j = (i+1) % n
        if len(a) == 1:
            faces.append((a[0], b[j], b[i]))
        elif len(b) == 1:
            faces.append((a[i], a[j], b[0]))
        else:
            faces.append((a[i], a[j], b[j], b[i]))


def sweep(path, n=6, axis=up, x=None, flat=1):
    # Centers, radii and tints. A zero radius terminates in a point.
    axis = axis.normalized()
    x = x or axis.orthogonal().normalized()
    y = axis.cross(x) * flat
    last = None
    for k, (p, radius, c) in enumerate(path):
        v = k / (len(path)-1)
        row = ([point(p + radius*(x*cos(tau*i/n)+y*sin(tau*i/n)), c, i/n, v)
                for i in range(n)] if radius else [point(p, c, .5, v)])
        if last:
            stitch(last, row)
        last = row


def fleck(p, size, color):
    sweep([(p, size, paint(color, .56)), (p+up*size*.62, 0, paint(color, 1.3))], 5)


def substrate(sand=False):
    # Preserve the occupied footprint and pivot as the shoreline changes.
    phase, rx, ry, cx, cy = {
        'urchins': (.85, .46505, .33127, .02210, -.01540),
        'plumose': (-.63, .45162, .32217, -.01045, -.01106),
        'seapens': (1.94, .45336, .32904, .02815, .01192)
    }[generator.__name__]
    local = Random(round(phase*100))
    jitter = local.uniform
    palette = ([0x978e79, 0x9b9078, 0x9b937d, 0x948971] if sand
               else [0x555956, 0x515b57, 0x555e5a, 0x606458, 0x5c615b])
    n = 48
    profile = ([(0,0), (1,0), (.87,.007), (.69,.024), (.54,.035), (.3,.04), (0,.044)] if sand
               else [(0,0), (1,0), (.92,.024), (.81,.065), (.75,.105),
                     (.68,.128), (.48,.139), (.26,.144), (0,.15)])
    last = None
    for k,(radius,h) in enumerate(profile):
        row = []
        for i in range(n if radius else 1):
            a = i*tau/n
            ridge = sin(4*a+phase)+.42*cos(7*a-3*phase)+.25*sin(11*a+phase)
            flank = min(1, max(0, (radius-.55)/.36))
            d = radius*(1+ridge*(.032+.12*flank)+flank*jitter(-.042,.042))
            relief = min(.004 if sand else .011, h*.28)
            height = h+relief*(jitter(-.7,.7)+ridge*flank)
            x, y = .45*d*cos(a), .31*d*sin(a)
            # Spatial variation runs across the stone, independent of the mesh rings.
            vein = sin(28*x+14*y+phase)+.61*cos(41*y-15*x)
            light = 1+.09*vein+jitter(-.06,.06)
            if not sand:
                light *= .61+min(.39,height*3)
            row.append(point(V((x,y,height)),paint(local.choice(palette),light),
                             i/n if radius else .5,k/(len(profile)-1)))
        if last:
            if not sand and k in (2,3):
                ridges.update(range(len(faces),len(faces)+len(row)))
            stitch(last,row)
        last = row
    for axis,center,radius in [(0,cx,rx),(1,cy,ry)]:
        low = min(p[axis] for p in positions)
        high = max(p[axis] for p in positions)
        for p in positions:
            p[axis] = center + radius*(2*(p[axis]-low)/(high-low)-1)
    bed = BVHTree.FromPolygons(positions, faces)
    if sand:
        for _ in range(180):
            a, d = jitter(0,tau), sqrt(jitter(0,1))*.86
            hit, *_ = bed.ray_cast(V((.45*d*cos(a),.31*d*sin(a),1)), -up)
            size = jitter(.003,.016)
            if hit is not None and hit.z > .007:
                fleck(hit-up*size*.13,size,local.choice(palette+[0x736859,0xb9ae93]))
        return
    # Weathered cobbles at the foot and isolated barnacle patches on exposed ledges.
    for _ in range(23):
        a, d = jitter(0,tau), jitter(.7,.89)
        hit, *_ = bed.ray_cast(V((cx+rx*d*cos(a),cy+ry*d*sin(a),1)), -up)
        if hit is not None:
            s = min(jitter(.023,.059),hit.z*.9,rx-abs(hit.x-cx),ry-abs(hit.y-cy))
            if s>.011:
                stone = local.choice(palette)
                sweep([(hit-up*s*.87,s*.68,paint(stone,.46)),(hit,s,paint(stone,.85)),
                       (hit+up*s*.54,s*.66,paint(stone,1.17)),(hit+up*s*.67,0,paint(stone))],
                      7,up,radial(a),jitter(.51,.89))
    for a in (phase, phase+.53, phase+2.6, phase+4.42):
        p = V((cx+rx*.66*cos(a),cy+ry*.66*sin(a),1))
        for _ in range(local.randint(4,9)):
            hit, *_ = bed.ray_cast(p+radial(jitter(0,tau))*jitter(0,.044), -up)
            if hit is None or hit.z<.045:
                continue
            s = jitter(.006,.015)
            q = hit-up*s*.48
            sweep([(q,s,paint(0x50554c)),(q+up*s*1.1,s*.62,paint(0x8b846b)),
                   (q+up*s*1.24,s*.35,paint(0xb1ac94)),(q+up*s*.68,0,paint(0x453b31))],5)


def plumose():
    substrate()
    for x,y,h,lean in [(-.186,.052,.28,2.95),(.026,.06,.36,.86),(.217,.018,.24,-.18),
                       (-.065,-.144,.17,-1.61),(.122,-.119,.12,-.48)]:
        p = V((x,y,.115))
        sway = radial(lean)*h*.24
        width = h*.168
        crown = p+up*h+sway
        profile = [(0,1.25,0x875549),(.12,1.1,0x9e5d39),(.38,.89,0xe1a04e),
                   (.78,.84,0xffda93),(.9,1.06,0xdb9052),(1,1.87,0xfac984),
                   (1.038,1.1,0xffedc2),(1,.38,0xf4b76b),(.975,0,0xac613c)]
        sweep([(p+up*(h*t if t else -.036)+sway*t*t,width*w,paint(c)) for t,w,c in profile],16)
        # Frills form winding lobes around the oral disc.
        for lane, count in enumerate([36,30,24,16]):
            for i in range(count):
                a = tau*(i+r(-.25,.25))/count
                d = radial(a)
                fold = sin(6*a+lean)+.3*sin(11*a)
                reach = (1.59-.35*lane)+fold*.11
                root = crown + width*(d*reach+up*(-.037+.045*fold))
                axis = (d*(1.04-.4*lane)+up*(.62+.22*lane+.37*fold)).normalized()
                length = width*r(.62,1.04)*(1.04+.29*fold)
                bend = radial(a+1.35)*r(-.32,.32)+sway/h*.92-up*.28+d*.22
                sweep([(root,width*.184,paint(0xcf7832)),
                       (root+length*(axis*.6+bend*.11),width*.106,paint(0xffeec3)),
                       (root+length*(axis+bend),0,paint(0xfffbee))],3,axis)


def urchins():
    substrate()
    for x,y,s,shade,tip in [(-.221,.044,.077,0x482a56,0xc58aba),
                            (-.036,.1,.065,0x343532,0xb8b970),
                            (.177,.048,.084,0x3c274e,0xa986c1),
                            (.244,-.123,.044,0x32332b,0xb6c787),
                            (-.258,-.117,.037,0x392145,0xd29ca5)]:
        p = V((x,y,.138+s*.58))
        sweep([(p+up*(.78*s*sin(a)),s*cos(a) if abs(i)<4 else 0,paint(shade,.85+sin(a)*.4))
               for i in range(-4,5) for a in [i*pi/8]],14)
        for i in range(242):
            a = i*2.39996
            z = -.59+1.59*i/242
            d = radial(a)*sqrt(1-z*z)
            axis = (d+up*z).normalized()
            q = p + s*(d+up*.78*z)*.963
            length = s*r(.37,.72)*(1+.14*sin(10*a))
            sweep([(q,s*.083,paint(shade,1.55)),(q+axis*length,0,paint(tip,r(.32,1)))],3,axis)
    # Five tapered, curling rays with pale ossicles along the aboral ridges.
    p = V((-.029,-.117,.143))
    for i in range(5):
        d = radial(.45+i*tau/5)
        side = up.cross(d)
        curl = r(-.043,.041)
        path = []
        for j in range(10):
            t = j/9
            q = p + d*(.149*t) + side*(curl*t*t)
            q.z = .156-.007*t-.085*max(0,(-q.y-.18)/.13)
            w = .040*(1-.89*t)
            path.append((q,w,paint(0xee7c28,r(.81,1.1))))
            for m in [-.57,0,.57]:
                fleck(q+side*(m*w)+up*(w*(.53-.39*m*m)),r(.0025,.0055),0xffc571)
        sweep(path+[(q+d*.006,0,paint(0xfbb357))],8,d,side,.55)


def seapens():
    substrate(True)
    for x,y,h,a in [(-.264,.018,.33,.4),(-.16,.126,.47,-.54),(.057,.02,.55,.18),
                    (.219,.062,.395,-.18),(.253,-.102,.23,.78),(-.118,-.139,.28,-.21)]:
        base = V((x,y,.004))
        drift = radial(.75+a*.4)*r(.08,.24)
        def stalk(t):
            return base+h*(up*t+drift*t*t)
        sweep([(stalk(t),h*w,paint(c)) for t,w,c in
               [(0,.027,0x94453b),(.2,.039,0xcd583c),(.43,.026,0xfb9c62),
                (.83,.016,0xf47659),(1,0,0xfeb27f)]],8)
        for j in range(34):
            t = .245+j*.021
            b = (t-.235)/.728
            sign = (-1)**j
            axis = radial(a+.48*b)*sign
            length = (.037+.13*sin(pi*b)**.7)*h*r(.81,1.08)
            q = stalk(t)
            tip = q+(axis+up*(.22+.45*b))*length
            mid = (q+tip)*.5-up*.012*h
            width = h*(.018+.011*sin(pi*b))
            sweep([(q,width*.53,paint(0xb73239)),(mid,width,paint(0xe95446)),
                   (tip,width*.73,paint(0xff9569)),(tip+axis*width*.62,0,paint(0xffbd86))],
                  4,axis,up,.39)
            for k in range(4):
                p = mid.lerp(tip,(k+.23)/4)+up*(width*.66)
                d = axis*.61+up*.86+up.cross(axis)*r(-.5,.5)
                sweep([(p,width*.31,paint(0xff955f)),(p+d*width*r(.67,1.58),0,paint(0xffe6c2))],3,d)


def export(name):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(positions, [], faces)
    mesh.update()
    mesh.validate()
    obj = bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(obj)
    layer = mesh.uv_layers.new(name='Surface')
    col = mesh.color_attributes.new(name='Pigment', type='BYTE_COLOR',domain='POINT')
    for i, c in enumerate(colors):
        col.data[i].color = c
    for f in mesh.polygons:
        f.use_smooth = f.index not in ridges
        seam = max(uv[i][0] for i in f.vertices)-min(uv[i][0] for i in f.vertices)>.5
        for index in f.loop_indices:
            u,v = uv[mesh.loops[index].vertex_index]
            layer.data[index].uv = (1 if seam and u==0 else u,v)
    mat = bpy.data.materials.new('Shelf pigments')
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    attr = nodes.new('ShaderNodeVertexColor')
    attr.layer_name = col.name
    attr.location = (-530,215)
    shader = nodes.get('Principled BSDF')
    shader.inputs['Roughness'].default_value = .81
    mat.node_tree.links.new(attr.outputs[0],shader.inputs[0])
    mesh.materials.append(mat)
    bpy.context.view_layer.update()
    print(name,tuple(obj.dimensions),len(mesh.loop_triangles),flush=True)
    assert len(mesh.loop_triangles)<9000
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(out/(name+'.blend')))
    bpy.ops.export_scene.gltf(filepath=str(out/(name+'.glb')),export_vertex_color='ACTIVE')


def review(name):
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 5
    scene.cycles.max_bounces = 2
    scene.cycles.use_denoising = False
    scene.render.resolution_x = 780
    scene.render.resolution_y = 560
    scene.render.resolution_percentage = 100
    scene.world = bpy.data.worlds.new('Review')
    scene.world.color = (.085,.146,.225)
    for pos, power, tint in [((-.45,-.6,1.45),45,(1,.91,.82)), ((.52,.6,.9),29,(.5,.85,1))]:
        bpy.ops.object.light_add(type='AREA', location=pos)
        light = bpy.context.object
        light.data.energy = power
        light.data.size = .74
        light.data.color = tint
        light.rotation_euler = (-light.location).to_track_quat('-Z','Y').to_euler()
    bpy.ops.object.camera_add()
    cam = scene.camera = bpy.context.object
    cam.data.type = 'ORTHO'
    cam.data.ortho_scale = 1.21
    for i, p in enumerate([(.42,-1.7,1.04),(-.66,1.7,1.46)]):
        cam.location = p
        target = up*(.115 if name=='urchins' else .207)
        cam.rotation_euler = (target-cam.location).to_track_quat('-Z','Y').to_euler()
        scene.render.filepath = f'/tmp/{name}{i}.png'
        bpy.ops.render.render(write_still=True)


for generator in [plumose,urchins,seapens]:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    rng.seed(283)
    positions, colors, faces, uv = [], [], [], []
    ridges = set()
    generator()
    for i in (0,1):
        mid = (max(p[i] for p in positions) + min(p[i] for p in positions)) / 2
        for p in positions:
            p[i] -= mid
    export(generator.__name__)
    if "--render" in sys.argv:
        review(generator.__name__)
