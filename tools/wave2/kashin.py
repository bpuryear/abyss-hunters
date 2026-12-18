"""Smetlivy, Project 61, early 1987 before the Project 01090 yard period.
Profile and pennant chronology https://russianships.info/eng/warships/project_61.htm
"""
from slip import *
from frigate_pair import door, vents, director
from cg47 import lifering
from grisha import rbu

oxide='914a36'


def pennant(s):
    # Paint on the flared .32 to .46 panel, accounting for the stem rake.
    def point(x,h,offset):
        t=(4.24-h)/3.7
        def edge(u,w):
            return V((7.9*w*(1-t*(.008+.56*u**3)),72*u-5.1*t*u**3,h))
        a,b=edge(.32,.983),edge(.46,.945)
        y=28+s*x-.17*(h-2.35)
        return (s*(a.lerp(b,(y-a.y)/(b.y-a.y)).x+offset),y,h)
    for j in (-1,0,1):
        path=[(-.68,1),(.68,1),(-.32,0)] if j else [(-.49,.81),(.13,1),(.13,0)]
        for i,(a,b) in enumerate(zip(path,path[1:])):
            for c,g,d in [(ink,.045,-.086),(white,.087,0)]:
                p,q=[V((j*1.96+x-d,1.26+2.18*y+d)) for x,y in (a,b)]
                u=(q-p).normalized()*.145
                v=V((-u.y,u.x))
                add([point(*k,g+i*.008) for k in (p-u-v,q+u-v,q+u+v,p-u+v)],c)


def landing(z):
    # Open Ka-25 platform. Leave the forward end clear for the after gun.
    y=-61.7
    box(0,y,z,11.17,14.31,.094,shade,.94,'71463b')
    h=z+.13
    circle(0,y,h,4.34,.225,white)
    circle(0,y,h,1.04,.135,white)
    for s in sides:
        stripe(0,y+s*1.23,h,0,y+s*6.77,.19,white)
        stripe(1.21*s,y,h,5.19*s,y,.17,white)
        stripe(5.12*s,y-6.4,h,5.12*s,y+6.4,.16,gold)
        stripe(s*1.05,y+5.22,h,0,y+6.77,.18,white)
        for i in range(7):
            post(s*5.42,y-6+i*2,z+.094,.105,.092,pale,6)
        for i in range(4):
            x=s*(1.6+i)
            for j in range(5):
                post(x,y+2.41*(j-2),z+.094,.097,.019,deck,6)
        box(s*3.14,-70.52,z,2.47,1.21,.32,steel,.13,deck)
        for t in sides:
            box(s*3.14+t*.58,-70.52,z+.32,1.01,1,.14,ash)
        rail((0,-71.92,z),(s*5.22,-71.92,z),.78)
    post(0,-71.69,z,.089,4.63,ash,6,.46)
    post(0,-71.69,z+4.63,.11,.11,gold)


def bridge(z):
    # Plated conning position, projecting signal bridge and open wing tubs.
    box(0,20.88,z,9.18,10.48,2.35,steel,1.02,oxide,-.24,.93)
    box(0,20.86,z+2.35,13.51,9.54,.2,pale,1.33,oxide)
    h=z+2.55
    glasshouse=[ring(0,21.09+d,h+i,w,l,1.23) for i,d,w,l in
                [(0,0,7.48,7.55),(1.12,0,7.48,7.55),(1.23,0,7.64,7.71),
                 (2.32,.15,8.01,8.12),(2.35,.15,8.24,8.35),(2.55,.15,8.24,8.35)]]
    for a,b,c in zip(glasshouse,glasshouse[1:],(ash,pale,'193644',black,pale)):
        join(a,b,c)
    add(glasshouse[-1],oxide)
    for i in range(8):
        n=ceil((V(glasshouse[2][i])-V(glasshouse[2][i-1])).length/.96)
        for j in range(n):
            rod(*[V(r[i]).lerp(V(r[i-1]),j/n) for r in glasshouse[2:4]],.072,pale,4)
    for s in sides:
        for y in (18.11,21.26,23.32):
            rod((s*4.36,y,z+.29),(s*6.62,y,h-.17),.156,shade,4)
            rod((s*4.31,y,z+1.42),(s*6.62,y,h-.17),.091,ash,4)
        for y in (17.48,20.13,22.18,24.18):
            rod((s*4.28,y,z+1.63),(s*4.56,y,z+1.63),.211,ink,9)
        x=s*6.61
        box(x,20.89,h,.17,6.96,1.17,steel)
        box(x,20.89,h+1.17,.21,6.96,.091,pale)
        loft([[(x,24.24,a),(x+s*.12,24.37,a),(s*5.48,25.54,a),(s*5.31,25.42,a)][::s]
              for a in (h,h+1.17)],ash,pale)
        box(s*4.53,25.45,h,1.92,.17,1.21,ash)
        rail((x,17.44,h),(s*4,16.43,h),1)
        lifering(x,20.96,h+.64,s)
        box(s*6.74,23.54,h+.79,.41,.91,.32,black)
        post(s*6.84,23.54,h+1.11,.14,.24,orange if s<0 else '51b881')
        for y in (18.68,23.68):
            post(s*5.43,y,h,.16,1.45,shade)
            rod((s*5.43,y-.31,h+1.52),(s*5.43,y+.39,h+1.52),.37,pale,10)
            rod((s*5.43,y+.39,h+1.52),(s*5.43,y+.42,h+1.52),.29,'ffe8bb',10)
        rail((s*4,18.41,h+2.55),(s*4,23.92,h+2.55),.84)
        post(s*3.58,18.57,h+2.55,.092,5.47,shade,5,.27)
        box(s*2.97,19.68,h+2.55,.75,1.67,.81,steel,.12,deck)


def tubes(z):
    # Single centreline quintuple PTA-53, forward doors and exposed breeches.
    post(0,-8.28,z,2.06,.39,shade,16)
    box(0,-8.28,z+.39,4.14,5.42,.34,steel,.43,deck)
    h=z+1.14
    for i in range(-2,3):
        x=.804*i
        rod((x,-12.46,h),(x,-4.16,h),.365,steel,9)
        for y in (-12.45,-10.89,-8.36,-5.84,-4.45):
            rod((x,y,h),(x,y+.14,h),.402,pale,8)
        for y,d in [(-12.45,-1),(-4.16,1)]:
            rod((x,y,h),(x,y+.088*d,h),.31,deck,9)
            rod((x,y+.088*d,h),(x,y+.12*d,h),.254,ash,9)
        box(x,-4.52,h+.34,.142,.81,.097,shade)
    box(0,-8.79,h+.28,1.47,1.73,.89,ash,.14,deck)
    post(0,-8.89,h+1.17,.45,.15,pale,10)


def bomb_thrower(x,y,z):
    # Six large tubes on the after RBU-1000 in two symmetric banks.
    post(x,y,z,1.12,.24,shade,12)
    box(x,y,z+.24,1.48,1.47,1.06,ash,.11)
    rod((x-1.09,y,z+1.34),(x+1.09,y,z+1.34),.39,steel)
    a=V((0,-.917,.399))
    for i in range(6):
        t=(i-2.5)*.51
        p=V((x+1.13*sin(t),y+.39*cos(t),z+1.26+1.02*cos(t)))
        rod(p-a*.94,p+a*.97,.252,ash,8)
        rod(p+a*.67,p+a*.96,.278,shade,8)
        rod(p+a*.97,p+a*1.01,.211,ink,8)
        rod(p-a*.94,p-a*.97,.186,deck,8)


def cutter(s,z):
    x=s*6.13
    for y in (-11.18,-5.54):
        rod((s*4.25,y,z),(s*4.64,y,z+3.28),.168,steel)
        rod((s*4.64,y,z+3.28),(x,y,z+4.14),.138,pale)
        rod((s*4.53,y,z+2.17),(x,y,z+4.14),.089,ash)
        post(x,y,z+1.52,.041,2.62,deck,4)
        box(x,y,z,1.83,.29,.78,shade)
    box(x,-8.36,z+.51,1.79,6.68,.98,'465953',.81,deck,t=1.21)
    box(x,-8.36,z+1.49,2.29,8.24,.17,pale,1.06,deck)
    if s>0:
        box(x,-7.77,z+1.66,1.81,3.52,.61,ash,.34)
        box(x,-7.77,z+2.27,1.74,3.48,.51,glass,.35)
        box(x,-7.77,z+2.78,1.91,3.64,.13,white,.4)
        for y in (-8.41,-7.21):
            box(x,y,z+2.27,1.79,.095,.51,pale)
    else:
        for i in range(6):
            box(x,-11.21+1.14*i,z+1.66,1.94,.3,.091,'b98862')


def casing(z,a,b,w):
    y=(a+b)/2
    box(0,y,z,w,b-a,2.4,steel,.84)
    box(0,y,z+2.4,w+.19,b-a,.15,pale,.93,oxide)


def draw(z):
    from kashin_masts import rigging
    landing(z)
    # Narrow-waisted deckhouse between launcher magazines. Outboard platforms
    # carry the cutters, saluting pieces and the short-range mortar battery.
    casing(z,-43.34,-30.8,9.44)
    casing(z,-30.8,-13.29,12.81)
    casing(z,-13.29,-3.58,8.36)
    casing(z,-3.58,32.22,12.81)
    casing(z,32.22,42.94,9.88)
    h=z+2.55
    bridge(h)
    tubes(h)
    casing(h,-17.61,-12.76,7.77)
    director(30,h,1,1.15)
    director(-21,h,-1,1.15)
    for s in sides:
        pennant(s)
        cutter(s,h)
        rbu(s*4.79,28.85,h)
        bomb_thrower(s*4.76,-19.73,h)
        for a,b,x in [(-42.41,-31.74,4.69),(-29.81,-14.23,6.37),
                      (-2.67,31.25,6.37),(33.22,41.98,4.91)]:
            rail((s*x,a,h),(s*x,b,h),.85)
            for y in (a+1.1,b-1.2):
                door(s*(x+.034),y,z,s)
            vents(s*(x+.034),a+3.48,z+.95,s,1.96)
        for y in (-25.58,-22.43,-19.34,3.71,6.83,10.35,13.37):
            vents(s*6.41,y,z+.92,s,2.64)
        for y in (16.35,18.44,20.56,22.65,24.72,26.83,28.84):
            rod((s*6.39,y,z+1.69),(s*6.5,y,z+1.69),.194,ink,8)
        for y in (-12.05,-9.7,-7.42,-5.14):
            rod((s*4.17,y,z+1.69),(s*4.31,y,z+1.69),.189,ink,8)
        for y in (-18.04,23.71):
            lifering(s*6.41,y,z+1.29,s)
        # Banked life raft canisters, restrained across the rails.
        for y in (-29.08,-28,-26.92,8.31,9.39,10.47):
            x=s*6.54
            box(x,y,h,1.28,.66,.48,shade)
            for r,w,d,c in [(.371,1.67,0,white),(.39,.11,-.51,shade),(.39,.11,.51,shade)]:
                rod((x+d-w/2,y,h+.84),(x+d+w/2,y,h+.84),r,c,7)
        # Short saluting gun with open breech and handwheel.
        x=s*5.18
        post(x,15,h,.54,.15,shade,10)
        post(x,15,h+.15,.28,.94,ash,8,.63)
        box(x,15,h+1.09,.87,.54,.43,steel)
        rod((x,15,h+1.36),(x+s*1.73,15,h+1.98),.091,deck,7,.62)
        rod((x,14.74,h+1.11),(x,14.61,h+1.11),.21,pale,8)
        # Inclined companionways down from the missile galleries.
        for y,d in [(-43.45,-1),(43,1)]:
            rise=.24 if d>0 else 0
            x=s*3.45
            for t in sides:
                r=x+t*.49
                for a in (.08,.93):
                    rod((r,y,h+a),(r,y+d*2.19,z+a+rise),.054,pale,4)
                post(r,y+d*2.19,z+rise,.045,.93,steel,4)
            for i in range(9):
                box(x,y+d*(i+.5)*.24,h-(i+1)*(2.55-rise)/9,.96,.285,.093,ash,0,deck)
    for y,d in [(49.5,.64),(-49,.22)]:
        post(0,y,z,1.92,d,steel,24)
    for y in (37.5,-38):
        post(0,y,h,2.58,.22,shade,24)
    return rigging(),[
        ('ak726',0,49.5,z+.64,0,1),('volna',0,37.5,h+.22,0,1),
        ('volna',0,-38,h+.22,0,-1),('ak726',0,-49,z+.22,0,-1)]
