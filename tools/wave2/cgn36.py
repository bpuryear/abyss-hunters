"""California before NTU. Layout estimated from 6419090 (November 1987)
and the bow view 6449876 (November 1986). Bow +Y, metres.
"""
from slip import *
from cg47 import lifering
from frigate_pair import director, door, vents
from kidd import launch, companionway
from cruiser_rafts import canisters
from kidd_masts import sps48, sps49
from mk16 import asroc
from nuclear_stores import caution, gallery, harpoon, landing


def batteries(z,sheer):
    stations=[]
    for kind,y,h,r in [('mk13',54.1,.76,2.81),('mk13',-68,.34,2.81),
                       ('mk45',37.3,.21,2.25),('mk45',-54,.21,2.25)]:
        post(0,y,z-.06,r,h+.06,shade,24)
        stations.append((kind,0,y,z+h,1 if y>0 else -1))
    # Follow the actual straight deck panels between frames with the paint.
    start=len(base.v)
    for y,r in ((54.1,3.99),(37.3,3.95),(-68,4.13),(-54,4.07),(20.6,3.6)):
        caution(y,.032,r)
    for s in sides:
        for y in (40.95,49.71):
            stripe(0,y,.036,s*5.89,y,.24,white)
        stripe(s*5.81,40.9,.035,s*5.81,49.75,.22,white)
        for i in range(7):
            stripe(s*(i+.06),45.3,.041,s*(i+.79),45.3,.27,white)
        for i in range(3):
            for j in range(3):
                box(s*(1.24+i*1.52),-59.1-j*1.6,.017,1.04,1.28,.09,shade,.12,steel)
                stripe(s*(.83+i*1.52),-59.1-j*1.6,.114,s*(1.65+i*1.52),-59.1-j*1.6,.14,gold)
    for i in range(start,len(base.v)):
        x,y,h=base.v[i]
        u=y/base.L
        for a,b in ((.26,.4),(.4,.53),(.53,.66)):
            if a<u<=b:
                h+=(sheer(b)-sheer(a))*(u-a)/(b-a)+sheer(a)-z
        base.v[i]=(x,y,z+h)
    # High white ASROC magazine with paired reload shutters facing aft.
    asroc(20.6,z+.02)
    box(0,28.56,z,10.67,7.4,3.89,pale,.91,ash)
    box(0,28.56,z+3.89,10.84,7.53,.19,ash,.94,steel)
    for s in sides:
        box(s*1.14,24.84,z+1.78,2.19,.1,2.25,shade)
        box(s*1.14,24.76,z+1.91,2.05,.09,2.06,ash)
        door(5.35*s,26.81,z,s)
        vents(5.35*s,29.53,z+1.13,s,2.02)
        rail((s*5.16,25.93,z+4.08),(s*5.16,31.16,z+4.08))
        box(s*2.61,28.62,z+4.08,3.72,5.27,.11,ash,.22,pale)
        box(s*3.31,31.21,z+4.18,.62,.39,.41,steel)
    landing(-81.25,z,6.52)
    for s in sides:
        for i in range(6):
            x=s*(7.38+.16*i)
            y=-87.3+i*2.35
            rod((x,y,z),(x+s*1.36,y,z-.31),.076,ash,4)
            if i:
                for d in (.44,.9,1.36):
                    rod((x+s*d,y,z-d*.23),(x+s*(d-.16),y-2.35,z-d*.23),.041,steel,3)
    return stations


def tier(a,b,z,w,h,k=.48):
    box(0,(a+b)/2,z,w,b-a,h-.19,steel,k)
    box(0,(a+b)/2,z+h-.19,w+.43,b-a+.31,.19,pale,k,deck)


def bridgework(z):
    tier(-9,15.28,z,13.73,3,1.15)
    tier(-8.7,15.28,z+3,11.52,3,1.14)
    # Faceted, overhanging bridge front. Return lights angle into both wings.
    box(0,11.17,z+6,13.13,8.42,1.39,ash,2.16)
    bottom=ring(0,11.17,z+7.39,13.13,8.42,2.16)
    top=ring(0,11.26,z+8.35,13.5,8.65,2.21)
    for i,n in enumerate((2,4,3,11,3,4,2,7)):
        p,q,r,t=map(V,(bottom[i-1],bottom[i],top[i-1],top[i]))
        for j in range(n):
            for a,b,c in [(0,.14,pale),(.14,1,glass if j%4==2 else ink)]:
                add([u.lerp(v,(j+k)/n) for u,v,k in
                     ((p,q,a),(p,q,b),(r,t,b),(r,t,a))],c)
    box(0,11.29,z+8.35,14.26,9.26,.27,pale,2.33,deck)
    box(0,15.71,z+8.6,9.47,.24,1.07,ash)
    tier(-7.79,7.18,z+6,8.48,2.62)
    tier(-5.89,9.3,z+8.62,6.56,2.73)
    director(12.47,z+8.62,1,1.06)
    director(6.97,z+11.35,1,1.38)
    for s in sides:
        box(s*6.95,10.81,z+6,3.07,5.64,.21,pale,.28,deck)
        box(s*8.35,10.81,z+6.21,.19,5.11,1.22,ash)
        box(s*7.52,13.5,z+6.21,1.71,.18,1.22,ash)
        lifering(s*8.46,10.48,z+6.81,s)
        post(s*7.81,12.87,z+6.19,.109,9.47,steel,6,.28)
        post(s*7.44,9.86,z+6.21,.19,1.61)
        rod((s*7.12,9.86,z+7.89),(s*7.72,10.45,z+7.89),.42,shade,10)
        rod((s*7.72,10.45,z+7.89),(s*7.81,10.54,z+7.89),.38,white,10)
        for y in (9,12.71):
            rod((s*5.61,y,z+3.53),(s*8.26,y,z+6),.23,shade,4)
        for y in (12,5,-6):
            door(s*6.88,y,z,s)
        for y in (8.68,-2):
            vents(s*6.89,y,z+.92,s,3.8)
        rail((s*6.92,-8,z+3),(s*6.92,13.91,z+3))
        rail((s*5.88,-7.92,z+6),(s*5.88,7.8,z+6))
        rail((s*4.31,-6.75,z+8.62),(s*4.31,6.51,z+8.62))
        rail((s*6.92,9.11,z+8.62),(s*6.92,13.37,z+8.62))
        ladder(s*5.86,6.79,z+3,3)
        vents(s*5.78,2.37,z+4,s,4.2)
        door(s*4.26,2.33,z+6,s)
        vents(s*3.3,5.17,z+9.47,s,3.38)
        box(s*6.89,-3.4,z+4.99,2.7,7.5,.17,ash,.33,deck)
        for y in (-6.12,-2.88):
            canisters(s,7.16,y,z+5.16)
        for y in (-6.7,-3.2,-.25):
            rod((s*5.68,y,z+3.1),(s*8.01,y,z+5.02),.122,steel,4)
        for h in (1.18,1.58):
            rod((s*7,1.59,z+h),(s*7,4.23,z+h),.112,pale)
            rod((s*7,4.23,z+h),(s*7,4.63,z+.14),.112,pale)
        for x in (1.78,3.48):
            rod((s*x,15.22,z+4.61),(s*x,15.39,z+4.61),.24,ink,10)


def after(z,stations):
    tier(-35,-8.8,z,8.23,6)
    tier(-47,-34.94,z,12.68,3)
    tier(-41,-34.89,z+3,8.72,3)
    tier(-35.98,-19.51,z+6,7.04,2.91)
    director(-43.93,z+3,-1,1.14)
    director(-38.52,z+6,-1,1.36)
    post(0,-32,z+8.91,1.46,1.34,ash,14)
    rounded(0,-32,z+10.74,1.59,1.59,1.48,pale)
    for s in sides:
        # Flared gun galleries above the waist with exposed diagonal knees.
        box(s*6.32,-12.4,z+5.86,5.94,6.1,.3,pale,.86,deck)
        gallery(s,9.21,-12.4,z+6.16,2.12,.85)
        circle(s*7.06,-12.4,z+6.18,1.86,.07,'99885f')
        stations.append(('phalanx',s*7.06,-12.4,z+6.16,s))
        for y in (-14.41,-10.39):
            rod((s*4,y,z+1.44),(s*8.97,y,z+5.9),.24,shade,4)
            rod((s*4,y,z+4.14),(s*7.1,y,z+5.88),.16,steel,4)
            post(s*6.09,y,z,.13,5.87,steel,6)
        box(s*6.15,-17.55,z+5.79,5.17,4.25,.26,ash,.34,deck)
        harpoon(s*6.22,-17.55,z+6.05,s)
        for y in (-19,-16):
            rod((s*4,y,z+2.44),(s*8.35,y,z+5.86),.2,shade,4)
        launch(s,-27.21,z+2.4)
        for y in (-32.68,-21.47,-12.13):
            door(s*4.13,y,z,s)
        vents(s*4.14,-27.22,z+3.35,s,4.02)
        box(s*5.91,-21.76,z+2.72,4.18,3.84,.2,ash,.28,deck)
        canisters(s,6.43,-22.81,z+2.92)
        for y in (-22.94,-20.47):
            rod((s*4,y,z+.3),(s*7.72,y,z+2.75),.16,shade,4)
        rail((s*4.22,-34.31,z+6),(s*4.22,-20.28,z+6))
        rail((s*6.42,-46.42,z+3),(s*6.42,-35.67,z+3))
        companionway(s*5.6,-50.42,z,3.42,3)
        door(s*6.37,-45.14,z,s)
        vents(s*6.37,-40.71,z+.83,s,4.17)
        lifering(s*6.41,-36.56,z+1.41,s)
        ladder(s*4.47,-36.83,z+3,3)
        vents(s*3.55,-30.97,z+6.83,s,3.72)
        rail((s*3.64,-35.13,z+8.91),(s*3.64,-20.61,z+8.91))
        post(s*3.08,-34.21,z+8.91,.094,7.92,shade,5,.29)
        for y in (-36.11,-39.4):
            box(s*5.28,y,z+3,1.16,1.64,1.06,steel,.16,pale)


def tower(y,z,forward):
    # Smooth, steep-sided electronics towers with inclined topmast supports.
    foot=z+(11.35 if forward else 8.91)
    h=z+(22.43 if forward else 21.02)
    if forward:
        post(0,y,foot,2.87,h-foot,ash,20,.65)
    else:
        loft([ring(0,y,foot,6.4,6.41,1.52),
              ring(0,y,foot+5.29,3.93,4.43,1.08),
              ring(0,y,h,3.15,3.61,.87)],ash,deck)
    for height,r in ((h-5.23,2.74),(h-.28,2.64)):
        post(0,y,height,r,.22,steel,16)
        post(0,y,height+.22,r,.06,deck,16)
    yard=h-(2.43 if forward else 3.61)
    w=7 if forward else 8.44
    box(0,y,yard-.19,w*2,.84,.19,shade)
    for s in sides:
        rod((s*1.42,y,yard-2.27),(s*w,y,yard-.11),.106,steel,4)
        rail((s*2.04,y+.38,yard),(s*w,y+.38,yard),.75)
        for i in range(4):
            x=s*(w-1.4*i)
            post(x,y,yard,.07,1.16+.52*(i%2),steel,4,.52)
            rod((s*2.89,y+1.33,foot),(x,y,yard),.026,deck,3)
        for a in (1.42,2.06):
            rod((s*a,y-1.16,h-4.99),(s*.83,y-4.09,h+.43),.153,steel)
        box(s*1.89,y-1.61,h-4.95,1.21,1.16,1.34,pale,.16,ash)
        post(s*1.91,y-1.61,h-3.61,.29,.91,steel)
    (sps48 if forward else sps49)(y,h)
    b=y-4.19
    box(0,b,h+.23,2.56,1.87,.24,steel,.3,deck)
    post(0,b,h+.47,.41,10.61,shade,8,.29)
    for a,r in [(2.31,1.59),(7.79,1.18)]:
        post(0,b,h+a,r,.19,steel,12)
        for i in range(8):
            x=r*cos(i*pi/4)
            v=r*sin(i*pi/4)
            post(x,b+v,h+a,.066,1.03,ash,4)
            rod((x,b+v,h+a+.98),(r*cos((i+1)*pi/4),b+r*sin((i+1)*pi/4),h+a+.98),.043,ash,3)
    post(0,b,h+10.99,.083,2.28,deck,5,.47)
    box(0,b,h+9.93,2.09,.29,.27,white)
    for s in sides:
        rod((0,b,h+5.41),(s*2.72,b,h+5.41),.092,deck,4)
        post(s*2.64,b,h+5.39,.082,1.82,steel,4,.5)
    return -w,y,yard


def draw(z,sheer):
    stations=batteries(z,sheer)
    bridgework(z)
    after(z,stations)
    pin=tower(-1,z,True)
    tower(-23,z,False)
    return pin,stations
