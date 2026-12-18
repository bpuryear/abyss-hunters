"""CG-47's original open masts and staggered gas turbine uptakes."""
from slip import *


def uptake(x,y):
    box(x,y,12.18,6.75,7.35,4.26,steel,.66,deck)
    box(x,y,16.4,6.92,7.5,.21,ash,.7,deck)
    box(x,y,16.6,4.82,7.2,1.58,ash,.8,deck)
    for s in sides:
        # Four separate intake banks with shaded slots and a proud drip ledge.
        box(x+s*3.4,y,15.74,.35,6.18,.21,ash)
        for offset in (-2.25,-.75,.75,2.25):
            def face(z,h,c,depth):
                add([(x+s*depth,y+offset+b,a) for b,a in
                     [(-.63,z),(.63,z),(.63,z+h),(-.63,z+h)]][::s],c)
            face(12.93,2.55,deck,3.39)
            for j in range(5):
                face(13.06+j*.48,.13,shade,3.42)
        # Segmented outer jackets, flared lips and recessed throats.
        def rim(r,z):
            return [(x+r*cos(i*tau/14),y+s*1.785+r*sin(i*tau/14),z) for i in range(14)]
        layers=[(1.72,18.12),(1.72,18.68),(1.62,18.79),(1.62,22.4),
                (1.75,22.52),(1.75,24),(1.47,24),(1.42,22.54)]
        rings=[rim(*p) for p in layers]
        for a,b,c in zip(rings,rings[1:],[black,deck,'33383a',black,'292d30',deck,ink]):
            join(a,b,c)
        add(rings[-1],'10171c')
        xx=x-copysign(2.11,x)
        post(xx,y+s*1.58,18.14,.22,.79,shade,6)
        post(xx,y+s*1.58,18.8,.104,12.3,black,4,.38)


def yardarm(y,z,w,foot):
    box(0,y,z,w*2,.53,.28,black)
    for s in sides:
        rod((0,y,z-3.1),(s*w*.94,y,z),.11,black,4)
        rod((0,y,z+2.28),(s*w,y,z+.23),.055,deck,3)
        for t,h in [(.49,2.4),(.83,1.25),(.92,2.05)]:
            post(s*w*t,y,z+.24,.078,h,deck,4,.49)
        for i in range(2):
            rod((s*(w-.52-i*1.05),y,z),(s*(2.42-i*.53),y+.7,foot),.044,deck,3)


def foremast():
    post(0,19,15.18,.63,19.22,black,8,.52)
    for s in sides:
        foot=V((s*2.19,21.4,15.18))
        head=V((s*.64,20.24,25.38))
        rod(foot,head,.22,black,5)
        for i in range(3):
            a=foot.lerp(head,i/3)
            b=foot.lerp(head,(i+1)/3)
            rod(a,(0,19,b.z),.127,black,4)
            rod(b,(0,19,b.z),.12,black,4)
            rod(a,(-b.x,b.y,b.z),.11,deck,4)
    box(0,20.45,25.3,3.3,4.8,.36,black,.53,deck)
    post(0,21.33,25.56,1.14,.64,shade,10)
    rounded(0,21.33,27.48,1.48,1.48,1.58,white)
    yardarm(19,30.23,7.31,15.18)
    rod((-6.78,19,30.29),(-6.78,19,25.9),.037,ash,5)
    rod((-6.78,19,25.9),(-2.5,19,15.18),.037,ash,5)
    post(-6.78,19,30.23,.091,.32,gold)
    post(0,19,32.76,.54,.4,ash,8)
    post(0,19,34.4,.083,.6,pale,5)
    box(0,20.55,30.21,2.62,3.22,.29,deck)
    post(0,21.51,30.5,.36,1.08,shade,6)
    box(0,21.51,31.58,4.72,.36,.31,ash)


def air_search():
    # Fixed SPS-49 screen. Bow the ribs about the centre and rake their tops.
    post(0,-9.65,29.6,.77,1.46,deck,8,.64)
    box(0,-9.65,31,2.12,1.6,.84,black)
    def grid(i,j):
        return V((i*.91+j*.058,-10.53+i*.37+i*i*.022+j*.146,31.65+j*.68))
    for i in range(-4,5):
        rod(grid(i,0),grid(i,4),.1,deck,4)
    for j in range(5):
        for i in range(-4,4,2):
            rod(grid(i,j),grid(i+2,j),.115 if j in (0,4) else .075,black,4)
    for s in sides:
        rod((0,-9.65,31.42),grid(s*4,2),.124,black,4)
        rod(grid(s*3,0),grid(s*1,4),.075,shade,3)
        rod(grid(s*2,0),(0,-12.07,32.79),.087,deck,3)
    box(0,-12.07,32.62,.58,.39,.47,black)


def mainmast():
    # The after legs carry the scanner shelf. The forward post continues
    # above the last bay to the long signal yard and lookout platform.
    y=-3.54
    post(0,y,12.18,.63,24.12,black,8,.78)
    for s in sides:
        foot=V((s*3.1,-9.89,12.18))
        head=V((s*1.6,-9.39,29.36))
        rod(foot,head,.25,black,6)
        for i in range(5):
            a=foot.lerp(head,i/5)
            b=foot.lerp(head,(i+1)/5)
            rod(b,(0,y,b.z),.168,black,4)
            rod(a,(0,y,b.z),.135,black,4)
            rod((0,y,a.z),b,.128,deck,4)
            rod(a,(-b.x,b.y,b.z),.137,black,4)
            if s==1:rod(b,(-b.x,b.y,b.z),.165,black,4)
        rod(head,(0,y,35.89),.209,black,5)
        rod((s*1.29,-4.13,12.18),(s*.79,y,35.85),.184,black,5)
        for i in range(6):
            z=15.62+i*3.44
            rod((s*(1.22-i*.07),-4.05+i*.085,z),(0,y,z),.139,deck,4)
    box(0,-9.13,29.32,5.6,4.94,.34,black,.44,deck)
    for s in sides:
        rail((s*2.67,-11.16,29.66),(s*2.67,-7.23,29.66))
    rail((-2.34,-11.48,29.66),(2.34,-11.48,29.66))
    air_search()
    yardarm(y,35.83,8.64,12.18)
    post(0,y,36.06,.61,3.12,black,8)
    post(0,y,38.41,.65,.94,deck,10,3.1)
    post(0,y,39.27,2.24,.51,black,10)
    for i in range(10):
        def stanchion(j,z):
            return (2.13*cos(j*tau/10),y+2.13*sin(j*tau/10),z)
        rod(stanchion(i,39.74),stanchion(i,40.71),.053,deck,3)
        rod(stanchion(i,40.71),stanchion(i+1,40.71),.054,deck,3)
    post(0,y,39.78,.365,5.86,deck,7,.62)
    for i in range(4):
        box(0,y,40.47+i*1.23,1.39,.27,.18,black)
    post(0,y,45.61,.76,.39,black,8)


def tops():
    uptake(1.7,12)
    uptake(-1.7,-17)
    foremast()
    mainmast()
