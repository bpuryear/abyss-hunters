"""Mistral · original sunken fishing lugger, nominal 22 m. Bow +Y, keel down.
blender -b --factory-startup --python-exit-code 1 -P models/shelf/wreck.py
"""
from pathlib import Path
from random import Random
from math import sin, cos, tau, pi
import bpy
from mathutils import Vector as V, Matrix, noise

bpy.ops.wm.read_factory_settings(use_empty=True)
out = Path(__file__).resolve().parents[2] / "results" / "shelf"
out.mkdir(parents=True, exist_ok=True)
rng = Random(1898)
rand, pick = rng.uniform, rng.choice
rust, scale, iron = 0x96472b, 0x673c2e, 0x323c36
paint, mint, enamel = 0x39766c, 0x83aa91, 0xdbca9f
timber, wood, tar = 0x825739, 0x62503c, 0x232a25
rope, kelp, ochre = 0x817454, 0x686f3d, 0xd68e41
ivory, sponge, coral = 0xe7d1aa, 0xf18d35, 0xcb5724
pts, faces, colors = [], [], []
heel = Matrix.Rotation(.255, 3, 'Y')
frame = Matrix.Identity(4)
Z = V((0,0,1))

def tint(rgb):
    return V([((rgb>>i & 255)/255)**2.2 for i in (16,8,0)])

def ring(points, col):
    start = len(pts)
    for point in points:
        p = heel @ (frame @ V(point))
        walk = noise.noise(p*1.44, noise_basis='PERLIN_ORIGINAL')
        stain = noise.noise(p*4.73, noise_basis='PERLIN_ORIGINAL')
        gain = rand(.91,1.1) * min(1.1, max(.33, .48+p.z*.22)) * (.94+walk*.92+stain*.78)
        c = tint(col)
        if col not in (sponge, ivory, coral, tar):
            c = c.lerp(tint(rust), max(0,min(.9,walk*2.0+.21)))
            c = c.lerp(tint(kelp), max(0,min(.68,-stain*.89)))
        colors.append((*[max(0., min(1., f*gain)) for f in c],1.))
        pts.append(p)
    return list(range(start, len(pts)))

def bridge(a,b):
    for i in range(len(a)):
        faces.append([a[i-1],a[i],b[i],b[i-1]])

def box(x,y,z,w,l,h,col):
    a,b = [ring([(x+i*w/2,y+j*l/2,z+k*h/2) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]],col) for k in [-1,1]]
    faces.extend([a[::-1],b])
    bridge(a,b)

def line(points,r,col,n=6,cap=True):
    path = list(map(V,points))
    for i,p in enumerate(path):
        d = (path[min(i+1,len(path)-1)]-path[max(i-1,0)]).normalized()
        if i==0:
            u = d.orthogonal().normalized()
        v = d.cross(u).normalized()
        u = v.cross(d)
        radius = r[i] if isinstance(r,list) else r
        b = ring([p+(u*cos(j*tau/n)+v*sin(j*tau/n))*radius for j in range(n)],col)
        if i: bridge(a,b)
        elif cap: faces.append(b[::-1])
        a = b
    if cap: faces.append(a)

def sag(a,b,drop,r=.022,col=rope,n=9):
    line([V(a).lerp(V(b),k/n)-Z*(4*drop*(k/n)*(1-k/n)) for k in range(n+1)],r,col,4,False)

def shell(s,i,j):
    """Station i crosses plank seam j. A raked stem and a round bilge."""
    t = i/40
    width = 3.07*(1-.98*t**5-.47*(1-t)**7)
    y = -11+22*t + (.99*(1-t)**6-1.62*t**6)*(1-j/9)
    if j>7:
        y -= .057*(j-7)*(t**6-(1-t)**6)
    z = [.04,.35,.81,1.34,1.84,2.31,2.73,3.04,3.44,3.63][j]
    f = [.05,.49,.75,.89,.967,1,1,.989,.98,.966][j]
    bend = sin(i*.7+j*1.3)*.029 + sin(i*3.3+j*2.7)*.025
    return V((s*(width*f+bend*min(width,1)),y,z+.58*(1-t)**4+1.11*t**4+bend))
def deck(i):
    return shell(1,i,7).z-.16

def breach(s,i,j):
    if s==1:
        return ((i-28)/6)**2+((j-5.8)/3.6)**2+rand(-.18,.18)<1 or (i<8 and j>=6 and i>3)
    return ((i-11)/5)**2+((j-6)/3.7)**2+rand(-.3,.3)<1 or (30<i<34 and j>=5)

growth = []
for s in [-1,1]:
    for i in range(40):
        for j in range(9):
            if breach(s,i,j): continue
            col = scale if j<4 else paint
            if j==7: col = mint
            if j==8: col = ochre
            corners = [shell(s,i,j),shell(s,i+1,j),shell(s,i+1,j+1),shell(s,i,j+1)]
            if rng.random()<.19 and j>1:
                growth.append((corners[0].lerp(corners[2],rand(.05,.95)),V((s,0,.12))))
            faces.append(ring(corners[::s],col))
    for i in range(0,41,2):
        last = pick([4,7,8,9]) if (24<=i<=32 and s>0 or 8<=i<=12 and s<0) else 9
        rib = [shell(s,i,j)-V((s*.099,0,-.025)) for j in range(last+1)]
        if last<9:
            rib[-1] += V((rand(-.6,.6),rand(-.66,.66),rand(-.24,.53)))
        line(rib,.123,pick([scale,iron,wood]),5)
    for a,b in ([(0,5),(9,23),(34,40)] if s==1 else [(0,7),(16,30),(35,40)]):
        for j,r,c in [(9,.094,timber),(7,.067,iron)]:
            line([shell(s,i,j) for i in range(a,b+1)],r,c,6)
        for i in range(a,b,2):
            p = shell(s,i,9)
            q = p+V((rand(-.21,.22),rand(-.2,.2),rand(.48,.87)))
            line([p,q],.045,rust)
            if i>a: sag(prev,q,.09,.035,iron,4)
            prev = q
for i in (0,40):
    for j in range(9):
        faces.append(ring([shell(-1,i,j),shell(1,i,j),shell(1,i,j+1),shell(-1,i,j+1)][::1 if i==0 else -1],pick([scale,paint,wood])))
    line([(0,shell(1,i,j).y,shell(1,i,j).z) for j in range(7 if i==0 else 10)],.13,iron)
for j in range(40):
    faces.append(ring([shell(-1,j,0),shell(-1,j+1,0),shell(1,j+1,0),shell(1,j,0)],tar))
for i in range(1,40,2):
    w = shell(1,i,7).x
    if i in [25,27,31,9,7]: continue
    box(0,shell(1,i,7).y,deck(i)-.17,1.96*w,.18,.25,wood)

# Splintered deck, with a collapsed fish hold.
for j in range(-11,11):
    x = j*.266+.133
    plank = pick([timber,wood,wood,rope])
    for i in range(40):
        if abs(x)>.96*min(shell(1,k,7).x for k in [i,i+1]): continue
        if (22<i<32 and (i-27)**2/19+(x-.7)**2/5+rand(-.25,.23)<1) or (4<i<12 and x<rand(-1.8,-.6)): continue
        def edge(k,h):
            return (x+h*.129,shell(1,k,7).y,deck(k)+.018*sin(j*13))
        faces.append(ring([edge(i,-1),edge(i,1),edge(i+1,1),edge(i+1,-1)],plank))
for i in range(9):
    p = V((rand(-1,1),rand(2.,6),rand(.84,1.95)))
    line([p,p+V((rand(-1.58,1.58),rand(-2,2),rand(.7,1.42)))],.134,wood,4)

# Aft wheelhouse has slipped off its foundation. Open windows reveal the interior.
box(0,-2.98,3.07,3.97,5.4,.57,iron)
frame = Matrix.Translation((.16,-2.88,3.24)) @ Matrix.Rotation(.11,4,'Y') @ Matrix.Rotation(-.05,4,'Z')
for s in (-1,1):
    for j in range(10):
        if s==-1 and j in [2,3,4]: continue
        box(s*1.62,(j-4.5)*.435,.56,.164,.429,1.29,pick([mint,mint,enamel]))
    for j in range(5):
        box(s*1.62,(j-2)*1.06,1.76,.154,.138,1.24,wood)
    for j in range(9):
        box((j-4)*.366,s*2.12,.56,.36,.185,1.29,pick([mint,enamel]))
    for j in range(5):
        box((j-2)*.81,s*2.12,1.76,.134,.17,1.24,enamel)
    for h,c in [(1.2,timber),(.13,scale),(2.32,enamel)]:
        box(s*1.62,0,h,.22,4.52,.147,c)
        box(0,s*2.12,h,3.35,.23,.147,c)
box(0,1.7,.44,2.54,.56,1.,wood)
for j in range(-7,8):
    if j in [3,4,5]: continue
    box(j*.264,0,2.46-.003*j*j,.26,4.86,.143,pick([paint,iron]))
    for k in range(2):
        growth.append((frame@V((j*.264,rand(-2.4,2.4),2.51-.003*j*j)),Z))
for s in [-1,1]:
    box(0,2.37*s,2.36,4,.195,.19,paint)
    box(1.91*s,0,2.31,.175,4.9,.19,scale)
# Exhaust and storm visor
line([(-.4,-1,0),(-.4,-1,3.43),(-.41,-1.4,3.69)],.363,scale,12,False)
for h in [2.6,3.13,3.38]:
    line([(-.4,-1,h),(-.4,-1,h+.071)],.395,iron,12)
box(.22,.9,2.58,1.2,.85,.23,wood)
frame = Matrix.Identity(4)
# Mast and fallen spar
top = V((-1.4,4.3,8.78))
foot = V((-.51,5.05,.61))
line([foot,top],[.226,.135],timber,10)
for k in [.36,.74,.92]:
    line([foot.lerp(top,k),foot.lerp(top,k+.022)],.214,iron,10)
for i in range(6):
    a = top+V((rand(-.09,.09),rand(-.074,.074),-.04))
    line([a,a+V((rand(-.12,.08),0,rand(.12,.56)))],[.064,.017],wood,4)
spar = [(-3.04,3.64,7.43),(1.12,4.95,6.41)]
line(spar,[.064,.129],wood,8)
for s in [-1,1]:
    sag(top,shell(s,36,9),.56,.031)
    sag(top,shell(s,20,9),1.03,.031)
    sag(top,spar[int(s>0)],.18)
    sag(spar[int(s>0)],shell(s,17,9),2.4)
line([(-1.4,2,3.98),(3.87,6.05,1.15)],[.155,.116],timber,8)
line([(0,-8,2.9),(.7,-8.77,6.57)],[.163,.103],timber,8)
sag((.7,-8.77,6.5),(.3,-5,5.45),.6)
sag((.7,-8.77,6.5),shell(-1,0,9),.42)
# Loops of warped hawser, hanging against the topsides
for s,a in [(-1,19),(1,12),(-1,24),(1,34)]:
    for k in range(4):
        p = shell(s,a,9)
        q = shell(s,a+5,9)
        drop = rand(.47,2.57)
        line([p.lerp(q,t/12)+V((s*.39,0,-drop))*sin(t*pi/12) for t in range(13)],.032,pick([rope,iron,wood]),5)
# Cup sponges, encrusting colonies and fragments of chalk shell
bio = Random(12)
for p,d in growth:
    # A skirt of small cone-shaped barnacles around larger sponge colonies
    u = d.cross(V((0,1,0))).normalized()
    v = d.cross(u).normalized()
    if bio.random() < .76:
        for k in range(7):
            r = bio.uniform(.025,.071)
            root = p + u*bio.uniform(-.18,.18)+v*bio.uniform(-.19,.19)
            line([root-d*.063,root+d*r],[1.27*r,r*.63],bio.choice([ivory,mint,ochre,kelp]),4)
    if bio.random() < .37 and p.z>1:
        for k in range(6):
            stem = p-d*.046+u*bio.uniform(-.1,.1)+v*bio.uniform(-.08,.08)
            lean = d*bio.uniform(.13,.41)+u*bio.uniform(-.16,.12)+v*bio.uniform(-.25,.25)
            length = bio.uniform(.23,.69)
            span = V((bio.uniform(-.03,.03),bio.uniform(.019,.076),bio.uniform(-.012,.012)))
            for j in range(5):
                t = j/4
                node = stem + lean*t + Z*length*t + V((.1,.062,.035))*sin(t*6)
                width = span*(.12+sin(t*pi))
                b = ring([node-width,node+width], [iron,kelp,kelp,kelp,ochre][j])
                if j: faces.append([a[0],a[1],b[1],b[0]])
                a = b
for p,d in growth:
    u = d.cross(V((0,1,0))).normalized()
    v = d.cross(u).normalized()
    c = pick([ivory,ivory,kelp,coral,sponge,ochre])
    r = rand(.045,.185)
    for k in range(rng.randint(1,3)):
        root = p + u*rand(-r,r)+v*rand(-r,r)-d*.068
        end = root+d*(.05+r*rand(1,2))+Z*r*.38
        radii = [r,r*.85,r*.53,r*.26]
        n = 6
        for j,(center,radius) in enumerate(zip([root,end,end,root.lerp(end,.49)],radii)):
            b = ring([center+(u*cos(i*tau/n)+v*sin(i*tau/n))*radius*rand(.86,1.13) for i in range(n)], [scale,c,ivory if c==ivory else c,tar][j])
            if j: bridge(a,b)
            a = b
        faces.append(a)
        r *= .68

# Bake roll into the mesh and settle on seabed.
# Low irregular banks of trapped sediment around the lowest hull seams.
for i in range(14):
    x,y = rand(-.38,1.62),rand(-8.55,8.8)
    h,w,l = rand(.28,.62),rand(1.15,1.83),rand(1.13,1.87)
    for j,(f,z) in enumerate([(1.,0.),(.68,.52),(.27,1.)]):
        b = ring([heel.inverted() @ V((x+cos(tau*k/10)*w*f*rand(.91,1.1),y+sin(tau*k/10)*l*f*rand(.91,1.1),z*h*rand(.84,1.05))) for k in range(10)], [iron,wood,rope][j])
        if j: bridge(a,b)
        a = b
    faces.append(a)
# A worn name board on the transom. Letter strokes are hand laid.
box(0,-10.97,3.55,2.58,.13,.67,paint)
for h in (3.25,3.85):
    box(0,-11.036,h,2.63,.05,.046,ochre)
letters = [
    [[(0,0),(0,4),(1,2),(2,4),(2,0)]],              # M
    [[(0,0),(2,0)],[(1,0),(1,4)],[(0,4),(2,4)]],   # I
    [[(2,4),(0,4),(0,2),(2,2),(2,0),(0,0)]],        # S
    [[(0,4),(2,4)],[(1,4),(1,0)]],                  # T
    [[(0,0),(0,4),(2,4),(2,2),(0,2),(2,0)]],        # R
    [[(0,0),(1,4),(2,0)],[(.4,1.4),(1.6,1.4)]],    # A
    [[(0,4),(0,0),(2,0)]]                            # L
]
for i, glyph in enumerate(letters):
    for stroke in glyph:
        line([((i-3)*.342+(x-1)*.103,-11.044,3.34+.103*z) for x,z in stroke],.026,enamel,5)

for p in pts:
    p.z = max(0,p.z)
mesh = bpy.data.meshes.new("Mistral")
mesh.from_pydata(pts,[],faces)
mesh.update()
assert not mesh.validate()
assert 16000 <= len(mesh.loop_triangles) <= 35000
obj = bpy.data.objects.new(mesh.name,mesh)
bpy.context.collection.objects.link(obj)
bpy.context.view_layer.objects.active = obj
obj.select_set(True)
bpy.context.view_layer.update()
attr = mesh.color_attributes.new(name='Patina',type='FLOAT_COLOR',domain='POINT')
attr.data.foreach_set('color',[v for c in colors for v in c])
uv = mesh.uv_layers.new(name='Planar')
for poly in mesh.polygons:
    k = max(range(3),key=lambda i:abs(poly.normal[i]))
    for idx in poly.loop_indices:
        p = pts[mesh.loops[idx].vertex_index]
        uv.data[idx].uv = (p[(k+1)%3]/24+.5,p[(k+2)%3]/24+.5)
mat = bpy.data.materials.new("Oxide and marine growth")
mat.use_nodes=True
nodes = mat.node_tree.nodes
vc = nodes.new("ShaderNodeVertexColor")
vc.layer_name = 'Patina'
shader = nodes.get("Principled BSDF")
mat.node_tree.links.new(vc.outputs[0],shader.inputs['Base Color'])
shader.inputs['Roughness'].default_value=.9
mesh.materials.append(mat)
print('MISTRAL',len(mesh.loop_triangles),obj.dimensions,[(min(p[i] for p in pts),max(p[i] for p in pts)) for i in range(3)])
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=str(out/'mistral.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(out/'mistral.glb'),export_vertex_color='MATERIAL',export_yup=True,export_animations=False)
