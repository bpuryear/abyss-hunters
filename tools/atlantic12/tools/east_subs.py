"""Stylised patrol boats. Run blender -b -t 1 -P east_subs.py"""
import bpy,random,sys,os
from pathlib import Path
from mathutils import Vector as V
from math import *
out=Path(__file__).resolve().parent.parent/'models'
out.mkdir(exist_ok=True)
random.seed(1959)
black=0x131A21
trim=0x515D64
lip=0x737E80
gold=0xAA7950
red=0xAB4433
white=0xCACAC1
glass=0x253F49
def rgb(c):
    if isinstance(c,int):return tuple((k/255)**2.2 for k in (c>>16,c>>8&255,c&255))
    return c
def tint(c,k):return tuple(min(1,i*k) for i in rgb(c))
def face(f,c,s=False):
    F.append(f); C.append((*rgb(c),1)); S.append(s)
def loft(rs,c,s=True,cap=True):
    start=len(P)
    n=len(rs[0])
    for row in rs:P.extend(row)
    for j in range(len(rs)-1):
        for i in range(n):
            a=start+n*j+i;b=start+n*j+(i+1)%n
            face([a,b,b+n,a+n],c(j,i) if callable(c) else c,s)
    if cap:
        face(list(reversed(range(start,start+n))),c(0,0) if callable(c) else c)
        end=len(P);face(list(range(end-n,end)),c(len(rs)-2,0) if callable(c) else c)
def rod(a,b,r,c=trim,n=8,R=None):
    d=(V(b)-V(a)).normalized()
    u=d.orthogonal().normalized();v=d.cross(u)
    loft([[V(p)+w*(u*cos(i*tau/n)+v*sin(i*tau/n)) for i in range(n)] for p,w in [(a,r),(b,r if R==None else R)]],c)
def disk(x,y,z,r,h,c,n=12,R=None):rod((x,y,z),(x,y,z+h),r,c,n,R)
def box(x,y,z,w,d,h,c):
    loft([[(x+a*w/2,y+b*d/2,z+t*h/2) for a,b in [(-1,-1),(1,-1),(1,1),(-1,1)]] for t in [-1,1]],c,False)
def interp(rows,t):
    for a,b in zip(rows,rows[1:]):
        if t<=b[0]:
            return tuple(x+(y-x)*max(0,(t-a[0])/(b[0]-a[0])) for x,y in zip(a[1:],b[1:]))
    return rows[-1][1:]
def oval(x,y,z,w,d):
    return [(x+a*w,y+b*d,z) for a,b in [(1,.64),(.9,.82),(.65,.94),(.33,.99),(0,1),(-.33,.99),(-.65,.94),(-.9,.82),(-1,.64),(-1,-.68),(-.75,-.88),(-.4,-.97),(0,-1),(.4,-.97),(.75,-.88),(1,-.68)]]
def hatch(x,y,z,k,rescue=False):
    for r,h,c in [(.78,.06,black),(.69,.11,lip),(.61,.13,black),(.54,.15,white if rescue else trim)]:disk(x,y,z,r*k,h*k,c,16)
    if rescue:
        for i in [0,2,4,6]:
            j=len(P);P.append((x,y,z+.16*k))
            for t in range(i*2,i*2+5):P.append((x+.54*k*cos(t*pi/8),y+.54*k*sin(t*pi/8),z+.16*k))
            face(list(range(j,j+6)),red)
    else:
        box(x,y,z+.16*k,.55*k,.09*k,.09*k,lip)
        box(x+.51*k,y,z+.14*k,.12*k,.38*k,.16*k,lip)
def vane(x,y,z,span,chord,sweep,vertical=False):
    rings=[]
    for f,w,h in [(0,1,1),(.69,.81,.79),(.95,.60,.42),(1,.42,.18)]:
        points=[]
        for i in range(10):
            a=tau*i/10;u=chord*w*.5*cos(a)+y-sweep*f;v=chord*h*.078*sin(a)*(1+.24*cos(a))
            points.append((x+v,u,z+span*f) if vertical else (x+span*f,u,z+v))
        if (span<0)!=vertical:points.reverse()
        rings.append(points)
    loft(rings,lambda j,i:trim if j==2 else coat)
def crew(x,y,z,s):
    for t in [-1,1]:
        box(x+t*.21*s,y,z+.11*s,.12*s,.12*s,.22*s,black)
    box(x,y,z+.22*s,.63*s,.16*s,.075*s,lip)
def prop(x,y,z,k):
    rod((x,y+5*k,z),(x,y-.48*k,z),.48*k,trim,12,.34*k)
    rod((x,y,z),(x,y-.68*k,z),.37*k,gold,12,.13*k)
    for i in range(5):
        rings=[]
        for r,a,w in [(.24,0,.19),(.88,.17,.4),(1.37,.38,.31),(1.54,.51,.06)]:
            t=tau*i/5+a
            rings.append([(x+k*(r*cos(t)-w*cos(b)*sin(t)),y+k*(.08*sin(b)+w*.42*cos(b)),z+k*(r*sin(t)+w*cos(b)*cos(t))) for b in [tau*l/6 for l in range(6)]])
        loft([ring[::-1] for ring in rings],gold)
def boat(name):
    global coat,P,F,S,C
    P=[];F=[];S=[];C=[]
    fox=name=='foxtrot';oscar=name=='oscar'
    # dimensions of the fictional game pieces
    if fox:
        coat=0x39454D
        stations=[(-45,.13,-3,.19),(-42,.59,-3,.74),(-38,1.32,-3,1.58),(-31,2.4,-2.94,2.61),(-23,3.3,-2.8,3.44),(-14,3.74,-2.78,3.83),(2,3.83,-2.76,3.89),(19,3.68,-2.74,3.76),(29,3.31,-2.58,3.55),(36,2.8,-2.34,3.26),(41,2.04,-2,2.95),(44,1.16,-1.48,2.39),(45,.51,-.94,1.7),(45.5,.05,-.19,1)]
        deck=[(-38,.15,-1.5),(-32,.67,.59),(-23,1.24,1.57),(-16,1.48,1.83),(25,1.48,1.83),(36,1.24,2.04),(42,.82,2.27),(45.5,.12,2.48)]
        sy,sw,sd,sh=4,1.25,6.85,5.45
    elif oscar:
        coat=0x2C343E
        stations=[(-71,.23,-4,1),(-67,1.82,-4,2.33),(-62,3.41,-3.98,3.64),(-55,5.13,-3.89,4.97),(-47,7.16,-3.74,5.82),(-39,8.69,-3.69,6.27),(-30,9.12,-3.69,6.4),(31,9.12,-3.69,6.4),(43,8.94,-3.73,6.35),(52,8.4,-3.87,6.16),(59,7.45,-4,5.91),(64,6.13,-4,5.33),(68,4.32,-4,4.22),(70,2.65,-4,2.91),(71.2,1.31,-4,1.46),(71.5,.13,-4,.17)]
        deck=[(-59,.22,-.3),(-49,1.55,2.12),(-38,2.32,2.94),(-28,2.61,3.08),(39,2.61,3.08),(53,2.13,2.42),(61,.58,1.17)]
        sy,sw,sd,sh=14,2.04,10.65,6.45
    else:
        coat=0x343E43
        stations=[(-44,.25,-3.6,.32),(-41,.99,-3.55,1.23),(-36,2,-3.41,2.29),(-28,3.42,-3.26,3.58),(-19,4.31,-3.13,4.48),(-9,4.76,-3.11,4.83),(20,4.76,-3.11,4.83),(30,4.55,-3.13,4.65),(36,4.04,-3.1,4.38),(40,3.16,-3.1,3.89),(43,1.94,-3.14,2.86),(44.5,.94,-3.15,1.42),(45,.11,-3.15,.21)]
        deck=[(-36,.26,-1.15),(-30,.86,.78),(-23,1.64,1.84),(-16,1.82,2.23),(27,1.82,2.23),(35,1.53,1.81),(40,.84,.92),(41.6,.27,.18)]
        sy,sw,sd,sh=6,1.48,7.86,5.63
    rows=[]
    for a,b in zip(stations,stations[1:]):
        count=ceil((b[0]-a[0])/(2.45 if oscar else 2))
        for j in range(count):
            y=a[0]+(b[0]-a[0])*j/count
            rows.append((y,*interp(stations,y)))
    rows.append(stations[-1])
    def hullpoint(y,t):
        w,z,h=interp(stations,y)
        return (w*cos(t)*(1+.17*sin(2*t)**2*min(1,w/8) if oscar else 1),y,z-h*sin(t))
    N=32
    rings=[[hullpoint(y,tau*i/N) for i in range(N)] for y,*_ in rows]
    def paint(j,i):
        z=sum(rings[j][l%N][2] for l in (i,i+1))/2
        c=(0x6C3631 if not fox else 0x743934) if i<18 or i>=30 else 0x1E262B if i<21 or i>=27 else coat
        return tint(c,random.uniform(.88,1.09))
    loft(rings,paint)
    def edge(y):
        w,z=interp(deck,y)
        return [(w*a,y,z+b) for a,b in [(-.91,0),(.91,0),(1,-.13),(1.04,-.67),(1.21,-1.21),(.14,-3.44),(-.14,-3.44),(-1.21,-1.21),(-1.04,-.67),(-1,-.13)]]
    loft([edge(y) for y,*_ in deck],lambda j,i:[0x465058,trim,coat,coat,coat,coat,coat,coat,coat,trim][i],False)
    if oscar:
        for s in [-1,1]:
            for j in range(13):
                y=-35+j*5.8
                for t1,t2 in [(0,.14),(.14,.31),(.31,.55),(.55,.69)]:
                    a=-pi/2+s*t1;b=-pi/2+s*t2
                    ps=[]
                    for yy,t in [(y,a),(y+5.72,a),(y+5.72,b),(y,b)]:
                        x,_,z=hullpoint(yy,t)
                        ps.append((x,yy,z+.085))
                    n=len(P);P.extend(ps)
                    face(list(range(n,n+4))[::-s],tint(coat,random.uniform(.90,1.19)))
    for s in [-1,1]:
        for (y,w,z),(Y,W,Z) in zip(deck,deck[1:]):
            rod((s*w*.83,y,z+.009),(s*W*.83,Y,Z+.009),.028,lip,5)
            for j in range(int((Y-y)/1.22)):
                if j%8==0 or oscar:continue
                yc=y+.72+j*1.22;wc,zc=interp(deck,yc)
                box(s*wc*1.023,yc,zc-.39,.096,.74,.19,black)
        for y in [-19,-13,20,24]:
            w,z=interp(deck,y);crew(s*w*.61,y,z,1)
    z0=interp(deck,sy)[1];top=z0+sh
    sections=[(-.86,1.34,1.21,-.55),(.1,1.22,1.14,-.48),(.52,1.07,1.06,-.22),(1.08,1,1,0),(sh-.46,1,.95,.24),(sh-.15,1.05,.96,.24),(sh,1,.95,.24)]
    if fox:
        sections=[(-.8,1.4,1.22,-.7),(.28,1.2,1.16,-.6),(1.,1.,1.12,-.5),(2.12,1,1.05,-.29),(sh-.46,1,.95,.24),(sh-.15,1.07,.96,.24),(sh,1,.95,.24)]
    if oscar:
        sections=[(-.86,1.6,1.5,-2.2),(.19,1.31,1.32,-1.6),(.91,1.09,1.13,-1),(1.28,1,1.07,-.72),(sh-.46,1,.95,.24),(sh-.15,1.02,.96,.24),(sh,1,.95,.24)]
    loft([oval(0,sy+off,z0+h,sw*a,sd*b) for h,a,b,off in sections],lambda j,i:[coat,coat,trim,coat,black,trim][j])
    # inset bridge
    loft([oval(0,sy+.25,top+.02,sw*.86,sd*.91),oval(0,sy+.25,top+.11,sw*.86,sd*.91)],black)
    cy=sy+sd*.52
    loft([oval(0,cy,top+.1,sw*.77,1.61),oval(0,cy,top+.71,sw*.79,1.57)],trim)
    loft([oval(0,cy,top+.7,sw*.79,1.57),oval(0,cy,top+.74,sw*.69,1.44)],black)
    for s in [-1,1]:
        for j in range(5):
            box(s*(sw+.02),sy+sd*.18+j*.54,top-.77,.06,.44,.35,black)
            box(s*(sw+.054),sy+sd*.18+j*.54,top-.74,.018,.37,.21,glass)
        for j in range(8):
            box(s*(sw+.03),sy-sd*.48,z0+1.46+j*.41,.12,.46,.054,lip)
        for i,digit in enumerate('318' if fox else '672' if oscar else '429'):
            for code in {'1':'bc','2':'abdeg','3':'abcdg','4':'bcfg','6':'acdefg','7':'abc','8':'abcdefg','9':'abcdfg'}[digit]:
                a,b=[(0,1),(1,.5),(1,-.5),(0,-1),(-1,-.5),(-1,.5),(0,0)]['abcdefg'.index(code)]
                box(s*(sw+.021),sy+s*((i-1)*.88+.29*a),top-2.22+b*.59,.037,.105 if a else .61,.59 if a else .105,white)
    for i,h in enumerate([1.12,2.65,4.31,3.42,1.89,2.28]):
        x=(-1 if i%2 else 1)*sw*.32;y=sy+sd*(.15-i*.145)
        disk(x,y,top+.07,.33,.43,trim)
        disk(x,y,top+.48,.206,h*.47,coat,8,.146)
        disk(x,y,top+.48+h*.47,.109,h*.53,lip)
        disk(x,y,top+h+.41,.168,.32,black)
        if i==2:box(x,y+.12,top+h+.66,.29,.49,.21,trim)
    for y,k,r in [(-20,1,True),(-12,.9,False),(22 if fox else 27,1,False),(31,1,True)]:
        if abs(y-sy)>sd+1:hatch(0,y,interp(deck,y)[1],k,r)
    if oscar:
        for y in [-34,-28,-15,36]:hatch(0,y,3.08,1.1)
    ty=-62 if oscar else -38
    tz=-4 if oscar else -3.37
    k=1.43 if oscar else 1
    vane(0,ty+3,tz,6.61*k,6.32*k,3.23*k,True)
    vane(0,ty+1,tz,-4.11*k,4.6*k,1.22*k,True)
    for s in [-1,1]:
        vane(0,ty+1,tz,s*6.5*k,3.27*k,1.62*k)
        vane(s*(5 if oscar else 2.1),53 if oscar else 33,-1.01,s*4.97*k,2.9*k,1.34*k)
        x=s*(4.23 if oscar else 2.01)
        py=-69 if oscar else -41
        rod((x*.61,py+12,tz),(x,py,tz),1.08*k,coat,12,.42*k)
        prop(x,py,tz,1.22 if oscar else .69)
    if not oscar:prop(0,-44.8 if fox else -44,-3 if fox else -3.6,.78)
    for sign in [-1,1]:
        # fine guardrails, paired deck cleats and raised grating strips
        for ya,yb in ([(-14,-2),(13,23),(25,30)] if fox else [(-10,-4),(16,21)] if not oscar else [(-8,1),(28,34)]):
            prev=None
            for iy in range(ya,yb+1,2):
                w,z=interp(deck,iy)
                x=sign*w*.76
                rod((x,iy,z),(x,iy,z+.69),.032,lip,6)
                if prev:
                    for height in [.34,.69]:
                        rod((*prev[:2],prev[2]+height),(x,iy,z+height),.021,trim,5)
                prev=x,iy,z
        for ya in ([-17,18] if not oscar else [-22,33]):
            w,z=interp(deck,ya)
            x=sign*w*.54
            box(x,ya,z+.021,.4,1.65,.054,black)
            for j in range(9):box(x,ya-.68+.17*j,z+.061,.36,.07,.024,trim)
        if fox:
            for y in [-23,31]:
                w,z=interp(deck,y)
                x=sign*w*.54
                disk(x,y,z,.155,.26,trim)
                disk(x,y,z+.26,.19,.061,lip)
        for y in ([-33,38] if oscar else [-21,27]):
            # follow the camber of the hull
            for i in range(7):
                a=-.32-.038*i
                x,_,z=hullpoint(y,a)
                x=abs(x)
                box(sign*(x+.018),y,z,.08,.38 if i%3==0 else .19,.039,white)
    if fox:
        # stepped after fairing, with a recessed upper platform
        loft([oval(0,sy-6.2,z0+h,w,d) for h,w,d in [(0,1.11,4),(.73,.98,3.7),(2.7,.75,2.9),(2.8,.8,2.88)]],coat)
        for side in [-1,1]:
            for i in range(3):
                box(side*.81,sy-7.5-i*.29,z0+2.19,.07,.12,.54,black)
        rod((0,sy-8.3,z0+2.8),(0,sy-8.3,z0+5.16),.089,trim)
        rod((0,sy-8.3,z0+5.16),(0,sy-8.3,z0+7.23),.038,lip)
    if oscar:
        for side in [-1,1]:
            for i in range(7):
                y=sy-5.6+i*.51
                box(side*(sw+.023),y,top-.96,.061,.27,.62,black)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    data=bpy.data.meshes.new(name);data.from_pydata(P,[],F);data.update()
    obj=bpy.data.objects.new(name,data);bpy.context.collection.objects.link(obj)
    color=data.color_attributes.new(name='Paint',type='BYTE_COLOR',domain='CORNER')
    uv=data.uv_layers.new(name='UVMap')
    color=data.color_attributes['Paint']
    for p,c,s in zip(data.polygons,C,S):
        p.use_smooth=s
        axis=max(range(3),key=lambda i:abs(p.normal[i]))
        for l in p.loop_indices:
            color.data[l].color=c
            vec=data.vertices[data.loops[l].vertex_index].co
            uv.data[l].uv=[.5+v/150 for i,v in enumerate(vec) if i!=axis]
    mat=bpy.data.materials.new('Marine paint');mat.use_nodes=True
    nodes=mat.node_tree.nodes;v=nodes.new('ShaderNodeVertexColor');v.layer_name='Paint';v.location=(-490,290)
    bs=nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.58;bs.inputs['Metallic'].default_value=.19
    mat.node_tree.links.new(v.outputs[0],bs.inputs[0]);data.materials.append(mat)
    bpy.context.view_layer.objects.active=obj;obj.select_set(True)
    bpy.context.preferences.filepaths.save_version=0
    print('STATS',name,len(data.loop_triangles))
    bpy.ops.wm.save_as_mainfile(filepath=str(out/(name+'.blend')),compress=True)
    bpy.ops.export_scene.gltf(filepath=str(out/(name+'.glb')),export_vertex_color='ACTIVE',export_animations=False)
    if '--review' in sys.argv:
        scene=bpy.context.scene
        bpy.ops.object.camera_add(location=(90,42,45))
        cam=bpy.context.object;cam.rotation_euler=(-cam.location).to_track_quat('-Z','Y').to_euler()
        scene.camera=cam;cam.data.type='ORTHO';cam.data.ortho_scale=139 if oscar else 90;cam.data.clip_end=300
        scene.world=bpy.data.worlds.new('Sky');scene.world.color=(.51,.57,.67)
        scene.render.engine='CYCLES';scene.cycles.samples=3;scene.cycles.use_denoising=False
        bpy.ops.object.light_add(type='SUN',rotation=(.4,.5,.3));bpy.context.object.data.energy=3.8
        scene.render.resolution_x=1220;scene.render.resolution_y=420
        scene.render.filepath=str(out/(name+'.png'));bpy.ops.render.render(write_still=True)
for n in ['foxtrot','tango','oscar']:boat(n)
