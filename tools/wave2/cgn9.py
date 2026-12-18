"""CGN-9 after removal of SCANFAR. Approximate stations from the USN
circa 1990 overhead, stepped bridge and antenna fit from 6445401.
"""
from slip import *
from cg47 import lifering
from frigate_pair import door, vents
from kidd import launch, companionway
from cgn9_boats import utility, boat_falls, derrick
from cruiser_rafts import canisters, long_beach_bank
from knox_mack import scanner
from mk16 import asroc
from us_macks import yard, planar, platform, stay, iron
from nuclear_stores import caution, abl, harpoon


def level(a,b,z,w,h,k=.42):
    box(0,(a+b)/2,z,w,b-a,h-.16,steel,k)
    box(0,(a+b)/2,z+h-.16,w+.46,b-a+.4,.16,pale,k,deck)


def tracker(y,z,h):
    # Truncated conical director stool and fork with the dark spherical
    # front cover and two small outriggers visible in the 1989 bow view.
    post(0,y,z,1.91,h,steel,16,.78)
    post(0,y,z+h-.24,1.95,.24,pale,16)
    b=z+h
    post(0,y,b,1.34,.78,shade,12)
    box(0,y,b+.78,2.73,2.62,.49,ash,.24)
    for s in sides:
        rod((s*1.04,y,b+1),(s*1.78,y,b+3.42),.36,pale,4)
        rod((s*.9,y,b+2.94),(s*2.22,y,b+2.94),.22,steel,8)
        oval(s*2.26,y,b+2.94,.43,.51,.43,'332e30')
        box(s*1.72,y,b+3.43,.32,.63,.22,ash)
    rod((0,y-1.33,b+2.94),(0,y+.4,b+2.94),1.41,ash,16)
    rounded(0,y+.46,b+2.94,1.39,1.35,1.39,'352f31')
    oval(0,y+1.8,b+2.94,.1,.07,.1,white)


def bridge(z):
    level(-15,18,z,13.6,5.45)
    for s in sides:
        door(s*6.8,15,z,s)
        vents(s*6.8,9,z+1,s,6)
        ladder(s*7.04,16,z,5.45)
        for y in range(-13,15,4):
            stay((s*6.7,y,z+3.39),(s*9.54,y,z+7.8),.18,steel)
    # Lower flag bridge and upper navigating bridge. Leave the plated
    # array faces blank, bounded by the rain gutter and the corner wings.
    for h,w,a,b in ((5.45,14.86,-13,13),(17.96,16.18,-13,11)):
        t=z+h
        box(0,(a+b)/2,t,w,b-a,1.43,ash,.61)
        box(0,(a+b)/2,t+1.43,w,b-a,.69,ink,.61,t=1.019)
        for i in range(-9,10):
            x=i*(w-1)/18
            stay((x,b,t+1.4),(x*1.019,b+.27,t+2.16),.072,pale)
        box(0,(a+b)/2,t+2.12,w+1.24,b-a+1,.27,pale,.69,deck)
        for s in sides:
            for i in range(a+1,b):
                stay((s*w/2,i,t+1.4),(s*(w/2+.16),i,t+2.17),.058,steel)
            box(s*8.58,b-1.4,t,2.75,3.9,.2,ash,.34,deck)
            rail((s*9.87,b-3,t+.2),(s*9.87,b+.2,t+.2))
            rail((s*7.76,b+.45,t+.2),(s*9.71,b+.45,t+.2))
            post(s*8.87,b-.44,t+.19,.22,1.29,steel)
            rod((s*8.87,b-.63,t+1.51),(s*9.21,b-.1,t+1.51),.27,pale)
    box(0,-1.6,z+7.84,19.36,23.4,10.12,'96a6ad',.26)
    box(0,-1.6,z+7.86,19.51,23.58,.18,shade,.28)
    box(0,-1.6,z+16.58,19.42,23.45,.083,ash,.27)
    t=z+20.35
    level(-8,-3,t,12.3,3.41)
    tracker(8.5,t,.58)
    tracker(1.87,t,3.69)
    for s in sides:
        # The plated array is almost featureless in 6445401. The lower
        # windows, signal lights, bridge wings and their shadows frame it.
        for y in (-10,2,8):
            rod((s*9.66,y,z+10.01),(s*9.81,y,z+10.01),.14,ink,9)
        for x in (7.73,9.52):
            stay((s*x,10.16,t-3.61),(s*x,11.32,t-2.38),.089,shade)
        box(s*8.67,10.98,t-2.47,2.68,1.21,.12,pale,.11,deck)
        rail((s*7.4,11.53,t-2.35),(s*9.94,11.53,t-2.35),.88)
        # The folded canvas cover and the rim of the wing searchlight.
        post(s*8.41,10.9,t-2.37,.093,1.52,ash)
        rod((s*8.41,10.6,t-.85),(s*8.41,11.33,t-.85),.34,steel,12)
        rod((s*8.41,11.33,t-.85),(s*8.41,11.42,t-.85),.31,shade,12)
        rod((s*8.41,11.42,t-.85),(s*8.41,11.44,t-.85),.24,'b5c8cc',12)
        box(s*8.62,-1,t-.17,2,23.1,1.46,ash,.21,deck)
        box(s*8.62,-1,t+1.29,2.16,23.18,.12,pale,.24,deck)
        box(s*8.57,-4,t+3,3.19,4.31,.2,steel,.4,deck)
        for y in (-5,-3):
            stay((s*6,y,t),(s*9.51,y,t+3.1),.14,steel)
            stay((s*7,y,t+3.1),(s*9.4,y,t+1.36),.099,shade)
        post(s*8.6,-4,t+3.2,.68,.52,shade)
        box(s*8.6,-4,t+3.72,1.74,1.87,1.24,pale,.37,steel)
        vents(s*9.47,-4,t+3.92,s,1.08)
        rail((s*5.99,-7.5,t+3.41),(s*5.99,-3.6,t+3.41))
        rail((s*.06,11.38,t),(s*7.66,11.38,t))
        rail((s*9.51,-12,t+1.41),(s*9.51,9,t+1.41))
        for y in (-11,-7,4,8):
            post(s*8.6,y,t+1.41,.066,2.26,shade,5,.42)
    y=-11
    post(0,y,t,.86,17.63,steel,10,.42)
    for s in sides:
        stay((s*3.92,y-1,t),(s*.49,y,t+17.62),.187,steel)
        stay((s*1.45,y+6,t+3.4),(0,y,t+17.62),.21,shade)
    platform(y,t+10.5,4.1,4.36,.62)
    pin=yard(y,t+10.5,10,(1,-6))
    yard(y,t+18.66,9.92,(0,-8.16))
    box(0,y+2,t+10.28,3.22,5.52,.22,steel,.36,deck)
    planar(y+3.2,t+15.02,1.19)
    post(0,y,t+17.58,.31,10.16,shade,8,.31)
    for s in sides:
        for x in (4.3,5.84,6.89,7.76,8.64,9.51):
            post(s*x,y,t+18.66,.038,1.77,steel,4,.54)
    scanner(y,t+20.17,.16,1.56,.53,False)
    for h in (23.8,25.48,27.72):
        box(0,y,t+h,2.24,.18,.14,iron)
        post(0,y,t+h,.32,.31,pale)
    return pin


def aftermast(z):
    y=-50.5
    for s in sides:
        for j in sides:
            def node(i):
                return (s*(3.11-.39*i),y+j*(3.63-.51*i),z+3.07*i)
            box(s*3.11,y+j*3.63,z,.68,.76,.13,shade,.07,steel)
            stay(node(0),node(5),.211,steel)
            for i in range(5):
                a,b,h=node(i+1)
                stay(node(i),(-a,b,h),.113,shade)
                stay(node(i),(a,2*y-b,h),.113,steel)
    platform(y,z+8.91,8.64,6,1.05)
    platform(y,z+15.47,5.77,5.49,.84)
    post(0,y,z+15.47,.88,1.73,iron)
    scanner(y,z+18.46,pi-.39,4.71,1.7,True)
    post(0,y+2.28,z+8.9,.27,14.14,steel,6,.53)
    yard(y+2.28,z+12.31,6,(0,-3.4))
    for s in sides:
        stay((s*4,y,z+8.91),(s*4,-12,29),.036,shade)
        post(s*3.46,y,z+8.91,.46,1.62,steel)
        oval(s*3.46,y,z+10.75,.72,.72,1.05,white)


def stepped_house(b,stations):
    # 21 June 1989, USN 6445400 / 6445401. Both white domes follow
    # the keel. Estimate the spacing from the deck breaks and ABL lids.
    low,high=b+.72,b+5.65
    box(0,-64,b,5.82,8,.52,ash,1.07)
    box(0,-64,b+.52,6.19,8.34,.2,shade,1.07,deck)
    level(-60,-46,b,6.62,high-b,.51)
    aftermast(high)
    for y,h in ((-64.5,low),(-57.8,high)):
        circle(0,y,h+.022,1.88,.064,'a4936d')
        stations.append(('phalanx',0,y,h,0))
    # The low apron has clipped corners. A clear path on either beam
    # leads to the upright ladder and the short overhanging roof.
    for s in sides:
        rail((0,-68.1,low),(s*1.96,-68.1,low))
        rail((s*1.96,-68.1,low),(s*3.04,-67.02,low))
        rail((s*3.04,-67.02,low),(s*3.04,-62.58,low))
        for i in range(3):
            box(s*(3.59-.24*i),-61.55,b+.24*i,.24,1.18,.24,steel,0,ash)
        rail((0,-60.12,high),(s*2.93,-60.12,high))
        rail((s*2.93,-60.12,high),(s*3.44,-59.61,high))
        rail((s*3.44,-59.61,high),(s*3.44,-58.94 if s==1 else -54.46,high))
        if s==1:
            ladder(3.73,-58.36,b,high-b)
            for j in sides:
                y=-58.36+j*.36
                for h in (.42,2.43,4.7):
                    rod((3.3,y,b+h),(3.73,y,b+h),.052,steel,5)
                rod((3.73,y,high+.7),(3.44,-58.36+j*.585,high+.93),.053,pale,5)
            rail((3.44,-57.77,high),(3.44,-54.46,high))
        for y in (-59.16,-56.14,-53.24,-49.82,-46.96):
            rod((s*3.32,y,high-.72),(s*3.52,y,high-.18),.066,shade,4)
        door(s*3.32,-56.76,b,s)
        vents(s*3.32,-54.65,b+2.52,s,2.24)
        box(s*3.32,-51.12,b+.91,.13,2.78,1.45,ash)
        for j in range(3):
            box(s*3.42,-52.03+j*.91,b+.99,.09,.84,1.28,steel,.04)
        # The four end caps are visible outboard of the lattice legs.
        box(s*6.08,-52.1,b-.22,4.92,3.58,.22,steel,.34,deck)
        for y in (-53.37,-50.82):
            stay((s*6.38,y,b-1.76),(s*8.4,y,b-.19),.11,shade)
        harpoon(s*6.08,-52.1,b,s,covered=True)
        rail((s*6.54,-65,b),(s*6.54,-54,b))
        rail((s*6.54,-50.21,b),(s*6.54,-47.92,b))
        companionway(s*4.87,-69.71,b-3.04,3.87,3.04)
        # Insulated trunks flank the hatch on the after bulkhead.
        box(s*2.38,-60.06,low+.15,.52,.22,1.06,ash)
        rod((s*2.38,-60.17,low+1.21),(s*2.38,-60.17,high-.2),.073,shade,7)
        for dz in (1.46,3.54):
            box(s*2.38,-60.14,low+dz,.28,.26,.094,steel)
    box(0,-60.04,low+.08,1.27,.11,2.14,shade,.045)
    box(0,-60.11,low+.16,1.07,.08,1.96,steel,.04)
    for h in (.51,1.73):
        box(-.52,-60.18,low+h,.19,.09,.093,pale)
    box(.34,-60.22,low+1.03,.32,.14,.066,deck)
    box(0,-60.14,low+2.28,1.53,.32,.079,ash)


def draw(z,sheer):
    a=z+3.62
    b=a+3.04
    level(-71,60,z,15.6,3.62,1.36)
    level(18,34,a,10.79,3.04,1.24)
    tracker(31.23,b,.62)
    tracker(24.7,b,3.89)
    pin=bridge(a)
    stations=[]
    h=sheer(69/base.L)+.59
    for y,t in ((69,h),(42,a+.26)):
        post(0,y,t-.85,1.84,.72,steel,20)
        post(0,y,t-.13,1.68,.13,shade,20)
        stations.append(('mk10',0,y,t,1))
        start=len(base.v)
        caution(y,0,5.82,cut=9 if y==42 else 0)
        for i in range(start,len(base.v)):
            x,q,_=base.v[i]
            if y==69:
                u=.53 if q<base.L*.66 else .66
                v=.66 if u==.53 else .745
                height=sheer(u)+(sheer(v)-sheer(u))*(q/base.L-u)/(v-u)
            else:
                height=a
            base.v[i]=(x,q,height+.036)
    for s in sides:
        companionway(s*4.37,34,a,3.38,3.04)
        box(s*4.06,37.92,b-.17,2.09,1.27,.17,steel,.17,deck)
        stay((s*3.16,36.32,a+.35),(s*4.85,38.1,b-.16),.153,shade)
        rail((s*5.03,37.39,b),(s*5.03,38.51,b))
        ladder(s*5.62,31.57,a,3.04)
        rail((s*5.44,19,b),(s*5.44,33.12,b))
        rail((s*2.16,34,b),(s*5.28,34,b))
        lifering(s*5.58,27.12,a+1.5,s)
        door(s*5.41,23,a,s)
    # Low clipped apron underneath the upper mount, ahead of the house.
    box(0,40.51,a,4.91,7.94,.095,shade,.47,'666e70')
    box(0,35.21,a,6.57,2.55,3.18,ash,.23,deck)
    asroc(-18.94,a)
    caution(-18.94,a+.034,4.24)
    level(-65.84,-47.85,a,12.87,3.04,.91)
    # Notch the forward shoulders for the launch and keep the upper
    # house seated, including its short projecting nose.
    box(0,-46.68,a,6.62,2.36,2.88,steel)
    box(0,-46.525,b-.16,7.08,2.25,.16,pale,top=deck)
    derrick(a)
    utility(a)
    box(0,-67.44,b-.23,7.32,2.76,.23,steel,.84,deck)
    for s in sides:
        for x in (1.07,2.55):
            stay((s*x,-65.8,a+.2),(s*x,-68.3,b-.22),.17,shade)
            box(s*x,-67.19,b-.4,.18,2.62,.18,shade)
    # Long Beach has a centred landing line and a broad fork toward
    # the stern. California has the off-axis approach instead.
    for s in sides:
        stripe(s*7.15,-99,z+.034,s*7.15,-84.97,.23,white)
        stripe(-7.24,-92+s*7.02,z+.034,7.24,-92+s*7.02,.23,white)
        stripe(0,-84.98,z+.043,s*3.34,-98.99,.21,white)
    stripe(-7.18,-92,z+.051,7.18,-92,.21,white)
    circle(0,-92,z+.048,3.17,.24,white)
    for i in range(11):
        x=-6.5+1.3*i
        stripe(x,-92.37,z+.057,x,-91.63,.17,white)
    for s in sides:
        x=s*4.76
        post(x,-33,a,1.86,.22,shade,16)
        stations.append(('mk30',x,-33,a+.22,s))
        circle(x,-33,a+.043,2.78,.094,'9d594e')
        post(s*3.12,-27.47,a,1.45,2.86,steel,12,.84)
        post(s*3.12,-27.47,a+2.86,1.59,.22,pale,12)
        oval(s*3.12,-27.47,a+3.42,1.23,1.23,1.21,ash)
        abl(s*3.44,-77,z,s)
        for y in (-64,-49,-39,-29,-18,5,23,36,56):
            door(s*7.81,y,z,s)
        for y in (-60,-43,-22,-9,11,30,47):
            vents(s*7.81,y,z+1,s,4.2)
        for y in (-67,-36,-14,19,52):
            lifering(s*7.96,y,z+1.54,s)
        long_beach_bank(s,z)
        for y in (-25,19,22):
            canisters(s,7.75,y,a)
        for y,q in ((-70,-67),(-60.4,-54),(-49,-38),(-30,-27),(29,38),(47,58)):
            rail((s*7.88,y,a),(s*7.88,q,a))
        boat_falls(s,z)
        for y in (5,-6):
            start=len(base.v)
            launch(s,y,a+.42)
            for i in range(start,len(base.v)):
                u,v,w=base.v[i]
                base.v[i]=(u+s*3.44,v,w)
        companionway(s*6.34,-75,z,4,3.62)
        companionway(s*6.27,25,a,3.7,3.04)
        box(s*6.27,29.4,b-.19,1.91,1.52,.19,steel,.12,deck)
        stay((s*5.26,29.4,a+1),(s*7.09,29.4,b-.17),.144,shade)
        vents(s*5.41,22,a+1,s,3.9)
        door(s*6.44,-63.76,a,s)
        vents(s*6.44,-59,a+.91,s,4.45)
        for y in (36.49,60):
            box(s*1.62,y+.03,b-2.96 if y<40 else a-3.03,2.91,.13,2.59,shade)
            box(s*1.62,y+.1,b-2.85 if y<40 else a-2.92,2.68,.12,2.37,ash)
        for j in range(7):
            y=-101+j*3
            x=s*(7.76+j*.28)
            stay((x,y,z),(x+s*1.68,y,z-.41),.081,steel)
            if j:
                for d in (.48,1.08,1.68):
                    stay((x+s*d,y,z-d*.24),(x+s*(d-.28),y-3,z-d*.24),.048)
        for y in (-105,-103):
            post(s*3.31,y,z,.45,.81,ash,10)
            post(s*3.31,y,z+.8,.53,.14,shade,10)
    stepped_house(b,stations)
    return pin,stations
