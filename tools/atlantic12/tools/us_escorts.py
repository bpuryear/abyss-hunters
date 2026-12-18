"""Build both late eighties fleet escorts. blender -b -t 1 -P us_escorts.py"""
import bpy, random, sys
from pathlib import Path
from math import *
from mathutils import Vector as V
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
import perry_mast, spruance_mast
from batteries import mk45, mk75, phalanx
from batteries.rig import export_rig, place
out=Path(sys.argv[sys.argv.index('--')+1]) if '--' in sys.argv else Path(__file__).resolve().parent.parent/'models'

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
def circle(x,y,z,r,w,c,n=36):
    for i in range(n):
        add([(x+a*cos(t*tau/n),y+a*sin(t*tau/n),z) for t,a in [(i,r),(i,r+w),(i+1,r+w),(i+1,r)]],c)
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
            cs=[pale,'797f83' if P else steel,'546973',black,'283237','a75545',red,'773837']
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
    if P:
        for s in sides:
            x=s*4.36
            post(x,y-1.65,z+2.69,.142,.61,shade)
            post(x,y-1.65,z+3.3,.061,4.32,steel,5,.43)
            post(x,y-1.65,z+7.62,.062,.17,white,5)
            for j in sides:
                def leg(i,k,t):
                    w=1.34-.61*t
                    return (i*w,y+k*w,z+2.68+t*4.62)
                rod(leg(s,j,0),leg(s,j,1),.102,steel,5)
                for t in (0,.5):
                    rod(leg(s,j,t),leg(j,-s,t+.5),.061,shade,4)
                    rod(leg(s,j,t),leg(j,-s,t),.071,ash,4)
        post(0,y,z+7.27,1.44,.21,steel,12)
        post(0,y,z+7.48,.94,.44,deck,12)
        oval(0,y,z+8.91,1.24,1.24,1.32,white,14)
    else:
        # Shallow plating and paired conduit runs under the bridge glazing.
        box(0,y+3.28,z+.14,4.85,.16,.94,steel,.075)
        for side in sides:
            for level in (.32,.58):
                rod((side*2.44,y+3.305,z+level),(side*4.75,y+3.305,z+level),.045,shade)
        # Slender bridge-roof antennae below the forward radome.
        for s in sides:
            post(2.38*s,y+1.75,z+2.69,.34,.63,ash,7,.5)
            post(2.38*s,y+1.75,z+3.32,.095,2.12,pale,5,.41)

def stack(x,y,z,h,w):
    # Squat square trunk with twin gas turbine uptakes and smaller auxiliaries.
    box(x,y,z,w,6,h,ash,.52,dy=-.32,t=.97)
    box(x,y-.32,z+h-.11,w,6,.23,shade,.55,black)
    for sign in sides:
        for dy,r in ((-.98,1.15),(1.17,.81)):
            xx=x+sign*1.37
            post(xx,y+dy-.32,z+h,r,1.48,black,14)
            post(xx,y+dy-.32,z+h+1.34,r+.048,.15,deck,14)
            post(xx,y+dy-.32,z+h+1.48,r-.092,.016,ink,14)
        for i in range(5):
            box(x+sign*w*.49,y-.12,z+.78+i*.36,.19,3.65,.19,deck)
        rod((x+sign*w*.43,y+2.51,z),(x+sign*w*.42,y+2.19,z+h+.37),.131,shade)

# Shared with the tender generators in tools/eras.
def mast(y,z,h,w):
    def node(i,j,t):return (i*w*(1-.83*t),y+j*w*.63*(1-.83*t)-2*t,z+h*t)
    for i in sides:
        for j in sides:
            if P:
                rod(node(i,j,0),node(i,j,1),.2,shade,6,.55)
            else:
                rod(node(i,j,0),node(i,j,.5),.22,steel,6,.8)
                rod(node(i,j,.5),node(i,j,.78),.176,black,6,.83)
            for k in range(6 if P else 5):
                a=k/6;b=a+1/6
                rod(node(i,j,a),node(j,-i,min(b,1 if P else .78)),.086,black if not P and k>=3 else steel,4)
                rod(node(i,j,a),node(j,-i,a),.076,ash,4)
    for t,d in [(.31,5.6),(.58,7.3),(.78,4)]:
        yy=y-t*2;zz=z+h*t
        box(0,yy,zz,d*2,1.2,.24,shade)
        for s in sides:
            rod((s*w*.51,yy,zz-2),(s*d,yy,zz),.091,shade)
            post(s*(d-.2),yy,zz,.071,2.61,pale,4)
            rod((s*d,yy,zz),node(s,1,1) if P else (0,y-1.56,z+h),.031,black,3)
            if t==.58:
                oval(s*d*.76,yy,zz+.49,.47,.47,.57,white,7)
                if not P:
                    for k in (1.17,2.62):
                        post(s*(d-k),yy,zz+.24,.14,.31,shade,6)
                        post(s*(d-k),yy,zz+.55,.057,2.13-k*.28,pale,5,.43)
            elif t==.31 and not P:
                post(s*(d-1),yy,zz+.24,.29,.22,shade)
                oval(s*(d-1),yy,zz+.83,.41,.41,.48,white,10)
    if not P:
        # Black upper yards and a pole top. The two masts carry different caps.
        y0=y-1.56
        z0=z+h*.78
        post(0,y0,z0,.39,h*.22+3.15,black,10,.66)
        box(0,y0,z+h,11.2,1.54,.31,black)
        for side in sides:
            rod((0,y0,z+h-2.48),(side*4.9,y0,z+h),.16,black)
            post(side*5.46,y0,z+h,.113,3.18,shade)
            for j in range(1,7):
                post(side*.76*j,y0,z+h+.3,.046,.94,black,4)
            rod((0,y0,z+h+1.19),(side*4.54,y0,z+h+1.19),.056,black,4)
        post(0,y0,z+h+2.29,1.06,.21,black,10)
        if y<0:
            oval(0,y0,z+h+3.51,.77,.77,.86,shade,12)
        else:
            post(0,y0,z+h+3,.14,3.3,pale,6,.44)
            box(0,y0,z+h+4.32,2.51,.25,.19,shade)
        return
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
def train():
    limits.append(len(v))


def elevate(point):
    limits.append(len(v))
    pivots.append(point)


def mount(*args):
    place(sys.modules[__name__],*args)


def scanner(x,y,z,turns,draw):
    # Keep moving vertices contiguous after the last deck mount.
    start=len(v)
    draw()
    scanners.append(dict(base=[x,z,-y],turns=turns,start=start,end=len(v)))


def batteries():
    if P:
        mount(mk75,0,-14,Z+6.09,0,-1,[(0,0,0),(2,-22,7),(4,-22,7),
              (7,14,12),(9,14,12),(12,0,0)])
        mount(phalanx,0,-36,Z+6.07,0,-1,[(0,0,0),(1,0,0),(3,33,5),(4,33,5),
              (6,-15,8),(8,-15,8),(11,0,0),(12,0,0)])
    else:
        mount(mk45,0,52,Z+.79,0,1,[(0,0,0),(3,14,6),(5,14,6),
              (8,-18,10),(9,-18,10),(12,0,0)])
        mount(mk45,0,-71,Z,0,-1,[(0,0,0),(1,0,0),(4,-17,10),(6,-17,10),
              (9,12,5),(12,0,0)])
        mount(phalanx,3.9,28.9,Z+14.37,1,0,[(0,0,0),(1,0,0),(3,27,6),
              (5,27,6),(7,-22,3),(8,-22,3),(11,0,0),(12,0,0)])
        mount(phalanx,-4.55,-15.94,Z+9.62,-1,0,[(0,0,0),(2,0,0),(4,18,7),
              (5,18,7),(8,-32,4),(10,-32,4),(12,0,0)])


def gallery(x,y,z):
    box(x,y,z,3.94,3.86,.15,steel,.47,deck)
    for s in sides:
        rail((x-1.53,y+s*1.79,z+.15),(x+1.53,y+s*1.79,z+.15),.76)
    for k in (-1,1):
        box(x+k*1.34,y,z+.145,.39,1.36,.063,shade,.085)
        for i in range(5):
            box(x+k*1.34,y-.49+.245*i,z+.206,.31,.073,.018,ash)


def perry_house(z):
    # The long sides in Duncan and Sides have large uninterrupted planes.
    # Group the intakes near the stack and leave the boat on the port side.
    box(0,-7.5,z,11.2,67,5.76,'81888b',.44,deck)
    box(0,-7.5,z+5.66,11.29,67.08,.17,shade,.48)
    box(0,-7.5,z+5.82,11.47,67.27,.10,ash,.55,deck)
    for s in sides:
        x=s*5.63
        for y in (-25.15,-22.98,-20.81):
            box(x,y,z+3.07,.17,1.88,1.97,ink,.047)
            for j in range(6):
                box(x+s*.086,y,z+3.15+j*.322,.091,1.79,.062,shade)
        for y,w,h in ((-37.65,1.22,4.51),(-35.8,.92,4.51),(-27.32,1.17,3.74),
                      (-18.64,.85,3.89),(-17.8,.56,1.8),(-11.5,.55,4.32),(4.5,.83,3.78)):
            box(x,y,z+h,.09,w,.53,deck,.037)
            box(x+s*.055,y,z+h+.04,.05,w-.12,.40,ink)
        for y in (-31.8,-14.65,10.34,18.4):
            box(x,y,z+.16,.15,1.10,1.99,shade,.07)
            box(x+s*.08,y,z+.23,.11,.96,1.84,steel,.05)
            for h in (.51,1.64):
                box(x+s*.14,y-.46,z+h,.063,.16,.11,ash)
            box(x+s*.14,y+.29,z+1.21,.06,.21,.055,deck)
        # Deck-edge piping, scuppers and a small orange lifebuoy.
        rod((x,-39.8,z+2.52),(x,-28,z+2.52),.074,ash,5)
        for y in (-32.7,-18,9.42,20.75):
            rod((x,y,z+.18),(x,y,z+5.78),.092,shade,5)
            for h in (.54,2.54,5.3):
                post(x,y,z+h,.115,.088,ash,5)
        def buoy(t):
            return (x+s*.147,12.9+.36*cos(t),z+1.64+.36*sin(t))
        for i in range(16):
            rod(buoy(tau*i/16),buoy(tau*(i+1)/16),.081,
                pale if i%4==0 else 'b44529',4)
        # A third lifeline beside the 76 mm station.
        rod((s*5.57,-20,z+.24),(s*5.57,-8,z+.24),.028,steel,4)

    # Recess and low service platform below the port davits.
    box(-5.65,6,z+.35,.137,7.71,3.74,deck)
    box(-6.05,6,z+.23,1.12,8.23,.19,shade,.18,steel)
    rail((-6.53,2.14,z+.42),(-6.53,9.86,z+.42),.78)


def perry_exhaust(z):
    # Compact uptake set abaft the 76 mm mount on the hangar roof.
    box(0,-24,z,5.77,5.45,2.41,ash,1.03,dy=-.22,t=.95)
    box(0,-24.22,z+2.41,5.63,5.31,.39,black,.95,ink)
    for s in sides:
        post(1.22*s,-24.24,z+2.8,.97,.27,shade,16)
        post(1.22*s,-24.24,z+3.07,.86,.022,ink,16)
        for i in range(6):
            box(2.86*s,-24.1,z+.51+i*.237,.12,2.94,.131,deck)
        rod((s*2.23,-22.04,z),(s*2.22,-22.23,z+3.05),.095,pale,6)
    ladder(2.93,-23.67,z,2.84)


def perry_launcher(y,z):
    # Early single-arm silhouette on the round forecastle plinth.
    post(0,y,z-.32,2.57,.68,steel,24)
    post(0,y,z+.36,2.49,1.24,ash,24,.96)
    post(0,y,z+1.6,2.46,.14,shade,24)
    post(0,y,z+1.74,1.68,.16,steel,16)
    box(0,y,z+1.9,2.46,2.36,1.57,steel,.24,deck,.16,.74)
    rod((-.97,y,z+3.35),(.97,y,z+3.35),.68,ash,14)
    for s in sides:
        rod((.97*s,y,z+3.35),(1.08*s,y,z+3.35),.51,shade,12)
        rod((1.08*s,y,z+3.35),(1.13*s,y,z+3.35),.37,pale,12)
    box(0,y,z+3.78,.87,4.71,.44,ash,.14,deck)
    for s in sides:
        box(.27*s,y,z+4.2,.14,4.86,.13,pale)
    for i in range(12):
        a=tau*i/12
        post(2.48*cos(a),y+2.48*sin(a),z+.45,.056,1.02,shade,5)


def asroc(y,z):
    # Twin banks of four rectangular covers on a common turntable.
    post(0,y,z-.34,2.24,.79,steel,18)
    post(0,y,z+.45,2.32,.22,shade,18)
    box(0,y,z+.67,4.62,3.15,1.37,steel,.35)
    for s in sides:
        for i in (0,1):
            x=s*(.74+1.29*i)
            for j in (0,1):
                h=z+1.31+1.09*j
                box(x,y,h,1.25,5.35,1.06,ash,.053)
                for t in sides:
                    box(x,y+2.69*t,h+.05,1.15,.09,.96,shade)
                    box(x,y+2.74*t,h+.12,.977,.07,.82,steel)
                    box(x,y+2.79*t,h+.18,.34,.055,.068,shade)
                    box(x+.35*s,y+2.79*t,h+.83,.128,.055,.105,pale)
        for off in (-1.8,1.8):
            box(s*2.65,y+off,z+1.32,.068,.136,2.12,shade)
        rod((s*2.51,y,z+2.34),(s*2.85,y,z+2.34),.63,shade,12)
        rod((s*2.85,y,z+2.34),(s*2.91,y,z+2.34),.48,pale,12)


def deck_marks():
    # Forward replenishment grid, following the sheer instead of floating.
    def high(y):
        a,b=.61*L,.72*L
        def rise(u):return 2.65*((u-.38)/.62)**1.55
        return Z+rise(.61)+(rise(.72)-rise(.61))*(y-a)/(b-a)+.043
    for y in (55.5,59.54):
        add([(x,t,high(t)) for x,t in [(-3,y),(3,y),(3,y+.14),(-3,y+.14)]],white)
    for x in (-3,-1.04,.9,2.86):
        add([(u,y,high(y)) for u,y in [(x,55.64),(x+.14,55.64),(x+.14,59.54),(x,59.54)]],white)


def detail():
    if P:
        perry_house(Z)
        house(26,30,Z,9,3)
        bridge(23,Z+5.92,10.78)
        perry_mast.static(sys.modules[__name__])
        # Thin deck boundary visible aboard Samuel Eliot Morison in July 1987.
        circle(0,-14,Z+5.933,4.86,.073,'984e46',72)
        post(0,-14,Z+5.92,1.12,.17,black,24)
        perry_exhaust(Z+5.92)
        gallery(0,-36,Z+5.92)
        perry_launcher(45,Z+.76)
        for x in (-3.58,3.58):
            box(x,-14,Z+5.92,1.27,2.11,.09,shade,.14)
            box(x,-14,Z+6.01,1.18,1.98,.05,steel,.14)
            for y in (-14.64,-13.36):
                box(x+.49,y,Z+6.05,.25,.14,.08,pale)
                box(x-.41,y,Z+6.05,.16,.09,.06,deck)
        boat(-6.04,6,Z+.3)
        a=-41
    else:
        house(2,41,Z,13,3)
        house(7,36,Z+3,12.48,5.77)
        house(17,34,Z+8.77,10.47,2.76)
        bridge(30,Z+11.53,11.66)
        stack(2.11,12,Z+8.77,5.61,6.44)
        house(-29,-6,Z,13.52,6.47)
        house(-24,-9,Z+6.47,11.8,3)
        stack(-1.64,-21.11,Z+9.47,4.47,6.2)
        spruance_mast.static(sys.modules[__name__])
        for s in sides:boat(6.47*s,-1,Z)
        # A level circular bed over the sloped forecastle.
        post(0,52,Z+.38,1.69,.41,steel,24)
        gallery(3.9,28.9,Z+14.22)
        gallery(-4.55,-15.94,Z+9.47)
        # Braced extension over the port hangar edge below the aft mount.
        box(-5.86,-15.94,Z+9.27,1.57,3.36,.19,steel,.23,deck)
        for y in (-17.17,-14.71):
            rod((-5.82,y,Z+8.36),(-6.53,y,Z+9.31),.108,shade)
        asroc(44,Z+.5)
        deck_marks()
        a=-29
    for s in sides:
        x=s*(2.55 if P else 3.1)
        box(x,a,Z,4.87,.27,5.34,ink)
        box(x,a-.15,Z,4.49,.14,4.93,shade)
        for i in range(12):box(x,a-.24,Z+.28+i*.39,4.48,.11,.06,steel)
        for y in ([-33,16] if P else [-19,-10,13,28]):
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
            for y in (-28,-6,14):
                box(3.71*s,y,z,1.47,3.55,1.1,steel,.22,shade)
                for i in [-1,0,1]:box(3.71*s,y+i,z+1.1,1.1,.7,.22,ash)
            rod((s*4.6,7.38,z+5.792),(s*2.99,-5.4,z+9.88),.041,black,3)
            rod((s*2.99,-5.4,z+9.88),(s*4,-26,z-.03),.034,black,3)
        else:
            if s==1:
                rail((5.81,-23,Z+9.47),(5.81,-10,Z+9.47))
            else:
                rail((-5.81,-23,Z+9.47),(-5.81,-18.04,Z+9.47))
                rail((-5.81,-13.84,Z+9.47),(-5.81,-10,Z+9.47))
            for x,y,b,h in [(6.81,-28,-7,6.47),(6.21,8,35,8.77),(6.42,36,40,3)]:
                rail((x*s,y,Z+h),(x*s,b,Z+h))
            rod((s*5.74,-12.63,Z+18.58),(s*5.7,19.84,Z+20.47),.049,black,3)
            rod((s*4.04,-12.63,Z+18.58),(s*4.14,19.84,Z+20.47),.049,black,3)
            post(s*4.84,37.8,Z+3,1.3,.42,steel)
            oval(s*4.84,37.8,Z+4.1,.86,.86,1.24)
            if s>0:
                post(s*4.54,-26.17,Z+6.47,.86,1.87,steel)
                oval(s*4.54,-26.17,Z+8.38,.78,.78,1.17)
            box(s*4.11,-2,Z,1.88,7.78,2.61,steel,.26,deck)
            box(s*4.11,-2,Z+2.61,1.52,6.86,.35,shade,.23)
            for i in range(4):post(s*4.11,-4.28+i*1.54,Z+2.96,.44,.69,ash)
    if P:
        post(0,-5.4,Z+5.92,.19,7.21,shade)
        rod((-3,-5.4,Z+12.44),(3,-5.4,Z+12.44),.12,ash)
        for x in [-3,0,3]:post(x,-5.4,Z+12.44,.085,4.58,deck,5,.46)
        rail((-5,-40.69,Z+5.92),(5,-40.69,Z+5.92))
        box(0,-30,Z+5.92,4.33,3.48,.52,steel,.43,shade)
        for i in range(5):box(0,-31.2+i*.6,Z+6.44,3.57,.37,.12,ash)
    else:
        box(0,-1.8,Z,4.42,10,3.41,steel,.68,deck)
        post(0,-2,Z+3.41,1.11,1.49,ash)
        oval(0,-2,Z+5.64,1.1,1.1,1.4)
        box(0,-57,Z,4.33,4.08,.32,shade,.6)
        circle(0,-57,Z+.34,1.72,.14,white)
        # Low twin clusters with dark caps on the after Sea Sparrow platform.
        post(0,-57,Z+.32,1.44,.42,steel,18)
        post(0,-57,Z+.74,1.28,.19,deck,18)
        box(0,-57,Z+.93,1.47,2.03,1.34,ash,.16)
        for sign in sides:
            rod((0,-57,Z+1.91),(sign*1.87,-57,Z+1.91),.34,shade,10)
            for x in (.98,1.62):
                for h in (1.28,1.95):
                    box(sign*x,-57,Z+h,.61,4.05,.64,steel,.043)
                    box(sign*x,-59.05,Z+h+.03,.55,.07,.57,deck,.05)
                    for y in (-58.32,-55.68):
                        box(sign*x,y,Z+h-.016,.64,.084,.67,ash,.04)
    # Streaming ensign
    x=-B*.67
    post(x,-L+.27,Z,.084,4.44,ash,5,.63)
    def flag(i,j):return (x+i*.56,-L+.27-i*.19+.31*sin(i*1.62),Z+4.31-j*.113-i*.094)
    for j in range(13):
        for i in range(4):
            r=[flag(i,j),flag(i+1,j),flag(i+1,j+1),flag(i,j+1)]
            c='30486a' if j<7 and i<2 else (white if j%2 else 'b53930')
            add(r,c);add(r[::-1],c)

def save():
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(v,[],f);mesh.update()
    paint=mesh.color_attributes.new(name='Paint',type='BYTE_COLOR',domain='CORNER')
    paint.data.foreach_set('color_srgb',colors)
    uv=mesh.uv_layers.new(name='Tile 4m')
    for face in mesh.polygons:
        face.use_smooth=face.index in smooth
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
    ob.select_set(True)
    if mounts:
        export_rig(ob,limits,mounts,out,scanners)
    else:
        # The era yard shares this painter but exports ordinary static hulls.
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
        smooth=set()
        limits,pivots,mounts=[],[],[]
        scanners=[]
        hull();detail();fittings();batteries()
        (perry_mast if P else spruance_mast).moving(sys.modules[__name__],scanner)
        save()
