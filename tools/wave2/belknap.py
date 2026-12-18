"""CG-26 as Sixth Fleet flagship. Reconstructed from Mediterranean period views."""
from slip import *
from cg47 import hatch, lifering, director
from frigate_pair import vents
from kidd import companionway


def block(a,b,z,w,h,cut=.54):
    y=(a+b)/2
    box(0,y,z,w,b-a,h-.17,steel,cut)
    box(0,y,z+h-.36,w+.11,b-a+.11,.17,shade,cut)
    box(0,y,z+h-.19,w+.38,b-a+.38,.19,pale,cut,deck)


def windows(x,y,z,w,l,k,n):
    # Fascia cants out from the sill. Continue the glazing around both corners.
    box(x,y,z,w,l,1.16,ash,k)
    a=ring(x,y,z+1.16,w,l,k)
    b=ring(x,y,z+2.21,w+.43,l+.47,k+.1)
    for i,count in enumerate([n,4,2,n,2,4,2,n]):
        c,d,e,f=[V(v) for v in (a[i-1],a[i],b[i-1],b[i])]
        for j in range(count):
            for u,v,color in [(0,.16,ash),(.16,1,glass if j%3 else ink)]:
                add([p.lerp(q,(j+t)/count) for p,q,t in [(c,d,u),(c,d,v),(e,f,v),(e,f,u)]],color)
    box(x,y,z+2.21,w+.78,l+.84,.25,pale,k+.21,deck)


def illuminator(y,z):
    # Dark, covered SPG-55 antenna with two side trunnions and feed supports.
    post(0,y,z,1.43,.93,steel,16,.8)
    post(0,y,z+.93,1.26,.29,deck,16)
    box(0,y-.33,z+1.22,2.39,2.36,1.32,shade,.36,deck)
    p=V((0,y+.11,z+2.61))
    d=V((0,.93,.367)).normalized()
    rod(p-d*1.28,p+d*.12,1.04,black,16,1.49)
    rod(p+d*.1,p+d*.28,1.57,shade,20)
    rod(p+d*.28,p+d*.47,1.49,'494949',20,.78)
    for s in sides:
        rod((s*1.07,y,z+1.26),p+V((s*1.45,0,0)),.21,ash,6)
        rod(p+V((s*1.16,0,0))+d*.37,p+d*1.56,.047,steel,4)
        box(s*1.52,y,z+2.25,.52,.97,.72,deck,.15)
    rod(p+d*1.42,p+d*1.83,.22,black,8)


def command(z):
    # Magazine and loading house, flagship accommodation, stepped director tower.
    block(-7,33.8,z,11.82,5.94,1.1)
    block(-6.9,24,z+5.94,11.25,3.08)
    block(-5,16.8,z+9.02,9.45,3.18)
    block(24,29,z+5.94,9.78,1.06)
    for s in sides:
        x=s*1.56
        box(x,33.82,z+.32,2.63,.14,4.82,deck)
        box(x,33.93,z+.4,2.31,.13,4.52,ash)
        for j in range(2):
            box(x,34.03,z+1.11+2.58*j,2.31,.12,.14,steel)
        box(x,35.12,z+.1,1.61,2.86,.33,shade,top=deck)
        for i in sides:box(x+i*.67,35.17,z+.4,.1,2.8,.1,pale)
        hatch(s*5.92,30,z+.06,s)
        lifering(s*6,28.59,z+1.46,s)
        vents(s*5.92,24.78,z+1,s,4.43)
        ladder(s*6.12,31.65,z,5.94)
        for y in (22,28,30.5):
            box(s*5.92,y,z+3.67,.29,1.66,1.34,ash,.08,shade)
        rod((s*5.96,-6,z+2.81),(s*5.96,32.54,z+2.81),.091,ash,4)
        # Open passage under the projecting gallery, with capsule racks.
        x=s*7.67
        box(s*6.73,6,z+5.62,2.45,25.6,.31,ash,.29,deck)
        rail((x,-6.46,z+5.93),(x,18.6,z+5.93))
        for i in range(8):
            y=-5.73+3.35*i
            rod((s*5.95,y,z+4.07),(x,y,z+5.72),.115,shade,4)
            if i%3==0:
                hatch(s*5.92,y,z+.15,s)
                ladder(s*6.12,y+1.13,z+2.73,3.2)
            else:
                vents(s*5.94,y,z+.82,s,2.5)
            for j in range(1+i%2):
                h=z+3.12+j*.94
                rod((s*6.7,y-1.22,h),(s*6.7,y+1.22,h),.45,pale,6)
                for t in sides:
                    a=y+t*.77
                    rod((s*6.7,a-.067,h),(s*6.7,a+.067,h),.49,shade,6)
                    box(s*6.32,a,h-.52,1.49,.12,.16,shade)
        for y in (-4.2,2.9,8.3,13.4,19.6):
            vents(s*5.65,y,z+6.94,s,3.06)
        hatch(s*5.66,16.68,z+6.05,s)
        ladder(s*5.83,11.1,z+5.94,3.08)
        rail((s*5.69,-6.42,z+9.02),(s*5.69,23.35,z+9.02))
        for y in (-2.37,1.23,4.83):
            for j in range(3):
                box(s*4.74,y+j*.94,z+10.45,.12,.59,.46,glass)
        hatch(s*4.76,8.5,z+9.15,s)
        lifering(s*4.8,7.15,z+10.49,s)
        rail((s*4.79,-4.46,z+12.2),(s*4.79,16.2,z+12.2))
        rod((s*4.17,25.46,z+7),(s*6.75,29.28,z+14.2),.083,ash,5,.39)
        post(s*4.17,25.46,z+7,.23,.7,shade)
    rail((-4.66,33.84,z+5.94),(4.66,33.84,z+5.94))
    illuminator(20.68,z+9.02)
    illuminator(14.1,z+12.2)
    windows(0,8.24,z+12.2,9.41,5.96,1.23,10)
    for s in sides:
        box(s*6.21,8.08,z+12,3.72,5.7,.32,ash,.34,deck)
        box(s*7.98,8.14,z+11.91,.19,5.46,.21,shade)
        box(s*7.91,8.24,z+13.19,.32,5.44,.09,pale)
        rail((s*4.8,5.49,z+12.3),(s*7.63,5.49,z+12.3))
        for y in (12.96,15.28):
            box(s*4.77,y,z+9.83,.18,1.33,.63,shade)
            vents(s*4.87,y,z+9.87,s,1.19)
        rail((s*5.26,25.19,z+5.94),(s*5.26,32.59,z+5.94))
        rail((s*4.68,16.29,z+12.2),(s*2.11,16.29,z+12.2))
        box(s*7.89,8.24,z+12.32,.23,5.36,.88,ash)
        box(s*6.27,10.81,z+12.32,3.16,.26,1,ash)
        box(s*8.03,9.39,z+12.52,.14,1.71,.46,ink)
        box(s*8.1,9.82,z+12.61,.14,.49,.29,'46946f' if s>0 else red)
        for y in (6.03,9.99):
            rod((s*4.73,y,z+9.61),(s*7.61,y,z+12.06),.16,shade,4)
            post(s*7.17,y,z+12.31,.143,1.37,shade)
            rod((s*7.17,y-.25,z+13.74),(s*7.17,y+.29,z+13.74),.33,ash,8)
            rod((s*7.17,y+.29,z+13.74),(s*7.17,y+.35,z+13.74),.26,black,8)
        rail((s*4.52,6.18,z+14.66),(s*4.52,10.34,z+14.66))
        post(s*3.82,7.65,z+14.66,.39,.99,ash)
        oval(s*3.82,7.65,z+15.69,.49,.49,.61,white,8)
    rail((-3.32,11.43,z+14.66),(3.32,11.43,z+14.66))
    box(0,8.15,z+14.66,3.55,3.24,.62,steel,.31,deck)
    post(0,8.15,z+15.28,.49,.84,ash)
    box(0,8.15,z+16.12,4.31,.47,.38,pale)


def boats(z):
    block(-18,-7,z,8.21,5.86)
    for s in sides:
        x=s*6.44
        y=-12.51
        boat(x,y,z+.42)
        box(x,y+.55,z+2.99,1.68,3.18,.17,white,.28)
        for j in sides:
            a=y+j*4.26
            rod((s*4.64,a,z),(s*5.37,a,z+6.09),.31,steel,6,.71)
            rod((s*5.37,a,z+6.09),(x,y+j*2.37,z+5.48),.18,pale)
            rod((x,y+j*2.37,z+5.48),(x,y+j*2.37,z+4.56),.061,black)
            rod((s*4.64,a,z+.31),(x,a,z+3.43),.14,shade)
        rail((s*4.12,-17.5,z+5.86),(s*4.12,-7.46,z+5.86))
        # Opposed Harpoon banks on the short waist deck.
        for j in sides:
            for k in (0,1):
                a=V((-s*1.51,-12.4+2.44*s+j*.49,z+6.62+k*1.12))
                d=V((s*.88,0,.475))
                rod(a,a+d*5.48,.467,ash,8)
                rod(a+d*5.48,a+d*5.63,.49,deck,8)
                for t in (1,4.44):rod(a+d*t,a+d*(t+.16),.5,shade,8)
        for x,h in ((-.58,1.04),(2.36,2.73)):
            box(x*s,-12.4+2.44*s,z+5.86,.51,2.34,h,shade)


def flight(z):
    # Open side galleries under the landing spot and two aft access ladders.
    block(-55.1,-37,z,7.7,2.82)
    for s in sides:
        for y in (-52,-45,-40):
            vents(s*3.86,y,z+.88,s,2.52)
        rail((s*6.81,-55.4,z),(s*6.81,-38,z),.83)
    box(0,-46.5,z+2.71,16.26,19.13,.29,ash,1.65,'414b50')
    for s in sides:
        x=s*6.99
        for j in range(7):
            a=-54.39+j*2.64
            post(x,a,z,.141,2.74,ash,5)
            rod((x,a,z+1.65),(x,a+1.04,z+2.81),.083,shade,4)
            rod((s*3.8,a,z+1.72),(x,a,z+2.81),.083,steel,4)
        for i in range(3):
            rod((s*(8.12+.39*i),-54.4,z+3),(s*(8.12+.39*i),-38.6,z+3),.044,ash,4)
        for j in range(11):
            a=-54.37+1.57*j
            rod((s*8,a,z+3),(s*8.96,a,z+3),.057,steel,4)
        companionway(s*5.72,-58.52,z,2.55,3)
        stripe(s*7.24,-54.4,z+3.03,s*7.24,-38.65,.19,white)
        stripe(s*7.24,-54.4,z+3.03,s*5.86,-55.4,.19,white)
        for i in range(5):
            box(s*7.75,-53.5+i*3.49,z+3,.29,.47,.09,'83c7b5')
    stripe(-5.91,-55.4,z+3.03,5.91,-55.4,.19,white)
    stripe(-7.34,-38.67,z+3.03,7.34,-38.67,.19,white)
    stripe(0,-55.37,z+3.04,0,-38.65,.24,white)
    circle(0,-47.64,z+3.03,4.75,.25,white)
    stripe(-1.36,-47.64,z+3.05,1.36,-47.64,.26,white)


def after(z):
    block(-37,-18,z,9.54,6.04)
    block(-34.2,-18.1,z+6.04,8.56,2.96)
    box(0,-37.04,z+3,5.67,.14,3.03,deck)
    box(0,-37.15,z+3,5.28,.14,2.95,ash)
    box(0,-37.23,z+3.02,5.19,.095,1.02,'d39d49')
    for i in range(5):box(0,-37.24,z+4.15+i*.35,5.18,.09,.053,shade)
    windows(3.46,-35.48,z+6.04,2.52,2.87,.43,4)
    director(0,-31.47,z+9,1.14,pi-.12)
    for s in sides:
        x=s*7.15
        box(s*6.72,-33,z+2.96,5.13,6.32,.36,pale,.72,deck)
        post(x,-33,z+3.32,1.31,.18,shade,12)
        circle(x,-33,z+3.34,1.69,.09,gold)
        for j in sides:
            y=-33+2.29*j
            post(x,y,z,.145,3,steel,6)
            rod((x,y,z+.71),(x+s*1.76,y,z+3),.14,shade,4)
            rail((s*4.93,y+.68*j,z+3.32),(s*8.51,y+.68*j,z+3.32))
        box(s*6.23,-23.83,z+2.73,3.36,11.98,.27,ash,.41,deck)
        for y in (-29,-24,-19):post(s*7.58,y,z,.133,2.8,steel,5)
        rail((s*7.85,-29.52,z+3),(s*7.85,-18.35,z+3))
        hatch(s*4.79,-27,z+3.13,s)
        lifering(s*4.87,-28.27,z+4.58,s)
        ladder(s*4.99,-25.14,z+3,3.04)
        vents(s*4.79,-21.45,z+4,s,4.36)
        vents(s*4.29,-24,z+7,s,5.79)
        rail((s*4.28,-33.6,z+9),(s*4.28,-18.71,z+9))
        post(s*3.6,-28.28,z+9,.094,8.51,pale,5,.38)
        # Triple torpedo tubes beneath the after deck walk.
        for i in (-1,0,1):
            a=V((s*5,-23+i*.59,z+.94))
            d=V((s*.92,-.39,0))
            rod(a,a+d*2.93,.27,ash,7)
            rod(a+d*2.93,a+d*3.08,.27,black,7)
        post(s*6.29,-23.5,z,.73,.74,shade)


def foundations(z):
    for y,r,h in ((42.5,2.71,.6),(-64.8,2.46,.35)):
        post(0,y,z-.04,r,h,shade,24)
        post(0,y,z+h-.09,r+.07,.09,steel,24)
        post(0,y,z+h-.012,r*.91,.018,deck,24)
        if y<0:circle(0,y,z+.03,4.17,.13,'c09254')


def draw(z):
    from us_macks import pair
    command(z)
    boats(z)
    after(z)
    flight(z)
    foundations(z)
    pin=pair('belknap',(1,z+12.2),(-23,z+9))
    return pin,[('mk10',0,42.5,z+.6,1),('mk42',0,-64.8,z+.35,-1),
                *[('phalanx',s*7.15,-33,z+3.5,s) for s in sides]]
