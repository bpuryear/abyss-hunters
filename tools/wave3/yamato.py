"""Yamato • Western Pacific, October 1944 study.
Artistic interpretation. Colours, fittings and deck work are conjectural.
"""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import bake, soft_patch

slate='57636a'
iron='697981'
mist='93a1a6'
tar='343f45'
oak='9b876d'
canvas='c8beaa'
brass='c99948'
begin('yamato',263)

def shell():
    prev=None
    for y,w,b,h in [(-131.5,.15,.06,7),(-130,5.1,1,7),(-127,8.3,3.7,7),
        (-122,10.7,6.8,7),(-115,12.6,9,7),(-106,14.3,11.8,7),(-95,16,14,7),
        (-82,17.6,16.9,7),(-69,18.8,18.6,7),(-55,19.4,19.4,7),
        (-39,19.45,19.45,7),(-23,19.45,19.45,7),(-7,19.45,19.45,7),
        (10,19.45,19.45,7),(26,19.45,19.45,7),(42,19.45,19.45,7),
        (56,19.2,19,7),(70,18.47,18.02,7),(82,17.1,16,7),(92,15.35,13.57,7.14),
        (102,12.99,10.41,7.77),(112,10.08,6.7,8.92),(120,7.15,3.68,10.15),
        (126,4,1.64,11.16),(130,1.44,.42,11.8),(131.5,.07,.04,12)]:
        a=max(0,-y/131.5)**9
        f=max(0,y/131.5)**7
        u=y+6*a-6*f
        d=10.55-8*a-2*f
        half=[(w,y,h),(w,y,h-.27),(.55*w+.45*b,y+.34*(u-y),.72*h),
              (b,u,.91),(b,u,.52),(.997*b,u,-.63),(.96*b,u-f,-.73*d),
              (.83*b,u+3*a,-.93*d),(.54*b,u+5*a,-d)]
        q=half+[(-x,l,z) for x,l,z in half[::-1]]
        if prev:
            tones=[mist,iron,'738389',slate,black,'94483a','78382e','682f2a']
            timber=-82<y<=112
            join(prev,q,[oak if timber else slate]+tones+['502829']+tones[::-1])
            x0,y0,z0=prev[0]
            if timber:
                for i in range(-int(min(w,x0)-1),int(min(w,x0)-1)):
                    for j in range(3):
                        x=i+j/3
                        c=random.choice(['ab967a','a18e74','b49e7f','a49078','928068'])
                        add([(x,y0,z0+.025),(x+.316,y0,z0+.025),(x+.316,y,h+.025),(x,y,h+.025)],c)
            for s in sides:
                rail((s*x0,y0,z0),(s*w,y,h),1)
                def patch(points,c,offset=.05,k=1):
                    p=[]
                    for i,j in points:
                        x,l,z=V(prev[k]).lerp(V(prev[k+1]),j).lerp(V(q[k]).lerp(V(q[k+1]),j),i)
                        p.append((s*(x+offset),l,z))
                    add(p[::s],c)
                for i in range(round((y-y0)/2)):
                    t=random.uniform(.03,.94)
                    patch([(t,0),(t,.24),(t+.04,.24),(t+.04,0)],tar)
                    patch([(t,.24),(t+.01,random.uniform(.38,.99)),(t+.023,.24)],'887566',.075)
                if -121<y<=112:
                    for k in (1,2):
                        n=round((y-y0)/2.25)
                        for i in range(n):
                            t=(i+.36+.25*(k-1))/n
                            patch([(t+.225*cos(j*pi/3)/(y-y0),(.64 if k==1 else .34)+.217*sin(j*pi/3)/(q[k][2]-q[k+1][2])) for j in range(6)],tar,.085,k)
        else:add(q[::-1],iron)
        prev=q
    add(q,iron)
    oval(0,119,-6,5,11,4.1,red,16)
    rod((0,131,10.69),(0,131.49,10.69),.96,brass,16)
    for i in range(16):
        x=.72*cos(i*pi/8);z=10.69+.72*sin(i*pi/8)
        rod((0,131.49,10.69),(x,131.49,z),.085,'edd18c',5,1.6)
    for s in sides:
        for i in range(3):
            y=101+i*4
            post(s*5,y,7.7+i*.44,1.03,1.34,slate,10)
            post(s*5,y,9.04+i*.44,1.17,.22,iron,10)
        rod((s*5,110,9.18),(s*3,124,11),.21,tar)
        for y in (-73,75,94):
            x=s*(13 if y==94 else 16)
            box(x,y,7.28 if y==94 else 7,1.54,3,.41,slate)
            for t in sides:post(x,y+t*.8,7.4 if y!=94 else 7.67,.42,.8,tar)
    post(0,129,11.65,.103,5,mist)

def mass(y,z,d,r):
    # Fixed silhouettes only.
    post(0,y,7,9*r,z-7,slate,20)
    post(0,y,z-.41,9.3*r,.49,tar,20)
    def shape(u,w,l,k,o):
        return ring(0,y+o*r*d,z+u*r,w*r,l*r,k*r)
    loft([shape(0,16,18,3,-1),shape(1,17,19,3,-1),
          shape(5.8,15,16,3,-2),shape(6.3,14,15,3,-2)],iron,slate)
    for s in sides:
        box(s*8.2*r,y-4*r*d,z+2.7*r,2*r,4*r,2.4*r,slate,.43*r,iron)
    for i in (-1,0,1):
        def p(l):return (i*4*r,y+d*l*r,z+(2.6+.106*l)*r)
        rod(p(4),p(8),1.48*r,canvas,9,.74)
        rod(p(8),p(24),.86*r,slate,8,.57)

def pagoda():
    for y,l,w,z,h in [(-6,84,22,7,4.5),(-6,65,17,11.5,4),(-2,42,14,15.5,3.3)]:
        box(0,y,z,w,l,h-.35,iron,3)
        box(0,y,z+h-.35,w+.9,l+.89,.35,mist,3,slate)
        for s in sides:
            for i in range(int(l/5)-2):
                a=y-l/2+6+5*i
                box(s*w/2,a,z+1,.28,3,1.46,tar)
                for j in range(3):box(s*(w/2+.18),a,z+1.1+j*.47,.15,3,.12,steel)
    for z,w,l,h,y in [(18.8,13,14,6,14),(24.8,10,13,6,14),(30.8,9,11,5,14),
                       (35.8,12,12,4,14),(39.8,8,8,3,14),(42.8,6,6,2.8,14),
                       (15.5,10,10,6,-30),(21.5,8,8,5,-30),(26.5,6,6,3,-30)]:
        box(0,y,z,w,l,h-1.7,iron,w*.24,slate,t=.93)
        box(0,y,z+h-1.7,w,l,1.14,ink,w*.24,t=1.05)
        box(0,y,z+h-.56,w+1.52,l+1.52,.56,mist,w*.25,slate)
        for s in sides:
            for i in range(-2,3):
                box(s*w*.51,y+i*l*.109,z+h-1.7,.2,.18,1.16,steel)
                box(i*w*.11,y+s*l*.51,z+h-1.7,.18,.21,1.16,steel)
            if z in (18.8,30.8,35.8,21.5):
                x=s*(w/2+2)
                box(x,y,z+h-.52,4.6,5,.52,steel,.66,slate)
                rod((s*w*.42,y,z+1),(x+s*1.6,y,z+h-.52),.2,shade)
                rail((x+s*2.2,y-2,z+h),(x+s*2.2,y+2,z+h))
    box(0,14,44.4,21,2.43,1.96,iron,.42,deck)
    post(0,14,45.6,2.42,2.35,iron,12,.89)
    post(0,14,47.95,1.22,1.05,steel)
    post(0,14,49,.1,3,tar)
    for s in sides:
        for i in range(4):
            y=-25+11*i
            x=s*12.4
            post(x,y,7,3.6,6,slate,12,.8)
            post(x,y,13,3.02,2,iron,12,1.22)
            post(x,y,15,3.75,.28,mist,12)
            post(x,y,15.28,3.63,1.1,iron,12)
            post(x,y,16.38,3.34,.06,deck,12)
            box(x,y,16.44,3.9,4.2,2.54,steel,.78,slate,t=.8)

def uptake():
    def rim(z,r):
        return [(r*cos(i*pi/10),-6-(z-18)*.34+r*1.32*sin(i*pi/10),z) for i in range(20)]
    for a,b,c,r,t in [(18.8,22,slate,5.9,5),(22,33,iron,5,4.46),(33,36,tar,4.46,4.41),
                       (36,36.45,black,4.71,4.71)]:
        loft([rim(a,r),rim(b,t)],c,ink)
    for z in (24,28,32):
        r=5.4-(z-22)*.05
        join(rim(z,r),rim(z+.21,r),steel)
    for s in sides:
        for i in range(3):
            rod((s*4.6,-6+i*1.26,18),(s*4.45,-11+i*1.26,34),.39,slate,7)
        rod((s*5,-16,18),(0,-22,41),.43,iron,6,.5)
        rod((s*8,14,40),(s*9,-22,37),.054,black)
        rod((0,-22,45),(s*9,-22,37),.08,black)
        rod((s*7,-22,37),(s*7,-22,28),.055,black)
        rod((s*7,-22,37),(0,-22,31),.14,iron)
    post(0,-22,15.5,.6,31,slate,8,.21)
    post(0,-22,46.5,.12,5,black)
    for z,w in [(28,15),(37,19),(42,12)]:
        box(0,-22,z,w,.52,.42,iron)
        box(0,-22,z,3.4,3,.66,slate,.35)

def stern():
    # Raised work strips and a stationary floatplane
    for s in sides:
        box(s*8,-104,7,5,30,.6,iron,.83,deck)
        for i in sides:box(s*8+i*1.24,-104,7.6,.21,29,.21,steel)
    x=-8
    for i in sides:box(x,-104+i*1.86,7.6,4.17,.51,.58,slate)
    green='344f46'
    for i in sides:
        oval(x+i*1.68,-104,8.38,.44,3.7,.57,ash)
        for j in sides:rod((x+i*1.68,-104+j,8.6),(x,-104+j,10.5),.125,slate)
    rod((x,-109,10.75),(x,-101,10.75),.25,green,12,3.52)
    rod((x,-101,10.75),(x,-99.7,10.75),1,green,12)
    oval(x,-103,11.31,.55,1.84,.6,glass)
    box(x,-102.51,10.2,13,2.55,.32,green,.93)
    box(x,-108,10.7,4.5,1.27,.19,green,.46)
    box(x,-108,10.89,.2,1.64,1.52,green,dy=-.7,t=.48)
    for i in sides:
        post(x+i*4.73,-102.5,10.52,.82,.05,'ab3631',14)
        box(x+i*3.23,-101.23,10.31,5.7,.15,.17,brass)
    with moving('Floatplane propeller',(x,-99.43,10.75),'y',360,2):
        rod((x,-99.6,10.75),(x,-99.05,10.75),.41,iron,10,.46)
        for i in range(3):
            def blade(r):return x+r*cos(i*tau/3),-99.43,10.75+r*sin(i*tau/3)
            rod(blade(.3),blade(1.52),.16,tar,5,.67)
            rod(blade(1.52),blade(1.73),.11,gold)
    with moving('Launch cradle',(8,-110,8),'ty',12,12):
        box(8,-110,7.81,3.33,7,.55,slate)
        box(8,-110,8.36,1.7,7.4,1.22,steel,.67,oak,t=1.4)
        box(8,-110,9.58,2,9,.07,tar,.88)
        box(8,-110,9.65,1.9,6,.8,canvas,.48,t=.85)
        for i in range(4):box(8,-112.4+i*1.6,10.45,1.6,.08,.04,rust)
        for s in sides:
            box(8+s*.923,-110,9.71,.07,5.1,.43,tar)
            for j in range(5):
                box(8+s*.966,-112+j,9.77,.028,.8,.31,'466775')
            rod((8+s*.81,-113,10.48),(8+s*.81,-107,10.48),.048,oak)
            box(8+s*.93,-110,9.36,.11,7.56,.13,oak)
    # Annular base, ladder, inspection platform and guide markings.
    post(0,-121,7,2.37,4,iron,16)
    for z,r,h,c in [(7,2.97,.12,tar),(7.12,2.71,.26,slate),(10.26,2.77,.27,slate),(10.53,2.46,.43,tar)]:
        post(0,-121,z,r,h,c,16)
    for i in range(16):
        a=tau*i/16
        post(2.53*cos(a),-121+2.53*sin(a),7.38,.097,.18,mist,5)
    for s in sides:
        post(2.43,-121+s*.37,7.34,.066,3.57,mist,5)
        stripe(3.65*s,-116,7.025,3.65*s,-92,.072,canvas)
        for i in range(9):
            y=-116+i*2.84
            stripe(3.68*s,y,7.026,4.54*s,y,.11,canvas)
    for j in range(9):
        rod((2.43,-121.37,7.59+j*.33),(2.43,-120.63,7.59+j*.33),.056,steel,4)
    with moving('Crane and canvas sling',(0,-121,11),'z',16,12):
        for s in sides:
            p=(s*1.8,-121,11)
            rod(p,(0,-121,24),.29,iron)
            rod(p,(s*.56,-109,17),.27,steel)
            rod((0,-121,24),(s*.56,-109,17),.092,black)
            rod((0,-121,24),(s*2,-125,11.86),.105,tar)
            rod(p,(s*2,-125,11.86),.21,iron)
            for j in range(6):
                rod((s*(1.8-j*.3),-121,11+j*2.16),(-s*(1.5-j*.3),-121,13.16+j*2.16),.09,slate)
        box(0,-124,11.32,4.2,2.21,1.61,slate,.3)
        box(0,-121.8,11,4.2,6.52,.48,steel,.77,deck)
        rod((-.56,-109,17),(.56,-109,17),.31,iron)
        soft_patch(base,0,-109,7.017,2.05,2.05,'26313a',slate)
        box(0,-109,9,2.6,2.6,1.57,oak,.21)
        for j in range(8):
            box(-1.04+j*.297,-109,10.57,.27,2.51,.03,[oak,'b09a74','a48d6b'][j%3])
        for s in sides:
            for k in range(4):
                box(1.3*s,-109,9.19+k*.39,.035,2.17,.35,[oak,'ac936b'][k%2])
                box(0,-109+1.3*s,9.19+k*.39,2.17,.035,.35,[oak,'ac936b'][k%2])
            for i in sides:
                box(1.31*s,-109+i*.94,9,.075,.14,1.58,canvas)
                box(0,-109+1.33*s,9.73+i*.59,2.25,.067,.13,canvas)
            box(s*.84,-109,9, .12,2.65,1.61,tar)
            for i in sides:rod((s*.84,-109+i*1.3,10.61),(0,-109,12),.055,canvas)
        rod((0,-109,12),(0,-109,17),.073,tar)
        rod((-.16,-109,12.27),(.16,-109,12.27),.32,brass,10)
        for s in sides:
            rod((s*.14,-109,12.27),(s*.14,-109,17),.04,iron,4)


def fittings():
    for s in sides:
        # Open galleries and awning-covered stowage at the deck edge.
        for y in (-34,-20,-9,2,14,25,33):
            x=s*16.95
            post(x,y,7,1.65,1.45,slate,10,1.26)
            post(x,y,8.45,2.23,1.27,iron,12,1.08)
            post(x,y,9.72,2.16,.05,tar,12)
            box(x,y,9.77,2.14,2.51,1.13,steel,.42,slate,t=.78)
            box(x,y-3.43,7,1.65,1.6,1.62,slate)
            box(x,y-3.43,8.62,1.83,1.72,.21,mist)
        for y in (-59,-52,-45,43,52,61):
            x=s*13.91
            box(x,y,7,2.84,4.56,.48,slate)
            box(x,y,7.48,2.67,4.37,1.64,random.choice([canvas,oak,steel]),.54,t=.78)
            for i in sides:box(x,y+i*.93,9.12,2.06,.14,.06,tar)
        for y in (-81,83,90):
            x=s*9.26
            z=7.17 if y==90 else 7.03
            box(x,y,z,3,3.43,.75,iron,.38,slate)
            for i in range(5):box(x,y-1.21+i*.57,z+.75,2.66,.21,.15,mist)
        x=s*11.42
        box(x,20,7,4.4,11,6.8,iron,1.2)
        box(x,20,13.8,6,12,.62,steel,1.3,slate)
        rail((s*14.35,15.6,14.42),(s*14.35,24.4,14.42))
        for i in range(3):
            post(s*11,17+i*3,14.42,.87,2.58,shade,8)
            post(s*11,17+i*3,17,.99,.25,iron,8)
        for y in (-31,11,22):
            box(s*12.87,y-4.6,11.42,4.97,1.67,.58,iron,top=deck)
            rod((s*14,y,7),(s*14,y-4,12),.11,mist)
            rod((s*15,y,7),(s*15,y-4,12),.11,mist)
            for i in range(9):
                box(s*14.5,y-.41*i,7+i*.51,1.17,.52,.13,steel)
        for i in range(5):
            x=s*(1.1+i*1.88)
            y=96-i*.34
            box(x,y,7.25,2,.38,1.82,iron)
            rod((x,y,9.06),(x,y-1.3,7.23),.1,slate)
        for i in range(7):
            x=s*(2.7+i*.78)
            box(x,-90,7,.68,3.56,.42,steel)

shell()
fittings()
for args in [(69,8,1,1),(46,13.9,1,1),(-66,8,-1,1),(29,16,1,.53),(-46,16,-1,.53)]:
    mass(*args)
pagoda()
uptake()
stern()
print('budget',len(base.v),sum(len(p)-2 for p in base.f))
bake(base)
finish((0,-108,10.5))
