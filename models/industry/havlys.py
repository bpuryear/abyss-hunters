"""Havlys · 1987 North Atlantic offshore jacket. Blender 4.3, metres, sea Z=0.
Construction, baked corner occlusion and UV plates adapted from models/crossing/fjord.py.
Run blender -t 2 -b --factory-startup --python-exit-code 1 -P models/industry/havlys.py
"""
import bpy
from math import sin, cos, pi, ceil, sqrt
from mathutils import Vector
from pathlib import Path
from collections import defaultdict
from functools import lru_cache
from random import Random

OUT = Path(__file__).resolve().parents[2]/'results/industry'
OUT.mkdir(parents=True, exist_ok=True)
ink, rubber, gray, steel, cream = '15232c','232727','738086','adb6b1','ebe8d5'
red, white, ochre, yellow, cork = 'b63425','f4f2e4','c08032','ebad46','bb8e68'
blue, green, amber, orange, rust = '14455d','466b62','ffb144','eb612b','894432'
glaze = ('103449','1b4351','244853','163f4d','254e61')
sides=(-1,1)

@lru_cache(None)
def rgb(c):
    return Vector([((int(c[i:i+2],16)/255+.055)/1.055)**2.4 for i in [0,2,4]])

def tone(c,s):
    return (rgb(c) if isinstance(c,str) else c)*s

def panel(p,c,smooth=False,reverse=False):
    verts,faces,paint,soft=parts[category]
    ids=list(dict.fromkeys(verts.setdefault(tuple(round(k,5) for k in v),len(verts)) for v in p))
    if len(ids)<3:return
    key=tuple(sorted(ids))
    finish=id(verts)
    if (finish,key) in emitted:return
    emitted.add((finish,key))
    if reverse:ids.reverse()
    faces.append(ids)
    soft.append(smooth)
    paint.extend([tuple(min(1,k) for k in tone(c,1))+(1.,)]*len(ids))

def connect(a,b,c,soft=False,cap=True):
    for i in range(len(a)):
        panel([a[i-1],a[i],b[i],b[i-1]],c,soft)
    if cap:
        panel(a,tone(c,.61),reverse=True)
        panel(b,c)

def footprint(x,y,z,w,l,r=0):
    a,b=w/2,l/2
    points=[(-a,-b),(a,-b),(a,b),(-a,b)]
    if r:
        points=[(-a+r,-b),(a-r,-b),(a,-b+r),(a,b-r),(a-r,b),(-a+r,b),(-a,b-r),(-a,-b+r)]
    return [(x+i,y+j,z) for i,j in points]

def box(x,y,z,w,l,h,c,r=0):
    connect(footprint(x,y,z-h/2,w,l,r),footprint(x,y,z+h/2,w,l,r),c)

def rod(a,b,r,c,n=8,tip=None,cap=True):
    a,b=Vector(a),Vector(b)
    d=(b-a).normalized()
    u=d.orthogonal().normalized()
    v=d.cross(u)
    ring=[u*cos(2*pi*i/n)+v*sin(2*pi*i/n) for i in range(n)]
    connect([a+r*p for p in ring],[b+(tip or r)*p for p in ring],c,n>=7,cap)

def wire(a,b,c=ink,r=.036):
    rod(a,b,r,c,4,cap=False)

def rail(a,b,c=white,step=2.6):
    a,b=Vector(a),Vector(b)
    n=ceil((b-a).length/step)
    for i in range(n+1):
        u=a.lerp(b,i/n)
        wire(u,u+Vector((0,0,1)),c,.049)
    for h in [.49,.98]:
        up=Vector((0,0,h))
        wire(a+up,b+up,c,.053 if h>.5 else .034)
def stripe(x,y,z,u,v,w,h,c):
    # Vertical stencil plane facing outwards.
    panel([(x+a*v,y+a*u,z+b*h) for a,b in [(-w/2,-.5),(w/2,-.5),(w/2,.5),(-w/2,.5)]],c)

def bake_shade():
    # Short-range visibility at face corners. Sample inward from the edge so
    # deck seams and hard corners on the hull cast no false self-shadows.
    from mathutils.bvhtree import BVHTree
    meshes=[o.data for o in bpy.context.scene.objects if o.name!='Rigging']
    vertices,faces=[],[]
    for mesh in meshes:
        offset=len(vertices)
        vertices.extend(v.co for v in mesh.vertices)
        faces.extend([i+offset for i in p.vertices] for p in mesh.polygons if p.area>.06)
    tree=BVHTree.FromPolygons(vertices,faces)
    rays=[]
    for i in range(18):
        r=sqrt((i+.5)/18)
        rays.append((r*cos(i*2.4),r*sin(i*2.4),sqrt(1-r*r)))
    for mesh in meshes:
        paint=mesh.color_attributes['Finish'].data
        for p in mesh.polygons:
            if p.area<.11:continue
            normal=p.normal
            u=normal.orthogonal().normalized()
            v=normal.cross(u)
            directions=[u*x+v*y+normal*z for x,y,z in rays]
            for k,vid in zip(p.loop_indices,p.vertices):
                point=mesh.vertices[vid].co.lerp(p.center,.085)+normal*.039
                occlusion=0
                for direction in directions:
                    distance=tree.ray_cast(point,direction,4.6)[3]
                    if distance is not None:occlusion+=1-distance/4.6
                factor=1-.66*occlusion/len(rays)
                paint[k].color=tuple(a*factor for a in paint[k].color[:3])+(1.,)

def write():
    tile=0
    n=ceil(sqrt(sum(len(f) for _,f,_,_ in parts.values())))
    for key,(verts,faces,paint,soft) in parts.items():
        mesh=bpy.data.meshes.new(name+' '+key)
        mesh.from_pydata(list(verts),[],faces)
        mesh.polygons.foreach_set('use_smooth',soft)
        mesh.update()
        if mesh.validate() or any(poly.area<1e-9 for poly in mesh.polygons):
            raise ValueError('Invalid geometry in '+mesh.name)
        attr=mesh.color_attributes.new(name='Finish',type='FLOAT_COLOR',domain='CORNER')
        attr.data.foreach_set('color',[v for col in paint for v in col])
        uv=mesh.uv_layers.new(name='Plate')
        # Unshared UV plates, global across finishes for later detailing.
        for p in mesh.polygons:
            normal=p.normal
            u=normal.orthogonal().normalized()
            v=normal.cross(u)
            coords=[mesh.vertices[i].co for i in p.vertices]
            a=[u.dot(t) for t in coords]
            b=[v.dot(t) for t in coords]
            left,base=min(a),min(b)
            scale=.92/max(max(a)-left,max(b)-base,.001)
            for i,x,y in zip(p.loop_indices,a,b):
                uv.data[i].uv=((tile%n+.04+(x-left)*scale)/n,(tile//n+.04+(y-base)*scale)/n)
            tile+=1
        mat=bpy.data.materials.new(key)
        mat.use_nodes=True
        shader=mat.node_tree.nodes.get('Principled BSDF')
        shader.inputs['Metallic'].default_value=.24 if key=='Glass' else .08
        shader.inputs['Roughness'].default_value=.24 if key=='Glass' else .62
        node=mat.node_tree.nodes.new('ShaderNodeVertexColor')
        node.layer_name='Finish'
        mat.node_tree.links.new(node.outputs[0],shader.inputs['Base Color'])
        if key=='Work lights':
            shader.inputs['Emission Color'].default_value=(1,.6,.23,1)
            shader.inputs['Emission Strength'].default_value=.48
        mesh.materials.append(mat)
        obj=bpy.data.objects.new(key,mesh)
        bpy.context.collection.objects.link(obj)
        print(name,key,sum(len(f)-2 for f in faces),'triangles',sum(p.area<1e-9 for p in mesh.polygons),'degenerate faces')
    bake_shade()
    obj=bpy.data.objects['Deck crane']
    pivot=Vector((-23,-13,31))
    for v in obj.data.vertices:v.co-=pivot
    obj.location=pivot
    scene=bpy.context.scene
    scene.frame_start=0
    scene.frame_end=288
    scene.render.fps=24
    for f in range(0,289,12):
        obj.rotation_euler.z=.35*sin(2*pi*f/288)
        obj.keyframe_insert('rotation_euler',frame=f)
    obj.animation_data.action.name='Supply crane'
    scene.frame_set(0)
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT/(name+'.blend')),compress=True)
    bpy.ops.export_scene.gltf(filepath=str(OUT/(name+'.glb')),export_format='GLB',
                              export_yup=True,export_vertex_color='MATERIAL',export_animations=True,
                              export_animation_mode='ACTIVE_ACTIONS',export_force_sampling=True,
                              export_nla_strips_merged_animation_name='Supply crane')


bpy.ops.wm.read_factory_settings(use_empty=True)
emitted=set()
parts=defaultdict(lambda: ({},[],[],[]))
rng=Random(1987)
name='havlys'
oxide='913f2f'
ocean='194e61'
deck='455a5b'
gold='e9a427'
straw='ffd15f'
skirt='763728'

def tube(x,y,z,h,r,c,n=12):
    rod((x,y,z),(x,y,z+h),r,c,n)

def fence(x,y,z,w,l,c=yellow):
    for side in sides:
        rail((x+side*w/2,y-l/2,z),(x+side*w/2,y+l/2,z),c)
        rail((x-w/2,y+side*l/2,z),(x+w/2,y+side*l/2,z),c)

def lattice(a,b,r,t,c=gold,n=9,tip=.65):
    a,b=Vector(a),Vector(b)
    d=(b-a).normalized()
    u=d.orthogonal().normalized()
    v=d.cross(u)
    def pts(i):
        return [a.lerp(b,i/n)+(sx*u+sy*v)*r*(1-(1-tip)*i/n) for sx,sy in [(-1,-1),(1,-1),(1,1),(-1,1)]]
    A=pts(0)
    for i in range(n):
        B=pts(i+1)
        for j in range(4):
            rod(A[j],B[j],t,c,6,cap=False)
            wire(A[j],B[(j+(-1)**i)%4],c,t*.55)
            wire(B[j-1],B[j],c,t*.62)
        A=B

def jacket():
    global category
    category='Jacket'
    for sx in sides:
        for sy in sides:
            def pos(z,ix=sx,iy=sy):
                return (ix*(18.4-z*.074),iy*(21-z*.077),z)
            prev=-45
            for z,c in [(-8,'44433b'),(-2,'50402e'),(.6,'563521'),(1.1,rust),(2.4,'b2592c'),(16,ochre)]:
                rod(pos(prev),pos(z),1.82,c,16,1.81)
                prev=z
            prev=-45
            for z in [-26,-10,6,15]:
                c=ochre if z>0 else '524c3c'
                if sx==1:rod(pos(z),pos(z,-sx),.67,c,10)
                if sy==1:rod(pos(z),pos(z,sx,-sy),.67,c,10)
                rod(pos(prev),pos(z,-sx),.61,c,9)
                rod(pos(prev),pos(z,sx,-sy),.61,c,9)
                rod(pos(z-.48),pos(z+.48),1.98,skirt,14)
                prev=z
            for j in range(5):
                x,y,z=pos(1.8)
                ang=j*1.26
                tube(x+cos(ang)*1.84,y+sin(ang)*1.84,z,.5+rng.random()*2,.09,rust,5)
    for i in range(7):
        for j in range(2):
            tube(-5+i*1.47,-6+2*j,-45,69,.46,deck)
    for i in range(6):
        tube(14,-12+i*3,-45,68,.56,skirt)
        for z in [1,5,11]:
            tube(14,-12+i*3,z,.4,.64,ochre)
    category='Deck trusses'
    for z,w,l,h in [(15,51,61,1.44),(23,52,62,1.08)]:
        box(0,0,z,w,l,h,skirt)
        box(0,0,z+h*.5,w,l,.22,deck)
        for x in range(-24,25,4):
            box(x,0,z-.89,.48,l,.62,oxide)
        for s in sides:
            for i in range(-30,31,3):
                box(s*w/2,i,z,.14,.19,h,oxide)
        fence(0,0,z+h/2+.1,w-.28,l-.28)
    for x in [-24,-12,0,12,24]:
        for i in range(-5,6):
            y=i*5.8
            box(x,y,19,.81,.81,7,ochre if abs(x)==24 else rust)
            if i<5:
                wire((x,y,15.7),(x,y+5.8,22.7),oxide,.38)
        for s in sides:
            if x<24:
                wire((x,29*s,15.7),(x+12,s*29,22.6),ochre,.4)
                wire((x+12,29*s,15.7),(x,s*29,22.6),ochre,.4)
    for x in [-22,-13,-9,9,16,20]:
        for y in [-23,-9,1,11,23]:
            box(x,y,18.6,4.1,6.8,5.6,rng.choice([steel,cream,oxide,deck,gray]))
    for k in range(5):
        rod((-18,-24+k,19),(18,-24+k,19),.44,gray)

def tower():
    global category
    category='Derrick'
    box(0,-6,26.1,19,20,5,gray)
    for x in [-8,-5,-2,2,5,8]:
        box(x,-6,26.3,.44,21,5.7,oxide)
    box(0,-6,29.2,21,22,1.17,oxide)
    fence(0,-6,29.8,20.8,21.8)
    lattice((0,-6,29.7),(0,-6,71),6.6,.28,cream,11,.24)
    for z in [44.8,59.8,71]:
        w=16.9-(z-29)*.24
        box(0,-6,z,w,w,.6,red)
        fence(0,-6,z+.3,w,w)
    box(0,-6,72,3.4,3.5,1.8,cream)
    for s in sides:
        for k in range(5):
            wire((s*(1+k*.34),-6,30),(s*(.61+k*.15),-6,71),ink,.073)
        tube(s*1.7,-6,72.6,.7,.26,orange)
    for i in range(14):
        rod((-5+i*.75,-28,24.1),(-5+i*.75,-16,24.1),.34,steel)
    lattice((18,-25,26),(44,-48,57),1.7,.21,orange,10,.54)
    for s in sides:
        wire((18+s*3,-24,30),(32,-37,44),ink,.085)
    rod((18,-25,26),(44,-48,57),.54,ink)
    tube(44,-48,57,3.5,.72,rubber)
    tube(44,-48,60,.85,.87,oxide)

def helideck():
    global category
    category='Helideck'
    x,y,z=-22,25,40
    for i in range(12):
        a=i*pi/6
        end=(x+12*cos(a),y+12*sin(a),z-.48)
        wire((-15,20,34),end,oxide,.29)
    tube(x,y,z-.94,.89,13.75,ochre,32)
    tube(x,y,z-.1,.10,13.77,'24625b',64)
    def point(a,r,h):
        return (x+r*cos(a),y+r*sin(a),z+h)
    for i in range(64):
        a=i*pi/32
        b=a+pi/32
        for r,t,c in [(12.7,.29,cream),(8.2,.49,'efd06d'),(13.8,.94,steel)]:
            panel([point(a,r,.04),point(a,r+t,.04),point(b,r+t,.04),point(b,r,.04)],c)
        if i%4==0:
            xx,yy,_=point(a,13.48,0)
            tube(xx,yy,z,.36,.17,amber,6)
        wire(point(a,13.7,-.6),point(b,14.71,.01),ink,.071)
    for s in sides:
        box(x+2.17*s,y,z+.036,1.07,8.32,.061,white)
    box(x,y,z+.036,3.3,1.2,.061,white)

def houses():
    global category
    category='Quarters'
    for k in range(4):
        z=25.21+k*3.32
        w=19 if k<3 else 16
        box(-12,19,z,w,18,3.22,cream,.48)
        box(-12,19,z-1.57,w+2.14,20.5,.3,oxide if k==0 else gray,.35)
        fence(-12,19,z-1.4,w+1.94,20.2)
        for j in range(-4,5):
            for s in sides:
                stripe(-12+s*(w/2+.02),19+j*1.89,z+.24,s,0,1.38,.96,glaze[(j+k)%5])
                stripe(-12+j*1.73,19+s*9.04,z+.24,0,-s,1.24,.96,glaze[(j+k)%5])
    box(-12,19,36.89,20,20,.46,steel)
    for s in sides:
        for k in range(4):
            box(-12+s*8,12+k*5,38.46,.76,.76,3.31,oxide)
    box(-5,14,38.7,4.7,6.1,3.2,white)
    tube(-4,14,40,11,.24,cream)
    for i in range(4):
        wire((-6,14,42+i*2),(-2,14,42+i*2),cream,.088)
    for j in range(2):
        y=13+j*11
        rod((-26,y-3.5,21),(-26,y+3.5,21),1.34,orange,12)
        for s in sides:
            rod((-26,y+3.5*s,21),(-26,y+4.9*s,21),1.34,orange,12,.36)
            wire((-26,y+s*2,21),(-24,y+s*3,25),gray,.27)
        box(-26,y,22.1,1.33,4.85,.76,orange,.48)
        stripe(-26.69,y,22.27,-1,0,3.7,.31,ink)

def processes():
    global category
    category='Process'
    for y in [-22,-6,8,22]:
        box(15,y,27.55,12,12,7.6,rng.choice([cream,gray,oxide]))
        for j in range(5):
            x=10+j*2.37
            box(x,y,27.7,.53,12.6,8.1,ochre)
        box(15,y,31.71,13,13,.64,deck)
        fence(15,y,32,12.8,12.8)
        for j in range(3):
            x=11+j*4
            h=rng.uniform(3,9)
            tube(x,y,32,h,1.56,steel)
            for k in [0,.47,.98]:
                tube(x,y,32+h*k,.27,1.66,red)
            tube(x,y,32+h,.88,.54,gray)
    for j in range(6):
        x=21.77+j*.62
        z=25+j*.75
        rod((x,-24,z),(x,28,z),.29, [cream,oxide,orange,gray,steel,blue][j])
        for k in range(-4,5):
            rod((x,k*5,z),(x,k*5+.29,z),.36,rubber)
    for j in range(5):
        x=-19+j*2
        y=-22
        h=rng.uniform(9,17)
        tube(x,y,23.5,h,.86,steel)
        tube(x,y,23.5+h,.65,.65,rust)
        tube(x,y,23.5+h+.65,1.12,.57,ink)
        for z in range(24,int(23.5+h),3):
            tube(x,y,z,.33,.9,oxide)
    for x,y in [(-16,0),(-17,-10),(2,21),(1,11)]:
        box(x,y,26.5,9.7,9.1,5.81,gray,.18)
        for i in range(-4,5):
            box(x+i,y,26.6,.23,9.34,5.8,steel)
        box(x,y,29.38,10.2,9.8,.41,oxide)
        for i in range(3):
            tube(x-3+3*i,y,29.54,1.06,1.23,steel)
            tube(x-3+3*i,y,30.5,.19,1.08,ink)

def crane(s,x,y):
    global category
    category='Pedestals'
    tube(x,y,23.63,7.32,1.72,ochre)
    tube(x,y,30.6,.43,1.93,rubber)
    category='Deck crane' if s<0 else 'East crane'
    box(x,y,32.4,7.8,4.5,2.69,gold,.44)
    box(x-s*3,y,33.2,2.7,5,3.2,oxide,.36)
    box(x+s*2,y+1.8,34.61,3.14,2.52,3.21,gold,.35)
    stripe(x+s*2,y+3.09,34.95,0,-1,2.57,1.69,glaze[1])
    stripe(x+s*3.59,y+1.81,34.95,s,0,1.91,1.69,glaze[1])
    X=x+s*25
    lattice((x+s*3,y,33),(X,y,47),1.03,.18,gold,11,.55)
    for k in sides:
        for d in [-2,2]:
            rod((x+d,y+k*1.73,33),(x-s*1.8,y+k*1.3,40),.16,ochre,6)
        wire((x-s*1.8,y+1.3*k,40),(X,y+.51*k,47),ink,.085)
        wire((X,y+.51*k,47),(X,y+.25*k,28),ink,.061)
    rod((x-s*1.8,y-1.6,40),(x-s*1.8,y+1.6,40),.42,rubber)
    rod((X,y-.84,47),(X,y+.84,47),.53,ochre)
    box(X,y,27.78,.81,1.42,1.23,orange,.21)
    tube(X,y,26.68,.6,.28,ink)
    tube(X,y,47.54,.44,.22,red)

def sign(x,y,z,s,h):
    # Stencilled port name. Tangent follows viewer's right at each fascia.
    u,v=s
    ox,oy=v,-u
    letters={
        'H':[[(0,0),(0,8)],[(5,0),(5,8)],[(0,4),(5,4)]],
        'A':[[(0,0),(2.5,8),(5,0)],[(.7,2.9),(4.3,2.9)]],
        'V':[[(0,8),(2.5,0),(5,8)]],
        'L':[[(0,8),(0,0),(5,0)]],
        'Y':[[(0,8),(2.5,4),(5,8)],[(2.5,4),(2.5,0)]],
        'S':[[(5,7),(4,8),(1,8),(0,7),(0,5),(1,4),(4,4),(5,3),(5,1),(4,0),(1,0),(0,1)]]
    }
    box(x,y,z,6.14*h*abs(u)+.29,6.14*h*abs(v)+.29,h*1.49,ocean)
    for m in sides:
        stripe(x+ox*.16,y+oy*.16,z+m*h*.68,v,u,h*6.11,.09,yellow)
    for j,ch in enumerate('HAVLYS'):
        depth=.184
        for path in letters[ch]:
            for (a,b),(c,d) in zip(path,path[1:]):
                depth+=.003
                vx,vy=c-a,d-b
                r=.65/sqrt(vx*vx+vy*vy)
                coords=[]
                for i,k,side,l in [(a,b,1,-.62),(c,d,1,.62),(c,d,-1,.62),(a,b,-1,-.62)]:
                    t=h*((j-2.5)*.95+(i-2.5+r*(side*vy+l*vx))/8)
                    coords.append((x+ox*depth+u*t,y+oy*depth+v*t,z+h*(k-4+r*(l*vy-side*vx))/8))
                panel(coords,white)

def flight(x,y,z,dx,dy,h,w=1.35):
    count=ceil(h/.25)
    a=Vector((x,y,z))
    b=Vector((x+dx,y+dy,z+h))
    normal=Vector((dy,-dx,0)).normalized()
    for i in range(count):
        p=a.lerp(b,(i+.5)/count)
        box(*p,w if dy else abs(dx)/count+.066,w if dx else abs(dy)/count+.066,.11,gray)
    for s in sides:
        lo=a+s*normal*w/2
        hi=b+s*normal*w/2
        wire(lo,hi,oxide,.12)
        for i in range(4):
            p=lo.lerp(hi,i/3)
            wire(p,p+Vector((0,0,1.1)),yellow,.054)
        for d in [.55,1.1]:
            lift=Vector((0,0,d))
            wire(lo+lift,hi+lift,straw,.061)

def details():
    global category
    category='Deck trusses'
    sign(1,31.22,22.3,(-1,0),2.38)
    sign(-26.24,-18,22.2,(0,-1),1.86)
    sign(26.24,15,22.2,(0,1),1.86)
    # Open steel emergency stairs from transfer stage to both working decks.
    for s in sides:
        for i in range(6):
            z=4.35+min(3,i)*3.82+max(0,i-3)*3.92
            x=s*26.92
            y=-1+(-1)**i*3.31
            box(x-s*.7,y,z-.17,3.56,2.35,.34,gray)
            rail((s*27.88,y-1.1,z),(s*27.88,y+1.1,z))
            if i<5:
                flight(x,y,z,0,(-1)**(i+1)*6.62,3.82 if i<3 else 3.92)
            for j in sides:
                wire((s*27.82,y+.92*j,z-.1),(s*25.2,y+.92*j,max(z-1.8,4.25)),oxide,.13)
        for x in [25.75,27.89]:
            for y in [-5.37,3.37]:
                tube(x*s,y,4.25,19.39,.125,ochre,6)
        box(s*26.5,-1,4.1,4,14,.5,oxide)
        fence(s*26.5,-1,4.35,3.85,13.8)
        for dy in [-7,-3,1,5]:
            for z,h,c in [(-3,8,rubber),(4.3,.6,yellow)]:
                tube(s*28.6,dy,z,h,.43,c,8)
            wire((s*19,dy*2,6.1),(s*28.45,dy,3.87),oxide,.26)
        wire((s*28.6,-7,2.19),(s*28.6,5,2.19),rubber,.36)
        # Near-water loading stage mounted below a diagonal jacket brace.
        for i in sides:
            wire((s*28,i*5-1,3.94),(s*18,i*20,.82),ochre,.38)
            wire((s*28,i*5-1,4.15),(s*18,i*20,14.3),oxide,.22)
    for i in range(4):
        y=29.65
        flight(-17+5.6*(i%2),y,23.67+i*3.32,5.6*(-1)**i,0,3.32)
        box(-17+5.6*((i+1)%2),y,26.86+i*3.32,2,2,.27,steel)
    # Helideck lower cantilever and triangular perimeter outriggers.
    category='Helideck'
    for i in range(16):
        a=pi*i/8
        p=Vector((-22+13.32*cos(a),25+13.32*sin(a),39.25))
        q=Vector((-17+6*cos(a),21+6*sin(a),34.88))
        r=Vector((q.x,q.y,39.25))
        wire(p,q,ochre,.22)
        wire(p,r,oxide,.26)
        wire(r,q,oxide,.18)
        wire(p.lerp(r,.51),q,steel,.15)
        wire(p.lerp(q,.31),p.lerp(r,.43),ochre,.14)
    category='Quarters'
    for k in range(4):
        z=25.21+k*3.32
        for s in sides:
            w=19 if k<3 else 16
            for j in range(-4,5):
                box(-12+s*(w/2+.084),19+j*1.89,z+.84,.33,1.59,.16,gray)
            stripe(-12+s*(w/2+.059),19,z-1.05,s,0,16.86,.34,oxide)
            stripe(-12,19+s*9.06,z-1.05,0,-s,w-.85,.34,oxide)
    for y in [13,24]:
        for i in sides:
            x=-27.34
            y0=y+i*2.51
            wire((x,y0,21.28),(-26,y0,24.85),steel,.17)
            wire((-25,y0,24.89),(-27.05,y0,24.89),gold,.29)
            wire((-27.2,y0,21.06),(-24.8,y0,23.98),steel,.18)
        for i in range(-3,4):
            stripe(-26.72,y+i*.5,22.27,-1,0,.054,.39,orange)
        rod((-27.36,y-3.27,21),(-27.36,y+3.27,21),.069,rubber,5)
    # Pipe supports, valve housings and gooseneck stubs in the process train.
    category='Process'
    for i in range(8):
        x=-23+i*.38
        y=-8+i*.43
        z=24.23+i*.48
        col=[steel,gray,ochre,steel,oxide,cream,steel,red][i]
        points=[(x,y,23.61),(x,y,z),(x,y+.38,z+.38),(x,6.5,z+.38),
                (x+.44,6.93,z+.38),(-8.2,6.93,z+.38)]
        for a,b in zip(points,points[1:]):
            rod(a,b,.156,col,6)
        for j in [-4,1,4]:
            rod((x,j,z+.38),(x,j+.24,z+.38),.24,ink,7)
    for j in range(8):
        y=-27+7.48*j
        box(23.34,y,26.49,4.12,.22,5.89,ochre)
        for i in sides:
            box(23.38+i*2.02,y,26.49,.25,.35,5.91,steel)
    for y in [-22,-6,8,22]:
        for x in [11,15,19]:
            rod((x,y-3.2,32),(x,y-3.2,34.8),.29,ochre,7)
            rod((x,y-3.2,34.8),(x,y-1.24,34.8),.29,steel,7)
            rod((x,y-2.44,34.8),(x,y-2.12,34.8),.43,red,9)
        for i in range(4):
            stripe(21.04,y,25.6+i*1.47,1,0,10,.45,deck)
    # Utility door, dark louvres, vents and wall trim.
    for x,y in [(-16,0),(-17,-10),(2,21),(1,11)]:
        for s in sides:
            for j in range(6):
                stripe(x+4.87*s,y+1.55,26.3+j*.41,s,0,3.81,.28,ink)
                stripe(x+4.9*s,y+1.55,26.43+j*.41,s,0,3.88,.075,steel)
            box(x+4.92*s,y-2,25.65,.24,1.76,3.85,cream)
            stripe(x+5.06*s,y-2,26.4,s,0,1,.69,glaze[3])
            box(x+5.16*s,y-2,27.81,.94,2.32,.19,oxide)
    # Lower module ventilation and deck edge drain marks.
    category='Deck trusses'
    for y in [-23,-9,1,11,23]:
        x=-24.08
        for j in range(7):
            stripe(x,y,18.21+j*.247,-1,0,3.86,.16,ink)
        stripe(x-.02,y,17.84,-1,0,3.86,.28,red)
    for s in sides:
        for j in range(17):
            y=rng.uniform(-29,29)
            x=s*26.16
            stripe(x,y,23.23,s,0,.69,.22,rubber)
            for k in range(3):
                h=rng.uniform(.3,.72)
                stripe(x,y+.18*k,23.1-h/2,s,0,.068,h,rng.choice([rust,'aa582a','5f2f26']))
        for x in [-22,-13,-9,9,16,20]:
            for j in range(6):
                stripe(x,26.42*s,18.21+j*.28,0,-s,2.76,.16,ink)
    # Crown beacons and work lights.
    category='Work lights'
    for i in range(16):
        a=i*pi/8
        tube(-22+13.48*cos(a),25+13.48*sin(a),40.36,.22,.143,'6be8b2',6)
    for s in sides:
        tube(s*1.7,-6,73.24,.14,.195,'ff452b',8)
        for y in [-28,-18,-6,5,17,28]:
            x=s*25.65
            tube(x,y,23.68,3.19,.083,gray,6)
            box(x,y,26.91,.69,1.21,.22,'ffe6a1')
    tube(44,-48,60.85,.38,.43,'ff432b',8)

jacket()
tower()
houses()
processes()
helideck()
crane(-1,-23,-13)
crane(1,23,16)
details()
write()
