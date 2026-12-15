"""Three original civilian North Atlantic studies. Metres, Z up, +Y forward.

blender -t 2 -b --python models/atlantic/offshore.py
Append -- preview to write workbench review plates outside the shipping pack.
The .blend files retain named subassemblies. GLBs batch the same faces by
finish. UVs are metre-scale triplanar projections for repeating detail paint.
"""
from collections import defaultdict
from functools import lru_cache
from pathlib import Path
from random import Random
import sys
from math import sin, cos, pi, tau, ceil

import bpy
from mathutils import Vector as V

OUT = Path(__file__).resolve().parents[2] / "results" / "atlantic"
OUT.mkdir(parents=True, exist_ok=True)
review = "preview" in sys.argv
STRAW, YELLOW, INK, NAVY, STEEL = "ebc568", "ec9c1f", "20262a", "163848", "75858c"
CREAM, WHITE, RED, OXIDE, RUST = "cfccb6", "eee9d8", "b8422a", "883730", "905137"
MINT, DECK, BLACK, TIRE, CLOUD = "81b3ac", "3c6c6d", "101a20", "303031", "a6b0ae"
GLASS = ["153848","194759","234657","285668","366771"]
SALT, DARK, ORANGE = "d5ddd0", "44535a", "e76423"
rng=Random()
buffers=defaultdict(list)
group=""

def part(name):
    global group
    group=name

@lru_cache(None)
def rgb(hexcode):
    return tuple(((int(hexcode[i:i+2],16)/255+.055)/1.055)**2.4 for i in (0,2,4))

def tint(c,v):
    return tuple(k*v for k in (rgb(c) if isinstance(c,str) else c))

def face(pts,c,smooth=False):
    if not isinstance(c,list):
        c=[c]*len(pts)
    tag="Glazing" if c[0] in GLASS else "Enamel"
    pts=[tuple(round(q,6) for q in p) for p in pts]
    assert len(set(pts))==len(pts), (group,pts)
    colors=[(*rgb(q),1.) if isinstance(q,str) else (*q,1.) for q in c]
    buffers[group,tag].append((pts,colors,smooth))

def connect(a,b,c,smooth=False):
    for i in range(len(a)):
        face((a[i-1],a[i],b[i],b[i-1]),c,smooth)

def loft(a,b,c,cap=True,smooth=False):
    connect(a,b,c,smooth)
    if cap:
        face(a[::-1],c)
        face(b,c)

def box(center,dim,c,yaw=0,slope=0):
    x,y,z=center
    dx,dy,dz=[v/2 for v in dim]
    def point(u,v,w):
        b=v*cos(slope)-w*sin(slope)
        return x+u*cos(yaw)-b*sin(yaw),y+u*sin(yaw)+b*cos(yaw),z+v*sin(slope)+w*cos(slope)
    loft(*[[point(u,v,w) for u,v in ((-dx,-dy),(dx,-dy),(dx,dy),(-dx,dy))] for w in (-dz,dz)],c)

def rod(a,b,r,c,n=8,end=None,cap=True):
    d=(V(b)-V(a)).normalized()
    i=d.orthogonal().normalized()
    j=d.cross(i)
    unit=[i*cos(t*tau/n)+j*sin(t*tau/n) for t in range(n)]
    loft([V(a)+r*v for v in unit],[V(b)+(end or r)*v for v in unit],c,cap,n>6)

def post(x,y,z,top,r,c,n=10,end=None):
    rod((x,y,z),(x,y,top),r,c,n,end)

def line(a,b,r=.035,c=STEEL):
    rod(a,b,r,c,4,cap=False)

def rail(path,h=.96,spacing=2.1,c=SALT,r=.033,mid=True):
    for a,b in zip(path,path[1:]):
        A,B=V(a),V(b)
        n=ceil((A-B).length/spacing)
        for j in range(n):
            p=A.lerp(B,j/n)
            line(p,p+V((0,0,h)),r,c)
        for z in ([h*.49,h] if mid else [h]):
            up=V((0,0,z))
            line(A+up,B+up,r,c)
    if path[0]!=path[-1]:
        p=V(path[-1])
        line(p,p+V((0,0,h)),r,c)

def hoop(center,axis,r,t,c,n=16,sides=6,striped=False):
    d=V(axis).normalized()
    i=d.orthogonal().normalized()
    j=d.cross(i)
    rings=[]
    for k in range(n):
        q=i*cos(k*tau/n)+j*sin(k*tau/n)
        rings.append([V(center)+(r+t*cos(a*tau/sides))*q-t*sin(a*tau/sides)*d for a in range(sides)])
    for k in range(n):
        connect(rings[k-1],rings[k],WHITE if striped and k%(n//4)==0 else c,True)

def ring(x,y,z,r,n=16,start=0):
    return [(x+r*cos(start+i*tau/n),y+r*sin(start+i*tau/n),z) for i in range(n)]

def turned(x,y,levels,n=16):
    pts=ring(x,y,*levels[0][:2],n)
    face(pts[::-1],levels[0][2])
    for z,r,c in levels[1:]:
        nxt=ring(x,y,z,r,n)
        connect(pts,nxt,c,True)
        pts=nxt
    face(pts,levels[-1][2])

def ladder(x,y,z,top,w=.5,c=STEEL,along=False):
    def pt(u,h):return (x+u,y,h) if not along else (x,y+u,h)
    for s in [-1,1]:
        line(pt(s*w/2,z),pt(s*w/2,top),.035,c)
    for i in range(ceil((top-z)/.31)):
        a=z+.31*i
        line(pt(-w/2,a),pt(w/2,a),.029,c)

def mesh_object(name,items,mats):
    verts,faces,colors,smoothing={},[],[],[]
    for points,paint,soft in items:
        faces.append([verts.setdefault(p,len(verts)) for p in points])
        colors.extend(paint)
        smoothing.append(soft)
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(list(verts),[],faces)
    mesh.polygons.foreach_set("use_smooth",smoothing)
    assert not mesh.validate(), name
    attr=mesh.color_attributes.new(name="Pigment",type='FLOAT_COLOR',domain='CORNER')
    attr.data.foreach_set("color",[ch for col in colors for ch in col])
    uv=mesh.uv_layers.new(name="Metre tile")
    coords=[]
    for f in mesh.polygons:
        k=max(range(3),key=lambda i:abs(f.normal[i]))
        for v in f.vertices:
            co=mesh.vertices[v].co
            coords.extend((co[(k+1)%3],co[(k+2)%3]))
    uv.data.foreach_set('uv',coords)
    mesh.materials.append(mats)
    obj=bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(obj)

def finish(id):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version=0
    scene=bpy.context.scene
    scene.unit_settings.system='METRIC'
    mats={}
    for mat in ['Enamel','Glazing']:
        m=bpy.data.materials.new(mat)
        mats[mat]=m
        m.use_nodes=True
        p=m.node_tree.nodes.get('Principled BSDF')
        p.inputs['Roughness'].default_value=.19 if mat=='Glazing' else .64
        p.inputs['Metallic'].default_value=.27 if mat=='Glazing' else .1
        n=m.node_tree.nodes.new("ShaderNodeVertexColor")
        n.layer_name="Pigment"
        m.node_tree.links.new(n.outputs[0],p.inputs['Base Color'])
    batch=defaultdict(list)
    for (name,mat),items in buffers.items():
        mesh_object(name+' • '+mat,items,mats[mat])
        batch[mat].extend(items)
    for area in getattr(bpy.context.screen, 'areas', ()):
        if area.type=='VIEW_3D':
            area.spaces.active.shading.color_type='VERTEX'
            area.spaces.active.region_3d.view_distance={'beacon':34,'lantern':8,'ternholm':68}[id]
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT/(id+'.blend')),compress=True)
    for ob in list(scene.objects):
        bpy.data.objects.remove(ob,do_unlink=True)
    for mat,items in batch.items():
        mesh_object(id.title()+' • '+mat,items,mats[mat])
    print('BUILT',id,sum(len(p)-2 for items in batch.values() for p,_,_ in items),'triangles')
    bpy.ops.export_scene.gltf(filepath=str(OUT/(id+'.glb')),export_format='GLB',
        export_yup=True,export_vertex_color='MATERIAL',export_animations=False)
    buffers.clear()
    if not review:return
    size,h={'beacon':46,'lantern':12,'ternholm':64}[id],{'beacon':9,'lantern':1.9,'ternholm':6}[id]
    scene.render.engine='BLENDER_WORKBENCH'
    scene.render.resolution_percentage=100
    scene.render.resolution_x,scene.render.resolution_y=1024,768
    scene.display.shading.light='STUDIO'
    scene.display.shading.color_type='VERTEX'
    scene.display.shading.show_cavity=True
    scene.display.shading.cavity_type='WORLD'
    scene.view_settings.view_transform='Standard'
    scene.world=bpy.data.worlds.new("Cloud cover")
    scene.world.color=(.23,.31,.38)
    scene.display.shading.background_type='WORLD'
    bpy.ops.object.camera_add()
    cam=scene.camera=bpy.context.object
    cam.data.type='ORTHO'
    cam.data.ortho_scale=size
    for j,p in enumerate(((1.4,.91,.57),(-1.3,-1,.79))):
        cam.location=V(p)*size+V((0,0,h))
        cam.rotation_euler=(-V(p)).to_track_quat('-Z','Y').to_euler()
        scene.render.filepath=f'/tmp/{id}-{j}.png'
        bpy.ops.render.render(write_still=True)

def lantern():
    rng.seed(322)
    part('Float • segmented rubber belt')
    turned(0,0,[(-.91,.56,OXIDE),(-.65,.68,OXIDE),(-.35,1.36,OXIDE),(-.20,1.54,OXIDE),
             (.08,1.58,'514537'),(.14,1.59,INK),(.46,1.57,YELLOW),(.48,1.58,STRAW),
             (.65,1.45,YELLOW),(.67,1.40,'cb7a12')],32)
    hoop((0,0,.32),(0,0,1),1.56,.057,INK,32)
    hoop((0,0,.67),(0,0,1),1.39,.032,STRAW,32)
    for i,(x,y,z) in enumerate(ring(0,0,.66,1.26,16)):
        post(x,y,z,z+.06,.046,DARK,6)
        if i%2:
            yaw=i*tau/16
            box((1.58*cos(yaw),1.58*sin(yaw),.315),(.105,.22,.41),TIRE,yaw)
            a,b=cos(yaw),sin(yaw)
            line((.57*a,.57*b,.69),(1.37*a,1.37*b,.69),.025,YELLOW)
    part('Keel • join links')
    post(0,0,-1.44,-.8,.24,DARK)
    post(0,0,-1.36,-1.22,.38,INK)
    hoop((0,0,-1.48),(1,0,0),.16,.045,'6a4d32',12)
    for i in range(4):
        hoop((0,0,-1.725-i*.18),(i%2,1-i%2,0),.119,.031,'826e50',12)
    for s in [-1,1]:
        hoop((s*1.17,0,.75),(0,1,0),.13,.035,YELLOW,12)
        box((s*1.17,0,.715),(.39,.17,.09),YELLOW)
        for a in [-1,1]:
            line((s*.22,a*.11,-1.21),(s*.82,a*.32,-.58),.049,RUST)
    part('Hatch and handrail')
    turned(0,0,[(.66,.72,INK),(.76,.72,STRAW),(1.27,.63,YELLOW),(1.30,.67,INK),
             (1.38,.67,STRAW)],24)
    for s in [-1,1]:
        for i in [-1,1]:
            box((s*.43,i*.43,1.30),(.16,.16,.23),STEEL)
    post(-.03,-1.04,.67,.75,.28,INK,16)
    post(-.03,-1.04,.75,.78,.252,YELLOW,16)
    hoop((-.03,-1.04,.83),(0,0,1),.11,.019,RED,12)
    for a in [0,pi]:
        path=ring(0,0,.66,1.28,16,a+.42)[:7]
        rail(path,.53,1,YELLOW,.03,False)
    part('Tripod • photovoltaics')
    legs=ring(0,0,1.35,.57,3,pi/2)
    heads=ring(0,0,3.53,.23,3,pi/2)
    for i,(p,q) in enumerate(zip(legs,heads)):
        rod(p,q,.062,YELLOW)
        for j in range(4):
            u,v=j*.25,(j+1)*.25
            line(V(p).lerp(V(q),u),V(legs[i-1]).lerp(V(heads[i-1]),v),.019,YELLOW)
            line(V(p).lerp(V(q),v),V(legs[i-1]).lerp(V(heads[i-1]),v),.02,STRAW)
    for a in [0,tau/3,-tau/3]:
        def pv(u,v,d=0):
            h=.62-v*.33+d*.944
            return (u*cos(a)+h*sin(a),u*sin(a)-h*cos(a),2.14+v*.944+d*.33)
        def panel(u,v):return pv(u,v,.044)
        for w in [-.49,.49]:
            rod(pv(w,-.56),pv(w,.56),.049,CLOUD,5)
            rod(pv(-.50,w),pv(.50,w),.042,CLOUD,5)
            rod(pv(0,w),pv(0,w,-.45),.054,DARK,6)
        for j in range(6):
            for k in range(7):
                u,v=-.474+j*.158,-.474+k*.1354
                face([panel(u,v),panel(u+.151,v),panel(u+.151,v+.129),panel(u,v+.129)],rng.choice(['122d49','153553','1f4066']))
        face([pv(-.485,-.49),pv(.485,-.49),pv(.485,.49),pv(-.485,.49)],STEEL)
    part('Mast • daylight instruments')
    turned(0,0,[(3.44,.37,DARK),(3.53,.38,YELLOW),(3.56,.33,STRAW),(3.62,.27,YELLOW)],20)
    post(0,0,3.55,5.02,.06,YELLOW)
    line((-.81,0,4.15),(.81,0,4.15),.05,YELLOW)
    for s in [-1,1]:
        line((0,0,3.64),(s*.68,0,4.14),.021,STRAW)
    post(.71,0,4.13,4.49,.029,DARK)
    for a in (0,tau/3,-tau/3):
        x,y=.198*cos(a),.198*sin(a)
        line((.71,0,4.49),(.71+x,y,4.49),.014,DARK)
        rod((.71+x,y,4.49),(.71+x-.088*sin(a),y+.088*cos(a),4.49),.025,INK,8,.079)
    for i in range(7):
        post(-.69,0,4.16+.041*i,4.196+.041*i,.103,WHITE,12,.081)
    for z,r,c in [(4.86,.11,INK),(4.91,.12,STRAW),(4.97,.105,'ffce59'),(5.03,.11,INK)]:
        post(0,0,z,z+.063,r,c,12)
    post(0,0,5.09,5.37,.029,DARK)
    line((-.29,0,5.34),(.47,0,5.34),.021,INK)
    loft([(.13,-.011,5.34),(.54,-.011,5.48),(.54,-.011,5.18)],
         [(.13,.011,5.34),(.54,.011,5.48),(.54,.011,5.18)],'e47919')
    post(0,.25,3.56,5.89,.017,STEEL)
    part('Float • retroreflectors and bridle')
    for i in range(8):
        a=i*tau/8
        box((1.507*cos(a),1.507*sin(a),.537),(.148,.241,.079),WHITE,a)
        for d in [-1,1]:
            p=a+d*.111
            post(1.27*cos(p),1.27*sin(p),.67,.724,.028,STEEL,6)
    for s in [-1,1]:
        hoop((s*.74,0,-.56),(0,1,0),.12,.037,'74614c',10)
        line((s*.74,0,-.65),(0,0,-1.54),.033,'836357')
    post(0,.25,3.56,3.77,.049,DARK)
    for z in [3.89,4.55]:
        line((0,0,z),(0,.25,z),.022,CLOUD)
    for a in [0,tau/3,-tau/3]:
        def hinge(u,v,w):return (u*cos(a)+v*sin(a),u*sin(a)-v*cos(a),w)
        for s in [-1,1]:
            line(hinge(.36*s,.793,1.66),hinge(.39*s,.313,1.48),.038,DARK)
            line(hinge(.36*s,.463,2.63),hinge(.27*s,.175,2.57),.034,DARK)
    finish('lantern')

def beacon():
    rng.seed(1987)
    part('Skerry • fissured gneiss')
    def rock(x,y,s,z,n=9):
        radii=[rng.uniform(.70,1.22)*s for i in range(n)]
        phase=rng.random()
        layers=[]
        for h,r in [(-2.2,1.1),(.14,1.03),(.36,.96),(.91,.73),(1,.55)]:
            layer=[]
            for i,rad in enumerate(radii):
                a=phase+i*tau/n
                f=rad*r*rng.uniform(.91,1.07)
                layer.append((x+f*cos(a),y+.78*f*sin(a),z*h+rng.uniform(-.08,.08)*z))
            layers.append(layer)
        face(layers[0][::-1],DARK)
        for j,col in enumerate(['30353a','53504a','726f69','858078']):
            for i in range(n):
                a,b=layers[j],layers[j+1]
                face([a[i-1],a[i],b[i]],tint(col,rng.uniform(.54,1.20)))
                face([a[i-1],b[i],b[i-1]],tint(col,rng.uniform(.54,1.20)))
        face(layers[-1],rng.choice(['80817a','9f9b89','8a8a6b']))
    rock(.4,0,10.55,3.16,23)
    for i,(x,y,z) in enumerate(ring(0,0,0,8.6,26)):
        rock(x,y*.77,rng.uniform(1.1,3.17),rng.uniform(.68,2.35))
    for i in range(33):
        a=i*2.389
        r=rng.uniform(8,11.7)
        rock(r*cos(a),.76*r*sin(a),rng.uniform(.3,1.6),rng.uniform(.25,1.14),7)
    part('Skerry • submerged shelf')
    strata=[]
    for z,r,c in [(-7.6,15.51,'353334'),(-3.9,14.72,'393a38'),(-1.2,13.48,'413c36'),(-.23,13.23,'504938')]:
        strata.append([(x*rng.uniform(.956,1.038),.79*y*rng.uniform(.957,1.052),z) for x,y,z in ring(0,0,z,r,27)])
        if len(strata)>1:
            connect(strata[-2],strata[-1],c)
    face(strata[-1],'393938')
    face(strata[0][::-1],'302e30')
    part('Skerry • scree and lichen')
    for i in range(18):
        a=i*2.388
        r=rng.uniform(8.8,11.7)
        center=(r*cos(a),.78*r*sin(a))
        for j in range(4):
            x,y=center[0]+rng.uniform(-.9,.9),center[1]+rng.uniform(-.9,.9)
            h=rng.uniform(.38,1.35)
            s=rng.uniform(.29,.77)
            c=rng.choice(['65635e','676961','77766d','959178','887860'])
            loft(ring(x,y,-.29,s,5,a),ring(x+.081,y-.09,h,s*.59,5,a),c)
    part('Hut • service walk')
    box((-2.77,.89,3.43),(3.72,1.61,.29),CLOUD)
    for i in range(15):
        box((-4.59+i*.26,.89,3.58),(.25,1.56,.08),rng.choice(['a18c6b','987c5d','766755']))
    rail([(-4.59,.13,3.58),(-4.59,1.66,3.58),(-1.,1.66,3.58)],.89,1.45,STEEL)
    line((-2.25,.32,3.58),(-2.25,.32,5.53),.042,STEEL)
    line((-2.25,.32,5.53),(.55,-.59,7.8),.026,INK)
    part('Landing • staging and ladder')
    for i in range(26):
        box((-4,-4.1-i*.28,2.61),(2.18,.266,.17),rng.choice(['876b50','9d8566','796658']))
    for s in [-1,1]:
        x=-4+s*1.00
        box((x,-7.6,2.36),(.21,7.4,.34),'5f4f46')
        for y in [-5,-7,-9,-11]:
            post(x,y,-5.46,2.95,.14,'59473b',8)
            post(x,y,2.96,3.03,.15,STEEL,8)
            line((x,y,.22),(x,y+2,2.49),.11,'5c5042')
        rail([(x,-5,2.72),(x,-10.6,2.72)],c=STEEL)
        hoop((x,-11.23,1.73),(0,1,0),.41,.13,TIRE,12)
    hoop((-5.08,-9.72,3.28),(1,0,0),.37,.091,ORANGE,16,6,True)
    for d in [-1,1]:
        post(-4+d,-10.44,2.65,3.86,.098,STEEL)
        post(-4+d,-10.44,3.85,3.99,.124,YELLOW)
        post(-4+d,-10.44,3.98,4.16,.102,'ffde97')
    ladder(-4,-11.32,-.42,3.49,.56,YELLOW)
    for i in range(5):
        box((-4,-5.91+i*.27,2.7+i*.18),(1.9,.31,.19),CLOUD)
    part('Keeper • clapboard cottage')
    box((-4,-2,2.8),(4.8,5.15,1.52),'979590')
    box((-4,-2,4.84),(4.05,4.5,2.63),OXIDE)
    for j in range(19):
        box((-4,-2,3.63+j*.135),(4.09,4.55,.13),rng.choice(['a53628','b03729','aa3c29']))
    for s in [-1,1]:
        y=-2+s*2.28
        loft([(-6.03,y,6.15),(-1.97,y,6.15),(-4,y,7.55)],
             [(-6.03,y+.07,6.15),(-1.97,y+.07,6.15),(-4,y+.07,7.55)],RED)
        for a in [-1,1]:
            box((-4+a*2.02,y,4.85),(.14,.14,2.64),WHITE)
            box((-4+s*2.07,-2+a,5.05),(.12,1.26,1.42),WHITE)
            for k in [-1,1]:
                box((-4+s*2.14,-2+a+k*.275,5.05),(.038,.48,1.21),GLASS[1])
        box((-4,y+.085*s,4.59),(1.20,.16,2.15),SALT)
        box((-4,y+.18*s,4.56),(.97,.06,2.00),NAVY)
        box((-4,y+.23*s,5.03),(.75,.06,.69),GLASS[4])
        box((-4,y+.095*s,6.5),(.66,.13,.55),WHITE)
        for j in range(4):
            box((-4,y+.17*s,6.35+j*.1),(.5,.035,.055),DARK)
        box((-4+s*1.14,-2,6.78),(5.19,2.82,.2),NAVY,pi/2,s*.60)
        for k in range(17):
            box((-4+s*1.14,-4.49+k*.31,6.86),(.044,2.83,.1),DARK,pi/2,s*.60)
        for k in [-1,1]:
            box((-4+s*1.14,-2+k*2.61,6.77),(.13,2.89,.23),SALT,pi/2,s*.60)
    box((-4,-2,7.61),(.17,5.2,.19),STEEL)
    box((-4.8,-.66,7.36),(.48,.51,1.68),CREAM)
    box((-4.8,-.66,8.18),(.59,.63,.21),DARK)
    part('Tower • concrete plinth and gallery')
    x=2.20
    turned(x,0,[(1.4,4.27,DARK),(3.44,3.99,'8e8c82'),(3.72,3.91,CREAM)],12)
    def strip(z,r):return ring(x,0,z,r,6,pi/6)
    for k,p in enumerate(strip(3.7,3.28)):
        post(*p,4.08,.42,STEEL,8,.33)
        post(*p[:2],4.06,4.15,.36,DARK)
    part('Tower • braced steel bays')
    for k,c in enumerate((RED,WHITE,RED,WHITE)):
        z=4.1+k*3.07
        r=3.28-.41*k
        a,b=strip(z,r),strip(z+3.07,r-.41)
        for i in range(6):
            rod(a[i],b[i],.15,c,8,.132)
            rod(b[i-1],b[i],.12,c,6)
            for u,v in ((a[i-1],b[i]),(a[i],b[i-1])):
                line(u,v,.081,tint(c,.86))
            post(*b[i][:2],z+2.96,z+3.19,.19,c,8)
            if k==3:
                rod(V(a[i]).lerp(V(b[i]),.52),strip(16.51,2.78)[i],.085,RED,6)
    part('Tower • internal ladder and platforms')
    post(x,0,3.71,16.51,.38,CREAM,12)
    ladder(x,-.56,3.7,16.73,.57,STEEL)
    for z in [7.16,10.23,13.30]:
        post(x,0,z-.1,z,.98,DARK,8)
    part('Watchroom • gallery and hatch')
    turned(x,0,[(16.2,2.48,DARK),(16.48,2.95,RED),(16.67,2.95,SALT),(16.73,2.86,DARK),
                (16.75,1.74,RED),(18.89,1.72,RED),(18.96,1.86,WHITE),(19.13,1.9,SALT)],24)
    rail(ring(x,0,16.73,2.84,18)+[(x+2.84,0,16.73)],1.04,1.40,WHITE,.043)
    box((x,-1.7,17.78),(1.04,.21,2.07),CREAM)
    box((x,-1.83,17.74),(.84,.09,1.95),NAVY)
    for i in range(7):
        a=tau*(i+1)/8
        u,v=sin(a),-cos(a)
        box((x+1.70*u,1.70*v,17.97),(.74,.12,1.01),CREAM,a)
        box((x+1.79*u,1.79*v,17.97),(.54,.10,.83),GLASS[i%5],a)
    part('Lantern • prismatic glazing, vent and finial')
    for i in range(9):
        z=19.14+i*.202
        turned(x,0,[(z,1.24,'8dbaae'),(z+.10,1.33,'f1dcc0'),(z+.204,1.24,'9ebabe')],16)
    for p in ring(x,0,19.12,1.34,12):
        post(*p,21.02,.062,INK,6)
    for z in [19.13,19.71,20.32,20.95]:
        hoop((x,0,z),(0,0,1),1.34,.046,DARK,24,5)
    turned(x,0,[(20.93,1.52,INK),(21.07,1.69,OXIDE),(21.20,1.69,RED),
                (21.96,.58,RED),(22.03,.39,RED),(22.36,.31,INK),
                (22.42,.45,OXIDE),(22.69,.11,RED)],24)
    post(x,0,22.6,23.61,.048,STEEL)
    line((x-.51,0,23.31),(x+.66,0,23.31),.036,INK)
    box((x+.49,0,23.31),(.42,.05,.28),INK)
    finish('beacon')


def ternholm():
    rng.seed(839)
    part('Hull • raised forecastle and flared stem')
    # station, half beam, top of sheer, chine fullness, keel rise, bow rake
    stations=[
        (-30,5.54,2.77,.75,2.83,0),(-29.6,6.06,2.77,.78,2.67,0),
        (-28.56,6.52,2.77,.79,2.46,0),(-24,6.69,2.77,.93,.85,0),
        (-19,6.70,2.77,.99,.13,0),(-14,6.70,2.77,1,0,0),(-8,6.70,2.77,1,0,0),
        (-3,6.70,2.77,1,0,0),(1,6.70,2.77,1,0,0),(3,6.70,2.87,1,0,0),
        (5.5,6.70,4.22,1,0,0),(7,6.70,5.52,1,0,0),(11,6.70,5.52,.99,0,0),
        (15,6.68,5.52,.95,0,0),(18,6.55,5.55,.86,.03,0),
        (20.5,6.22,5.63,.76,.09,.12),(23,5.57,5.77,.63,.23,.41),
        (25,4.71,5.93,.53,.41,.85),(27,3.42,6.13,.48,.63,1.44),
        (28.5,2.08,6.29,.44,1.09,1.93),(29.6,.76,6.42,.41,1.73,2.43),
        (30,.087,6.48,.38,2.22,2.68)]
    def section(y,b,z,f,k,rake):
        points=[(.24*b*f,y-rake*1.38,-4.4+k),
                (.65*b*f,y-rake*1.33,-4.31+k),
                (.86*b*f,y-rake*1.29,-4.04+k*.94),
                (.958*b*f,y-rake*1.24,-3.57+k*.81),
                (.99*b*f,y-rake*1.19,-2.81+k*.75),
                (b*(.92*f+.08),y-rake*1.09,-1.33+k*.27),
                (b*(.71*f+.29),y-rake*1.03,-.44),
                (b*(.6*f+.4),y-rake*.92,.24),
                (b*(.48*f+.52),y-rake*.85,.55),
                (b*(.32*f+.68),y-rake*.60,1.93),
                (b*(.11*f+.89),y-rake*.28,z-.50),
                (b*.999,y-rake*.18,z-.29),(b,y,z-.13),(b,y,z)]
        return [(-x,y,z) for x,y,z in points]+points[::-1]
    sides=[OXIDE,OXIDE,'86362a','94392b','943b2c','a13f2f',INK,'132834','10535c',
           '136169','17696f','e2b74d','15545d']
    colors=sides+[DECK]+sides[::-1]+[OXIDE]
    frames=[section(*q) for q in stations]
    for j,(p,q) in enumerate(zip(frames,frames[1:])):
        for i,c in enumerate(colors):
            k=(i+1)%len(p)
            f=[p[i],p[k],q[k],q[i]]
            # Bleached shoulders and a stained tide line.
            paint=[tint(c,v) for v in ([.76,1,1,.76] if i in [8,9] else [1,.81,.81,1] if i in [17,18] else [1]*4)]
            face(f,paint,i not in [13,27])
    for p in (frames[0],frames[-1][::-1]):
        for i,c in enumerate(sides):
            face([p[i],p[-i-1],p[-i-2],p[i+1]],c)
    for s in [-1,1]:
        path=[(s*b,y,z) for y,b,z,*_ in stations]
        for a,b in zip(path,path[1:]):
            line(a,b,.103,INK)
        rail(path[10:],.93,c=SALT)
        for j in [0,1]:
            path=[(s*(b+.025),y,.83+j*1.13) for y,b,z,*_ in stations[:14]]
            for a,b in zip(path,path[1:]):
                line(a,b,.145,INK)
        for y in [-26,-22,-18,-14,-10,-6,-2,2,6,10,14]:
            hoop((s*6.95,y,1.68),(1,0,0),.73,.218,TIRE,14)
            for a in [-1,1]:
                line((s*7.07,y+.46*a,2.21),(s*6.7,y+.85*a,2.86),.046,DARK)
        for y in [9,11,13,15,17]:
            rod((s*6.52,y,4.47),(s*6.79,y,4.47),.28,SALT,10)
            rod((s*6.78,y,4.47),(s*6.83,y,4.47),.215,GLASS[1],10)
    part('Signwriting • name and load lines')
    # Painted strokes mapped onto the sheered panels, port and starboard.
    glyphs={
        'T':[(0,4,3,4),(1.5,4,1.5,0)],
        'E':[(0,0,0,4),(0,4,3,4),(0,2,2.6,2),(0,0,3,0)],
        'R':[(0,0,0,4),(0,4,2.4,4),(2.4,4,3,3.4),(3,3.4,3,2.5),
             (3,2.5,2.4,2),(0,2,2.4,2),(1.3,2,3,0)],
        'N':[(0,0,0,4),(0,4,3,0),(3,4,3,0)],
        'H':[(0,0,0,4),(0,2,3,2),(3,4,3,0)],
        'O':[(0,.5,0,3.5),(0,3.5,.5,4),(.5,4,2.5,4),(2.5,4,3,3.5),
             (3,3.5,3,.5),(3,.5,2.5,0),(2.5,0,.5,0),(.5,0,0,.5)],
        'L':[(0,4,0,0),(0,0,3,0)],
        'M':[(0,0,0,4),(0,4,1.5,1.5),(1.5,1.5,3,4),(3,4,3,0)]}
    def sign(project,size):
        for j,ch in enumerate("TERNHOLM"):
            left=(j-3.5)*4.55-1.5
            for u,v,w,h in glyphs[ch]:
                a=project((left+u)*size,v*size)
                b=project((left+w)*size,h*size)
                rod(a,b,size*.31,WHITE,5)
    sign(lambda u,v:(u,-30.018,1.04+v),.187)
    for s in [-1,1]:
        # Interpolate side geometry using the lower section as parameter.
        def side(y,z,out=.06):
            for i in range(1,len(stations)):
                if stations[i][0]>=y:break
            t=(y-stations[i-1][0])/(stations[i][0]-stations[i-1][0])
            for j in range(1,14):
                a=V(frames[i-1][j]).lerp(V(frames[i][j]),t)
                if a.z>=z:break
            b=V(frames[i-1][j-1]).lerp(V(frames[i][j-1]),t)
            p=b.lerp(a,(z-b.z)/(a.z-b.z))
            return (-s*p.x+s*out,p.y,p.z)
        sign(lambda u,v:side(21.41+s*u,3.68+v,.086),.122)
        for y in [-26.97,25.7]:
            for i in range(18):
                z=-2.29+i*.188
                w=.27 if i%5==0 else .137
                line(side(y,z),side(y+w,z),.025,CREAM)
        for y in [5.3,5.84,6.38,19.38,19.93,20.48]:
            # freeing ports
            line(side(y-.14,2.37),side(y+.14,2.37),.081,BLACK)
        a,b,c=V(side(26.1,2.29)),V(side(26.2,2.29)),V(side(26.1,2.39))
        n=(b-a).cross(c-a).normalized()*s
        rod(a-n*.29,a+n*.12,.49,DARK,14)
        rod(a+n*.10,a+n*.136,.41,BLACK,14)
        rod(a+n*.10,a+n*.37,.19,STEEL,8)
        line(a+n*.33,a+n*.32-V((0,0,.74)),.12,INK)
        for d in [-1,1]:
            line(a+n*.32-V((0,0,.74)),a+n*.32+d*(b-a).normalized()*.52-V((0,0,.27)),.125,INK)
        # Retained runoff under fittings. The lighter marks follow a split
        # triangle so they narrow before the boot stripe.
        for y in [-26,-22,-18,-14,-10,-6,-2,2,6,10,14,19.44,20.14]:
            for d in [-1,1]:
                top=rng.uniform(2.22,2.55)
                q=y+.83*d
                pts=[side(q,top,.043),side(q-.147,top,.043),side(q-.102,rng.uniform(.66,1.86),.043)]
                face(pts if s>0 else pts[::-1],rng.choice(['47625a','536258','40605b']))
    part('Afterbody • twin screws and rudders')
    for s in [-1,1]:
        x,z=3.46*s,-3.42
        rod((x,-24,-3.04),(x,-29.17,z),.265,'69332a',12)
        rod((x,-29.06,z),(x,-28.31,z),.324,'b78241',16,.39)
        for i in range(5):
            a=i*tau/5
            def blade(t,r,d):return (x+r*cos(a+t),-28.78+d,z+r*sin(a+t))
            edges=[(.49,.21,.09),(.09,.23,-.13),(-.01,.87,-.16),(.09,1.10,-.097),
                   (.32,1.14,.012),(.64,1.04,.08),(.73,.82,.15),(.64,.55,.14)]
            loft([blade(t,r,d) for t,r,d in edges],
                 [blade(t,r,d-.093) for t,r,d in edges],'b6884d')
        post(x,-29.53,-4.13,-1.47,.16,'712b26')
        box((x,-29.5,-3.26),(.23,.83,2.38),'903c2c')
        for j in range(3):
            box((x,-29.5,-2.58-j*.72),(.27,.86,.059),'7b3126')
    part('Aft deck • toe rail, planking and bitts')
    for i in range(40):
        x=(i-19.5)*.267
        box((x,-12.76,2.806),(.261,31.15,.068),rng.choice(['896c4f','987d62','998264','88735e','95765e']))
    for s in [-1,1]:
        box((6.49*s,-12.36,3.21),(.25,31.45,.92),'185960')
        box((6.49*s,-12.36,3.72),(.34,31.48,.10),STRAW)
        for y in range(-27,4,2):
            box((s*6.28,y,3.21),(.28,.14,.92),DARK)
        for y in [-27,-18,-9,0,19]:
            x,z=(s*5.94,2.78) if y<12 else (s*4.68,5.6)
            box((x,y,z+.08),(.64,1.27,.16),DARK)
            for dy in [-.34,.34]:
                post(x,y+dy,z+.14,z+.63,.17,INK,8)
                post(x,y+dy,z+.57,z+.68,.225,STEEL,8)
    rod((-3.75,-29.68,2.68),(3.75,-29.68,2.68),.34,STEEL,16)
    for x in [-4.47,4.47]:
        box((x,-29.2,3.08),(1.42,1.4,.59),'155763')
        box((x,-29.2,3.41),(1.46,1.44,.11),STRAW)
    part('Foredeck • capstans, lockers and mast')
    for s in [-1,1]:
        x=s*2.64
        post(x,22.28,5.64,6.04,.74,DARK,12)
        post(x,22.28,6.04,6.63,.46,STEEL,12)
        post(x,22.28,6.63,6.77,.62,DARK,12)
        hoop((x,24.51,5.98),(0,0,1),.51,.10,INK,12)
        line((x,22.61,6.12),(x,24.51,6.03),.12,DARK)
    box((0,20,5.91),(2.86,1.78,.72),CREAM)
    box((0,20,6.31),(2.94,1.85,.13),STEEL)
    post(0,27.82,6.12,10.16,.13,WHITE,8,.062)
    for s in [-1,1]:
        line((1.12*s,26.4,6.14),(0,27.82,8.74),.051,WHITE)
    post(0,27.82,10.14,10.42,.121,'ffe7a8')
    part('Deckhouse • chamfered superstructure')
    def deck(z,w,a,b,d):
        return [(-w+d,a,z),(w-d,a,z),(w,a+d,z),(w,b-d,z),
                (w-d,b,z),(-w+d,b,z),(-w,b-d,z),(-w,a+d,z)]
    def deckplate(z,w,a,b,d=1.05,rails=True):
        p=deck(z,w,a,b,d)
        loft(deck(z-.23,w,a,b,d),p,SALT)
        face(deck(z+.01,w-.06,a+.06,b-.06,d),DECK)
        if rails:rail(p+p[:1],.96,1.85,WHITE)
    for z,w,a,b in [(2.78,5.71,3,8.9),(5.52,5.2,5.58,17.9),(8.27,4.32,7.05,16.76)]:
        loft(deck(z,w,a,b,.68),deck(z+2.72,w,a,b,.68),CREAM)
        if z>5:
            deckplate(z+.01,w+.73,a-.68,b+.78)
        for s in [-1,1]:
            for j in range(int((b-a-2)/1.52)+1):
                y=a+1.09+j*1.52
                if j==1:
                    box((s*(w+.06),y,z+1.13),(.14,.94,2.18),WHITE)
                    box((s*(w+.15),y,z+1.23),(.06,.79,1.95),CLOUD)
                    box((s*(w+.19),y,z+1.65),(.05,.52,.56),GLASS[2])
                else:
                    box((s*(w+.04),y,z+1.66),(.09,.92,.94),SALT)
                    box((s*(w+.1),y,z+1.66),(.055,.77,.80),rng.choice(GLASS))
        for y,d in ((a,-1),(b,1)):
            for i in range(-2,3):
                box((i*1.31,y+d*.02,z+1.61),(.94,.092,.97),WHITE)
                box((i*1.31,y+d*.075,z+1.61),(.77,.07,.81),rng.choice(GLASS))
    part('Wheelhouse • observation windows')
    deckplate(11.02,6.34,6.27,18.02)
    loft(deck(11.03,5.38,7.11,17.08,1.86),deck(11.89,5.38,7.11,17.08,1.86),SALT)
    a,b=deck(11.89,5.38,7.11,17.08,1.86),deck(13.50,5.72,6.77,17.42,2.11)
    for i in range(8):
        n=ceil((V(a[i])-V(a[i-1])).length/1.28)
        for j in range(n):
            def panel(t):return V(a[i-1]).lerp(V(a[i]),t),V(b[i-1]).lerp(V(b[i]),t)
            u,v=panel(j/n)
            m,k=panel((j+1)/n)
            face([u,m,k,v],rng.choice(GLASS))
            rod(u,v,.082,SALT,6)
            line(u.lerp(v,.24),m.lerp(k,.24),.033,INK)
    loft(deck(13.5,5.75,6.74,17.45,2.1),deck(13.73,5.96,6.53,17.66,2.1),NAVY)
    deckplate(13.91,6.01,6.46,17.71,2.16,False)
    rail(deck(13.92,4.51,8.3,15.69,1.5)+[(-3.01,8.3,13.92)],.82,2,WHITE,.025)
    for s in [-1,1]:
        for y in [7.4,10.5,13.5,16.9]:
            rod((s*4.2,y,9.31),(s*6.19,y,10.94),.128,WHITE,6)
        hoop((s*6.34,14.7,11.54),(1,0,0),.37,.09,ORANGE,16,6,True)
        box((s*5.69,14.14,14.02),(.48,1.50,.28),NAVY)
        post(s*5.69,14.62,14.12,14.44,.162,RED if s<0 else '249c69')
        post(s*3.68,12.2,13.9,15.16,.32,WHITE)
        post(s*3.68,12.2,15.141,15.47,.32,WHITE,10,.073)
    part('Mast • yardarms and lighting')
    for s in [-1,1]:
        rod((s*1.37,11,13.91),(s*.31,11,18.14),.153,STRAW)
        rod((s*.93,9,13.91),(s*.31,11,18.14),.09,STRAW)
        post(s*4.3,10.1,13.91,19,.036,STEEL,6)
        line((s*3.8,8,13.91),(0,11,19.84),.015,DARK)
        line((s*2.3,16,13.91),(0,11,19.84),.015,DARK)
        for z in [15.45,17.08,19.14]:
            w=2.54-(z-15.45)*.27
            line((0,11,z-1.21),(s*w,11,z),.064,STRAW)
            box((s*w*.5,11,z),(w-.06,.22,.16),STRAW)
            post(s*w,11,z,z+.27,.11,WHITE,8)
    post(0,11,13.9,20.3,.22,YELLOW,8,.098)
    post(0,11,20.3,20.69,.16,RED,8)
    ladder(0,11.28,14,18.31,.56,SALT)
    box((0,14.47,14.53),(1.04,.75,1.28),WHITE)
    box((0,14.47,15.43),(3.95,.31,.4),SALT,.23)
    part('Uptakes • vents and stacks')
    for s in [-1,1]:
        x=s*3.96
        box((x,4.59,8.32),(2.52,2.64,5.58),'155460')
        box((x,4.59,11.46),(2.52,2.64,.79),STRAW)
        box((x,4.59,12.17),(2.54,2.66,.69),INK)
        for j in range(10):
            box((x+s*1.28,4.59,9.2+j*.15),(.13,1.98,.099),DARK)
        for y in [4.05,5.14]:
            rod((x,y,12.34),(x,y-.35,13.32),.37,INK,12)
            post(x,y-.35,13.27,13.36,.41,BLACK,12)
        ladder(x+s*.87,3.12,5.61,12.68,.58,STEEL)
        for y in [4.54,6.94]:
            rod((s*5.95,y-.72,6.81),(s*5.95,y+.72,6.81),.44,ORANGE,12)
            for d in [-.46,.46]:
                hoop((s*5.95,y+d,6.81),(0,1,0),.45,.041,WHITE,12,5)
                post(s*5.95,y+d,5.51,6.51,.096,DARK,6)
            line((s*5.51,y,5.37),(s*6.12,y,6.38),.17,STEEL)
    part('Cargo • ribbed boxes')
    def cargo(x,y,z,c):
        box((x,y,z+1.19),(2.35,5.93,2.38),c)
        for s in [-1,1]:
            for j in range(14):
                box((x+1.18*s,y-2.65+j*.41,z+1.21),(.09,.15,2.28),tint(c,.78))
            for d in [-1,1]:
                box((x+1.18*s,y+2.96*d,z+1.19),(.13,.14,2.44),tint(c,.64))
            for h in [.08,2.36]:
                box((x+1.18*s,y,z+h),(.12,5.96,.13),tint(c,1.05))
            for u in [-.83,-.3,.3,.83]:
                line((x+u,y+2.99*s,z+.13),(x+u,y+2.99*s,z+2.27),.046,CLOUD)
            box((x+.6,y+3*s,z+1.65),(.33,.056,.23),STRAW)
        for j in range(12):
            box((x,y-2.51+j*.45,z+2.39),(2.16,.115,.064),tint(c,.86))
    cargo(-3.78,-7.33,2.86,'bd4932')
    cargo(-3.78,-13.71,2.86,'df8e19')
    cargo(3.78,-9.04,2.86,'447b87')
    cargo(3.78,-15.42,2.86,'a33a27')
    part('Cargo • pipe cradles and tie downs')
    for i in range(2):
        for j in range(5-i):
            x=-3.59+(j-2+i*.5)*.51
            z=3.32+i*.45
            rod((x,-25.71,z),(x,-17.98,z),.247,STEEL,10)
            rod((x,-25.74,z),(x,-25.71,z),.185,INK,10)
    for y in [-24.76,-21.68,-18.98]:
        box((-3.59,y,2.981),(3.07,.29,.26),DARK)
        for x in [-5.02,-2.18]:
            box((x,y,3.42),(.11,.23,1.24),STRAW)
        line((-5.02,y,4.04),(-2.18,y,4.04),.061,STRAW)
    part('Handling • pedestal crane and winch')
    post(3.89,-1.72,2.82,4.18,1.17,DARK,16)
    post(3.89,-1.72,4.18,6.61,.79,YELLOW,16)
    post(3.89,-1.72,6.57,6.92,.96,INK,16)
    box((3.89,-1.72,7.79),(1.46,1.95,2.01),YELLOW)
    box((3.89,-3.73,9.58),(.97,5.32,.84),YELLOW,0,-.54)
    box((3.89,-8.23,9.54),(.73,5.33,.69),STRAW,0,.55)
    for y,z in [(-1.6,8.31),(-5.99,10.88),(-10.48,8.2)]:
        rod((3.01,y,z),(4.77,y,z),.34,DARK,12)
    for x in [3.28,4.5]:
        rod((x,-2.51,7.42),(x,-4.09,8.95),.16,DARK,8)
        rod((x,-4.09,8.95),(x,-5,10),.096,CLOUD,8)
        line((x,-1.59,8.34),(x,-5.99,10.98),.069,YELLOW)
    line((3.89,-10.48,8.2),(3.89,-10.48,6.33),.031,INK)
    hoop((3.89,-10.48,6.31),(1,0,0),.23,.062,DARK,12)
    rod((-2,1,4.14),(2,1,4.14),.88,DARK,16)
    for x in [-1.96,0,1.96]:
        rod((x-.12,1,4.14),(x+.12,1,4.14),1.18,STRAW,16)
        box((x,1,3.47),(.33,1.44,1.28),DARK)
    for i in range(14):
        hoop((-1.72+i*.262,1,4.14),(1,0,0),.84,.14,'9e8261',12,4)
    ladder(-2.87,2.81,2.88,6.11,.55,WHITE)
    part('Maintenance • industrial fittings')
    for s in [-1,1]:
        x=s*3.96
        for y in [3.74,5.45]:
            post(x+s*1.36,y,5.6,9.30,.071,STEEL,6)
        for j in range(4):
            box((x-s*.31,3.213,9.19+j*.29),(1.44,.16,.187),DARK)
        # Stack livery, a pair of white gulls.
        for u,h in [(-.24,8.07),(.29,7.58)]:
            for d in [-1,1]:
                line((x+s*1.32,4.59+u,h),(x+s*1.32,4.59+u+d*.33,h+.26),.069,WHITE)
                line((x+s*1.32,4.59+u+d*.33,h+.26),(x+s*1.32,4.59+u+d*.63,h+.29),.063,WHITE)
        for y in [-7.9,-17.53,-24.9]:
            x=s*6.23
            line((x,y,3.68),(x,y,5.12),.084,WHITE)
            box((x,y,4.99),(.24,.34,.29),DARK)
            box((x-s*.12,y,4.99),(.06,.31,.19),'ffe3a5')
        # Inclined corbels carry the wheelhouse corners.
        line((s*3.81,7.44,8.6),(s*5.14,6.86,10.95),.15,CREAM)
        hoop((s*1.79,6.27,11.47),(0,1,0),.37,.09,ORANGE,16,6,True)
    for y in [-5.86,-11.16,-16.46,-21.76,-27.06]:
        for x in [-1.5,1.5]:
            line((x-.11,y,2.87),(x+.11,y,2.87),.043,DARK)
    rail([(-2.59,3.22,5.55),(2.59,3.22,5.55)],.9,1.84,SALT)
    # Walkway at the base of the uptakes.
    box((0,4.39,5.46),(5.44,2.57,.25),CREAM)
    box((0,4.39,5.6),(5.33,2.53,.06),DECK)
    finish('ternholm')

if __name__ == '__main__':
    lantern()
    beacon()
    ternholm()
