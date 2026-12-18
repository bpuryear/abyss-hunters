"""Project 58. Stepped bridge, control positions and boats from the 1985 USN views."""
from slip import *
from frigate_pair import door, vents, director
from drozd import yatagan
oxide='a25944'
from cg47 import lifering


def tubes(s):
    # Two triple banks stowed fore-and-aft between the uptakes.
    x=s*5.78
    post(x,-.86,6.05,1.23,.28,shade,14)
    box(x,-.86,6.33,2.48,3.33,.32,steel,.31,deck)
    for i in (-1,0,1):
        a=x+.81*i
        def shell(y,d,r,c):
            rod((a,y,7.02),(a,y+d,7.02),r,c,9)
        shell(-4.98,8.16,.365,ash)
        for y in (-4.98,-3.39,-1.2,.72,2.71,3.07):
            shell(y,.115,.401,steel)
        shell(-5.08,.1,.325,black)
        shell(-5.11,.04,.276,pale)
        shell(3.18,.13,.32,deck)
        shell(3.31,.08,.252,steel)
        box(a,2.75,7.37,.14,1.12,.11,shade)
        rod((a-.11,3.27,7.22),(a-.11,2.62,7.62),.062,pale)
        rod((a-.11,2.62,7.62),(a-.11,2.01,7.36),.058,steel)
    box(x,-.95,7.36,2.41,.54,.17,steel)
    box(x-.79*s,-.92,7.53,.7,1.19,.55,ash,.11,shade)


def launch(s):
    x=s*5.59
    # Curved sheer, full transom and a fine stem. Sections run aft to forward.
    frames=[(-18.97,.78,0),(-17.82,1,.01),(-15.46,1.12,0),
            (-13.54,1.09,.07),(-12.18,.81,.18),(-11.35,.38,.29),(-10.94,.044,.42)]
    hull=[]
    for y,r,h in frames:
        hull.append([(x+r*u,y,9.56+v+h) for u,v in
                     [(-1,1),(1,1),(.79,.36),(.27,0),(-.27,0),(-.79,.36)]])
    add(hull[0][::-1],steel)
    for a,b in zip(hull,hull[1:]):
        join(a,b,[ash,deck,ash,shade,shade,shade])
        for i in [0,1]:
            rod(a[i],b[i],.078,pale)
    add(hull[-1],steel)
    for y in (-17.68,-12.49):
        box(x,y,9.25,1.87,.22,.46,shade)
        p=(s*3.94,y,9.25)
        q=(s*4.12,y,12.18)
        r=(x,y,12.86)
        rod(p,q,.141,steel)
        rod(q,r,.133,ash)
        rod((s*4.05,y,11.08),r,.083,pale)
        rod(r,(x,y,10.56),.042,black,4)
    if s==1:
        box(x,-15,10.54,1.87,3.88,.59,ash,.41)
        box(x,-14.83,11.13,1.74,3.31,.49,glass,.36)
        for y in (-15.39,-14.26):
            box(x,y,11.13,1.81,.1,.49,pale)
        box(x,-14.83,11.62,1.97,3.48,.13,white,.37,ash)
        box(x,-18.37,10.54,1.44,.43,.18,pale)
    else:
        for i in range(6):
            box(x,-18.18+i*1.05,10.56,1.88,.31,.11,'be9067')
        box(x,-12.49,10.65,1.42,1.14,.18,steel,.39)
    rail((s*6.91,-18.39,9.25),(s*6.91,-11.65,9.25),.75)


def pilot():
    # The wheelhouse sits beneath the projecting forward director gallery.
    box(0,20.25,9.25,7.52,5.1,1.64,ash,1.31)
    low=ring(0,20.25,10.89,7.52,5.1,1.31)
    high=ring(0,20.34,11.87,7.88,5.32,1.4)
    for i,n in enumerate([3,2,7,2,3,1,4,1]):
        a,b,c,d=[V(p) for p in (low[i-1],low[i],high[i-1],high[i])]
        for j in range(n):
            for l,r,tint in [(0,.145,pale),(.145,1,glass if j%3 else '162f3e')]:
                add([p.lerp(q,(j+u)/n) for p,q,u in [(a,b,l),(a,b,r),(c,d,r),(c,d,l)]],tint)
        rod(a,b,.068,pale)
    box(0,20.37,11.87,8.43,5.68,.30,pale,1.47,oxide)
    box(0,24.44,11.89,5.81,3.58,.31,ash,.85,deck)
    yatagan(24.24,12.2,1)
    for s in sides:
        x=2.67*s
        rod((s*2,22.52,9.42),(s*2,25.31,11.94),.19,steel,4)
        rail((x,23.16,12.2),(x,25.36,12.2))
        rail((x,25.36,12.2),(s*1.98,26.08,12.2))
        rail((s*4.04,20.66,12.2),(s*4.04,21.69,12.2))
        # Wing pelorus, screened running light and a signal lamp.
        post(s*3.42,20.84,12.2,.17,1.07,steel)
        post(s*3.42,20.84,13.27,.32,.19,ash)
        post(s*3.42,20.84,13.46,.25,.11,ink)
        box(s*4.16,21.17,11.88,.46,.81,.19,shade)
        post(s*4.2,21.17,12.07,.16,.34,orange if s<0 else '439b76')
        post(s*3.44,18.69,12.2,.13,.94,shade)
        rod((s*3.44,18.39,13.31),(s*3.44,18.99,13.31),.34,steel,10)
        rod((s*3.44,18.99,13.31),(s*3.44,19.03,13.31),.29,pale,10)


def wing(s):
    # Project 58, 1986 colour view 02151030. The angular upper box
    # carries the rounded director above the edge of the bridge wing.
    x=s*4.46
    box(x,19.31,9.25,1.66,2.53,3.03,steel,.18)
    box(x,19.31,12.28,2.16,2.68,.19,ash,.23,oxide)
    post(x,19.33,12.47,.78,.21,shade,12)
    post(x,19.33,12.68,.69,.58,steel,12,.79)
    oval(x,19.33,13.67,.97,.97,.93,'aeb9bc',16)
    rod((x+s*.34,19.65,13.71),(x+s*.69,20.12,13.71),.61,steel,12,.87)
    for y in (18.45,19.46,20.09):
        box(s*5.31,y,11.39,.18,.12,.89,ash)
    box(s*5.31,19.23,9.51,.087,1.18,1.29,shade)
    box(s*5.38,19.23,9.58,.079,1.03,1.14,steel)
    for dz in (9.8,10.44):
        box(s*5.46,19.66,dz,.08,.14,.19,pale)
    box(s*5.45,18.99,10.08,.075,.29,.064,black)
    # Projecting bridge bulwark, with the ring just ahead of the wing.
    box(s*4.53,21.19,9.25,.99,1.38,1.01,steel,.1,ash)
    lifering(s*5.02,21.18,9.78,s)
    # Stowage and lifebuoys on the main-deck face ahead of the gallery.
    box(s*4.92,21.82,7.96,.47,3.22,.39,shade)
    for y in (21.36,22.54):
        box(s*4.59,y,6.91,.78,.16,1.1,steel)
        lifering(s*4.97,y,7.12,s)
    rod((s*3.94,23.09,7.65),(s*4.92,23.09,8.12),.08,steel,4)
    for j in range(4):
        y=20.63+j*.79
        box(s*4.95,y,7.96,.32,.16,.56,shade)
        rod((s*5.01,y,8.21),(s*5.84,y,8.21),.292,ash,8)
        rod((s*5.74,y,8.21),(s*5.88,y,8.21),.32,steel,8)
        rod((s*5.87,y,8.21),(s*5.92,y,8.21),.22,shade,8)


def draw():
    # The inter-stack passage leaves working space on both beams.
    for a,b,w,h,k in [(-23,-19,7.1,9.25,1.09),(-19,-11,7.58,9.25,.38),
                      (-11,-3,7,10.2,.44),(-3,3,5.57,9.25,.35),
                      (3,10.5,7.1,9.25,.38),(10.5,23.85,9.8,9.25,1.61)]:
        box(0,(a+b)/2,6.05,w,b-a,h-6.26,steel,k)
        box(0,(a+b)/2,h-.21,w+.2,b-a,.21,pale,k,oxide)
    box(0,14.25,9.25,7.8,7.5,2.76,steel,.32)
    box(0,14.25,12.01,8,7.5,.19,ash,.24,oxide)
    pilot()
    post(0,-21.08,9.25,1.83,.98,steel,12,.86)
    post(0,-21.08,10.23,2.09,.16,pale,12)
    director(-21.08,10.39,-1,1.26)
    for s in sides:
        tubes(s)
        # Raised boat deck with crutches and a deep apron below the davits.
        box(s*5.41,-15,8.84,3.32,8.41,.41,ash,.38,oxide)
        box(s*6.98,-15,6.05,.16,7.55,2.82,steel)
        for y in (-18.49,-16.28,-13.72,-11.51):
            rod((s*3.77,y,6.24),(s*6.84,y,8.87),.16,shade,4)
        launch(s)
        # Twin ventilation trunks and beam stations beside the forward stack.
        box(s*4.56,6.94,6.05,2.49,6.43,2.99,ash,.36)
        box(s*4.63,6.94,9.04,2.68,6.59,.21,pale,.43,oxide)
        for y in (4.98,8.99):
            vents(s*5.81,y,7.52,s,1.51)
            post(s*4.48,y,9.25,.79,.48,steel,12)
            post(s*4.48,y,9.73,.84,.15,pale,12)
            oval(s*4.48,y,9.89,.74,.74,.67,ash,10)
        rail((s*5.82,4.15,9.25),(s*5.82,9.68,9.25))
        door(s*5.81,6.95,6.05,s)
        door(s*3.5,-9.41,6.05,s)
        vents(s*3.5,-6.55,8.36,s,3.73)
        rail((s*3.43,-10.46,10.2),(s*3.43,-3.53,10.2))
        door(s*2.79,1.28,6.05,s)
        vents(s*2.79,-1.24,7.85,s,1.99)
        wing(s)
        door(s*3.9,17.29,9.25,s)
        vents(s*3.9,12.73,10.56,s,2.27)
        rail((s*3.87,11,12.2),(s*3.87,17.47,12.2))
        rail((s*4.85,20.55,9.25),(s*4.85,22.16,9.25))
        rail((s*4.85,22.16,9.25),(s*3.27,23.74,9.25))
        rail((s*3.44,-21.88,9.25),(s*3.44,-20.1,9.25))
        door(s*3.55,-21.01,6.05,s)
        # Aft gallery access ladder and outboard stowage beneath the boat deck.
        for x in (2.79,3.39):
            rod((s*x,-19.31,6.12),(s*x,-19.31,10.11),.047,ash,5)
            for z in (6.32,7.77,9.16):
                rod((s*x,-19.31,z),(s*x,-18.91,z),.046,steel,4)
        for j in range(10):
            z=6.33+j*.305
            rod((s*2.79,-19.31,z),(s*3.39,-19.31,z),.044,pale,4)
        for y in (-17.42,-15.02,-12.62):
            box(s*7.07,y,6.46,.16,1.94,1.45,shade)
            box(s*7.16,y,6.53,.086,1.79,1.29,steel)
            for offset in (-.63,.63):
                box(s*7.22,y+offset,6.84,.074,.13,.74,ash)
        lifering(s*3.5,-9.47,8.89,s)
        # Raft canisters stowed in two pairs abreast of the aft tower.
        for j in range(2):
            y=-8.62+j*2.16
            box(s*4.46,y,6.05,1.38,1.92,.51,shade,.11)
            for x in (4.11,4.84):
                rod((s*x,y-.91,6.94),(s*x,y+.91,6.94),.35,pale,9)
                for d in (-.61,.53):
                    rod((s*x,y+d,6.94),(s*x,y+d+.08,6.94),.373,shade,9)
