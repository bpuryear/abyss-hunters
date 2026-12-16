"""British escorts, procedural painted low-poly game miniatures. blender -b -t 1 -P uk_escorts.py"""
import bpy,sys,random
from math import pi,cos,sin,ceil
from mathutils import Vector as V
from pathlib import Path
out=Path(__file__).resolve().parents[1]/'models'
out.mkdir(exist_ok=True)
steel='97a5ac';silver='bbc5c6';snow='f4efe1';dk='27343b';black='19212a'; deck='506663';blue='304d5a';rim='73868d';grey='86959f';red='c74e32';rope='bc9465';hullred='823f38';rust='92614a'
sides=(-1,1)
def face(p,c,shade=1):
    if isinstance(c,str): c=[c]*len(p)
    i=len(P)
    P.extend(p); F.append(list(range(i,i+len(p))))
    C.extend(tuple((n/255)**2.2*shade for n in bytes.fromhex(col))+(1,) for col in c)
def strip(a,b,c,d=None):
    for i in range(len(a)):
        face([a[i-1],a[i],b[i],b[i-1]],[c,c,d or c,d or c])
def solid(a,b,c,top=None):
    strip(a,b,c);face(a[::-1],c,.68);face(b,top or c)
def ring(x,y,z,w,l,t):
    a,b=w/2,l/2
    return [(x+i,y+j,z) for i,j in ([(-a,-b),(a,-b),(a,b),(-a,b)] if not t else
    [(-a+t,-b),(a-t,-b),(a,-b+t),(a,b-t),(a-t,b),(-a+t,b),(-a,b-t),(-a,-b+t)])]
def B(x,y,z,w,l,h,c=steel,t=0,k=1,d=0,top=None):
    solid(ring(x,y,z,w,l,t),ring(x,y+d,z+h,w*k,l*k,t*k),c,top)
def circle(x,y,z,r,n=10,k=1):
    return [(x+r*cos(2*pi*i/n),y+r*k*sin(2*pi*i/n),z) for i in range(n)]
def R(x,y,z,r,h,c,n=10,k=1,l=1,top=None):
    solid(circle(x,y,z,r,n,l),circle(x,y,z+h,r*k,n,l),c,top)
def line(a,b,r=.055,c=silver,n=4,k=1):
    u,v=V(a),V(b); q=(v-u).to_track_quat('Z','Y')
    loop=[q@V(p) for p in circle(0,0,0,r,n)]
    solid([u+p for p in loop],[v+k*p for p in loop],c)
def ball(x,y,z,r,c,h=1,l=1,n=10):
    a=None
    for f in [-1.52,-1,-.54,0,.54,1,1.52]:
        b=circle(x,y,z+r*h*sin(f),r*cos(f),n,l)
        if a:strip(a,b,c)
        a=b
    face(a,c)
def rail(points,h=.95):
    for x,y,z in points:line((x,y,z),(x,y,z+h),.06)
    for a,b in zip(points,points[1:]):
        for t in (h*.5,h):line((*a[:2],a[2]+t),(*b[:2],b[2]+t),.045)
def decal(x,y,z,w,l,c=snow):
    face(ring(x,y,z,w,l,0),c)
def boat(x,y,z):
    B(x,y,z,1.42,5.6,.7,dk,.48,1.27,top=rope)
    B(x,y,z+.69,1.92,7.24,.18,snow,.72,top=deck)
    B(x,y+.52,z+.87,1.39,3,.56,silver,.3)
    B(x,y+.6,z+1.43,1.26,2.46,.45,blue,.23,.9)
    B(x,y+.6,z+1.88,1.45,2.48,.15,rope,.26)
    for a in sides:
        p=(x*.7,y+a*2,z+3.3)
        line((x*.63,y+a*2,z-.8),p,.15)
        line(p,(x*1.05,y+a*2,z+3.62),.16)
        line((x*1.05,y+a*2,z+3.62),(x,y+a*2,z+.82),.045,dk)
def body():
    global L
    L=65.75 if D else 65.6
    stations=[(-L,.79),(-60,.845),(-51,.92),(-40,.97),(-28,.99),(-15,1),(0,1),(13,.998),(23,.977),(32,.916),(40,.82),(47,.68),(53,.51),(58,.34),(62,.19),(L,.018)]
    def beam(y):
        for (a,b),(x,w) in zip(stations,stations[1:]):
            if a<=y<=x:return (b+(w-b)*(y-a)/(x-a))*(7.15 if D else 7.42)
    def high(y):return 4.68+max(y+24,0)*.013+max(0,y-29)**2*.00165
    def sec(y):
        a=beam(y); h=high(y)
        f=max(0,(y-33)/33);t=max(0,(-y-22)/44)
        b=a*(.971-.65*f*f)
        m=y-5.8*f*f+t*t
        u=-4.48+3.89*t*t+1.72*f**3
        return [(a,y,h),(a,y,h-.21),(.99*a,y-1.6*f*f,h*.64),(b,m,.65),(b*.97,m,-.28),(b*.91,m,u*.53-.18),(b*.74,m,u*.82),(b*.42,m,u*.974),(0,m,u)]
    for s in sides:
        for (a,_),(b,_) in zip(stations,stations[1:]):
            p,q=[[(s*x,y,z) for x,y,z in sec(j)] for j in (a,b)]
            for i,c in enumerate([rim,steel,steel,dk,hullred,hullred,hullred,hullred]):
                v=[q[i],p[i],p[i+1],q[i+1]][::s]
                face(v,c,random.uniform(.967,1.014))
            face([(0,a,high(a)),p[0],q[0],(0,b,high(b))][::s],deck)
            for _ in range(3):
                j=random.uniform(a,b-.18)
                x=s*(beam(j)+.032)
                face([(x,j,high(j)-.19),(x,j+.14,high(j)-.19),(x*.998,j,high(j)-random.uniform(.52,1.6))][::-s],random.choice(['948e86','899295','a1998f']))
        rail([(s*(beam(y)-.08),y,high(y)) for y in sorted(set(list(range(-38,64,3))+[j for j,_ in stations if j>=-40]))])
        for y in [-59,-55,-31,-26,-19,-15,-11,-7,-3,2,7,12,28,31,34,42,46,49,52,56]:
            x=beam(y)
            line((s*(x-.24),y,high(y)-.75),(s*(x+.024),y,high(y)-.75),.19,dk,8)
        line((s*3,-52,-1.6),(s*3,-53,-3.58),.21,hullred)
        line((s*2.1,-32,-3.1),(s*3,-55,-3.7),.26,rim,8)
        B(s*2.85,-58,-4.15,.39,3.6,3.18,hullred,.12)
        for i in range(5):
            a=i*pi*.4
            line((s*3,-55,-3.7),(s*3+1.41*cos(a),-55,-3.7+1.41*sin(a)),.23,rope,5,1.45)
        # Pennant lettering follows the shell plating
        for j,letter in enumerate('D88' if D else 'F88'):
            for row,bits in enumerate(dict(D=[6,5,5,5,6],F=[7,4,6,4,4],**{'8':[7,5,7,5,7],'0':[7,5,5,5,7]})[letter]):
                for col in range(3):
                    if bits&(4>>col):
                        y=21+s*(j*4+col-5)*.41
                        z=4.49-row*.5
                        face([(s*(beam(t)*(.971+.019*min(1,(h-.65)/(high(t)*.64-.65)))+.039),t,h) for t,h in [(y-.21,z-.51),(y+.21,z-.51),(y+.21,z),(y-.21,z)]][::s],black)
    for s in sides:
        p=sec(L*s)
        for i in range(len(p)-1):
            a,b=p[i:i+2]
            face([a,b,(-b[0],*b[1:]),(-a[0],*a[1:])][::s],steel if i<3 else dk if i==3 else hullred)
    ball(0,52,-3.6,2.12,dk,.92,3.7,14)
def house(y,z,w,l,h,t=.54):
    B(0,y,z-.025,w,l,h-.23,steel,t)
    B(0,y,z+h-.28,w+.28,l+.28,.28,rim,t,top=deck)
    for s in sides:
        for i in range(int((l-1)/3.35)):
            yy=y-l*.5+2+i*3.35
            x=s*w*.5
            if i%3==0:
                B(x,yy,z+.22,.14,.97,1.91,rim)
                B(x+s*.06,yy,z+.31,.15,.79,1.68,silver)
                B(x+s*.14,yy,z+1.45,.08,.43,.35,dk)
            elif i%3==1:
                B(x,yy,z+1,.14,1.76,1.19,dk)
                for n in range(4):B(x+s*.1,yy,z+1.1+.26*n,.1,1.78,.103,grey)
            else:
                for k in sides:line((x-s*.1,yy+k*.57,z+1.78),(x+s*.06,yy+k*.57,z+1.78),.235,blue,8)
def bridge(y):
    house(y-7,7.68,10.2,17,2.65)
    B(0,y-2,10.32,12.86,8,.26,grey,.76,top=deck)
    B(0,y-.7,10.58,10,6.5,1,steel,1.31)
    B(0,y-.7,11.57,10,6.5,1.26,blue,1.31,1.071)
    B(0,y-.7,12.82,11.08,7.35,.32,silver,1.38,top=deck)
    for i in range(-4,5):line((.92*i,y+2.55,11.56),(.986*i,y+2.8,12.89),.101,silver)
    for s in sides:
        for j in range(-2,3):line((s*5,y-.7+j,11.54),(s*5.38,y-.7+j*1.071,12.87),.105,silver)
        B(s*6.32,y-2,10.57,.2,6.69,1.09,steel)
        B(s*5.51,y+1.31,10.57,1.74,.2,1.09,steel)
        R(s*6.3,y+1,11.67,.19,.28,red if s<0 else '2c967c')
        R(s*3.76,y-.6,13.13,.29,.62,rim)
        ball(s*3.76,y-.6,13.89,.47,snow)
        line((s*4.8,y-3.44,13),(s*5.73,y-3.61,20.1),.077,dk,5,.37)
    rail([(x,y+2.89,13.14) for x in [-4,-2,0,2,4]],.64)
def mast(y,z,h,wide):
    top=z+h
    B(0,y,z-.02,4.7,5.7,h,(grey if wide else '425059'),.51,.43,-1.7)
    for t in sides:
        line((t*2.32,y,z),(t*1.09,y-1.7,top),.13,rim)
        for p in [1,4,7,10]:
            R(t*(2.46-p*.092),y-.1*p,z+p,.26,.39,silver,7)
    B(0,y-1.7,top-1.6,2.56,2.94,1.78,dk,.34,.88)
    B(0,y-1.7,top,4.83,3.89,.3,rim,.57)
    for i in range(3):
        a=top-2.58-i*2.51;b=y-1.51+i*.36;w=5+i*.75
        for s in sides:
            line((0,b,a),(s*w,b,a),.215,steel,5,.54)
            line((s*1,b,a-1.52),(s*w,b,a),.1)
            line((s*w,b,a-.23),(s*w,b,a+1.58),.066,dk)
            R(s*(w-.38),b,a,.28,.51,snow,7)
            if i==2:
                line((s*w,b,a),(s*1.5,b+12,z-1),.032,dk)
                line((s*w,b,a),(s*1.5,b-12,z-1),.032,dk)
    R(0,y-1.7,top+.29,.67,1.56,dk,8)
    if wide:
        B(0,y-1.7,top+1.68,9.6,1.64,3.32,dk,.16)
        for x in range(-4,5):B(x,y-.84,top+1.71,.11,.11,3.31,rim)
        for j in range(5):B(0,y-.84,top+1.74+.79*j,9.51,.11,.073,grey)
    else:
        for j in range(3):B(0,y-1.7,top+1.66+j*.49,7.3,.9,.4,black,.17)
        line((0,y-1.7,top+1),(0,y-1.7,top+6.24),.13,black,6,.46)
    rail([(x,y-3.61,top+.3) for x in range(-2,3)],.8)
def stack(y):
    if not D:
        house(y+.4,7.68,9.15,11.5,2.75)
        B(0,y,10.43,7.92,10.34,6.51,steel,.69,.89,-.62)
        B(0,y-.62,16.94,7.05,9.21,1.21,black,.63,.98,-.12)
        for s in sides:
            R(0,y-.74+s*2,18.15,1.85,.38,rim,12,top=black)
            B(s*3.86,y+.7,11.16,.31,6.74,2.86,dk)
            for i in range(9):
                B(s*4.02,y+.7,11.23+i*.32,.14,6.86,.13,grey)
            for a in sides:
                line((s*4,y+.7+3.56*a,10.42),(s*3.56,y+.08+3.56*a,16.92),.16,silver)
            B(s*3.65,y,15.18,.18,5.94,.51,black)
        return
    house(y,7.66,7.7,10,3.8)
    B(0,y,11.46,6.58,8.65,6.22,steel,1.43,.87,-1.61)
    B(0,y-1.61,17.68,5.76,7.55,2.08,black,1.26,.92,-.5)
    for s in sides:
        R(0,y-2.14+s*1.61,19.76,1.48,.32,rim,12,top=black)
        for a in range(3):
            line((s*3.24,y+.63*a,11.45),(s*2.86,y-1.6+.63*a,17.72),.14,grey)
        B(s*3.89,y,9,.21,6.34,1.81,dk)
        for i in range(6):B(s*4.02,y,9.11+i*.29,.17,6.44,.12,grey)
        # Black recognition stripe
        B(s*3.08,y-1.24,15,.22,4.4,.86,black)
def dome(y,z,r):
    R(0,y,z-.02,r*.72,1.78,grey,12)
    R(0,y,z+1.76,r,.28,rim,12)
    ball(0,y,z+2.02+r*.69,r,snow,1,1,16)
def flight():
    end=-39 if D else -37
    w=10.49 if D else 12.48
    z=4.68
    house((end-16)*.5,z,w,-16-end,6.42)
    B(0,end-.05,z,w-.94,.21,5.63,dk)
    for i in range(16):B(0,end-.19,z+.15+.33*i,w-1.48,.12,.29,grey)
    for s in sides:
        for j in range(6):B(s*(w/2-.68),end-.24,z+.81*j,.29,.22,.46,red if j%2 else snow)
        for j in range(4):
            y=end+2.19+j*1.6
            x=s*(w/2+.33)
            B(x,y,8,.98,1.37,.23,rim)
            line((x,y-.61,8.71),(x,y+.61,8.71),.47,silver,8)
            for k in sides:line((x,y+.31*k,8.71),(x,y+.31*k+.1,8.71),.5,dk,8)
        rail([(s*(w/2-.21),end+1+j*2.6,11.1) for j in range(9)])
        for y in range(-63,end,3):R(s*5.27,y,z,.116,.13,'e9b259',6)
        decal(s*5.12,-52,z+.026,.15,22.7)
    for y in [-63.3,-40.73]:decal(0,y,z+.024,10.28,.17)
    strip(circle(0,-52,z+.03,4.22,36),circle(0,-52,z+.03,3.99,36),snow)
    R(0,-52,z,.92,.048,dk,16)
    for s in sides:decal(s*1.23,-52,z+.061,.35,4.21)
    decal(0,-52,z+.066,2.46,.34)
    for i in range(8):decal(0,-45.51+(.71*i if i<4 else -13-.71*(i-4)),z+.04,.18,.44)
    for s in sides:
        for i in range(2):B(s*3.88,-20-i*2.7,11.1,1.94,2.3,1.26,grey,.22,top=silver)
        line((s*4.9,end+.62,11.1),(s*5.6,end+.13,18.44),.09,dk,5,.3)
def fittings():
    for s in sides:
        for y in [28,31,48,51,54,57]:
            x=s*(4.21 if y<40 else 1.96)
            z=4.68+(y+24)*.013+max(0,y-29)**2*.00165
            B(x,y,z-.08,1.01,1.48,.21,rim)
            for i in sides:
                R(x,y+i*.4,z,.22,.64,dk,7)
                R(x,y+i*.4,z+.64,.27,.12,grey,7)
        line((s*.6,49,6.5),(s*.9,60,7.65),.112,dk)
        R(s*.72,54,6.57,.64,.97,grey)
        R(s*.72,54,7.54,.72,.19,dk)
        line((s*.74,61,7.58),(s*.74,61,8.78),.33,black,8)
        boat(s*5.46,3 if D else -.48,8.14)
        rail([(s*6.43,y,7.68) for y in range(-15,28,3)])
        for y in [-12,-10,-8,11,13,15]:
            B(s*5.49,y,7.68,1.34,1.8,.79,grey,.19,top=silver)
    line((0,64,7.61),(0,64,11),.078)
    line((0,-65,4.68),(0,-65.65,9.15),.072)
    for i in range(2):
        for j in range(2):
            a,b=(-65.38-i*1.04,-66.42-i*1.04)
            B(0,(a+b)*.5,7.81+j*.65,.059,1.05,.66,blue if i==0 and j==1 else snow)
    B(0,-66.42,8.37,.077,2.11,.17,red)
    B(0,-66.42,7.8,.077,.17,1.32,red)
    if D:
        house(5,4.93,12.8,47,2.75)
        bridge(22)
        dome(20,13.14,2.13)
        mast(12,10.33,13.66,True)
        stack(-5)
        mast(-17,11.1,12.98,False)
        house(-28,11.1,6.34,9,1.87)
        dome(-30,12.97,1.99)
        R(0,44,5.83,2.49,.72,rim,14)
        ball(0,44,7.41,2.23,silver,1.03,1.2,14)
        line((0,45,8.33),(0,51,9.68),.26,grey,7,.61)
        R(0,34,5.48,2.28,1.04,rim)
        B(0,34,6.52,2.94,2.63,2.04,grey,.42)
        for s in sides:line((s*1.7,31.46,8.12),(s*1.7,36.72,9.11),.36,silver,6)
    else:
        house(7,4.93,12.98,51,2.75)
        bridge(21)
        for s in sides:
            B(s*5.57,13.43,7.68,1.97,8.44,2.63,steel,.35,top=deck)
            for i in range(4):
                B(s*6.55,10.82+1.64*i,9.21,.14,1.08,.57,blue)
            rail([(s*6.4,9.85+2.32*i,10.31) for i in range(4)])
            R(s*5.75,11.24,10.31,.52,1.13,grey)
            ball(s*5.75,11.24,11.55,.76,snow)
        house(28.6,7.68,7.48,7.68,2.44)
        dome(28.6,10.12,1.58)
        mast(10,10.33,15.16,True)
        stack(-10.2)
        house(-22.6,11.1,6.1,5.36,2.32)
        B(0,-22.6,13.41,2.1,2.1,5.83,grey,.24,.54,-.52)
        for a in sides:
            ball(a*2.04,-22,14.21,1.09,snow)
            line((0,-23,18.85),(a*4.04,-23,19.18),.15,steel)
            line((a*4.04,-23,19.18),(a*4.04,-23,21.74),.068,dk)
            line((0,-23,17),(a*4.04,-23,19.18),.105,grey)
        line((0,-23,19.19),(0,-23,24.29),.16,dk,6,.37)
        B(0,-23,20.4,4.01,.44,.36,silver)
        B(0,-23,22,2.5,.28,.22,dk)
        dome(-29,11.1,1.59)
        for s in sides:
            for i in range(2):
                B(s*(2.5+i*1.84),36,5.52,1.59,6.39,2.19,grey,.15,top=silver)
                B(s*(2.5+i*1.84),39.22,5.81,1.22,.09,1.57,dk)
        for y,z in [(46,6.16),(-34.24,11.1)]:
            R(0,y,z,1.61,1.28,rim)
            B(0,y,z+1.28,4.12,2.48,1.92,steel,.21,top=silver)
            B(0,y+1.24*(1 if y>0 else -1),z+1.52,3.75,.09,1.48,dk)
def save(name):
    m=bpy.data.meshes.new(name)
    # Keep the hull centred, with a crosswind carrying the ensign to port.
    points=[]
    for x,y,z in P:
        if z>7.79 and y<-65.3 and .0001<abs(x)<.04:
            x,y=y+65.38,-65.53-x
        points.append((x,y*(125/131.5 if D else 1),z))
    m.from_pydata(points,[],F)
    m.update()
    paint=m.color_attributes.new(name='Paint',type='BYTE_COLOR',domain='POINT')
    for v,c in zip(paint.data,C):v.color=c
    uv=m.uv_layers.new(name='Planar')
    for p in m.polygons:
        axes=sorted(range(3),key=lambda i:abs(p.normal[i]))[:2]
        for j in p.loop_indices:
            v=m.vertices[m.loops[j].vertex_index].co
            uv.data[j].uv=[.5+v[i]/140 for i in axes]
    ob=bpy.data.objects.new(name,m)
    bpy.context.collection.objects.link(ob)
    mat=bpy.data.materials.new('Painted steel')
    mat.use_nodes=True
    mat.use_backface_culling=True
    tree=mat.node_tree
    attr=tree.nodes.new('ShaderNodeVertexColor')
    attr.layer_name='Paint'
    attr.location=(-520,300)
    bs=tree.nodes['Principled BSDF']
    tree.links.new(attr.outputs[0],bs.inputs['Base Color'])
    bs.inputs['Roughness'].default_value=.79
    m.materials.append(mat)
    for a in bpy.context.screen.areas:
        if a.type=='VIEW_3D':
            v=a.spaces.active
            v.shading.color_type='VERTEX'
            v.overlay.show_overlays=False
            v.region_3d.view_distance=115
            v.region_3d.view_location=(0,0,10)
            v.region_3d.view_rotation=V((1,.6,.36)).to_track_quat('Z','Y')
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(out/(name+'.blend')),compress=True)
    bpy.ops.export_scene.gltf(filepath=str(out/(name+'.glb')),export_vertex_color='ACTIVE',export_animations=False)
    print(name,sum(len(f)-2 for f in F))
    if '--preview' in sys.argv:
        sc=bpy.context.scene
        sc.render.engine='CYCLES';sc.cycles.samples=4;sc.cycles.use_denoising=False
        sc.world=bpy.data.worlds.new('Overcast')
        sc.world.color=(.52,.58,.65)
        bpy.ops.object.light_add(type='SUN',rotation=(.44,-.81,.34))
        bpy.context.object.data.energy=2.2
        bpy.ops.object.camera_add(location=(-135,85,64))
        cam=sc.camera=bpy.context.object
        cam.rotation_euler=(V((0,0,8))-cam.location).to_track_quat('-Z','Y').to_euler()
        cam.data.type='ORTHO';cam.data.ortho_scale=122
        sc.render.resolution_x=1280;sc.render.resolution_y=520;sc.render.resolution_percentage=100
        sc.render.filepath=str(out/(name+'.png'))
        bpy.ops.render.render(write_still=True)
for D in [True,False]:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    random.seed(42)
    P=[]; F=[]; C=[]
    body();flight();fittings()
    save('type42' if D else 'type22')
