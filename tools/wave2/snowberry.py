"""HMCS Snowberry, extended forecastle. IWM FL 5516 and Charleston views.
Sizes, colours and obscured fittings are interpreted from photographs.
"""
from slip import *
from river43 import ladder, screen, carley

paint='d6ded8'
blue='7995a0'
green='496b69'
floor='506064'
oak='aa8862'


def platform(x,y,z,r):
    post(x,y,z-.23,r,.19,paint,28)
    post(x,y,z-.04,r,.04,floor,28)


def forward():
    # Raised gun flat on stanchions, with the ladder landing left open.
    post(0,17.1,4.08,1.04,.94,shade,16)
    platform(0,17.1,5.24,3.14)
    for i in range(15):
        def edge(j,z,r):
            a=-1.35+j*.389
            return (r*cos(a),17.1+r*sin(a),z)
        post(*edge(i,4.08,2.72),.073,.94,steel)
        post(*edge(i,5.24,3.05),.039,.81,pale,4)
        if i:
            for z in (5.65,6.05):
                rod(edge(i-1,z,3.05),edge(i,z,3.05),.032,pale,4)
    ladder(0,12.97,4.08,1.16,1.04)
    for s in sides:
        for y in (16,18.2):
            box(s*2.37,y,5.24,.56,1.11,.52,paint)
            box(s*2.37,y,5.76,.62,1.16,.075,ash)
        box(s*3.23,13.18,4.08,1.12,1.42,.56,shade,.12)
        for i in range(5):
            box(s*3.23,12.65+i*.26,4.64,1.15,.18,.08,ash)


def bridge():
    box(0,8.32,4.08,5.4,7.86,2.14,blue,.44)
    box(0,8.32,6.22,5.73,8.12,.18,paint,.5,floor)
    box(0,8.92,6.4,4.7,5.62,1.26,paint,.4)
    box(0,8.92,7.66,4.7,5.62,.65,glass,.4,dy=.1)
    box(0,8.89,8.31,5.38,6.38,.24,paint,.42,floor)
    for i in range(-3,4):
        box(i*.61,11.74,7.66,.085,.16,.65,paint,dy=.1)
    # Curved enclosed nose with a single square scuttle on either cheek.
    post(0,11.16,6.42,1.41,3.24,paint,20)
    post(0,11.16,9.66,1.47,.09,pale,20)
    post(0,11.16,9.75,1.36,.03,shade,20)
    for i in range(-2,3):
        a=1.13+i*.216
        u,v=sin(a+.44),-cos(a+.44)
        rod((v*1.34,11.16+u*1.34,8.93),(v*1.43,11.16+u*1.43,8.93),.14,steel,9)
        rod((v*1.43,11.16+u*1.43,8.93),(v*1.45,11.16+u*1.45,8.93),.101,ink,9)
    for s in sides:
        box(s*1.63,11.79,7.4,.64,.16,.71,ash)
        box(s*1.63,11.89,7.46,.5,.05,.57,ink)
        for i in range(6):
            box(s*2.36,6.79+i*.88,7.66,.14,.088,.65,pale,dy=.1)
        for y in (5.44,6.63,7.82,9.01):
            rod((s*2.69,y,5.46),(s*2.8,y,5.46),.179,shade,9)
            rod((s*2.8,y,5.46),(s*2.83,y,5.46),.127,ink,9)
        box(s*2.71,10.72,4.18,.13,.91,1.92,deck)
        box(s*2.8,10.72,4.26,.09,.76,1.76,pale,.04)
        box(s*2.89,10.89,5.14,.1,.28,.07,shade)
        ladder(s*3.32,4.5,4.08,2.32,1.69)
        box(s*3.26,6.68,6.21,1.19,1.08,.19,paint,0,floor)
        ladder(s*1.87,4.47,6.4,2.15,1.32)
        rail((s*2.75,7.3,6.4),(s*2.75,11.76,6.4))
        # Flared bridge wings, X-braced lockers outside lamp screens.
        box(s*3.49,9.41,8.34,3.36,4.1,.21,paint,.37,floor)
        x=s*3.94
        platform(x,7.6,8.55,1.58)
        a=pi if s<0 else 0
        screen(x,7.6,8.55,1.56,a-2.18 if s>0 else a-.35,
               a+.35 if s>0 else a+2.18,.76)
        box(s*5.13,9.77,8.55,.12,2.98,.72,paint)
        box(s*3.05,11.39,8.55,3.89,.15,.85,paint)
        box(s*3.05,11.39,9.4,3.95,.23,.07,white)
        box(s*3.93,11.61,8.11,1.91,.37,.97,paint)
        for t in sides:
            rod((s*3.93+t*.9,11.81,8.15),(s*3.93-t*.9,11.81,9.05),.049,pale)
        for y in (7.47,10.68):
            rod((s*2.67,y,4.39),(s*4.44,y,8.34),.093,pale)
            rod((s*2.7,y,6.28),(s*4.97,y,8.34),.079,steel)
        box(s*5.18,10.72,8.61,.28,.83,.42,shade)
        post(s*5.23,10.72,9.03,.13,.25,'bc5347' if s<0 else '448863')
        box(s*2.17,10.19,8.55,.72,1.16,.83,green)
        box(s*2.17,10.19,9.38,.81,1.24,.084,oak)
    # Port Type 271 lantern. Dark mullions and pale translucent-looking panels.
    x,y=-1.25,7.82
    post(x,y,8.55,1.18,1.7,paint,16)
    post(x,y,10.25,1.27,.15,shade,16)
    post(x,y,10.4,1.09,1.47,'a3b9ba',16)
    for i in range(16):
        a=i*pi/8
        post(x+1.09*cos(a),y+1.09*sin(a),10.4,.063,1.47,black,5)
    post(x,y,11.87,1.14,.11,black,16)
    post(x,y,11.98,1.16,.13,'96a6ac',16,.66)
    post(1.29,8.81,8.55,.19,.97,shade)
    post(1.29,8.81,9.52,.33,.29,oak)
    post(1.29,8.81,9.81,.27,.08,glass)


def mast():
    def p(z,x=0):
        return (x,4.2+.057*(18.5-z),z)
    rod(p(6.4),p(19.86),.205,ash,9,.39)
    rod(p(18.5,-3.48),p(18.5,3.48),.077,shade)
    for i in range(30):
        z=6.75+i*.365
        rod(p(z,-.31),p(z,.31),.031,steel,4)
    post(*p(13.77),.62,.15,steel,12)
    post(*p(13.92),.54,1.24,paint,12)
    post(*p(15.16),.56,.06,deck,12)
    for s in sides:
        rod(p(19.52),p(18.5,s*3.48),.024,deck,3)
        rod(p(17.59),(s*2.59,3.54,4.08),.027,deck,3)
        for w in (1.64,2.39,3.39):
            rod(p(18.5,s*w),(s*2.79,6.7,8.55),.021,shade,3)
            post(*p(18.18,s*w),.064,.32,black,5)
    post(*p(19.86),.115,.24,black)
    # Three bent signal flags on the opposite fall from the animated ensign.
    for k,cols in enumerate(((black,white,black,white,black),('c6ad65',),(blue,white,red))):
        def cloth(i,j):
            z=18.16-1.45*k-j/len(cols)
            return (-3.39+.6*(18.5-z)/9.95+.14*sin(i*1.68+k)*min(i,1),4.2+2.5*(18.5-z)/9.95-i*.34,z-.07*sin(i))
        for i in range(5):
            for j,c in enumerate(cols):
                face=[cloth(i,j),cloth(i+1,j),cloth(i+1,j+1),cloth(i,j+1)]
                add(face,c)
                add(face[::-1],c)


def boat(s):
    x=s*3.74
    def rim(w,z):
        half=[(-3.16,.42,.2),(-2.3,.82,.09),(-.84,1,0),(.84,.95,.02),
              (2.27,.64,.15),(3.27,.055,.44)]
        return [(x+t*w*r,y*(.84+.16*w),z+h) for t in (1,-1) for y,r,h in half[::t]]
    a=rim(.3,4.53)
    add(a[::-1],deck)
    for w,z,c in [(.81,4.94,blue),(.96,5.44,paint),(.98,5.55,deck),
                  (.87,5.55,oak),(.76,5.11,'82674f')]:
        b=rim(w,z)
        join(a,b,c)
        a=b
    add(a,'534c43')
    for i in range(-2,3):
        box(x,i*1.05,5.29,1.58-.12*abs(i),.24,.084,oak)
    for t in sides:
        y=t*2.01
        box(x,y,4.08,1.1,.28,.66,steel)
        # Crooked davit and twin falls on the gunwales.
        line=[(2.47,4.08),(2.47,6.77),(2.62,7.07),(2.94,7.24),(3.74,7.28)]
        for (u,z),(v,h) in zip(line,line[1:]):
            rod((s*u,y,z),(s*v,y,h),.106,paint,7)
        post(x,y,7.09,.15,.22,shade)
        post(x,y,6.32,.12,.24,oak)
        for j in sides:
            post(x+j*.067,y,6.46,.026,.7,deck,4)
            rod((x,y,6.34),(x+j*.69,y,5.58),.034,black,4)
    rod((s*2.47,-2.03,6.58),(s*2.47,2.03,6.58),.046,steel)


def ventilator(x,y,z,h,r,s):
    # Rolled lip and concave throat facing outboard.
    post(x,y,z,r,h,paint,10)
    oval(x,y,z+h,r,r,r,ash)
    def mouth(u,k):
        return [(x+s*u*r,y+k*r*cos(i*pi/7),z+h+s*k*r*sin(i*pi/7)) for i in range(14)]
    a=mouth(0,.97)
    for u,k,c in [(.65,1.14,paint),(1.24,1.48,paint),(1.31,1.5,white),
                  (1.31,1.31,pale),(.71,.91,'69453e')]:
        b=mouth(u,k)
        join(a,b,c)
        a=b
    add(a,'3d3230')


def funnel():
    box(0,-.84,4.08,4.18,10.32,1.38,green,.24)
    box(0,-.84,5.46,4.39,10.32,.19,paint,.28,floor)
    def rim(z,r):
        return [(r*cos(i*pi/12),-2.14-.128*(z-5.65)+1.22*r*sin(i*pi/12),z)
                for i in range(24)]
    a=rim(5.65,1.46)
    for z,r,c in [(6.19,1.25,steel),(8.38,1.25,paint),(8.45,1.29,ash),
                  (8.52,1.25,pale),(11.4,1.25,paint),(11.47,1.31,shade),
                  (11.88,1.31,black),(11.96,1.4,deck),(11.96,1.09,black),
                  (10.97,1.09,ink)]:
        b=rim(z,r)
        join(a,b,c)
        a=b
    add(a,ink)
    for s in sides:
        ventilator(s*1.18,.27,5.65,2.27,.49,s)
        ventilator(s*1.27,-4.96,5.65,1.88,.43,s)
        rod((s*1.22,-1.51,5.65),(s*1.22,-2.35,12.17),.097,shade,7)
        rod((s*1.24,-2.5,5.65),(s*1.24,-3.32,12.04),.075,steel)
        for y in (-3.74,-2.16):
            rod((s*1.11,y,11.94),(0,-2.95,12.36),.049,black,4)
        rail((s*2.11,-5.64,5.65),(s*2.11,3.86,5.65))
        box(s*1.04,2.68,5.65,1.34,2.28,.48,steel,.08)
        for i in range(5):
            box(s*1.04,1.81+i*.42,6.13,1.19,.32,.08,glass)
    for i in range(16):
        z=5.86+i*.37
        y=-3.72-.128*(z-5.65)
        rod((-.27,y,z),(.27,y,z),.037,shade,4)


def aft():
    box(0,-13.61,2.12,4.71,15.22,1.86,blue,.29)
    box(0,-13.61,3.98,4.94,15.3,.2,paint,.33,floor)
    box(0,-11.8,4.18,3.39,5.23,1.98,paint,.54)
    platform(0,-11.8,6.39,2.27)
    screen(0,-11.8,6.39,2.23,2.05,7.37,.86)
    ladder(0,-7.74,4.18,2.21,-1.81)
    for s in sides:
        ladder(s*3.57,-7.74,2.12,1.96,1.74)
        ventilator(s*1.49,-7.52,4.18,2.61,.41,s)
        ventilator(s*1.41,-15.46,4.18,1.57,.36,s)
        rail((s*2.43,-20.77,4.18),(s*2.43,-6.46,4.18))
        for y in (-11.08,-12.52):
            rod((s*1.68,y,4.62),(s*2.09,y,6.16),.073,steel)
            box(s*1.72,y,6.39,.45,.91,.54,blue)
            box(s*1.72,y,6.93,.51,.97,.08,pale)
        for y in (-9.67,-13.21,-18.85):
            carley(s*2.89,y,4.42)
            for t in sides:
                rod((s*2.34,y+t*.65,3.01),(s*3.09,y+t*.65,3.77),.071,steel)
        for y in (-15.3,-19.18):
            x=s*3.86
            post(x,y,2.12,.43,.22,shade)
            rod((x,y,2.34),(s*4.19,y,3.07),.197,deck,8)
            rod((s*4.19,y-.38,3.19),(s*4.19,y+.38,3.19),.29,black,10)
            for j in (-1,1):
                a=y+j*.88
                box(x,a,2.12,.81,.82,.22,steel)
                rod((x,a-.36,2.6),(x,a+.36,2.6),.29,'374546',10)
                for t in sides:
                    rod((x,a+.2*t,2.6),(x,a+.27*t,2.6),.302,shade,8)
            post(s*3.33,y,2.12,.098,2.58,pale)
            rod((s*3.33,y,4.67),(x,y+.79,4.78),.074,steel)
            rod((x,y+.79,4.78),(x,y+.79,3.73),.03,deck,4)
            post(x,y+.79,3.67,.086,.17,oak)
    box(0,-17.94,4.18,2.49,3.45,.57,shade,.18)
    for j in range(6):
        box(0,-19.31+j*.55,4.75,2.21,.39,.084,glass)
    ladder(0,-22.78,2.12,2.06,1.54)


def draw():
    forward()
    bridge()
    mast()
    funnel()
    for s in sides:
        boat(s)
    aft()
    return (0,-31.06,5.81),[
        ('single4',0,17.1,5.24,0,1),
        ('aa20',-3.94,7.6,8.55,-1,0),('aa20',3.94,7.6,8.55,1,0),
        ('pomSingle',0,-11.8,6.39,0,-1),
        ('lamp',-3.85,10.17,8.55,-1,0),('lamp',3.85,10.17,8.55,1,0)]
