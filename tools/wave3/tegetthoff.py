"""SMS Tegetthoff, Pola 1917. Interpretive exterior and imagined timber transfer."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import bake

begin('tegetthoff',152.2)
storm='506368'
sage='839793'
foam='b8c4b9'
oak='b29772'
pitch='42382e'
rope='d4bc86'
teak='906441'

def hull_skin():
    prev=None
    frames=[(-76.1,.15),(-75,4),(-72,7),(-67,9),(-60,10.65),(-48,12),(-38,12.8),(-25,13.25),(-12,13.4),(12,13.4),(25,13.1),(38,12.35),(49,10.8),(59,8.2),(68,4.32),(73,1.7),(76.1,.05)]
    for y,w in frames:
        a=max(-y/76.1,0)**10
        b=max(y/76.1,0)**6
        m=w*(1.0186-.27*a-.1*b)
        d=8.5-5*a-3*b
        u=y+3*a
        side=[(w,y,6),(w,y,5.8),(w,y,3),(m,u,2.84),(m,u,.53),(m*.99,u,-.55),(.95*m,u+a,-d*.6),(.82*m,u+3*a-b,-d*.85),(.56*m,u+5*a-3*b,-d*.98),(.3*m,u+7*a-4*b,-d)]
        q=side+[(-x,l,z) for x,l,z in side[::-1]]
        if prev:
            colors=[foam,sage,storm,'657977',black,'994433',red,'783532','632f29']
            join(prev,q,[oak]+colors+['552c28']+colors[::-1])
            width,start,_=prev[0]
            for s in sides:
                rail((s*width,start,6),(s*w,y,6))
                for j in range(int((y-start)/2.42)):
                    t=(j+.5)/int((y-start)/2.42)
                    x=s*(width+(w-width)*t)
                    l=start+t*(y-start)
                    for r,c,e in [(.31,storm,.035),(.215,black,.06)]:
                        add([(x+s*(e+r*(w-width)/(y-start)*cos(i*pi/4)),l+r*cos(i*pi/4),4.41+s*r*sin(i*pi/4)) for i in range(8)],c)
                    add([(x+s*.026,l-.12,4.17),(x+s*.026,l,random.uniform(3.06,4)),(x+s*.026,l+.12,4.17)][::s],'857969')
                for j in range(1,ceil(max(w,width)/.39)):
                    x=j*.39
                    if x>=max(w,width)-.08:continue
                    k=(x+.07-width)/(w-width) if w!=width else 0
                    cut=start+k*(y-start)
                    stripe(s*x,cut if width<x+.07 else start,6.017,s*x,cut if w<x+.07 else y,.042,'755f48')
        else:add(q[::-1],sage)
        prev=q
    add(q,sage)

def blocks():
    for s in sides:
        for y,z in [(49*s,7),(34*s,10)]:
            post(0,y,6,5.27,z-6,storm,16)
            post(0,y,z-.3,5.48,.3,sage,16)
            box(0,y,z,11.8,12,2.74,sage,2.52,dy=-.48*s,t=.91)
            box(0,y-.48*s,z+2.74,10.74,10.92,.86,foam,2.29,storm,t=.78)
            box(0,y-2*s,z+3.6,5.4,2.8,.31,sage,.62)
            for i in range(4):
                box(-1.8+i*1.2,y-2*s,z+3.91,.81,1.7,.07,storm)
        for y in (-60,59):
            x=s*4
            box(x,y,6,3.6,5,.44,storm,.43)
            post(x,y,6.44,1.04,.37,sage,10)
            post(x,y,6.81,.69,.77,black)
            post(x,y,7.58,.91,.22,foam)
            for k in (-.32,.32):
                rod((x+k,y,6.54),(x*.53+k,y+copysign(9,y),6.25),.12,pitch,4)
        for y in (-68,68):
            box(0,y,6,2.7,4,.58,sage,.25,deck)
            for i in range(6):box(0,y-1.54+i*.61,6.58,2.21,.21,.12,foam)

def bridge(s):
    y=19*s
    box(0,y,8.6,10,12,3.6,sage,2)
    for z,w,l in [(12.2,19,9),(15.3,16,7)]:
        box(0,y,z-.44,w,l,.44,foam,1,oak)
        for t in sides:
            x=t*(w/2-1)
            rail((x,y-l/2,z),(x,y+l/2,z))
            rail((-w/2+1,y+t*l/2,z),(w/2-1,y+t*l/2,z))
            for j in sides:
                rod((4*t,y+j*2,z-3.4),(x,y+j*(l/2-1),z-.4),.18,storm,4)
                post(x,y+j*(l/2-1),z-3.6,.12,3.24,sage,5)
        if s<0:break
    box(0,y+s,12.2,8,6,1.18,sage,1)
    box(0,y+s,13.38,7.88,5.91,1.14,glass,1)
    box(0,y+s,14.52,8.51,6.44,.37,foam,1,deck)
    for t in sides:
        for j in range(-2,3):post(j*1.36,y+s+2.96*t,13.36,.092,1.21,foam,4)
        for j in range(-1,2):post(t*3.94,y+s+1.51*j,13.36,.094,1.2,foam,4)

def mast(s):
    y=14*s
    for t in sides:
        rod((t*.34,y-.49,14),(t*.34,y-.49,29),.046,foam,4)
    for j in range(23):
        z=14.8+j*.61
        rod((-.34,y-.49,z),(.34,y-.49,z),.053,foam,4)
    post(0,y,8.6,.74,15,sage,10,.63)
    post(0,y,23.6,.38,13,storm,8,.32)
    for z,r in [(18,3.6),(23,2.52)]:
        post(0,y,z-1.32,.88,1,storm,10,r/.88)
        post(0,y,z-.32,r,.32,foam,10)
        post(0,y,z,r,.94,sage,10,1.06)
        post(0,y,z+.94,r*1.06,.1,foam,10)
        post(0,y,z+1,r*.93,.06,deck,10)
    for t in sides:
        for j in range(3):
            rod((0,y,22.6),(t*10,y+s*(2+j*3),8.6),.064,black,3)
        rod((0,y,35),(t*2,65*s,6),.054,black,3)
        for z,r in [(25,9),(30,6),(34,4)]:
            rod((0,y,z),(t*r,y,z),.17,storm,5,.38)
            rod((0,y,z+2.4),(t*r,y,z),.052,black,3)
            for k in range(2):
                rod((t*(r-k),y,z),(t*6,y+s*(4+k),12.2),.039,pitch,3)
    if s==1:
        for z in (30,34):
            for t in sides:
                for j in range(6):
                    def p(i):return (t*3,14*(1-i/3),z-.97*sin(pi*i/6))
                    rod(p(j),p(j+1),.039,black,3)

def engine():
    box(0,0,6,22,54,2.31,storm,3)
    box(0,0,8.31,23,54.5,.29,sage,3,'806448')
    # Stagger timber butts. Baked shading pools below the timber gantry.
    for j in range(-24,24):
        x=(j+.5)*.47
        start=-26.98+max(0,abs(x)-8.04)
        end=-start
        while start<end-.05:
            size=min(end-start, (1.42 if x>4 and abs(start)<11 else 5.37))
            add(ring(x,start+size/2,8.619,.448,size-.025),random.choice(['967c59','987b57','a58868','9f8461']))
            start+=size
    for s in sides:
        for j in range(-5,6):
            y=j*4.23
            box(s*11,y,6.32,.18,2.81,1.68,black)
            box(s*11.15,y,6.63,.31,2.44,1.41,sage,.14)
            rod((s*11,y-1.83,6),(s*12.4,y-1.83,8.51),.17,storm,4)
        rail((s*11.5,-24,8.6),(s*11.5,24,8.6))
        bridge(s)
        mast(s)
        y=5*s
        box(0,y,8.6,8,9,3,sage,1.6,storm,t=.86)
        for z,h,r,c in [(11.6,8.9,2.56,sage),(20.5,1.82,2.58,black),(22.32,.27,2.74,deck),(22.59,.05,2.37,ink),(12,.23,2.7,foam),(16,.19,2.68,storm),(20.36,.19,2.68,storm)]:
            loft([[(r*cos(a*pi/8),y+1.32*r*sin(a*pi/8),u) for a in range(16)] for u in (z,z+h)],c)
        for t in sides:
            post(t*2.89,y,11.1,.19,10.54,foam)
            for i in range(3):
                x=t*(2.11-.44*i)
                l=sqrt(2.48**2-x*x)*1.32
                rod((x,y-l,22.65),(x,y,23.22),.072,black,4)
                rod((x,y+l,22.65),(x,y,23.22),.072,black,4)

def lighter():
    for y in (-2,2):
        for i in range(8):
            x=5+i*1.5
            h=19-i*.375
            post(x,y,16,.064,h-16,sage,4)
            rod((x,y,h),(x+1.5,y,16),.064,storm,4)
        for x in ((5,9,13,17) if y>0 else ()):
            rod((x,-2,16.18),(x,2,16.18),.11,foam,4)
        post(5,y,8.6,.34,10.4,foam)
        rod((5,y,16),(17,y,16),.26,sage,4)
        rod((5,y,11),(8,y,16),.19,storm,4)
        rod((5,y,19),(17,y,16),.088,pitch,4)
        rod((5,y,19),(0,y,11),.091,pitch,4)
        rod((5,y,18),(13,y,16),.06,pitch,4)
    with moving('Timber sling',(10,0,12),'tx',6,12):
        for y in (-2,2):
            box(10,y,15.35,.92,.78,.52,teak)
            for t in sides:
                rod((10+t*.14,y,15.35),(10,y,13.1),.059,rope,4)
                rod((10,y,13.1),(10+t*.89,y,11),.071,rope,4)
                box(10+t*.89,y,10.28,.12,.17,.84,pitch)
            box(10,y,10.23,1.84,.17,.18,pitch)
            post(10,y,12.91,.23,.42,black)
        for i in range(5):
            for j in range(3):
                box(9.32+i*.34,0,10.41+.31*j,.332,6.74+.19*((i+j)%3),.29,[oak,teak,'c68953'][(i+j)%3])
    for s in sides:
        y=s*6
        box(8,y,8.6,3.83,2,.37,storm)
        rod((6.33,y,9.89),(9.67,y,9.89),.4,black)
        with moving('Hauling drum '+str(s),(8,y,9.89),'x',360,4 if s==1 else 6):
            rod((7,y,9.89),(9,y,9.89),.68,rope,12)
            for t in sides:
                rod((8+t,y,9.89),(8+t*1.25,y,9.89),.88,teak,12)
                for j in range(6):
                    a=j*pi/3
                    rod((8+t*1.25,y,9.89),(8+t*1.25,y+.81*cos(a),9.89+.81*sin(a)),.078,foam,4)

def launches():
    for x,y in [(-9,-6),(-9,6),(-5.9,0)]:
        for j in sides:
            box(x,y+j*2.5,8.6,2.96,.45,.53,storm)
            for t in sides:
                rod((x+.75*t,y+j*2.5,8.61),(x+1.27*t,y+j*2.5,9.99),.104,teak,4)
        last=None
        for l,w,h in [(-5,.62,.18),(-4,1,.1),(-2,1.25,0),(1,1.27,0),(3,1,.09),(4.5,.43,.23),(5,.04,.39)]:
            side=[(w,l+y,10.42+h),(w,l+y,10.26+h),(w*.93,l+y,10.08+h),(w*.72,l+y,9.4+h),(w*.23,l+y,9+h)]
            q=[(x+i,u,z) for i,u,z in side]+[(x-i,u,z) for i,u,z in side[::-1]]
            if last:join(last,q,[oak,teak,white,foam,storm,deck,storm,foam,white,teak])
            else:add(q[::-1],storm)
            last=q
        add(q,storm)
        box(x,y-.35,10.43,1.97,6.74,.12,teak,.55,pitch)
        for j in range(6):box(x,y-3+j*1.04,10.56,1.92,.31,.095,oak)
        for j in sides:
            rod((x+j*.72,y-3,10.67),(x+j*.72,y+2.76,10.67),.079,teak,5)
            box(x+j*.72,y+2.33,10.59,.24,1.41,.13,oak)
    for y in (-9,-3,3,9):
        post(-7.42,y,8.6,.18,4.64,foam)
        rod((-7.42,y,13.18),(-11.65,y,13.18),.15,sage)
        rod((-7.42,y,11),(-9.53,y,13.18),.1,sage)
        for j in sides:rod((-9,y,13.18),(-9+j,y,10.34),.061,rope,4)

def fittings():
    for s in sides:
        for t in sides:
            x=s*8.17
            y=t*31
            box(x,y,6,2.65,5.8,.54,storm,.49)
            box(x,y,6.54,2.51,5.46,.16,deck)
            for j in range(8):box(x,y-2.33+j*.65,6.7,2.33,.28,.16,sage)
            for j in (-1,1):
                x=s*(7.2+j*1.2)
                y=t*40.86
                post(x,y,6,.71,1.59,sage)
                post(x,y,7.59,.94,.36,storm)
                post(x,y,7.95,.95,.12,foam)
            x=s*6.2
            y=t*22
            for j in range(8):
                box(x,y-t*.39*j,8.61+j*.442,1.31,.45,.13,teak)
            for j in sides:
                rod((x+j*.68,y,8.6),(x+j*.68,y-t*3.1,12.2),.1,foam,4)
            x=s*4.94
            box(x,t*19,9,.19,1.49,2.42,storm)
            box(x+s*.12,t*19,9.13,.16,1.31,2.21,foam)
            for j in range(3):
                box(x+s*.25,t*19,9.49+j*.67,.14,.84,.07,sage)
        for y in (-6,6):
            box(8+s*1.54,y,8.97,.26,1.32,1.2,sage,.08,t=.71)
        x=7+s*.94
        for j in (-1,1):
            y=j*3.24
            box(x,y,8.6,1.68,1.58,1.16,teak)
            for u in sides:
                box(x+u*.55,y,8.59,.13,1.6,1.21,pitch)
                box(x+s*.85,y+u*.64,8.6,.08,.14,1.16,oak)
            for k in range(5):
                box(x,y-.59+k*.296,9.76,1.65,.27,.03,oak)
    for t in sides:
        for s in sides:
            x=s*10.5
            for i in range(5):
                y=t*(13+i*2.78)
                box(x,y,8.6,.97,2.19,1.04,storm,.17)
                box(x,y,9.64,1.04,2.25,.12,foam,.2,deck)
                for j in range(3):
                    box(x+s*.5,y,8.74+j*.31,.13,1.88,.08,sage)
            for i in range(7):
                box(s*6,t*(42+i*.66),6,1.18,.34,.22,storm)
            for y in (t*40,t*47,t*53):
                x=s*9.22
                box(x,y,6,1.34,2.52,.22,storm)
                for j in sides:
                    post(x,y+j*.55,6.22,.36,.86,black,6)
                    post(x,y+j*.55,7.08,.45,.16,sage,6)
            for y in (t*22,t*16):
                x=s*6.72
                rod((s*5,y,9),(x,y,11.8),.15,storm,4)
                rod((s*5,y,9),(s*8,y,11.8),.13,sage,4)
            for j in range(7):
                z=9+j*.4
                rod((s*5.1,t*16,z),(s*5.1,t*17,z),.072,foam,4)
            for y in (t*16,t*17):
                post(s*5.1,y,8.6,.087,3.4,storm,4)
    for j in range(-4,5):
        box(.77*j,19,15.3,.66,4.61,.066,'a1815f')
    post(0,-74,6,.16,7,sage,6,.4)
    with moving('Harbour colours',(0,-74,12),'z',19,3):
        for i in range(6):
            for j,c in enumerate(('9d3728',white,'9d3728')):
                def point(k,n):return (.23*sin(k*1.47),-74-.34*k,11+n*.38-.046*k)
                q=[point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1)]
                add(q,c)
                add(q[::-1],c)

launches()
fittings()

hull_skin()
blocks()
engine()
lighter()
print('budget',len(base.v),sum(len(p)-2 for p in base.f))
bake(base)
finish((12,0,12))
