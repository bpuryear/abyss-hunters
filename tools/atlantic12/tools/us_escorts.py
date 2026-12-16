"""Build both late eighties fleet escorts. blender -b -t 1 -P us_escorts.py"""
import bpy, random, sys
from pathlib import Path
from math import *
from mathutils import Vector as V
out=Path(__file__).resolve().parent.parent/'models'
steel='899ba2'; ash='a2b1b6'; pale='bac8cc'; shade='627782'; deck='43535e'; black='222e37'; ink='112432'; glass='224457'; white='e4e6dd'; gold='f0b353'; orange='d65732'; red='8a433b'; rust='866351'
sides=(-1,1)
def add(p,c):
    i=len(v); v.extend(p); f.append(tuple(range(i,len(v))))
    colors.extend(([int(c[j:j+2],16)/255 for j in (0,2,4)]+[1.])*len(p))
def join(a,b,c):
    for i in range(len(a)):
        add([a[i-1],a[i],b[i],b[i-1]],c if isinstance(c,str) else c[i])
def loft(r,c,top=None):
    add(r[0][::-1],c);add(r[-1],top or c)
    for a,b in zip(r,r[1:]):join(a,b,c)
def ring(x,y,z,w,l,k=0):
    a=w/2;b=l/2
    return [(x+i,y+j,z) for i,j in ([(a,-b+k),(a,b-k),(a-k,b),(-a+k,b),(-a,b-k),(-a,-b+k),(-a+k,-b),(a-k,-b)] if k else [(a,-b),(a,b),(-a,b),(-a,-b)])]
def box(x,y,z,w,l,h,c=ash,k=0,top=None,dy=0,t=1):
    loft([ring(x,y,z,w,l,k),ring(x,y+dy,z+h,w*t,l*t,k*t)],c,top)
def rod(a,b,r,c=shade,n=5,t=1):
    d=(V(b)-V(a)).normalized();i=d.orthogonal().normalized()*r;j=d.cross(i)
    u=[i*cos(q*tau/n)+j*sin(q*tau/n) for q in range(n)]
    loft([[V(a)+e for e in u],[V(b)+e*t for e in u]],c)
def post(x,y,z,r,h,c=shade,n=8,t=1):rod((x,y,z),(x,y,z+h),r,c,n,t)
def oval(x,y,z,a,b,h,c=white,n=10):
    loft([[(x+a*cos(i*tau/n)*cos(j),y+b*sin(i*tau/n)*cos(j),z+h*sin(j)) for i in range(n)] for j in (-1.41,-.84,-.32,.32,.84,1.41)],c)
def rail(a,b,h=.93):
    a,b=V(a),V(b);d=b-a;m=ceil(d.length/2.9)
    for i in range(m+1):
        p=a+d*i/m;rod(p,p+V((0,0,h)),.045,ash,3)
    for z in [h*.5,h]:
        u=V((0,0,z));rod(a+u,b+u,.038,pale,3)
def stripe(x,y,z,a,b,w,c):
    d=V((a-x,b-y,0));u=V((-d.y,d.x,0)).normalized()*w*.5;p=V((x,y,z))
    add([p-u,p+d-u,p+d+u,p+u],c)
def circle(x,y,z,r,w,c):
    for i in range(36):
        add([(x+a*cos(t*tau/36),y+a*sin(t*tau/36),z) for t,a in [(i,r),(i,r+w),(i+1,r+w),(i+1,r)]],c)
def hull():
    # sheer, flare, tumblehome at the transom, raked stem
    frames=[(-1,.74,.59,.28),(-.95,.81,.69,.41),(-.85,.9,.8,.62),(-.7,.966,.91,.81),(-.5,1,.984,.96),(-.2,1,1,1),(.14,1,1,1),(.32,.99,.967,.96),(.48,.94,.883,.88),(.61,.855,.77,.765),(.72,.73,.617,.64),(.81,.592,.456,.48),(.89,.415,.284,.31),(.95,.222,.131,.19),(1,.009,.006,.08)]
    last=None
    for u,w,m,d in frames:
        y=u*L;hz=Z+max(0,(u-.38)/.62)**1.55*2.65
        rake=5.6*max(0,u)**3
        aft=max(-u,0)**12
        q=[(w*B,y,hz),(w*B-.015,y-rake*.033,hz-.27),(m*B,y-rake,.66),(m*B*.996,y-rake-.08,.34),(m*B*.973,y-rake-.32,-.45),(m*B*.942,y-rake-.45,-.8),(m*B*.835,y-rake-.65,-D*d*.78),(m*B*.61,y-rake-.74,-D*d*.94),(m*B*.31,y-rake-.78,-D*d)]
        q=[(x,yy+aft*max(-z,0)*.45,z) for x,yy,z in q]
        q+= [(-x,y,z) for x,y,z in q[::-1]]
        if last:
            cs=[pale,steel,'546973',black,'283237','a75545',red,'773837']
            join(last,q,[deck]+cs+['633335']+cs[::-1])
            for s in sides:
                p0=last[0];p1=q[0]
                if u>-.6:rail((s*p0[0],*p0[1:]),(s*p1[0],*p1[1:]))
                else:rod((s*p0[0],*p0[1:]),(s*p1[0],*p1[1:]),.12,pale)
                def side(a,b,off=.025):
                    def edge(r):return V(r[1]).lerp(V(r[2]),b)
                    x,y,z=edge(last).lerp(edge(q),a)
                    return (s*(x+off),y,z)
                def mark(a,b,w,h,c,off=.025):
                    r=[side(i,j,off) for i,j in [(a,b),(a,b+h),(a+w,b+h),(a+w,b)]]
                    add(r[::s],c)
                for i in range(4):
                    a=random.uniform(.05,.93)
                    mark(a,.02,.028,.065,deck)
                    mark(a,.085,.014,random.uniform(.08,.42),random.choice(['7c8b8e','819096','827f79']))
                if u==.81:
                    if P:
                        for dx,dy,offset,c in [(-.039,.041,.066,ink),(0,0,.1,white)]:
                            for poly in [[(-.177,.144),(-.177,.252),(.177,.252),(.177,.144)],[(.053,.252),(-.134,.749),(-.009,.749),(.177,.252)]]:
                                add([side(.5+(i+dx)*s,j+dy,offset) for i,j in poly],c)
                    num='' if P else '963'
                    for j,ch in enumerate(num):
                        glyph={'9':['111','101','111','001','111'],'6':['111','100','111','101','111'],'3':['111','001','111','001','111']}[ch]
                        for row,line in enumerate(glyph):
                            for col,val in enumerate(line):
                                if val=='1':
                                    a=.5+s*((j-(len(num)-1)/2)*4+col-1)*.067-.032
                                    mark(a-.018*s,.25+row*.087,.064,.087,black,.052)
                                    mark(a,.224+row*.087,.064,.087,white,.077)
        else:add(q[::-1],steel)
        last=q
    add(q,steel)
    # Fair the forefoot into the bulb using swept elliptical sections.
    loft([[(B*w*cos(i*tau/16),u*L+l*sin(i*tau/16),z) for i in range(16)] for w,u,l,z in [(.32,.845,6.5,-D+1.02),(.34,.819,7.99,-D+1.83),(.32,.794,8.98,-1.02),(.225,.779,9.36,.26)]],red)
    oval(0,.845*L,-D+1.3,B*.39,7.3,2.52,'443d40',14)
    for s in ([0] if P else sides):
        x=s*3.6
        rod((x,-L*.66,-3),(x,-L*.88,-4.25),.34,red,8)
        for i in range(5):
            a=tau*i/5;rod((x,-L*.87,-4.2),(x+1.75*cos(a),-L*.87-.38,-4.2+1.75*sin(a)),.48,'987951',6,.52)
        box(x+.8*P,-L*.93,-5.6,.47,3.6,5.3,red,.14,dy=.5)
def house(a,b,z,w,h,vent=True):
    box(0,(a+b)/2,z,w,b-a,h-.13,steel,.44,deck)
    box(0,(a+b)/2,z+h-.23,w+.27,b-a+.27,.23,pale,.55,deck)
    for s in sides:
        x=s*w/2
        for i in range(int((b-a)/4)):
            y=a+2.1+i*4
            if i%4==1 and vent:
                box(x,y,z+.78,.2,2.92,1.58,deck)
                for j in range(5):box(x+s*.12,y,z+.85+j*.31,.1,2.8,.085,ash)
            elif i%3==0:
                box(x,y,z+.15,.19,1.1,2.12,shade)
                box(x+s*.1,y,z+.24,.1,.93,1.94,ash)
                box(x+s*.15,y,z+1.29,.07,.45,.41,glass)
                rod((x+s*.13,y+.98,z+1.32),(x+s*.13,y+.98,z+1.53),.4,orange)
            else:
                for j in [-1,0,1]:box(x,y+j,z+1.59,.16,.55,.45,glass)
        if h>5:
            rod((x,a+.4,z+2.91),(x,b-.4,z+2.91),.104,ash,4)
            for y in range(round(a)+3,round(b)-2,7):
                box(x,y,z+3.5,.25,3,1.42,shade)
                for i in range(4):box(x+s*.16,y,z+3.67+i*.31,.09,3,.12,steel)
def bridge(y,z,w):
    box(0,y,z,w,6.5,1.23,ash,.98)
    box(0,y,z+1.23,w+.12,6.62,1.18,glass,1.04,dy=.27)
    for i in range(-5,6):
        x=i*(w-2)/10
        rod((x,y+3.34,z+1.2),(x,y+3.62,z+2.44),.081,pale,4)
        box(x,y+3.34,z+1.95,.65,.15,.24,'376073',dy=.05)
    for s in sides:
        for i in range(-2,3):box(s*(w/2+.062),y+i,z+1.23,.15,.13,1.2,pale,dy=.26)
        x=s*(w/2+1)
        box(x,y,z,2.5,5,.22,ash,.3,deck)
        box(x,y+2.3,z,2.43,.28,1.3,steel)
        box(x+s*1.07,y,z,.24,4.8,1.13,steel)
        post(x,y,z,.28,1.75,shade)
        post(x,y,z+1.74,.35,.32,orange if s<0 else '42b997')
    box(0,y+.22,z+2.41,w+.7,7.42,.28,pale,1.3,deck)
    rail((-w/2+1,y+3.68,z+2.68),(w/2-1,y+3.68,z+2.68))
    post(0,y+1,z+2.68,1.18,1.8,steel,12)
    oval(0,y+1,z+4.45,1.27,1.27,1.24)
def stack(x,y,z,h,w):
    box(x,y,z,w,6,h-1.4,ash,.74,dy=-2.1,t=.88)
    box(x,y-2.1,z+h-1.4,w*.9,5.46,1.4,black,.64,dy=-.3)
    for s in sides:
        post(x+s*w*.21,y-2.6,z+h-.4,w*.19,.88,ink)
        for i in range(6):
            box(x+s*w*(.49-i*.005),y-.73-i*.12,z+1.85+i*.41,.22,3.65,.24,deck)
        rod((x+s*w*.43,y+2.51,z),(x+s*w*.395,y+.43,z+h+.37),.157,shade)
def mast(y,z,h,w):
    def node(i,j,t):return (i*w*(1-.83*t),y+j*w*.63*(1-.83*t)-2*t,z+h*t)
    for i in sides:
        for j in sides:
            rod(node(i,j,0),node(i,j,1),.2,shade,6,.55)
            for k in range(6):
                a=k/6;b=a+1/6
                rod(node(i,j,a),node(j,-i,b),.086,steel,4)
                rod(node(i,j,a),node(j,-i,a),.076,ash,4)
    for t,d in [(.31,5.6),(.58,7.3),(.78,4)]:
        yy=y-t*2;zz=z+h*t
        box(0,yy,zz,d*2,1.2,.24,shade)
        for s in sides:
            rod((s*w*.51,yy,zz-2),(s*d,yy,zz),.091,shade)
            post(s*(d-.2),yy,zz,.071,2.61,pale,4)
            rod((s*d,yy,zz),node(s,1,1),.031,black,3)
            if t==.58:oval(s*d*.76,yy,zz+.49,.47,.47,.57,white,7)
    yy=y-2;zz=z+h
    box(0,yy,zz,3.7,3,.38,steel,.62,deck)
    post(0,yy,zz,.51,1.61)
    box(0,yy,zz+1.4,6.7,.44,2.18,deck)
    for i in range(-6,7):box(i*.49,yy,zz+1.38,.084,.62,2.22,ash)
    for j in [0,1,2]:box(0,yy,zz+1.38+j*1.06,6.8,.65,.09,steel)
    post(0,yy-1.2,zz,.12,6,pale,5,.46)
def boat(x,y,z):
    for i in sides:
        a=y+2.37*i
        rod((x*.83,a,z),(x*.83,a,z+3.9),.17,ash)
        rod((x*.83,a,z+3.9),(x,a,z+4.17),.14,pale)
        rod((x,a,z+4.17),(x,a,z+1.31),.042,black)
    box(x,y,z+.62,1.73,6,.81,'515958',.72,black,t=1.24)
    box(x,y,z+1.43,2.24,7.58,.16,orange,.91)
    box(x,y-.17,z+1.59,1.99,6.93,.14,deck,.85)
    box(x,y+.55,z+1.72,1.41,2.88,.91,pale,.27)
    box(x,y+.55,z+2.19,1.45,2.92,.38,glass,.27)
def crown(y,z,s,h):
    post(0,y,z,2*s,.62,shade,12)
    box(0,y,z+.62,4*s,4.86*s,2.78*s,ash,.8*s,t=.72)
    rod((0,y,h+z),(0,y+copysign(s*6.8,y),h+z+.85),.25*s,steel,7,.64)
def detail():
    if P:
        house(-41,26,Z,11.2,5.92)
        house(26,30,Z,9,3)
        bridge(23,Z+5.92,10.78)
        mast(14,Z+5.92,16.3,2.38)
        stack(0,-1,Z+5.92,7.7,4.54)
        crown(-14,Z+5.92,.81,1.86)
        box(0,-28,Z+5.92,4.67,6,1.62,ash,.5,deck)
        post(0,-28,Z+7.54,.77,2.3)
        oval(0,-28,Z+10,.91,.91,1.64)
        post(0,45,Z+.48,2.32,1.97,steel,12)
        box(0,45,Z+2.44,2.45,2,2,shade,.24)
        box(0,45,Z+4.4,1.44,4.88,.7,ash)
        boat(6.04,6,Z+.3)
        a=-41
    else:
        house(2,41,Z,13,3)
        house(7,36,Z+3,12.48,5.77)
        house(17,34,Z+8.77,10.47,2.76)
        bridge(30,Z+11.53,11.66)
        mast(21,Z+11.53,15.2,2.65)
        stack(2.11,12,Z+8.77,10,5.84)
        house(-29,-6,Z,13.52,6.47)
        house(-24,-9,Z+6.47,11.8,3)
        stack(-2.04,-13,Z+9.47,9.4,5.64)
        mast(-21,Z+9.47,12,2.19)
        for s in sides:boat(6.47*s,-1,Z)
        crown(57,Z+.59,1,2)
        crown(-66,Z,1,2)
        box(0,45,Z+.46,5.54,6,3.73,steel,.37,deck)
        for i in range(4):box(i*1.25-1.87,48,Z+1,.94,.25,2.7,shade)
        a=-29
    for s in sides:
        x=s*(2.55 if P else 3.1)
        box(x,a,Z,4.87,.27,5.34,ink)
        box(x,a-.15,Z,4.49,.14,4.93,shade)
        for i in range(12):box(x,a-.24,Z+.28+i*.39,4.48,.11,.06,steel)
        for y in ([-34,-22,17] if P else [-19,-10,13,28]):
            x=s*(B-1.08)
            box(x,y,Z+.14,1.62,4.78,.58,shade)
            for i in range(4):
                yy=y-1.7+i*1.13
                rod((x-.84,yy,Z+1.11),(x+.84,yy,Z+1.11),.45,pale,8)
                rod((x-.12,yy,Z+1.11),(x+.12,yy,Z+1.11),.47,shade,8)
        for y in [L*.83,L*.89]:
            post(1.88*s,y,Z+1.3,.38,1.72,black)
            post(1.88*s,y,Z+3,.52,.17,steel)
        rod((1.88*s,L*.83,Z+2.52),(.7*s,L*.96,Z+2.86),.127,black)
    y=a-(14 if P else 17)
    box(0,y,Z,10.69 if P else 13.5,21,.055,'374956')
    circle(0,y,Z+.08,4.8,.19,white)
    for s in sides:
        stripe(s*4.97,a-.4,Z+.09,s*4.97,y-9,.15,white)
        stripe(s*1.41,y-2,Z+.09,s*1.41,y+2,.34,gold)
        stripe(s*1.13,a-.4,Z+.09,s*1.13,y+5,.21,gold)
    stripe(-1.41,y,Z+.09,1.41,y,.31,gold)
    stripe(0,y-5,Z+.09,0,y-10,.21,white)
    rail((-B*.7,-L,Z),(B*.7,-L,Z))
    if not P:
        for s in sides:rail((s*6,-L,Z),(s*7.74,-50,Z))
def ladder(x,y,z,h):
    for s in sides:
        rod((x,y+s*.36,z),(x,y+s*.36,z+h+.7),.054,steel,4)
    for j in range(1,round(h/.33)+1):
        rod((x,y-.36,z+.33*j),(x,y+.36,z+.33*j),.047,pale,4)
def fittings():
    # Steel safety nets, folded and horizontal
    for s in sides:
        for u,w,d,b in [(-1,.74,-.95,.81),(-.95,.81,-.85,.9),(-.85,.9,-.7,.966)]:
            for i in range(2):
                rod((s*(B*w+.05+i*.69),u*L,Z),(s*(B*b+.05+i*.69),d*L,Z),.064,steel,4)
            for i in range(8):
                x=B*(w+(b-w)*i/8);y=L*(u+(d-u)*i/8)
                rod((s*x,y,Z-.18),(s*(x+.77),y,Z),.04,pale,3)
        # Forecastle anchor pockets
        x=B*.44
        rod((s*(x-.56),L*.868,Z+.48),(s*(x+.24),L*.868,Z+.48),.71,shade,8)
        rod((s*x,L*.868,Z+.48),(s*(x+.31),L*.868,Z+.48),.57,ink,8)
        rod((s*(x+.27),L*.868,Z+.48),(s*(x+.63),L*.862,Z-.52),.16,steel,6)
        rod((s*(x+.94),L*.853,Z-.48),(s*(x+.33),L*.873,Z-.48),.19,shade,5)
        # Service runs on either side of hangar
        x=5.8 if P else 6.97
        a=-41 if P else -29
        rod((x*s,a+.5,Z+.36),(x*s,a+19,Z+.36),.098,ash,5)
        for y in (a+1,a+13):
            ladder(x*s,y,Z,5.92 if P else 6.47)
            rod((s*(x+.36),y+1,Z+3.72),(s*(x+.36),y+3.1,Z+3.72),.42,steel,8)
            box(s*(x+.26),y+2,Z+3.11,1.23,2.39,.18,ash)
        # Low bollards and mooring plates
        for y in (-L*.92,-L*.795):
            x=s*B*(.76 if P else .73)
            box(x,y,Z,.65,1.96,.17,steel)
            for j in sides:
                post(x,y+.47*j,Z+.14,.21,.46,black,6)
                post(x,y+.47*j,Z+.6,.29,.1,deck,6)
        if P:
            z=Z+5.92
            rail((5.57*s,-40,z),(5.57*s,19,z))
            rail((s*4,26,Z+3),(s*4,29.4,Z+3))
            rod((s*4.8,-36,z),(s*4.8,-35,z+6.6),.084,shade,5,.42)
            rod((s*4.8,-35,z+6.6),(s*4.8,-31,z),.035,shade,3)
            for y in (-24,-6,11):
                box(3.71*s,y,z,1.47,3.55,1.1,steel,.22,shade)
                for i in [-1,0,1]:box(3.71*s,y+i,z+1.1,1.1,.7,.22,ash)
            rod((s*4.6,13.38,z+5.072),(s*2.99,-5.4,z+9.88),.041,black,3)
            rod((s*2.99,-5.4,z+9.88),(s*4,-26,z-.03),.034,black,3)
        else:
            for x,y,b,h in [(6.81,-28,-7,6.47),(5.81,-23,-10,9.47),(6.21,8,35,8.77),(6.42,36,40,3)]:
                rail((x*s,y,Z+h),(x*s,b,Z+h))
            rod((s*5.74,-22.16,Z+16.43),(s*5.7,20,Z+20.35),.049,black,3)
            rod((s*4.04,-22.16,Z+16.43),(s*4.14,20,Z+20.35),.049,black,3)
            post(s*4.84,37.8,Z+3,1.3,.42,steel)
            oval(s*4.84,37.8,Z+4.1,.86,.86,1.24)
            post(s*4.54,-26.17,Z+6.47,.86,1.87,steel)
            oval(s*4.54,-26.17,Z+8.38,.78,.78,1.17)
            box(s*4.11,-2,Z,1.88,7.78,2.61,steel,.26,deck)
            box(s*4.11,-2,Z+2.61,1.52,6.86,.35,shade,.23)
            for i in range(4):post(s*4.11,-4.28+i*1.54,Z+2.96,.44,.69,ash)
    if P:
        post(0,-5.4,Z+5.92,.28,7.21,shade)
        rod((-3,-5.4,Z+12.44),(3,-5.4,Z+12.44),.12,ash)
        for x in [-3,0,3]:post(x,-5.4,Z+12.44,.085,4.58,deck,5,.46)
        rail((-5,-40.69,Z+5.92),(5,-40.69,Z+5.92))
        for y in [-36,7]:
            box(0,y,Z+5.92,4.33,3.48,.52,steel,.43,shade)
            for i in range(5):box(0,y+i*.6-1.2,Z+6.44,3.57,.37,.12,ash)
    else:
        box(0,-1.8,Z,4.42,10,3.41,steel,.68,deck)
        post(0,-2,Z+3.41,1.11,1.49,ash)
        oval(0,-2,Z+5.64,1.1,1.1,1.4)
        box(0,-57,Z,4.33,4.08,.32,shade,.6)
        circle(0,-57,Z+.34,1.72,.14,white)
    # Streaming ensign
    x=-B*.67
    post(x,-L+.27,Z,.084,4.44,ash,5,.63)
    def flag(i,j):return (x+i*.56,-L+.27-i*.19+.31*sin(i*1.62),Z+4.31-j*.113-i*.094)
    for j in range(13):
        for i in range(4):
            r=[flag(i,j),flag(i+1,j),flag(i+1,j+1),flag(i,j+1)]
            c='30486a' if j<7 and i<2 else (white if j%2 else 'b53930')
            add(r,c);add(r[::-1],c)

def save(smooth=()):
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(v,[],f);mesh.update()
    for i in smooth:mesh.polygons[i].use_smooth=True
    paint=mesh.color_attributes.new(name='Paint',type='BYTE_COLOR',domain='CORNER')
    paint.data.foreach_set('color_srgb',colors)
    uv=mesh.uv_layers.new(name='Tile 4m')
    for face in mesh.polygons:
        k=max(range(3),key=lambda i:abs(face.normal[i]))
        for j in face.loop_indices:
            p=v[mesh.loops[j].vertex_index]
            uv.data[j].uv=[p[i]/4 for i in range(3) if k!=i]
    ob=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(ob)
    mat=bpy.data.materials.new('Haze gray');mat.use_nodes=True;mat.use_backface_culling=True
    tree=mat.node_tree;node=tree.nodes.new('ShaderNodeVertexColor');node.layer_name='Paint';node.location=(-480,280)
    bsdf=tree.nodes['Principled BSDF'];tree.links.new(node.outputs['Color'],bsdf.inputs['Base Color']);bsdf.inputs['Roughness'].default_value=.77
    mesh.materials.append(mat)
    bpy.context.view_layer.objects.active=ob
    for a in bpy.context.screen.areas:
        if a.type=='VIEW_3D':
            s=a.spaces.active;s.shading.color_type='VERTEX';s.overlay.show_overlays=False
            s.region_3d.view_distance=L*2.65;s.region_3d.view_rotation=V((1,.48,.36)).to_track_quat('Z','Y')
    print(name,len(mesh.loop_triangles))
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(out/(name+'.blend')),compress=True)
    bpy.ops.export_scene.gltf(filepath=str(out/(name+'.glb')),export_vertex_color='ACTIVE',export_animations=False)
    if '--review' in sys.argv:
        sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=9;sc.cycles.use_denoising=False
        sc.world=bpy.data.worlds.new('Sky');sc.world.color=(.75,.84,.93)
        bpy.ops.object.light_add(type='SUN',rotation=(.51,.52,.63));bpy.context.object.data.energy=2
        bpy.ops.object.camera_add(location=(185,88,76));cam=sc.camera=bpy.context.object;
        if "--aft" in sys.argv:cam.location=(-185,-119,53)
        cam.rotation_euler=(V((0,0,9))-cam.location).to_track_quat('-Z','Y').to_euler()
        cam.data.type='ORTHO';cam.data.ortho_scale=2*L
        sc.render.resolution_x=1100;sc.render.resolution_y=466;sc.render.filepath=str(out/(name+'.png'));bpy.ops.render.render(write_still=True)
if __name__=="__main__":
    out.mkdir(exist_ok=True)
    for P,name,L,B,D,Z in [(True,'perry',67.95,6.85,4.5,5.17),(False,'spruance',85.8,8.4,5.85,6.14)]:
        bpy.ops.wm.read_factory_settings(use_empty=True)
        v=[];f=[];colors=[];random.seed(1987)
        hull();detail();fittings();save()
