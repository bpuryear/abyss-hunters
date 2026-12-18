"""Boat galleries under the former SCANFAR arrays, late CGN-9."""
from slip import *
from cgn9_boats import open_launch
from cgn9_cabin import cabin_launch


def personnel(x,y,z,upper):
    start=len(base.v)
    open_launch()
    # The longitudinal seating wraps around the transom. Two banks
    # of thwarts leave an open stretch beside the short motor cover.
    box(0,-.36,.71,1.07,1.98,.59,steel,.09,shade)
    box(0,-.36,1.30,1.09,2,.08,pale,.09)
    for s in sides:
        add(ring(s*.31,-.94,1.383,.25,.28),shade)
    for v in (-3.54,-2.47,1.42,2.45):
        box(0,v,1.16,2.31,.37,.085,'765844',top='bc9d75')
        add(ring(0,v,1.249,2.29,.021),'785a3c')
    # Upper hull is shorter. Stations are estimates from beam views.
    for i in range(start,len(base.v)):
        u,v,h=base.v[i]
        base.v[i]=(x+u*(.79 if upper else .9),
                   y+v*(.83 if upper else 1.03),z+h*(.79 if upper else .92))


def gantry(s,a):
    x,y=s*9.45,-2.23
    top=a+6.68
    # Deep box way, capped end standards, lower running rail and six
    # pulley blocks. Leave light between the frame and the bridge face.
    for d in sides:
        v=y+d*6.24
        box(x,v,a,.42,.42,6.68,steel,.06)
        box(x,v,a,.64,.65,.19,shade,.07)
        box(x,v,top-.56,.54,.54,.56,ash)
        rod((s*6.74,v,a+2.12),(x,v,a+1.14),.124,shade,4)
        rod((s*7.21,v,top-.3),(x,v,top-.3),.18,steel,4)
        rod((x,v,top-1.04),(x,v-d*.9,top-.29),.103,shade,4)
    box(x,y,top-.34,.54,12.91,.35,steel,top=ash)
    box(x,y,top-.43,.41,12.67,.09,deck)
    box(x,y,top-.5,.51,12.67,.07,pale)
    box(x,y,top-.93,.18,8.64,.2,shade)
    for d in sides:
        box(x,y+d*4.22,top-.81,.25,.18,.31,steel)
    for j in (-3,-2,-1,1,2,3):
        v=y+j*1.11
        box(x,v,top-1.22,.21,.19,.31,deck)
        rod((x-.17,v,top-1.25),(x+.17,v,top-1.25),.184,ash,8)
        rod((x-.19,v,top-1.25),(x+.19,v,top-1.25),.086,shade,6)

    # Recessed running gear and the cable return along the bulkhead.
    for d in sides:
        v=y+d*3.81
        box(s*6.87,v,a+2.07,.16,.28,3.26,shade)
        box(s*7.01,v,a+4.85,.28,.37,.62,ash)
        rod((s*7.02,v,a+5.32),(s*7.02,y-d*2.84,a+2.27),.039,deck,4)
        rod((s*7.02,v,a+2.1),(s*7.02,v,a+5.37),.049,steel,4)
        rod((x,v,top-.5),(x,v,top-.76),.055,deck,4)
    box(s*6.92,y,a+2.25,.28,6.07,.25,steel)
    for i in (-1,0,1):
        box(s*6.89,y+i*1.46,a+2.54,.21,1.29,.94,shade)
        box(s*7,y+i*1.46,a+2.61,.08,1.16,.8,steel)
        box(s*7.06,y+i*1.46+.38,a+2.95,.11,.12,.21,pale)

    # Skids at the lower berth. Alternating light and dark planks
    # should remain visible through the open frame from the other beam.
    personnel(x,y,a+.52,False)
    for d in sides:
        v=y+d*3.07
        box(x,v,a,2.95,.25,.51,steel,top=deck)
        for j in sides:
            rod((x+j*.37,v,a+.43),(x+j*1.32,v,a+1),.15,'796044',4)
        rod((s*8.03,v,a+.73),(s*10.75,v,a+.08),.094,shade,4)

    # No second starboard boat in the June 1989 photograph. Infer the
    # open port upper from the October 1983 and circa 1991 port views.
    if s<0:
        k=a+2.84
        personnel(x,y,k,True)
        for d in sides:
            v=y+d*2.22
            for j in sides:
                rod((x+j*.067,v,top-1.25),(x+j*.067,v,k+1.94),.034,black,4)
                rod((x,v,k+1.89),(x+j*1.18,v,k+1.29),.035,deck,4)
            box(x,v,k+1.82,.22,.17,.22,'946c46')
            # Folded bearers run back to the bulkhead.
            box(s*8.72,v,k-.22,3.91,.21,.23,shade)
            rod((s*6.78,v,k-1.05),(s*7.99,v,k-.19),.106,steel,4)
            for j in sides:
                rod((x+j*.14,v,k-.06),(x+j*1.14,v,k+.39),.105,'796044',4)


def forward(s,a):
    x,y=s*9.47,9.59
    z=a+2.99
    cabin_launch(x,y,z,s>0)
    # Brake drum, cable and small reduction casing below the cabin boat.
    box(x,y,a,1.06,2.28,.22,shade,top=steel)
    h=a+.93
    rod((x,y-.82,h),(x,y+.82,h),.355,'575554',10)
    for d in sides:
        v=y+d*.81
        rod((x,v-.051,h),(x,v+.051,h),.445,ash,10)
        box(x,v+d*.135,a+.2,.58,.14,.85,shade,t=.63)
        rod((x,v,h),(x,v+d*.26,h),.138,steel,8)
        rod((x-.23*s,v,h+.24),(x-.28*s,y+d*2.7,z-.19),.033,black,4)
    box(x,y-1.28,a+.21,.74,.53,.91,steel,.11,pale)
    for i in (-1,0,1):
        rod((x,y+i*.43-.027,h),(x,y+i*.43+.027,h),.374,'8e8c81',10)
    for d in sides:
        v=y+d*2.7
        box(s*9.39,v,a,.45,.55,.22,shade)
        # Continue the foot of the curved support down to the main deck.
        box(s*9.39,v,a-3.62,.28,.33,3.28,steel)
        box(s*9.39,v,a-3.62,.53,.57,.17,shade)
        # Curved davits sweep outward around the launch, then turn
        # back over each pickup. Draw a continuous tapered steel web.
        sections=[(9.39,0,.48),(9.39,.95,.47),(9.62,1.43,.45),
                  (10.62,2.25,.4),(10.96,2.72,.38),(10.96,3.94,.33),
                  (10.71,4.47,.31),(10.21,4.9,.27),(9.47,5.11,.22)]
        for i,(u,h,w) in enumerate(sections):
            left=sections[max(i-1,0)]
            right=sections[min(i+1,len(sections)-1)]
            delta=V((s*(right[0]-left[0]),0,right[1]-left[1])).normalized()
            span=V((delta.z,0,-delta.x))*w*.5
            c=V((s*u,v,a+h))
            rim=[c+span*j+V((0,r*.14,0)) for j,r in ((1,-1),(1,1),(-1,1),(-1,-1))]
            if i:join(row,rim,[ash,steel,ash,shade])
            else:add(rim[::-1],steel)
            row=rim
        add(row,pale)
        # Head sheave and paired dark lines to the lifting eyes.
        rod((x,v-.19,a+5.1),(x,v+.19,a+5.1),.158,shade,8)
        rod((x,v-.21,a+5.1),(x,v+.21,a+5.1),.076,pale,6)
        for j in sides:
            rod((x+j*.068,v,a+5.06),(x+j*.068,v,z+1.84),.026,black,4)
            rod((x,v,z+1.81),(x+j*(.72 if d<0 else .62),v,z+(1.42 if d<0 else 1.53)),.029,deck,4)
        box(x,v,z+1.74,.16,.14,.23,'936f48')
        # Keel supports are independent of the lifting arms.
        box(s*8.60,v,z-.21,3.66,.22,.22,steel,top=shade)
        box(s*7.18,v,a,.43,.32,.14,steel)
        rod((s*7.18,v,a+.04),(x,v,z-.17),.126,shade,4)
        for j in sides:
            rod((x+j*.17,v,z-.06),(x+j*(.97 if d<0 else .76),v,z+.32),.111,'795e46',4)


def bridge_boats(s,a):
    # Narrow working deck abreast of the bridge. Recess the inner
    # edge into the existing deck lip, keeping the walking surfaces flush.
    box(s*9.48,2.44,a-.22,2.94,22.98,.22,steel,top=deck)
    for y in (-8.48,-5.31,-2.23,.84,4.01,6.89,9.59,12.29,13.63):
        if y not in (6.89,12.29):
            rod((s*7.75,y,a-2.37),(s*10.7,y,a-.22),.109,shade,4)
        box(s*9.28,y,a-.39,3.16,.17,.17,shade)
    for i,j in [(-9.01,-5.8),(-5.14,1.5),(2.1,6),(7.6,11.52),(12.95,13.84)]:
        rail((s*10.86,i,a),(s*10.86,j,a),.84)
    for y in (-9.01,13.84):
        rail((s*8.03,y,a),(s*10.86,y,a),.84)
    gantry(s,a)
    forward(s,a)
