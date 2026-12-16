"""Abyss • independent northern fishing fleet, late 1980s.

blender -t 2 -b --python models/atlantic/fishing.py
Metres. +Y is the bow, Z=0 is the painted load line. glTF forwards -Z.
Append -- --preview to render QA frames in /tmp.
"""
import bpy
import math as m
from mathutils import Vector as V
from collections import defaultdict
from random import Random
from functools import lru_cache
from pathlib import Path
import sys

out=Path('results/atlantic').resolve()
out.mkdir(exist_ok=True,parents=True)
offwhite='e4ddc3'
cream='c8ba96'
rubber='1a2428'
steel='536264'
galv='97a2a0'
edge='303d40'
gold='eeb440'
orange='ec5118'
oxide='81342b'
bronze='9e7539'
timber='916249'
glazing=['163346','204052','1c3948','285369']
sides=(-1,1)
Z=V((0,0,1))

@lru_cache(None)
def linear(c):
    return V([((int(c[i:i+2],16)/255+.055)/1.055)**2.4 for i in (0,2,4)])

def face(ps,c,smooth=False,mat='Paint'):
    if isinstance(c,str) and c in glazing:mat='Glass'
    verts,faces,colors,smoothing=parts[(section,mat)]
    ids=[]
    for p in ps:
        v=tuple(round(q,6) for q in p)
        ids.append(verts.setdefault(v,len(verts)))
    if len(set(ids))!=len(ids): return
    # Adjacent capped sections occasionally share an identical end polygon.
    signature=section,mat,tuple(sorted(ids))
    if signature in signatures:return
    signatures.add(signature)
    faces.append(ids)
    for val in c if isinstance(c,list) else [c]*len(ids):
        colors.extend((*(linear(val) if isinstance(val,str) else val),1))
    smoothing.append(smooth)

def skin(a,b,c,smooth=False):
    for j in range(len(a)):
        face([a[j-1],a[j],b[j],b[j-1]],c,smooth)

def prism(a,b,c):
    face(a[::-1],c)
    face(b,c)
    skin(a,b,c)

def box(x,y,z,w,l,h,c):
    a=[(x+i*w/2,y+j*l/2,z-h/2) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]]
    prism(a,[(i,j,k+h) for i,j,k in a],c)

def rod(a,b,r,c=galv,n=6,end=None,caps=True):
    d=V(b)-V(a)
    if d.length<.0001:return
    u=d.orthogonal().normalized()
    v=d.normalized().cross(u)
    ring=[m.cos(m.tau*j/n)*u+m.sin(m.tau*j/n)*v for j in range(n)]
    A=[V(a)+r*p for p in ring]
    B=[V(b)+(r if end is None else end)*p for p in ring]
    skin(A,B,c,n>=7)
    if caps:
        face(A[::-1],c)
        face(B,c)

def upright(x,y,z,h,r,c,n=10,end=None):
    rod((x,y,z),(x,y,z+h),r,c,n,end)

def line(a,b,r=.027,c=edge):
    rod(a,b,r,c,4,caps=False)

def wire(a,b,sag=.38,r=.022,c=edge):
    path=[V(a).lerp(V(b),t/6)-Z*(sag*m.sin(t*m.pi/6)) for t in range(7)]
    for p,q in zip(path,path[1:]):line(p,q,r,c)

def rail(path,h=.95):
    for p,q in zip(path,path[1:]):
        a,b=V(p),V(q)
        for k in (.47,1):line(a+Z*(h*k),b+Z*(h*k),.031,offwhite)
        count=m.ceil((b-a).length/1.55)
        for i in range(count):
            foot=a.lerp(b,i/count)
            line(foot,foot+h*Z,.038,cream)
    line(path[-1],V(path[-1])+h*Z,.038,cream)

def ball(x,y,z,r,c):
    p=V((x,y,z))
    for i in range(-2,2):
        a,b=m.pi*i/4,m.pi*(i+1)/4
        rod(p+Z*(r*m.sin(a)),p+Z*(r*m.sin(b)),max(.016,r*m.cos(a)),c,8,max(.016,r*m.cos(b)),False)

def spool(x,y,z,width,r,c):
    def wrap(dx,l,r,col):
        rod((x+dx-l/2,y,z),(x+dx+l/2,y,z),r,col,12)
    wrap(0,width+.4,r*.22,steel)
    wrap(0,width,r*.81,c)
    for j in range(10):wrap((j-4.5)*width/10,width*.05,r*.825,linear(c)*.63)
    for s in sides:
        d=s*width/2
        wrap(d,.115,r,gold)
        wrap(d+s*.08,.06,r*.70,edge)
        wrap(d+s*.12,.08,r*.31,galv)
        box(x+d+s*.19,y,z-r*.54,.15,r*.55,r*1.18,steel)

def ring(x,y,z,r,c):
    for i in range(12):
        a,b=m.tau*i/12,m.tau*(i+1)/12
        rod((x,y+r*m.sin(a),z+r*m.cos(a)),(x,y+r*m.sin(b),z+r*m.cos(b)),
            .18*r,offwhite if c==orange and i%3==0 else c,6,caps=False)

def fairlead(x,y,z):
    box(x,y,z+.055,.52,.94,.11,edge)
    for k in [-.26,.26]:
        upright(x,y+k,z,.44,.135,rubber)
        upright(x,y+k,z+.43,.06,.17,steel)

# Along-ship station, normalized half beam at deck and bilge, keel height
# multiplier. Broad square ramp transom on Varda, rounded cruiser stern on Eider.
def hull():
    global section
    section='Shell'
    stations=[(-1,.76,.45,.08),(-.97,.81,.57,.16),(-.88,.89,.66,.38),(-.79,.94,.78,.76)] if large else [
        (-1,.21,.12,.09),(-.98,.45,.33,.15),(-.94,.62,.50,.29),(-.84,.79,.63,.49),(-.74,.90,.72,.79)]
    stations+=[(-.62,.968,.858,.92),(-.52,.989,.91,.98),(-.4,1,.93,1),(-.2,1,.94,1),(0,1,.94,1),
        (.2,1,.94,1),(.35,.995,.919,1),(.46,.971,.874,.993),(.55,.93,.795,.974),(.64,.855,.68,.938),
        (.72,.754,.537,.882),(.80,.617,.383,.8),(.865,.461,.24,.665),(.915,.308,.129,.505),(.96,.161,.049,.32),(1,.014,.006,.11)]
    rows=[]
    for u,a,b,k in stations:
        y=L*u
        z=D+max(0,(u-.28)/.72)**2*D*.73+max(0,(-u-.72)/.28)**2*(.05 if large else .61)
        aft=max(0,(-u-.74)/.26)
        bow=max(0,(u-.79)/.21)**2
        def surface(x,h):
            rake=max(0,1-h/z)*(L*.044*bow-(0 if large else L*.018*aft))
            return V((x*B,y-rake,h))
        rows.append([surface(x,h) for x,h in [
            (.13*b,-T*k),(.46*b,-T*k*.905),(.79*b,-T*k*.732),(.94*b,-T*k*.46),
            (b,-min(T*k*.26,.72)),(.65*b+.35*a,-.16),(.5*b+.5*a,.08),(.33*b+.67*a,.28),
            (.13*b+.87*a,z*.62),(a,z-.18),(a,z),(a*1.002,z+.84),(.979*a,z+.84),(.975*a,z)]])
    colors=['602623','702f28',oxide,'91392d','6c382b','3e3930',rubber,paint,paint,trim,paint,trim,cream]
    def ramp(row,sign):
        rim=row[13]
        y=rim.y
        u=max(0,(-y/L-.62)/.38)
        return V((sign*1.85,y,rim.z+u*(.28-rim.z)))
    for a,b in zip(rows,rows[1:]):
        for s in sides:
            def side(points):return [V((v.x*s,v.y,v.z)) for v in (points if s>0 else points[::-1])]
            for i,c in enumerate(colors):
                shade=rand.uniform(.965,1.035)
                if i in (7,8,10):
                    cs=[linear(c)*shade*k for k in ([.74,.74,1,1] if i==7 else [.94,.94,1,1])]
                    face(side([a[i],b[i],b[i+1],a[i+1]]),cs[::s],True)
                else:face(side([a[i],b[i],b[i+1],a[i+1]]),c,i<=8)
            # Weather-stained freeing ports with scuppers on the inside lip.
            if -L*.94<a[10].y<L*.7:
                A=a[10].lerp(a[11],.25)
                Bp=b[10].lerp(b[11],.25)
                n=max(1,int((Bp-A).length/1.3))
                for j in range(n):
                    t=(j+.5)/n
                    p=A.lerp(Bp,t)+V((.017,0,0))
                    r=(Bp-A).normalized()*min(.34,(Bp-A).length*.31)
                    face(side([p-r,p+r,p+r+Z*.16,p-r+Z*.16]),rubber)
                    if rand.random()>.38:
                        w=r*rand.uniform(.13,.5)
                        v=a[8].lerp(b[8],t)+V((.019,0,0))
                        face(side([v,v+.18*w,p+w,p-w]),[linear(paint),linear(paint),'874527','aa6434'][::s])
            if .71*L<a[10].y<.73*L:
                # Elliptical hawse plate with a shadowed opening and a runoff stain.
                def hawse(dx,dz,out=.019):
                    p=a[7].lerp(b[7],.5+dx)
                    q=a[8].lerp(b[8],.5+dx)
                    return p.lerp(q,.65+dz)+V((out,0,0))
                face(side([hawse(-.04,-.65),hawse(.055,-.65),hawse(.18,-.1),hawse(-.12,-.1)]),
                     [paint,paint,'9e562c',oxide][::s])
                for n,(r,col) in enumerate([(1,steel),(.84,rubber)]):
                    loop=[hawse(r*.29*m.cos(m.tau*k/16),r*.157*m.sin(m.tau*k/16),.024+.014*n) for k in range(16)]
                    face(side(loop),col)
            if a[10].y<L*.81:
                line((s*a[10].x,a[10].y,a[10].z-.11),(s*b[10].x,b[10].y,b[10].z-.11),.081,rubber)
            if a[10].y>L*.4:
                rail([(s*p.x,p.y,p.z) for p in (a[11],b[11])],.5)
        def cross(p):return V((-p.x,p.y,p.z))
        face([a[0],cross(a[0]),cross(b[0]),b[0]],oxide)
        if large and a[13].y<-L*.62-.01:
            # Open stern slipway drops to the boot top, bounded by steel cheeks.
            face([ramp(a,-1),ramp(a,1),ramp(b,1),ramp(b,-1)],steel)
            for sign in sides:
                def lip(row):return V((sign*1.85,row[13].y,row[13].z))
                def rail_edge(row):return V((sign*row[13].x,row[13].y,row[13].z))
                face([lip(a),rail_edge(a),rail_edge(b),lip(b)][::sign],deck)
                face([lip(a),lip(b),ramp(b,sign),ramp(a,sign)][::sign],oxide)
                if (lip(b)-ramp(b,sign)).length<.001:
                    face([lip(a),lip(b),ramp(a,sign)][::sign],oxide)
        else:
            face([cross(a[13]),a[13],b[13],cross(b[13])],deck)
    for row,sgn in [(rows[0],1),(rows[-1],-1)]:
        for j in range(11):
            p,q=row[j],row[j+1]
            if large and sgn==1 and j>=7:
                for s in sides:
                    face([(s*p.x,p.y,p.z),(s*q.x,q.y,q.z),(s*1.85,q.y,q.z),(s*1.85,p.y,p.z)][::s],colors[j])
            else:face([cross(p),p,q,cross(q)][::sgn],colors[j])
    # Single shaft with a tapered skeg, boss, curved blades and rudder.
    y=-.909*L
    z=-.67*T
    rod((0,y+L*.19,z),(0,y,z),.115*T,steel,12,.072*T)
    section='Propeller'
    pivots[section]=(0,y,z)
    rod((0,y+.05,z),(0,y-.14*T,z),.086*T,bronze,12,.04*T)
    for i in range(4):
        def blade(a,r):
            ang=m.tau*i/4+a
            return (T*r*m.cos(ang),y+(.015-.15*a)*T,z+T*r*m.sin(ang))
        face([blade(a,r) for a,r in [(0,.052),(-.08,.19),(.06,.266),(.32,.29),(.57,.27),(.70,.20),(.62,.128),(.37,.052)]],bronze)
    section='Shell'
    box(0,y-.244*T,z+.089*T,.061*T,.157*T,.676*T,oxide)
    upright(0,y-.244*T,z,.66*T,.047*T,steel)
    rod((0,-L*.61,-T*.76),(0,-L*.83,-T*.67),.16*T,oxide,10,.10*T)

# Type is integral geometry conforming to the local plating. Tall white
# registration letters are intended to remain readable across moving waves.
def lettering(s,text,y,z,h,projection,c):
    font=bpy.data.curves.new("Registration",type='FONT')
    font.body=text
    font.align_x='CENTER'
    font.resolution_u=3
    obj=bpy.data.objects.new('Registration',font)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.update()
    mesh=obj.to_mesh()
    low=min(v.co.y for v in mesh.vertices)
    scale=h/(max(v.co.y for v in mesh.vertices)-low)
    points=[projection(y+s*scale*v.co.x,z+scale*(v.co.y-low)) for v in mesh.vertices]
    # Font tessellation can leave collinear edges inside numeric glyphs.
    mesh.calc_loop_triangles()
    for poly in mesh.loop_triangles:
        a,b,d=[V(points[k]) for k in poly.vertices]
        if (b-a).cross(d-a).length_squared>1e-16:
            face([tuple(a),tuple(b),tuple(d)],c)
    obj.to_mesh_clear()
    bpy.data.objects.remove(obj,do_unlink=True)
    bpy.data.curves.remove(font)


def rectangle(y,z,w,l,b):
    u=w/2
    v=l/2
    return [V((x,y+k,z)) for x,k in [(-u+b,-v),(u-b,-v),(u,-v+b),(u,v-b),(u-b,v),(-u+b,v),(-u,v-b),(-u,-v+b)]]

def cabin(y,z,w,l,h,tint):
    r=.18
    prism(rectangle(y,z,w,l,r),rectangle(y,z+h,w,l,r),tint)
    prism(rectangle(y,z+h-.18,w+.32,l+.32,r),rectangle(y,z+h+.035,w+.32,l+.32,r),galv)
    prism(rectangle(y,z+h+.03,w+.27,l+.27,r),rectangle(y,z+h+.115,w+.27,l+.27,r),deck)
    for s in sides:
        gap=(l-2.3)/max(1,int((l-2)/1.32))
        for j in range(int((l-2)/1.32)):
            p=y+l*.5-.77-j*gap
            box(s*(w*.5+.015),p,z+h*.58,.047,.72,.72,cream)
            box(s*(w*.5+.047),p,z+h*.58,.036,.61,.61,glazing[j%4])
            box(s*(w*.5+.093),p,z+h*.58+.37,.13,.83,.056,offwhite)
        t=y-l*.5+.86
        box(s*(w*.5+.028),t,z+1.03,.09,.94,1.96,edge)
        box(s*(w*.5+.082),t,z+1.03,.032,.83,1.88,tint)
        box(s*(w*.5+.11),t,z+1.54,.034,.55,.55,glazing[1])
        box(s*(w*.5+.145),t-.23,z+1.08,.091,.177,.055,steel)
        for k in range(3):box(s*(w*.5+.12),t+.4,z+.38+k*.62,.042,.095,.18,galv)
        for k in range(4):box(s*(w*.5+.11),t,z+.44+k*.087,.035,.46,.039,steel)
    for dy in sides:
        for x in [-.29*w,0,.29*w]:
            box(x,y+dy*(l/2+.04),z+h*.6,.83,.09,.64,edge)
            box(x,y+dy*(l/2+.1),z+h*.6,.73,.032,.53,glazing[0])

def bridge(y,z,w,l,hat):
    # Shaded bridge glazing raked outboard with corner panes.
    r=min(l,w)*.23
    a=rectangle(y,z,w-.39,l-.4,r)
    b=rectangle(y,z+.91,w-.39,l-.4,r)
    d=rectangle(y+.06,z+2.15,w,l,r)
    skin(a,b,offwhite)
    face(a[::-1],cream)
    for i in range(8):
        p,q=b[i-1],b[i]
        P,Q=d[i-1],d[i]
        count=max(1,round((q-p).length/1.04))
        for j in range(count):
            left,right=j/count,(j+1)/count
            lower=p.lerp(q,left)
            upper=P.lerp(Q,left)
            face([lower,p.lerp(q,right),P.lerp(Q,right),upper],
                 [linear(glazing[0])*.82,linear(glazing[0])*.82,glazing[(i+j)%4],glazing[(i+j)%4]],mat="Glass")
            rod(lower,upper,.078,offwhite,5)
            if i==5:
                s=lower.lerp(p.lerp(q,right),.25)
                t=upper.lerp(P.lerp(Q,right),.59)
                line(s+V((0,.026,0)),t+V((0,.026,0)),.019,rubber)
        rod(p,q,.084,edge,5)
        rod(P,Q,.091,edge,5)
        # A shadowed strip wraps the lower sill, with a narrow paint reveal.
        pp,qq=p-Z*.13,q-Z*.13
        rod(pp,qq,.063,hat,5)
    for k,color in enumerate([edge,hat,hat,deck]):
        lo=z+2.15+.10*k
        size=.94 if k<3 else .77
        prism(rectangle(y+.06,lo,w+size,l+size,r+.1),rectangle(y+.06,lo+.1,w+size,l+size,r+.1),color)
    for s in sides:
        box(s*w/2,y+.58,z+2.63,.30,.62,.28,edge)
        upright(s*(w/2+.05),y+.68,z+2.76,.235,.125,'248f74' if s>0 else 'bc3020')
        # Large roof floodlight, side ladder, high aerial.
        upright(s*(w*.34),y,z+2.49,1.4,.072,galv,6)
        upright(s*(w*.34),y,z+3.89,2.75,.026,edge,5)
        lamp(s*w*.31,y+l*.41,z+2.53,1)
        lamp(s*w*.31,y-l*.41,z+2.53,-1)
    return z+2.55

def lamp(x,y,z,s):
    upright(x,y,z,.4,.058,steel)
    box(x,y,z+.41,.46,.36,.32,steel)
    box(x,y+.19*s,z+.41,.403,.048,.264,'ffdfa6')

def vent(x,y,z,s,h=1.5):
    upright(x,y,z,h,.17,galv,8)
    rod((x,y,z+h-.13),(x,y+s*.55,z+h-.13),.18,offwhite,9,.295)
    rod((x,y+s*.55,z+h-.13),(x,y+s*.56,z+h-.13),.252,edge,9)

def ladder(x,y,z,h,c=galv):
    for s in sides:line((x+s*.28,y,z),(x+s*.28,y,z+h+.25),.039,c)
    for j in range(int(h/.32)):
        k=z+.23+j*.32
        line((x-.28,y,k),(x+.28,y,k),.031,c)

def capsule(x,y,z):
    rod((x,y-.92,z),(x,y+.92,z),.41,offwhite,12)
    for s in sides:
        rod((x,y+s*.92,z),(x,y+s*1.05,z),.41,cream,10,.21)
        rod((x,y+s*.52,z),(x,y+s*.62,z),.436,steel,12)
        box(x,y+s*.57,z-.37,.87,.13,.22,steel)

def mast(y,z,h,rig):
    global section
    section='Rig'
    upright(0,y,z,h,.182,offwhite,8,.081)
    for s in sides:
        rod((s*.84,y-.72,z),(0,y,z+h*.69),.092,cream,6)
        line((s*1.45,y,z),(0,y,z+h*.86))
        rod((0,y,z+h*.71),(s*1.93,y,z+h*.71),.073,offwhite)
        line((0,y,z+h*.58),(s*1.74,y,z+h*.71),.038,offwhite)
        upright(s*1.51,y,z+h*.71,.95,.037,galv,5)
        upright(s*1.81,y,z+h*.71,.23,.087,orange,6)
        line((s*.84,y-.7,z+.05),(s*.84,y-.13,z+.05),.066,steel)
    for t in [.33,.52]:
        zt=z+h*t
        box(0,y+.35,zt,1.28,1.23,.11,cream)
        upright(0,y+.75,zt,.31,.221,galv)
        box(0,y+.75,zt+.42,2.45 if t<.4 else 1.84,.21,.27,offwhite)
    upright(0,y,z+h-.06,.33,.104,orange)
    upright(0,y,z+h+.27,1.25,.024,galv)
    for target in rig:wire((0,y,z+h*.87),target,.51)
    # Creased signal flag on its own halyard.
    a=V((-1.56,y,z+.71*h))
    line(a,a-Z*2,.018,cream)
    for j in range(5):
        def flagpoint(i,d):
            return a+V((-.14*i+.08*m.sin(1.8*i),-.25*i,-.32-.055*i-.65*d))
        for u,v in [(0,.38),(.38,.58),(.58,1)]:
            face([flagpoint(i,d) for i,d in [(j,u),(j+1,u),(j+1,v),(j,v)]],offwhite if u==.38 or j==1 else 'be3425')

def fore():
    global section
    section='Forecastle'
    y=.716*L
    z=D*1.265
    for s in sides:
        fairlead(s*B*.585,y-.48,z-.18)
        box(s*B*.32,y,z+.205,.75,1.72,.46,steel)
        rod((s*.19,y,z+.69),(s*(B*.39),y,z+.69),.24,rubber,10)
        for j in [.18,.31,.4]:
            rod((s*(B*j),y,z+.69),(s*(B*j+.12),y,z+.69),.53 if j<.4 else .32,galv,10)
        line((s*B*.21,y,z+.9),(s*B*.16,L*.91,D*1.6),.078,rubber)
    rod((0,L*.89,D*1.46),(0,L*.91,D*1.7+2.8),.081,cream,8,.042)
    wire((0,L*.91,D*1.7+2.65),(0,L*.76,D*1.38),.04)
    for j in range(3):
        box(0,L*.576,D*1.125+.05+j*.222,2.48-j*.06,1.72-j*.06,.228,deck if j<2 else galv)

def superstructure():
    global section
    section='Accommodation'
    if large:
        cabin(5.15,D,9.35,13.3,2.65,offwhite)
        cabin(6,D+2.73,7.66,9.35,2.52,offwhite)
        belly=D+5.35
        y=7.32
        roof=bridge(y,belly,9.55,5.6,paint)
        for s in sides:
            box(s*4.47,6.81,belly-.1,1.78,6.71,.22,offwhite)
            rail([(s*4.8,4.05,belly),(s*5.3,4.05,belly),(s*5.3,9.65,belly),(s*4.53,10.09,belly)])
            for dy in [4.18,8.4]:
                rod((s*3.91,dy,D+2.82),(s*5.08,dy,belly-.12),.103,offwhite,5)
            ring(s*4.79,1,D+1.48,.41,orange)
            capsule(s*4.19,.25,D+3.27)
            vent(s*2.71,3.13,belly,-1)
            vent(s*3.23,3.13,belly,-1,1.24)
            rail([(s*4.78,1.19,D+2.76),(s*4.78,11.87,D+2.76),(s*3.88,11.87,D+2.76)])
            for dz in range(3):
                box(s*3.81,2.52,D+3.51+.22*dz,.092,1.76,.11,edge)
        ladder(-3.53,-1.66,D,2.87)
        ladder(2.89,1.16,D+2.8,2.51)
        # Paired tapered and raked integrated exhaust casings.
        for s in sides:
            x=s*2.09
            for z0,z1,col in [(0,.61,offwhite),(.61,.79,paint),(.79,.85,cream),(.85,1,edge)]:
                def shape(t):return [v+V((x,0,0)) for v in rectangle(2.85-.84*t,belly+3.78*t,1.56-.62*t,2.16-.45*t,.26)]
                prism(shape(z0),shape(z1),col)
            upright(x,2,belly+3.76,.39,.34,rubber)
        mast(7.3,roof,6.72,[(s*4.42,-22,D+8.62) for s in sides]+[(0,L*.91,D*1.7+2.65)])
    else:
        cabin(1.79,D,5.36,7.08,2.37,offwhite)
        belly=D+2.46
        y=2.58
        roof=bridge(y,belly,5.21,3.25,orange)
        for s in sides:
            ring(s*2.82,-.72,D+1.53,.367,orange)
            rail([(s*2.78,-1.81,belly),(s*2.78,1.28,belly)])
            vent(s*2.19,-.18,belly,1,.82)
            if s<0:capsule(-1.48,-.63,belly+.53)
        ladder(1.89,-1.87,D,2.52)
        upright(.38,-.67,belly,2.83,.415,cream)
        upright(.38,-.67,belly+1.41,.67,.431,paint)
        upright(.38,-.67,belly+2.71,.49,.424,edge)
        upright(.38,-.67,belly+3.14,.46,.22,rubber)
        mast(y,roof,4.55,[(0,L*.91,D*1.7+2.65)])

def trawler():
    global section
    section='Gantry'
    top=D+8.59
    box(0,-22,top-.33,9.7,1.48,.72,gold)
    box(0,-22,top,9.81,1.57,.10,cream)
    box(0,-22,top-.75,9.63,1.53,.12,steel)
    rail([(-4.75,-21.3,top),(-4.75,-22.7,top),(4.75,-22.7,top),(4.75,-21.3,top)])
    for s in sides:
        x=4.32*s
        for y in [-24.64,-17.3]:
            a=V((x,y,D))
            b=V((x,-22,top-.65))
            rod(a,b,.61,gold,4,.5)
            rod(a,a.lerp(b,.21),.64,steel,4)
            rod(a.lerp(b,.53),a.lerp(b,.57),.622,edge,4)
            rod(a.lerp(b,.60),a.lerp(b,.64),.609,edge,4)
        rod((x,-23.39,D+3.9),(x,-19.57,D+3.9),.19,cream,6)
        lamp(x,-22.4,top,-1)
        lamp(x,-21.5,top,1)
        rod((s*4.33,-22,top-2.6),(s*2.84,-22,top-.61),.23,gold)
        rod((s*1.22,-22,top-1.29),(s*2.44,-22,top-1.29),.44,steel,12)
        for k in (1.25,2.41):
            box(s*k,-22,top-1.12,.18,.92,1.31,gold)
        wire((s*1.8,-22,top-.95),(s*2.24,-7.4,D+2.31),.42,.065)
        wire((s*1.8,-22.42,top-1.39),(s*1.62,-26.52,.72),.15,.055)
    ladder(-4.41,-22.1,D,8.68)
    for x in [-4.69,-4.13]:
        line((x,-22.1,D+1.2),(-4.32,-24.25,D+1.2),.052,galv)
    section='NetDeck'
    for i in range(24):
        k=(i-11.5)*.265
        length=9.48 if abs(k)<1.85 else 17.5
        box(k,-7.25-length/2,D+.083,.248,length,.18,rand.choice([timber,'8e6550','9d7457','9f755c']))
    box(0,-13.7,D+.27,4.79,3.74,.21,steel)
    box(0,-13.7,D+.4,4.55,3.53,.13,deck)
    for s in sides:
        rod((s*1.85,-26.64,D+.32),(s*1.85,-15,D+.22),.167,gold)
        box(s*3.46,-25.9,D+.51,1.85,1.59,1.07,paint)
        fairlead(s*3.48,-25.87,D+1.04)
        rail([(s*5.36,-3,D+.81),(s*5.36,-14.2,D+.81),(s*4.92,-18.6,D+.81)],.49)
        spool(s*2.16,-6.57,D+1.79,3.45,1.59,'185c58')
        spool(s*2.46,-3.07,D+.79,1.65,.68,steel)
        for j in range(4):
            box(s*4.44,-9.64-j*1.43,D+.46,1.54,1.37,.94,'456263')
            box(s*4.44,-9.64-j*1.43,D+.92,1.62,1.42,.11,galv)
            for k in range(2):
                ball(s*4.44+k*.49,-9.64-j*1.43,D+1.23,.31,orange if j%2 else gold)
    rod((-2.1,-26.6,.58),(2.1,-26.6,.58),.35,galv,16)
    for i in range(15):
        # Crossbars follow the slope of the slipway.
        t=(i+1)/16
        box(0,-26.65+9.91*t,.52+3.42*t,3.69,.14,.085,galv)

def longliner():
    global section
    section='Hauler'
    x=-1.78
    y=-4.07
    pivots[section]=(x,y,D+1.53)
    section='LineDeck'
    upright(x,y,D,1.37,.56,steel,12,.42)
    upright(x,y,D+1.31,.21,.56,edge,12)
    section='Hauler'
    upright(x,y,D+1.55,.19,.55,orange,12)
    p=V((x,y,D+1.72))
    q=V((x,-3.46,D+3.6))
    r=V((x,-7.35,D+5.28))
    t=V((-.76,-10.4,D+3.1))
    for a,b,e in [(p,q,.51),(q,r,.38),(r,t,.295)]:
        rod(a,b,e,orange,4,e*.72)
        rod(a-V((e,0,0)),a+V((e,0,0)),e*.61,steel,10)
        rod(a-V((e+.04,0,0)),a+V((e+.04,0,0)),e*.3,cream,10)
    for a,b in [(p.lerp(q,.26),q.lerp(r,.46)),(q.lerp(r,.64),r.lerp(t,.57))]:
        rod(a,b,.077,galv,8)
        rod(a,a.lerp(b,.7),.114,edge,8)
    line(q+Z*.23,r+Z*.26,.046)
    rod(t-V((.23,0,0)),t+V((.23,0,0)),.236,steel,10)
    line(t,t-Z*1.42,.034)
    upright(t.x,t.y,t.z-1.45,.21,.142,gold)
    section='LineDeck'
    spool(1.54,-4.01,D+1.01,1.87,.91,'456053')
    # Bait tubs paired with coiled line. Each top has a rolled steel lip.
    for i in range(4):
        for j in range(2):
            x=1.03+1.06*j
            y=-6.14-i*1.19
            upright(x,y,D,.81,.377,'436784',12,.491)
            upright(x,y,D+.78,.091,.518,galv,12)
            upright(x,y,D+.87,.024,.443,edge,12)
            for k in range(3):
                upright(x,y,D+.887+k*.018,.018,.39-k*.087,cream if k%2==0 else timber,12)
    box(-1.23,-7.68,D+.29,2.14,3.82,.59,timber)
    for i in range(7):box(-1.23,-9.31+i*.548,D+.64,2.21,.523,.16,cream)
    for s in sides:
        fairlead(s*1.46,-11.79,D+.08)
        rail([(s*3.49,-4,D+.8),(s*3.26,-9.5,D+.81),(s*2.68,-11.9,D+.96),(s*1.43,-13.56,D+1.32),(0,-13.98,D+1.46)],.55)
        for j in range(7):
            ball(s*2.98,-4.89-j*.61,D+.86,.296,gold if j%3==0 else orange)
    upright(0,-13.35,D+.18,3.27,.131,offwhite,8,.061)
    upright(0,-13.35,D+3.45,.24,.087,orange)
    wire((0,-13.35,D+3.45),(0,2.58,D+9.22),.39,.022)
    for s in sides:
        wire((0,-13.35,D+3.45),(s*2.44,-11.33,D+1.14),.14)

def outfitting():
    global section
    section='Markings'
    for s in sides:
        lettering(s,'N-247' if large else 'F-36',0,D*.632,D*.264,
                  lambda y,z:(s*(B+.012),y,z),offwhite)
        lettering(s,'VARDA' if large else 'EIDER',7.34 if large else 2.58,
                  D+(5.55 if large else 2.62),.52 if large else .42,
                  lambda y,z:(s*(4.595 if large else 2.426),y,z),edge)
        for u in [-.38,-.24,.23,.35]:
            x=B*(1 if u<.23 else .995)
            r=.66 if large else .417
            ring(s*(x+.14),u*L,D-r,r,rubber)
            for d in sides:line((s*(x+.14),u*L+d*.49*r,D-.26*r),(s*(x-.036),u*L+d*.87*r,D+.82),.041,cream)

def write(name):
    mats={}
    tri=0
    for (section,mname),(verts,faces,colors,smoothing) in parts.items():
        if mname not in mats:
            mat=bpy.data.materials.new(name+' '+mname)
            mats[mname]=mat
            mat.use_nodes=True
            bsdf=mat.node_tree.nodes.get('Principled BSDF')
            bsdf.inputs['Roughness'].default_value=.19 if mname=='Glass' else .65
            bsdf.inputs['Metallic'].default_value=.26 if mname=='Glass' else .085
            node=mat.node_tree.nodes.new('ShaderNodeVertexColor')
            node.layer_name='Finish'
            mat.node_tree.links.new(node.outputs[0],bsdf.inputs['Base Color'])
        mesh=bpy.data.meshes.new(name+'_'+section+'_'+mname)
        origin=V(pivots.get(section,(0,0,0)))
        mesh.from_pydata([V(p)-origin for p in verts],[],faces,shade_flat=False)
        mesh.polygons.foreach_set("use_smooth",smoothing)
        attr=mesh.color_attributes.new(name="Finish",type="FLOAT_COLOR",domain="CORNER")
        attr.data.foreach_set('color',colors)
        mesh.materials.append(mats[mname])
        if mesh.validate():print('Corrected duplicate faces',mesh.name)
        tri+=len(mesh.loops)-len(mesh.polygons)*2
        obj=bpy.data.objects.new(mesh.name,mesh)
        bpy.context.collection.objects.link(obj)
        obj.location=origin
        obj.select_set(True)
        bpy.context.view_layer.objects.active=obj
    print(name,'triangles',tri,flush=True)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=1.08,island_margin=.0006,scale_to_bounds=True)
    bpy.ops.object.mode_set(mode='OBJECT')
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(out/(name+'.blend')))
    bpy.ops.export_scene.gltf(filepath=str(out/(name+'.glb')), export_format="GLB",
                              export_yup=True,export_vertex_color="MATERIAL",export_animations=False)
    if '--preview' in sys.argv:preview(name)

def preview(name):
    scene=bpy.context.scene
    scene.render.engine='BLENDER_WORKBENCH'
    scene.render.resolution_x=1180
    scene.render.resolution_y=774
    scene.display.shading.light='STUDIO'
    scene.display.shading.color_type='VERTEX'
    scene.display.shading.show_cavity=True
    scene.display.shading.cavity_type='BOTH'
    scene.display.render_aa='5'
    bpy.ops.object.camera_add()
    camera=bpy.context.object
    scene.camera=camera
    camera.data.type='ORTHO'
    camera.data.ortho_scale=2.4*L
    for angle,position in [('fore',(46,32,16)),('aft',(-33,-40,26)),('stern',(20,-46,15))]:
        camera.location=position
        camera.rotation_euler=(V((0,0,D+1.43))-V(position)).to_track_quat('-Z','Y').to_euler()
        scene.render.filepath='/tmp/'+name+'-'+angle+'.png'
        bpy.ops.render.render(write_still=True)

for large in [True,False]:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    pivots={}
    signatures=set()
    parts=defaultdict(lambda:({},[],[],[]))
    rand=Random(812)
    if large:
        L,B,D,T=27,5.7,3.92,4.85
        paint,trim,deck='b43528','efbc61','55706a'
    else:
        L,B,D,T=14,3.6,1.94,2.89
        paint,trim,deck='167478','f7e3bf','637583'
    hull()
    fore()
    superstructure()
    if large:trawler()
    else:longliner()
    outfitting()
    write('varda' if large else 'eider')
