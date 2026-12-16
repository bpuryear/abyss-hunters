"""Nordkapp W320. Approximate 1987 study based on a sister-class view.
Dimensions provisional. Metres, bow +Y. Run in Blender with -- output_dir.
"""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *

haze='a2afb5'
sea='40565c'
cream='f4ebcf'
rescue='ef522b'
tar='17242b'

# A single-stroke alphabet, laid out in local horizontal and vertical metres.
letters={
    'K':['00 08','08 04 48','04 40'],
    'Y':['08 24 48','24 20'],
    'S':['47 38 18 07 05 14 34 43 41 30 10 01'],
    'T':['08 48','28 20'],
    'V':['08 20 48'],
    'A':['00 28 40','13 33'],
    'W':['08 10 24 30 48'],
    '3':['07 18 38 47 45 34 14','34 43 41 30 10 01'],
    '2':['07 18 38 47 45 00 40'],
    '0':['07 18 38 47 41 30 10 01 07'],
}
def paint(word,point,size,color):
    for i,ch in enumerate(word):
        for line in letters[ch]:
            pts=[V(((i-(len(word)-1)/2)*6.1+int(a)-2,int(b)-4)) for a,b in line.split()]
            for p,q in zip(pts,pts[1:]):
                d=(q-p).normalized()*.285
                u=V((-d.y,d.x))
                add([point(*(v*size)) for v in [p-d-u,q+d-u,q+d+u,p-d+u]],color)

def shell():
    begin('nordkapp',105)
    prev=None
    for y,b,m,h in [
        (-52.5,4.3,2.9,5.35),(-51.5,5.38,3.9,5.35),(-49,6.02,4.74,5.35),
        (-44,6.78,5.84,5.35),(-38,7.13,6.77,5.35),(-30,7.3,7.25,5.35),
        (-22,7.3,7.3,5.35),(-12,7.3,7.3,5.35),(0,7.3,7.3,5.35),
        (12,7.3,7.3,5.35),(21,7.3,7.3,5.35),(27,7.23,6.95,5.58),
        (32,6.94,6.26,5.92),(40,5.61,4.08,6.94),(44,4.46,2.9,7.54),
        (48,2.74,1.52,8.21),(51,1.12,.53,8.78),(52.5,.064,.046,9.13)]:
        rake=5.2*max(0,y/52.5)**5
        aft=max(0,-y/52.5)**9
        d=4.8-aft*3.3-rake*.36
        side=[(b,y,h),(b,y,h-.2),(m,y-rake,.55),(m*.993,y-rake,.25),
              (m*.98,y-rake,-.38),(m*.94,y-rake+aft,-d*.7),
              (m*.79,y-rake+2*aft,-d*.92),(m*.45,y-rake+3*aft,-d)]
        frame=side+[(-x,l,z) for x,l,z in side[::-1]]
        if prev:
            colors=[pale,haze,shade,tar,'9e4938',red,'723639']
            join(prev,frame,[sea]+colors+['693238']+colors[::-1])
            for s in sides:
                x,a,z=prev[0]
                if y<=-44 or -21<y<=-12 or 21<y:
                    rail((x*s,a,z),(b*s,y,h))
                if y>32:
                    rod((x*s,a,z+.07),(s*b,y,h+.07),.11,pale)
                def surface(i,j,e=.04):
                    X,Y,Z=V(prev[1]).lerp(V(frame[1]),i).lerp(V(prev[2]).lerp(V(frame[2]),i),j)
                    return (s*(X+e),Y,Z)
                def patch(u,v,w,l,c,e=.04):
                    add([surface(i,j,e) for i,j in [(u,v),(u,v+l),(u+w,v+l),(u+w,v)]][::s],c)
                for i in (.16,.71):
                    patch(i,.045,.058,.056,deck)
                    patch(i,.101,.019,random.uniform(.14,.27),'918e85')
                if y==40:
                    paint('W320',lambda u,v:surface(.54+s*u/8,.44-v/5.5,.32),.226,tar)
                if y==48:
                    patch(.42,.2,.35,.16,shade,.12)
                    patch(.46,.22,.27,.12,tar,.16)
                    patch(.49,.36,.044,.36,'9b7967',.15)
        else:add(frame[::-1],haze)
        prev=frame
    add(frame,haze)
    for s in sides:
        paint('KYSTVAKT',lambda u,v:(s*7.353,9.65+s*u,2.93+v),.405,tar)
    paint('W320',lambda u,v:(u,-52.54,3+v),.23,tar)

def forecastle():
    for s in sides:
        for y,z in [(27,5.54),(39,6.75),(44,7.45)]:
            x=s*(3.27 if y<44 else 2.5)
            box(x,y,z-.21,1.14,1.93,.53,steel,.16,shade)
            for j in (-.46,.46):
                post(x,y+j,z+.32,.25,.68,tar)
                post(x,y+j,z+1,.32,.11,steel)
        box(s*1.57,37,6.31,1.96,2.36,.57,shade,.19)
        post(s*1.57,37,6.88,.66,.33,steel,12)
        post(s*1.57,37,7.21,.45,.56,tar,12)
        post(s*1.57,37,7.77,.58,.14,pale,12)
        rod((s*1.57,38,6.82),(s*2.36,46,7.99),.11,black)
        p=(s*6.24,29,5.64)
        q=(0,31,5.86)
        for dz,c in [(.42,steel),(1.18,pale)]:
            rod(V(p)+V((0,0,dz)),V(q)+V((0,0,dz)),.08,c)
        face=[p,q,(0,31,7.04),(s*6.24,29,6.82)]
        add(face,haze)
        add(face[::-1],steel)
        for j in range(4):
            x=(j+.5)*1.5*s
            rod((x,29.88-.48*j,5.65),(x,30.76-.48*j,7-.05*j),.092,shade)
    box(0,33.9,5.97,3.82,3,.63,haze,.3,pale)
    for j in range(-2,3):box(j*.7,33.9,6.6,.097,2.75,.1,shade)
    post(0,50,8.46,.094,3.12,pale,6,.54)

def grating(x,y,z,s):
    box(x,y,z,.16,2.44,1.42,tar)
    for j in range(6):box(x+s*.12,y,z+.11+j*.22,.14,2.39,.095,steel)

def accommodation():
    # Dark recessed walks behind continuous outer side plates.
    box(0,8,5.35,10.94,28,2.67,steel,.57)
    box(0,8,8.02,14.57,28,.27,pale,.63,sea)
    box(0,8.1,8.29,12.22,26.8,3.1,haze,.78,sea)
    box(0,8.1,11.34,12.58,27.15,.2,pale,.9,deck)
    for s in sides:
        for y,l in [(-5,2),(2.8,1.6),(12.2,1.62),(20.75,2.5)]:
            box(s*7.12,y,6,.34,l,1.49,haze)
        for z,h in [(5.35,.65),(7.49,.64)]:
            box(s*7.12,8,z,.34,27.68,h,haze)
        for y in [-3,1,5,9,13.7,17.7]:
            box(s*5.48,y,5.46,.16,1,2.1,shade)
            box(s*5.57,y,5.61,.068,.82,1.83,ash)
            box(s*5.62,y,6.76,.046,.54,.46,glass)
            rod((s*6.91,y,5.98),(s*6.91,y+.67,7.54),.084,shade)
        rail((s*7, -4,8.29),(s*7,21,8.29))
        rail((s*6.1,-4,11.54),(s*6.1,12,11.54))
        for y in (-3,1,6):grating(s*6.14,y,9.32,s)
        for y in [9,11,14,16,18,19.5]:
            box(s*6.12,y,9.63,.092,.82,.74,pale)
            box(s*6.18,y,9.72,.046,.67,.56,glass)
        for y in [2.83,4.01,7.84]:
            rod((s*6.64,y,9.08),(s*6.64,y,10.68),.48,white,10)
            for z in [9.4,10.18]:post(s*6.64,y,z,.494,.099,shade,10)
        for j in range(3):
            box(s*(2+j*1.32),21.54,9.62,.83,.18,.62,glass)
        box(s*5.48,17.58,11.54,3.45,5.41,.23,ash,.44,sea)
        box(s*6.99,17.58,11.77,.32,4.95,1.03,haze)
        box(s*6.04,20.03,11.77,2.21,.26,1.03,haze)
        rail((s*5.38,15.03,11.77),(s*6.95,15.03,11.77))
        post(s*6.66,19.23,11.77,.22,1.51,shade)
        post(s*6.66,19.23,13.28,.26,.29,rescue if s<0 else '52c8a3')
    box(0,16.75,11.54,11,9.5,1.17,ash,1.51)
    box(0,16.75,12.71,11,9.5,1.31,'1b3948',1.51,dy=.46,t=1.045)
    box(0,17.21,14.02,12,10.37,.28,pale,1.76,sea)
    for i in range(-5,6):
        x=i*.78
        rod((x,21.51,12.68),(x*1.045,22.2,14.04),.066,pale,5)
        if i<5:box(x+.39,21.95,13.54,.62,.09,.19,'507883',dy=.1)
    rail((-4.2,22.25,14.3),(4.2,22.25,14.3))
    for s in sides:
        rail((5.81*s,14.1,14.3),(5.81*s,20.31,14.3))
        for y in range(14,21):
            rod((s*5.52,y,12.7),(s*5.78,y+.46,14.02),.072,pale)
        rod((s*4.76,20.78,12.7),(s*4.98,21.42,14.06),.081,pale)
        post(s*4.49,19.4,14.3,.33,1.37,steel)
        oval(s*4.49,19.4,15.71,.46,.46,.48)

def upperworks():
    box(0,-11.75,5.35,7.24,20.5,6.08,haze,.58)
    box(0,-11.75,11.43,13.46,20.86,.38,pale,.69,sea)
    box(0,-20,5.35,12.22,4.02,6.07,steel,.42)
    box(0,-22.05,7.5,6.93,.21,3.8,tar)
    for j in range(15):box(0,-22.21,7.59+.24*j,6.53,.18,.209,ash)
    box(0,-22.37,10.95,6.68,.21,.29,gold)
    for s in sides:
        rail((s*6.34,-21.5,11.81),(s*6.34,-2,11.81))
        for y in [-20,-16,-9,-5]:grating(s*(6.14 if y==-20 else 3.64),y,8.28,s)
        for y in [-17.5,-8]:
            rod((s*3.58,y,8.15),(s*6.32,y,11.44),.28,steel)
        for y in [-19,-10]:
            box(s*4.8,y,11.81,2.04,3.32,.67,steel,.21,deck)
            for j in range(5):box(s*4.8,y-1.18+j*.59,12.48,1.88,.17,.16,ash)
        for y in [-15,-11.5]:
            box(5.27*s,y,5.35,.7,.71,.81,shade)
        # Covered rescue launch suspended under lifting rails.
        for y in (-15.44,-10.4):
            box(5.58*s,y,10.49,3.54,.44,.56,gold)
            box(5.92*s,y,11.05,.61,.48,.48,shade)
            post(5.92*s,y,9.95,.101,.63,shade,6)
        with moving(('Port' if s<0 else 'Starboard')+' rescue launch',(5.7*s,-13,7),'tz',1.38,12,3 if s<0 else 0):
            x=5.92*s
            loft([ring(x,-13,6.16,1.26,6.25,.44),ring(x,-13,7.19,2.49,7.67,1.11)],rescue)
            box(x,-13,7.15,2.54,7.76,.19,black,1.14)
            box(x,-13,7.34,2.34,7.44,.53,orange,1,t=.81)
            box(x,-13,7.87,1.89,5.95,.54,glass,.72,t=.85)
            box(x,-13,8.41,1.71,5.19,.15,rescue,.69)
            for y in (-15.44,-10.4):
                post(x,y,8.48,.063,1.51,tar,4)
            for y in (-14.3,-13,-11.7):
                box(x,y,7.87,1.91,.14,.54,cream,t=.85)
    rail((-6,-22,11.81),(6,-22,11.81))
    box(0,-6.1,11.81,5.43,5.82,4.56,ash,.94,dy=-.62,t=.78)
    box(0,-6.72,16.37,4.31,4.63,1.38,tar,.75,dy=-.15)
    for s in sides:
        post(s*1.03,-7,17.74,.79,.42,black,12)
        post(s*1.03,-7,18.16,.64,.02,ink,12)
    def lattice(y,z,h,w,c):
        def corner(i,j,k):
            r=w*(1-.78*k/5)
            return (i*r,y+j*r-.96*k/5,z+k*h/5)
        for i in sides:
            for j in sides:
                rod(corner(i,j,0),corner(i,j,5),.157,c,6,.57)
                for k in range(5):
                    rod(corner(i,j,k),corner(j,-i,k+1),.077,c,4)
                    rod(corner(i,j,k),corner(j,-i,k),.063,c,4)
        for k,b in [(2,4.74),(4,3.32),(5,1.95)]:
            l=y-.96*k/5
            a=z+k*h/5
            box(0,l,a,b*2,1.03,.21,c)
            for s in sides:
                rod((0,l,a-1.57),(s*b,l,a),.087,c)
                post(s*b,l,a,.061,1.67,c,4)
        post(0,y-.96,z+h,.095,2.95,c)
    lattice(-3.21,11.81,12.36,1.49,tar)
    lattice(15.34,14.3,8.12,1.37,steel)
    box(0,6,11.54,5,7,2.41,ash,.52,deck)
    post(0,6,13.95,1.14,1.31,haze)
    oval(0,6,15.41,1.21,1.21,1.43,white,14)
    for s in sides:
        rod((s*.44,14.46,22.42),(s*5,-2.5,11.81),.035,deck,3)
        rod((s*.35,-4.15,24.17),(s*5,-20,12.45),.035,deck,3)

def landing():
    # Parked airframe and tyres cast soft contact shade into vertex paint.
    # Sample the same function across the deck and the white marking.
    def panel(x0,x1,y0,y1,z,color):
        quad=[(x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z)]
        add(quad,color)
        for j,(x,y,_) in enumerate(quad):
            def falloff(u,v):return exp(-u*u-v*v)
            belly=.39*falloff(x/1.97,(y+34.9)/3.35)
            main=.58*falloff((abs(x)-1.36)/.41,(y+36.78)/.54)
            nose=.56*falloff(x/.61,(y+32.86)/.52)
            for k in range(3):base.colors[4*(j-4)+k]*=1-belly-main-nose
    rim=ring(0,-34,7.5,14.59,24.61,.91)
    bottom=ring(0,-34,7.13,14.59,24.61,.91)
    add(bottom[::-1],haze)
    join(bottom,rim,haze)
    add([rim[i] for i in (1,2,3,4)],sea)
    add([rim[i] for i in (5,6,7,0)],sea)
    xs=[-7.295,-3.8,-2.6,-1.9,-1.36,-.95,-.52,0,.52,.95,1.36,1.9,2.6,3.8,7.295]
    ys=[-45.395,-40,-38,-37.4,-36.78,-36.28,-35.5,-35,-34.4,-33.4,-32.86,-32.35,-32,-30,-22.605]
    for a,b in zip(xs,xs[1:]):
        for c,d in zip(ys,ys[1:]):panel(a,b,c,d,7.5,sea)
    box(0,-31,5.35,10.38,18.6,1.78,shade,.74)
    for s in sides:
        for y in range(-45,-22,3):
            rod((s*6.01,y+.76,5.35),(s*6.98,y,7.16),.25,steel,5)
            rod((s*7.13,y,7.25),(s*7.92,y,7.61),.052,pale,4)
            post(s*6.94,y,7.5,.128,.12,'80d3b4')
        for x,z in [(7.92,7.61),(7.58,7.44)]:
            rod((s*x,-45,z),(s*x,-24,z),.048,ash,4)
        stripe(s*6.51,-45.42,7.516,s*6.51,-22.56,.14,cream)
        for y in [-50,-48]:
            post(s*3.81,y,5.35,.32,.81,black)
            post(s*3.81,y,6.16,.42,.13,ash)
        box(s*3.1,-43.2,5.35,2.58,3.74,1.78,steel,.41)
        for j in range(7):
            box(s*4.92,-46.94+j*.44,5.35+j*.25,1.02,.47,.14,pale)
    for y in (-45.42,-22.56):stripe(-6.58,y,7.516,6.58,y,.14,cream)
    circle(0,-35,7.53,5.65,.24,gold)
    for x in (-1.75,1.75):
        for c,d in zip(ys[2:12],ys[3:13]):panel(x-.27,x+.27,c,d,7.53,white)
    panel(-1.48,1.48,-35.265,-34.735,7.53,white)
    for y in (-44,-42,-28,-26,-24):stripe(0,y,7.53,0,y+1.15,.18,cream)
    post(0,-50.8,5.35,.085,5.34,pale)
    # Ensign streams diagonally to port.
    for e,(a,b,c,d,color) in enumerate( [(0,1,0,1,'bf302e'),(.27,.45,0,1,white),(0,1,.36,.64,white),
                             (.315,.405,0,1,'183756'),(0,1,.43,.57,'183756')]):
        for s in sides:
            shift=s*({'bf302e':0,white:.017,'183756':.033}[color]+e*.003)
            add([(-3*i,-50.8-1.28*i+shift,8.63+j*1.94-.24*i) for i,j in [(a,c),(b,c),(b,d),(a,d)]][::s],color)

def helicopter():
    blue='435b70'
    # Cabin sections run tail to nose in the local Y direction.
    rings=[]
    for y,w,z,h in [(-38.1,.43,9.38,.41),(-36.9,1.06,9.27,1),(-35,1.17,9.26,1.11),
                    (-33.61,1.11,9.24,1.06),(-32.44,.93,9.14,.85),(-31.82,.71,8.86,.52),(-31.45,.29,8.84,.28)]:
        rings.append([(w*cos(i*pi/6),y,z-h*sin(i*pi/6)) for i in range(12)])
    add(rings[0][::-1],blue)
    for j,(a,b) in enumerate(zip(rings,rings[1:])):
        cols=[blue]*12
        if 1<=j<=4:
            for i in (7,8,11,0):cols[i]='102d40'
        if j in (1,2):cols[0]=cols[7]=blue
        if j in (3,4):cols[8]=cols[11]='28566b'
        if j==4:cols[9]=cols[10]='35637a'
        join(a,b,cols)
        for i in (6,7,8,10,11,0):rod(a[i],b[i],.039,haze,4)
        if 1<=j<=4:
            for i in range(6,12):rod(b[i],b[(i+1)%12],.051,steel,4)
    add(rings[-1],blue)
    rod((0,-37.32,9.34),(0,-43.5,9.99),.57,blue,10,.36)
    rod((0,-41.27,9.76),(0,-41.67,9.8),.34,rescue,10)
    box(0,-43.22,9.77,.35,1.41,1.96,blue,dy=-.65,t=.58)
    box(0,-43.87,11.73,.24,.86,.33,rescue)
    box(0,-42.51,10.05,3.32,.68,.12,steel,dy=-.07)
    for s in sides:
        oval(s*.51,-35.8,10.28,.52,1.54,.53,steel)
        rod((s*.51,-36.64,10.37),(s*.51,-37.45,10.41),.32,tar,8)
        # Cabin handhold and access step.
        rod((s*1.19,-35.19,9.09),(s*1.19,-35.57,9.09),.034,cream,5)
        for y in (-36.35,-35.44):
            rod((s*.95,y,8.68),(s*1.31,y,8.37),.041,steel)
        rod((s*1.31,-36.35,8.37),(s*1.31,-35.44,8.37),.057,tar)
        box(s*1.13,-35.86,8.86,.13,1.54,.23,rescue)
        rod((s*.77,-36.42,8.96),(s*1.36,-36.78,7.88),.122,ash)
        for x,y in [(1.36,-36.78),(.21,-32.86)]:
            rod((s*(x-.14),y,7.89),(s*(x+.14),y,7.89),.37,tar,12)
            rod((s*(x+.14),y,7.89),(s*(x+.18),y,7.89),.18,haze,8)
            for d in sides:box(s*x,y+d*.37,7.51,.42,.21,.22,gold,dy=-d*.08,t=.8)
    post(0,-32.86,7.81,.127,.81,ash)
    post(0,-35,10.29,.146,1.21,steel)
    with moving('Main rotor',(0,-35,11.49),'z',360,3):
        post(0,-35,11.31,.38,.35,shade,10)
        for i in range(4):
            a=i*pi/2+.38
            def blade(r,u,z):
                return (r*cos(a)-u*sin(a),-35+r*sin(a)+u*cos(a),11.49+z)
            rod(blade(0,0,0),blade(1,0,0),.11,pale,6)
            for p,q,c in [(.85,5.72,black),(5.72,6.03,white),(6.03,6.43,gold)]:
                loft([[blade(r,u-.024*r,z) for r,u in [(p,-.18),(q,-.18),(q,.18),(p,.18)]] for z in (-.044,.044)],c)
    rod((-.45,-43.71,11.26),(.34,-43.71,11.26),.14,steel,8)
    with moving('Tail rotor',(-.45,-43.71,11.26),'x',-360,2):
        for i in range(4):
            a=i*pi/2+.3
            def tip(r):return (-.45,-43.71+r*cos(a),11.26+r*sin(a))
            rod(tip(0),tip(.98),.093,black,4)
            rod(tip(.98),tip(1.15),.095,gold,4)

def outfitting():
    for s in sides:
        # Cork rings with white bindings.
        for x,y,z in [(7.09,3.16,8.94),(7.12,12.04,8.94),(7.18,16.23,12.36),
                      (6.52,-19.86,12.47),(6.52,-8.8,12.47),(7.2,24,6.09)]:
            def bead(j):return (s*x,y+.39*cos(j*pi/8),z+.39*sin(j*pi/8))
            for j in range(16):rod(bead(j),bead(j+1),.103,white if j%4==0 else rescue,5)
        # Companionway, ladder and deck lamps on either side of the shutter.
        x=s*4.41
        box(x,-22.09,7.51,1.32,.14,2.26,shade,.056)
        box(x,-22.19,7.61,1.12,.13,2.05,ash,.06)
        rod((x,-22.25,9.12),(x,-22.31,9.12),.29,steel,12)
        rod((x,-22.31,9.12),(x,-22.34,9.12),.223,glass,12)
        box(x,-22.31,8.47,.42,.086,.081,black)
        for a in (5.25,5.81):
            post(s*a,-22.38,7.58,.046,5.08,pale,5)
            for z in (7.81,9.63,11.57,12.61):
                rod((s*a,-22.38,z),(s*a,-21.91,z),.055,steel,4)
        for j in range(14):
            rod((s*5.25,-22.38,7.8+.29*j),(s*5.81,-22.38,7.8+.29*j),.048,shade)
        for a in [2.74,4.46]:
            post(s*a,-21.76,11.81,.078,1.46,steel)
            rod((s*a,-21.52,13.33),(s*a,-22.33,12.98),.26,shade,8,1.25)
            rod((s*a,-22.33,12.98),(s*a,-22.38,12.96),.29,cream,8)
        # Flotation canisters and retaining bands.
        for y in (-16.62,-14.71,-12.8):
            box(s*4.57,y,11.81,2.03,1.32,.22,shade)
            rod((s*3.58,y,12.53),(s*5.57,y,12.53),.53,white,12)
            for a in (3.94,5.21):
                rod((s*a,y,12.53),(s*(a+.09),y,12.53),.55,steel,12)
        # Stern capstans and working lines.
        post(s*2.09,-48,5.35,.66,.34,ash,10)
        post(s*2.09,-48,5.69,.44,.57,black,10)
        post(s*2.09,-48,6.26,.58,.14,steel,10)
        for j in range(5):circle(s*2.09,-49.92,5.371,.21+.114*j,.085,'b59870')
        for j in range(6):
            box(s*2.68,5.62,12.09+j*.29,.37,3.96,.12,steel)
        post(s*3.38,3.81,11.54,.47,2.68,ash,10)
        post(s*3.38,3.81,14.22,.61,.24,shade,10)
        for j in range(7):
            x=s*(1.31+j*.61)
            rod((x,12.02,12.69),(x*1.045,12.22,14.05),.068,pale,4)
        # Tiedowns and cockpit surrounds.
        for y in (-36.78,-32.86):
            rod((s*.81,y,8.58),(s*2.8,y-1.1,7.56),.031,gold)
            post(s*2.8,y-1.1,7.52,.14,.077,steel)
        for y in (-36.02,-34.72):
            box(s*1.149,y,9.19,.099,.29,.073,cream)

shell()
forecastle()
outfitting()
accommodation()
upperworks()
landing()
helicopter()
finish((0,-35,9.9))
