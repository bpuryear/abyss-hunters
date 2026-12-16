"""Mediterranean silhouette study. Interpretive 1917 profile and launch drill."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import bake

begin('cavour',176.1)
sage='839695'
mist='b8c6bd'
pine='495e61'
timber='b9956b'
umber='754734'
jade='277762'
vermilion='bc4831'
frames=[(-88.05,.1),(-87.3,3.6),(-85,6),(-80,8.3),(-73,10),(-65,11.5),(-55,12.7),(-44,13.5),(-32,13.87),(-22,14),(-11,14),(0,14),(11,14),(21,14),(32,13.8),(44,13.16),(55,11.93),(65,9.8),(74,6.64),(81,3.37),(86,1.06),(88.05,.06)]
prev=None
for y,w in frames:
    a=max(-y/88.05,0)**8
    b=max(y/88.05,0)**5
    d=9.15-6*a-3*b
    m=w*(1-.36*a-.22*b)
    u=y+4*a
    edge=[(w,y,6),(w,y,5.72),(.98*w+.02*m,y+.02*a,3.15),(m,u,2.94),(m,u,.91),(.993*m,u,.64),(.99*m,u,-.6),(.93*m,u+2*a,-d*.52),(.82*m,u+3*a,-d*.81),(.63*m,u+4*a,-d*.95),(.34*m,u+5*a,-d)]
    q=edge+[(-x,l,h) for x,l,h in edge[::-1]]
    if prev:
        colorside=[mist,sage,pine,'677e80',pine,black,'a34a37','8c3e33','74342d','642e2b']
        join(prev,q,[umber]+colorside+['602e2d']+colorside[::-1])
        for s in sides:
            rail((s*prev[0][0],prev[0][1],6),(s*w,y,6),1)
            length=y-prev[0][1]
            count=int(length/2.25)
            for i in range(count):
                def location(t,h,e):
                    a=V(prev[1]).lerp(V(prev[2]),h)
                    b=V(q[1]).lerp(V(q[2]),h)
                    x,l,z=a.lerp(b,(i+.5)/count+t/length)
                    return (s*(x+e),l,z)
                for r,c,e in [(.36,pine,.04),(.235,ink,.06)]:
                    add([location(r*cos(j*pi/4),.37-r*sin(j*pi/4)/2.57,e) for j in range(8)][::s],c)
                if i%2:
                    add([location(t,h,.03) for t,h in [(-.11,.47),(0,.94),(.12,.47)]][::s],'827665')
        # Stagger the caulking along the runs of teak, trimming at the sheer.
        l=prev[0][1]
        for j in range(-31,31):
            x=j*.45
            lo=max(abs(x),abs(x+.433))+.18
            a,b=l,y
            v=prev[0][0]
            if lo>max(v,w):continue
            if min(v,w)<lo:
                cut=l+(y-l)*(lo-v)/(w-v)
                if w<v:b=cut
                else:a=cut
            if b-a>.1:
                # Close-set seams provide enough corners for local occlusion.
                tint=random.choice(['a28461','907556','977958','a88f70'])
                n=ceil((b-a)/1.6) if x>6 and abs(y)<24 else 1
                for part in range(n):
                    length=(b-a)/n
                    add(ring(x+.2165,a+(part+.5)*length,6.018,.433,length-.021),tint)
    else:add(q[::-1],sage)
    prev=q
add(q,sage)

def ellipse(x,y,z,a,b,n=18):
    return [(x+a*cos(i*tau/n),y+b*sin(i*tau/n),z) for i in range(n)]

# Closed, stepped silhouette blocks.
for y,h in [(-58,0),(-43,2.8),(0,0),(43,2.8),(58,0)]:
    post(0,y,6,5.42,1+h,pine,18)
    post(0,y,6.52+h,5.61,.45,mist,18)
    loft([ellipse(0,y,z+h,a,b) for z,a,b in [(6.94,6.45,6.8),(9.54,6.17,6.55),(10.25,5.27,5.8)]],sage,pine)
    post(0,y,10.25+h,1.57,.21,steel,12)
    for s in sides:
        for i in range(4):
            box(s*6.16,y-.92+.61*i,7.24+h,.58,.25,1.8,mist)
        box(s*8.24,y,6,1.65,4.7,.48,pine,.25)
        for i in range(6):box(s*8.24,y-1.86+.74*i,6.48,1.47,.59,.16,sage)

def funnel(y):
    house(y-4.9,y+4.9,6,11,4)
    for bottom,top,r,c in [(10,11,3.67,pine),(11,20.5,3.12,sage),(20.5,22,3.21,black)]:
        loft([ellipse(0,y,z,r,r*1.23) for z in (bottom,top)],c)
    for z in (12,16.3,20.35,22):
        loft([ellipse(0,y,h,3.32,4.08) for h in (z,z+.16)],pine if z<22 else black,ink)
    for i in range(-2,3):
        a=3.1*sqrt(1-(i/3)**2)
        rod((-a,y+i*1.24,22.18),(a,y+i*1.24,22.18),.088,shade)
    for s in sides:
        post(3.48*s,y,10,.27,11.24,mist)
        for z in (12,16.3,20.35):post(3.48*s,y,z,.37,.4,pine)
        for i in sides:
            rod((s*2,y+i*3,19.5),(s*7,y+i*6,6),.058,deck)
        for j in range(7):
            box(5.55*s,y,8.19+.23*j,.22,5.2,.09,mist)
for y in (-15,15):funnel(y)

house(20,35,6,12,4.5)
box(0,28,10.5,10,7,1.69,sage,1.5)
box(0,28,12.19,10.3,7.3,1.21,glass,1.5,dy=.28)
for i in range(-4,5):box(i*.88,31.68,12.19,.12,.19,1.21,mist,dy=.28)
box(0,28,13.4,18,8,.4,mist,1.1,t=1.02,top=pine)
box(0,27,13.8,6,5,1.32,sage,.7)
box(0,27,15.12,6.2,5.2,1.04,glass,.8)
box(0,27,16.16,6.9,5.9,.33,mist,.9,deck)
for s in sides:
    rail((s*8.96,25,13.8),(s*8.96,31,13.8))
    for i in sides:
        rail((s*3,28+i*4,13.8),(s*7.8,28+i*4,13.8))
        rod((s*5.7,28+i*2,9.9),(s*8.58,28+i*2,13.44),.18,sage)
    for j in range(5):
        box(s*5.16,26+j,12.19,.15,.14,1.21,mist,dy=.28)
        box(s*3.11,25.4+j*.8,15.12,.12,.14,1.04,mist)
house(-34,-20,6,10,4.3)
for y,d,h in [(22,1,36),(-22,-1,32)]:
    post(0,y,9,.71,h-9,pine,10,.28)
    post(0,y,h,.18,4,black)
    for s in sides:
        rod((s*4.6,y+d*1.34,10),(0,y,25),.4,sage,7,.68)
        rod((s*10,y+d*11,6),(0,y,h-1),.059,black)
        rod((s*3,y+d*54,6),(0,y,h+3),.053,black)
        rod((s*7,y,h-5),(0,y,h),.061,pine)
        rod((s*7,y,h-5),(s*5,y,h-10),.055,pine)
    for z,w in [(h-5,14),(h-10,10)]:
        rod((-w/2,y,z),(w/2,y,z),.18,pine)
    post(0,y,h-13,1.16,1.49,sage,12,2)
    post(0,y,h-11.51,2.47,1.32,mist,12)
    post(0,y,h-10.19,2.5,.17,pine,12)
for x in (-1,0,1):
    for i in range(6):
        def stay(j):return (x*.45,-22+44*j/6,35.5+4*j/6-1.3*sin(pi*j/6))
        rod(stay(i),stay(i+1),.055,black,3)

def tender(x,y,z):
    def bowl(a,b,h):
        return [(x+a*cos(i*pi/9)*(1-.27*sin(i*pi/9)),y+b*sin(i*pi/9),z+h+.37*sin(i*pi/9)**2) for i in range(18)]
    forms=[bowl(*p) for p in [(1,4,0),(1.5,5.6,.79),(1.54,5.65,1.23),(1.58,5.7,1.42),(1.31,5.47,1.42),(1.01,4.3,.61)]]
    add(forms[0][::-1],pine)
    for a,b,c in zip(forms,forms[1:],[jade,white,umber,timber,umber]):join(a,b,c)
    add(forms[-1],timber)
    for j in range(-3,4):
        box(x,y+j*1.17,z+1.09,2.74-.09*j-.105*j*j,.48,.14,timber)
    for s in sides:
        rod((x+s*.67,y-2.9,z+1.32),(x+s*.58,y+2.6,z+1.32),.075,umber)
        box(x+s*.67,y-3,z+1.25,.3,1.13,.13,timber)
    for i in range(16):
        a,b=i*pi/8,(i+1)*pi/8
        rod((x+.65*cos(a),y+.65*sin(a),z+1.51),(x+.65*cos(b),y+.65*sin(b),z+1.51),.17,white if i%4==0 else vermilion,6)

for s in sides:
    for i in sides:
        box(s*9,i*3.4,6,3.4,.44,1,pine)
        post(s*11.6,i*3.4,6,.62,1.23,pine)
    tender(s*9,0,7)
with moving('Giglio launch swings out',(11.6,0,7.23),'y',10,12):
    tender(15.9,0,8.3)
    for i in sides:
        y=i*3.4
        rod((11.6,y,7.23),(12.21,y,13.9),.27,mist,7,.72)
        rod((12.21,y,13.9),(15.9,y,14.37),.2,mist)
        rod((12.1,y,11.75),(14.8,y,14.2),.1,steel)
        rod((15.9,y,14.37),(15.9,y,11.28),.094,umber)
        for s in sides:
            rod((15.9,y,11.28),(15.9+s*1.03,y,9.77),.086,timber)
        oval(15.9,y,14.37,.3,.24,.35,gold,7)
        oval(15.9,y,11.28,.23,.19,.36,black,7)

post(0,-85,6,.14,8,pine)
with moving('Tricolore',(0,-85,13),'z',23,3):
    for j,c in enumerate([jade,white,vermilion]):
        for i in range(4):
            k=j*4+i
            def silk(n,v):return (.34*sin(n*.84),-85-.42*n,13.74-.035*n-v*2.52+.21*sin(n*.68+v))
            p=[silk(k,0),silk(k,1),silk(k+1,1),silk(k+1,0)]
            add(p,c)
            add(p[::-1],c)
for s in sides:
    x=s*8.8
    for y in (-27,28):
        post(x,y,6,.94,.54,pine)
        post(x,y,6.54,.73,3.59,mist,12)
        with moving(('Port' if s<0 else 'Starboard')+(' fore' if y>0 else ' aft')+' cowl',(x,y,10.13),'z',s*61,6,1+s+y%4):
            def hoop(t,r,off=0):
                return [(x+r*cos(i*pi/7),y+1.3*(1-cos(t))+off+r*cos(t)*sin(i*pi/7),10.16+1.3*sin(t)-r*sin(t)*sin(i*pi/7)) for i in range(14)]
            for i in range(4):join(hoop(i*pi/8,.73+i*.1),hoop((i+1)*pi/8,.83+i*.1),sage)
            join(hoop(pi/2,1.13),hoop(pi/2,.95),mist)
            join(hoop(pi/2,.95),hoop(pi/2,.73,-.55),vermilion)
            add(hoop(pi/2,.73,-.55),black)
    for d in sides:
        for j in range(3):
            y=d*(69+4*j)
            post(s*4,y,6,.87,.42,pine)
            post(s*4,y,6.42,.51,1,mist)
            post(s*4,y,7.42,.72,.17,black)
        for i in range(7):
            box(s*1.43,d*(68+i*1.51),6,2.53,1.23,.45,sage,.16,pine)

    # Two companionways with stringers, a landing and a light handrail.
    for y,d,h in [(26,-1,10.5),(-28,-1,10.3)]:
        x=s*(7 if y>0 else 6)
        box(x,y,h-.23,2,.9,.23,mist,top=pine)
        for i in range(11):
            box(x,y+d*(4.83-i*.46),6.15+(h-6.28)*i/10,1.67,.51,.13,timber)
        for dx in (-.81,.81):
            for z in (.06,1.14):
                rod((x+dx,y+d*5,6+z),(x+dx,y,h+z),.082,mist)
            for i in (0,.5,1):
                post(x+dx,y+d*5*i,h-i*(h-6),.072,1.16,sage,5)
    # Canvas parcels and slatted fruit cases beside the launch.
    for d in sides:
        for i in range(3):
            x=s*(8.32+1.91*i)
            y=d*(8.45+.29*i)
            box(x,y,6.03,1.68,2.74,1.28,umber,.13,timber)
            for j in range(4):
                box(x+s*.85,y,6.12+j*.31,.09,2.66,.23,timber)
            for j in sides:
                box(x,y+j*.91,6.04,1.81,.16,1.32,pine)
            if i==1:
                oval(x,y,7.75,.78,1.37,.54,'ded1ae',8)
                for j in sides:
                    box(x,y+j*.53,7.31,1.51,.1,.95,umber,.04)
        for i in range(4):
            x=s*(11.28,11.09,12.37,11.98)[i]
            y=d*(13.67,14.99,14.56,16.08)[i]
            post(x,y,6,.54,1.51,umber,10)
            for h in (6.24,7.15):post(x,y,h,.59,.12,pine,10)
            post(x,y,7.51,.52,.05,timber,10)

print('budget' ,len(base.v),sum(len(p)-2 for p in base.f))
bake(base)
finish((15.9,0,10))
