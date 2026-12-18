"""FGS Rommel D187, Type 103B. Northern Wedding, NARA 6423042 and 6423053.
The deck arrangement is estimated in metres. Local bow +Y, starboard +X.
"""
from slip import *
from cg47 import lifering
from frigate_pair import bake_recesses, director, door, vents
from kidd import canisters, companionway
from mk13 import launcher
from mk16 import asroc
from mk42 import gun
from rommel_bridge import bridge
from rommel_masts import rig
from rommel_marks import transom


def anchor(s,breadth):
    # Broad shield-shaped hawse with pale stockless anchor, DN-ST-87-07145.
    y,h=61.35,6.13
    a=V((s*breadth(y,h),y,h))
    n=V((s,.417,-.24)).normalized()
    t=V((-.417*s,1,0)).normalized()
    up=n.cross(t)*s
    def p(u,v,r):
        return a+u*t+v*up+r*n
    # The rolled lip projects beyond the plating and sweeps up to the rail.
    rows=[]
    for w,h,r in [(1.19,1.35,-.37),(1.13,1.31,.37),(1.01,1.18,.62),(.83,1,.66),(.76,.9,.42)]:
        rows.append([p(w*cos(i*tau/24),h*sin(i*tau/24),r) for i in range(24)][::s])
    for lower,upper,c in zip(rows,rows[1:],(shade,steel,pale,shade)):
        join(lower,upper,c)
    add(rows[-1],ink)
    rod(p(0,.83,.41),p(0,-.74,1.04),.196,steel,8,1.15)
    rod(p(-.91,-.66,1),p(.91,-.66,1),.235,steel,10)
    for side in sides:
        b=side*.81
        rod(p(b,-.71,1.02),p(1.17*b,1.16,.61),.414,pale,5,.14)
        rod(p(b,-.65,1.25),p(1.12*b,.73,.86),.116,ash,5,.57)
        rod(p(b,-.38,1.19),p(0,.11,.94),.088,shade,5)
    # Small bright oval fixture on the stem below the jackstaff.
    if s==1:
        rod((0,63.64,4.52),(0,65.01,4.52),.51,pale,14,.88)
        rod((0,65,4.52),(0,65.14,4.52),.29,shade,12)


def chain(start,end,length,deck_z):
    # Alternate dark standing links with flat links catching the light.
    a,b=V(start),V(end)
    d=(b-a).normalized()
    across=V((1,0,0))
    for i in range(43):
        mid=a.lerp(b,(i+.5)/43)
        # Settle onto the curved sheer after running off the wildcat.
        flat=i%2
        rise=2.76*((mid.y/length-.45)/.55)**1.6
        mid.z=max(deck_z+rise+(.082 if flat else .145),a.z-.13*(mid.y-a.y))
        axis=across if flat else across.cross(d)
        outside,inside=[],[]
        for j in range(8):
            angle=j*tau/8
            outside.append(mid+d*(.244*cos(angle))+axis*(.145*sin(angle)))
            inside.append(mid+d*(.156*cos(angle))+axis*(.067*sin(angle)))
        join(outside,inside,deck if flat else black)


def house(y,z,w,length,top,k=.44):
    box(0,y,z,w,length,top-z-.18,steel,k)
    box(0,y,top-.18,w+.21,length+.16,.18,pale,k,deck)


def forebody(z):
    # Long broken bulwark rising to the foot of the forward bridge.
    # Recess the middle of the upper tier beneath the outboard wings.
    house(26,z,10,19,7.87)
    house(26,8.09,9.34,19,11)
    house(12.25,z,8,8.65,10.6)
    house(16.52,10.6,7.4,5,14)
    box(0,26,7.89,12.91,18.91,.2,ash,.64,deck)
    bridge(29,11)
    for s in sides:
        x=s*6.48
        # Continuous sheathing across the shoulder, dipping to a waist rail.
        pts=[(11,z+.72),(24,z+.95),(28,z+1.34),(30,8.95),(35.41,8.95)]
        for (a,h),(b,k) in zip(pts,pts[1:]):
            add([(x,a,z),(x,b,z),(x,b,k),(x,a,h)][::s],ash)
            rod((x,a,h),(x,b,k),.073,pale,4)
        for y in (17.6,20,22.4,24.8,27.2,29.6,32,34.4):
            post(s*6.25,y,z,.089,2.88,ash,5)
            rod((s*5,y,7.11),(s*6.27,y,7.94),.076,shade,4)
        door(5*s,32,z,s)
        door(4.68*s,27.34,8.09,s)
        vents(4.68*s,23.71,8.82,s,3.16)
        vents(4*s,12.1,z+.94,s,5.6)
        rail((s*6.28,16.87,8.09),(s*6.28,28,8.09))
        canisters(s,5.85,18.94,8.09)
        lifering(s*6.34,25.42,8.95,s)
        post(s*3.91,35.51,z,.1,5.94,shade)
        for y in (9.24,14.53):
            box(s*4.42,y,7.94,1.11,2.06,.16,ash,top=deck)
            box(s*4.41,y,8.1,.8,1.6,1.11,steel,.08,pale)
            box(s*4.84,y,8.24,.06,1.32,.82,shade)
        # Forecastle brow and narrow access flat in the shadow of the bridge.
        door(s*4.68,31.43,8.09,s)
        for y in (29.44,33.68):
            rod((s*4.72,y,8.19),(s*6.18,y,10.79),.095,shade,4)
        for b in (8.33,8.61):
            rod((s*4.8,27.9,b),(s*4.8,34.52,b),.072,deck,6)
        x=s*2.79
        box(x,35.56,z+.23,1.06,.16,2,shade,.063)
        box(x,35.65,z+.31,.91,.121,1.83,ash,.045)
        for h in (z+.6,z+1.47):
            box(x-s*.44,35.73,h,.156,.071,.146,steel)
        box(x+s*.28,35.76,z+1.15,.18,.08,.054,deck)
        for y in (23.36,26.16):
            box(s*6.07,y,8.1,.68,1.46,.72,steel,.095,pale)
        for y in (51.6,56.12):
            h=z+2.76*((y/66.6-.45)/.55)**1.6
            box(s*3.11,y,h-.08,1.11,.84,.25,steel,.09)
            for t in sides:
                post(s*3.11+.29*t,y,h+.17,.149,.34,deck)
                post(s*3.11+.29*t,y,h+.51,.18,.047,ash)
    # Jackstaff and a line down to the capstan flat.
    post(0,63.83,7.42,.112,4.75,steel,7,.55)
    post(0,63.83,12.17,.111,.17,pale,6)
    rod((0,63.83,11),(0,61.88,7.52),.034,shade,4)
    box(0,35.6,7.88,8.81,.6,.21,ash,.14,deck)
    for x in (-.35,.35):
        post(x,35.96,z,.046,5.83,shade,5)
    for i in range(16):
        h=z+.31+i*.35
        rod((-.35,35.96,h),(.35,35.96,h),.042,ash,5)
    rail((-4.15,35.82,8.09),(-.43,35.82,8.09))
    rail((4.15,35.82,8.09),(.43,35.82,8.09))
    for i in range(-3,4):
        rod((i*1.12,35.46,9.47),(i*1.12,35.6,9.47),.232,shade,9)
        rod((i*1.12,35.6,9.47),(i*1.12,35.63,9.47),.157,glass,9)
    # Elevated white radome, braced open staging with a ladder on its aft face.
    y=20.3
    for s in sides:
        for t in sides:
            rod((s*1.76,y+t*1.58,11),(s*1.33,y+t*1.22,17.61),.105,steel,6)
        rod((s*1.58,y-1.4,14.2),(s*1.34,y+1.22,17.49),.078,shade)
        post(s*.34,y-1.61,11,.045,6.61,deck,4)
    for i in range(18):
        h=11.32+.35*i
        rod((-.34,y-1.61,h),(.34,y-1.61,h),.041,steel,4)
    post(0,y,17.47,2.14,.21,steel,20)
    post(0,y,17.68,1.04,.48,shade,16)
    rounded(0,y,18.92,1.39,1.39,1.38,white)
    post(0,y,18.92,1.395,.028,pale,24)


def motor_cutter(s,y):
    # Paired slings and external cradles. The starboard craft carries a hood.
    x=6.48*s
    for a in (y-2.94,y+2.37):
        rod((s*4.23,a,5.16),(s*4.23,a,11.89),.165,steel,6)
        rod((s*4.23,a,11.89),(x,a,12.34),.14,ash,6)
        rod((s*4.23,a,10.05),(x,a,12.34),.085,shade,5)
        rod((x,a,12.34),(x,a,9.53),.042,black,4)
        rod((s*4.22,a,5.76),(s*7.59,a,8.24),.119,shade,4)
        rod((s*4.22,a,8.2),(s*7.59,a,8.24),.108,steel,4)
        for t in sides:
            rod((x,a,8.2),(x+t*.92,a,8.94),.09,deck,4)
    def section(z,w):
        return [(x+i*w,y+j,z+h) for i,j,h in
                [(.82,-3.91,.08),(1,.73,0),(.75,2.41,.1),(0,4.07,.42),
                 (-.75,2.41,.1),(-1,.73,0),(-.82,-3.91,.08)]]
    loft([section(7.85,.32),section(8.71,1.14),section(9.22,1.29)],white,deck)
    loft([section(9.19,1.33),section(9.32,1.33)],shade,deck)
    rod((x,y-3.73,7.88),(x,y+2.78,7.96),.133,shade,5)
    for b in (-2.94,2.37):
        for t in sides:
            rod((x+t*1.29,y+b,9.21),(x,y+b,11.94),.043,deck,4)
        rod((x-1.11,y+b,8.75),(x+1.11,y+b,8.75),.072,steel,4)
    if s==1:
        box(x,y-.55,9.32,1.92,3.67,.59,ash,.31)
        box(x,y-.55,9.91,1.86,3.62,.57,glass,.31,t=.95)
        box(x,y-.55,10.48,1.97,3.72,.12,pale,.31)
        for a in (-1.8,-.6,.6):
            box(x,y+a,9.91,1.88,.085,.58,pale)
    else:
        for j in range(6):
            box(x,y-3.12+j*1.01,9.32,1.85,.36,.09,'a57857')


def waist(z):
    # Open launcher deck between uptakes. Hoists straddle the walkway.
    house(1.93,z,8.31,12.13,8.03)
    circle(0,1.48,8.04,3.1,.08,shade)
    asroc(1.48,8.03)
    house(-15.46,z,8.38,22.78,8)
    house(-18.02,8,7.56,10.58,10.89)
    house(-16.29,10.89,5.71,5.72,13.63)
    director(-16.5,13.63,-1,1.51,32)
    director(-21.24,10.89,-1,1.53,32)
    for s in sides:
        motor_cutter(s,-10.1)
        vents(s*4.19,-15,z+.88,s,3.8)
        door(s*4.19,-18.11,z,s)
        door(s*3.78,-14.47,8,s)
        vents(s*3.78,-18.22,8.76,s,3.6)
        companionway(s*5.07,-26.58,z,3.31,8-z)
        box(s*4.66,-22.14,7.86,2.11,2.3,.14,steel,top=deck)
        door(s*3.79,-22,8,s)
        for y in (-22.21,-19.98):
            post(s*3.82,y,8,.102,2.93,shade)
        rail((s*3.36,-23.42,8.01),(s*.46,-23.42,8.01))
        rail((s*3.69,-22.65,10.89),(s*3.69,-14,10.89))
        for b in (-18.31,-15):
            post(s*2.91,b,10.89,.093,2.81,steel)
        # Small open triple bank under the aft director.
        x=s*5.67
        post(x,-20.39,z,.76,.49,shade,10)
        for i in (-1,0,1):
            p=V((x-s*.62,-19.01+.48*i,z+.79+(.43 if not i else 0)))
            d=V((s*1.18,-2.81,0))
            rod(p,p+d,.239,ash,9)
            rod(p+d,p+d*1.043,.255,shade,9)
            rod(p+d*1.043,p+d*1.049,.2,deck,9)
        for b in (-4.24,-25.55):
            x=s*5.96
            for a in (-.64,.64):
                rod((x,b+a,z),(x,b,12.02),.102,steel,5)
            rod((x,b,11.95),(x-s*1.81,b,11.95),.122,ash,5)
            rod((x-s*1.66,b,11.95),(x-s*1.66,b,8.28),.024,deck,3)


def quarterdeck(z):
    # The after gun stands above an open-sided passage. The lower after
    # deck runs past the magazine and ends with the twin whip bases.
    house(-39.43,z,6.61,25.24,8.1)
    box(0,-37.63,7.88,10.62,24.31,.22,ash,.85,deck)
    for y in (-33,-47):
        circle(0,y,8.114,3.09,.096,shade)
    for s in sides:
        for j in range(9):
            y=-27.44-j*2.61
            post(s*5.05,y,z,.089,2.79,steel,5)
            rod((s*3.3,y,z+1.43),(s*5.05,y,7.91),.092,shade,4)
        # Rolled edge, three inspection hatches and bracketed pipe runs.
        box(s*5.28,-37.67,7.79,.094,22.43,.115,shade)
        for y in (-30.57,-36.46,-44.3):
            box(s*4.31,y,8.1,.95,1.32,.082,shade,.08)
            box(s*4.31,y,8.182,.83,1.21,.05,steel,.09)
        for h in (8.58,9,9.42):
            rod((s*4.14,-40.29,h),(s*4.14,-40.42,h),.054,shade,6)
        for y in (-39.45,-38.01):
            box(s*4.11,y,8.19,1.09,1.33,.9,shade)
            box(s*4.11,y,8.23,1.12,1.23,.79,ash)
            box(s*3.52,y,8.77,.069,.31,.052,deck)
        door(s*3.31,-37.5,z,s)
        vents(s*3.31,-41,z+.83,s,3.92)
        rail((s*5.17,-48.76,8.1),(s*5.17,-27.12,8.1))
        box(s*4.11,-38.73,8.1,1.03,3.06,1.11,steel,.14,ash)
        box(s*4.11,-38.73,9.2,1.14,3.16,.071,pale,.043,steel)
        lifering(s*5.21,-42.19,8.95,s)
        companionway(s*4.17,-53.18,z,3.57,8.1-z)
        post(s*3.89,-60.75,z,.193,1.19,steel,8)
        post(s*3.89,-60.75,z+1.19,.075,9.56,deck,5,.27)
        # Projecting propeller guard, curved rail and three diagonal stays.
        pts=[(s*x,y,1.57) for x,y in [(5.66,-58.54),(6.94,-58.02),
             (7.36,-56.99),(7.36,-54.12),(7.02,-53.42),(6.21,-53)]]
        for a,b in zip(pts,pts[1:]):
            rod(a,b,.104,steel,6)
        for x,y,h in pts[1:5]:
            rod((x,y,h),(s*5.61,y,4.88),.059,steel,4)


def draw(z):
    transom()
    forebody(z)
    pin=rig()
    waist(z)
    quarterdeck(z)
    post(0,42.12,z+.21,2.66,.59,steel,24,.91)
    circle(0,42.12,z+.82,2.23,.16,shade)
    limits,mounts=[],[]
    def mount(part,y,h,sign,keys):
        x,a,b=part(y,h,sign,limits)
        limits.append(len(base.v))
        mounts.append(dict(base=[0,h,-y],joint=[x,b-h,y-a],
                           keys=[[t,yaw,sign*pitch] for t,yaw,pitch in keys]))
    def escort_gun(y,h,sign,limits):
        return gun(y,h,sign,limits,escort=True,flat_sides=True)
    mount(escort_gun,42.12,z+.8,1,[(0,0,0),(2,-16,10),(4,-16,10),(8,24,4),(9,24,4),(12,0,0)])
    mount(escort_gun,-33,8.1,-1,[(0,0,0),(1,0,0),(5,21,14),(6,21,14),(10,-15,7),(12,0,0)])
    mount(launcher,-47,8.1,-1,[(0,0,0),(3,-19,28),(5,-19,28),(8,28,-11),(10,28,-11),(12,0,0)])
    bake_recesses(strength=.76,reach=2.6)
    finish(*pin,(limits,mounts),size=2.25)
