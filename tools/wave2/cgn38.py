"""CGN-38 after conversion of the fantail for Tomahawk. Dimensions
estimated from the USN elevated starboard and Cape Henry quarter views.
"""
from slip import *
from frigate_pair import door, vents, director
from kidd import launch, companionway
from cruiser_rafts import virginia_bank
from virginia_gallery import platform as gun_platform
from cg47 import lifering
from us_macks import planar, yard, platform, scanner
from nuclear_stores import caution, abl, harpoon


def weapons(z,sheer):
    stations=[]
    # Project transfer boxes and tramlines onto the actual sloping plates.
    start=len(base.v)
    for y,w,l in ((61,3.67,3.13),(-84.3,4.88,2.53)):
        for s in sides:
            stripe(-w,y+s*l,.04,w,y+s*l,.27,white)
            stripe(s*w,y-l-.12,.04,s*w,y+l+.12,.27,white)
            for i in range(6):
                stripe(s*(.07+i*1.13),y,.045,s*(.99+i*1.13),y,.36,white)
    for y,r in ((45,5.24),(-61,5.24),(26,7.64),(-45,7.30)):
        caution(y,.05,r,cut=8 if y==26 else 0)
    # Cape Henry overhead views show flush access covers around the two
    # launchers. Keep the different light and dark panels within the ring.
    for y,d in ((45,1),(-61,-1)):
        for x,v,w,l in ((-2.97,.31,1.28,1.86),(2.72,-.4,1.18,1.44),
                        (.44,-3.21,1.92,1.02),(-.49,3.26,1.39,1.51)):
            add(ring(x*d,y+d*v,.022,w,l,.09),'3c494e')
            add(ring(x*d,y+d*v,.038,w-.094,l-.094,.064),'697478')
            for a in sides:
                stripe(x*d+a*.26,y+d*v-.052,.057,x*d+a*.26,y+d*v+.052,.1,deck)
        for x,v in ((2.65,2.48),(-2.84,-2.22)):
            post(d*x,y+d*v,.014,.47,.026,'67757b',16)
            circle(d*x,y+d*v,.044,.416,.06,'465256')
    for s in sides:
        x=s*5.55
        for j in sides:
            stripe(x+j*1.58,-78.85,.033,x+j*1.58,-70.55,.088,'965749')
            stripe(x-1.62,-74.7+j*4.12,.037,x+1.62,-74.7+j*4.12,.088,'965749')
    for i in range(start,len(base.v)):
        x,y,h=base.v[i]
        # Interpolate the same chord as the hull mesh between deck frames.
        u=y/base.L
        for a,b in ((.4,.53),(.53,.66),(.66,.745)):
            if a<u<=b:
                h+=(sheer(b)-sheer(a))*(u-a)/(b-a)+sheer(a)-z
        base.v[i]=(x,y,z+h)
    for kind,y,r in (('mk26',45,1.76),('mk26',-61,1.76),
                     ('mk45',26,1.64),('mk45',-45,1.64)):
        h=sheer(y/base.L)+(.38 if r>1.7 else .22)
        post(0,y,z-.08,r+.14,h-z-.02,steel,24,.95)
        post(0,y,h-.1,r,.1,deck,24)
        stations.append((kind,0,y,h,1 if y>0 else -1))
    for s in sides:
        abl(s*5.55,-74.7,z,s)
        # Loaded views show a crossed pair staggered along the ship.
        harpoon(s*.95,18+s*1.25,z+2.7,-s,crossed=True)
        h=sheer(49/base.L)
        box(s*8.14,49,h-.09,.62,1.06,.6,ash)
        post(s*8.14,49,h+.5,.09,9.38,pale,5,.33)
        for y in (53,56):
            x=s*5.82
            h=sheer(y/base.L)
            box(x,y,h-.04,1.16,1.88,.22,shade,.11,steel)
            for j in sides:
                post(x,y+.46*j,h+.16,.23,.51,deck,10)
                post(x,y+.46*j,h+.67,.27,.11,ash,10)
        stations.append(('phalanx',s*7.65,-7.5,z+8.2,s))
    return stations


def facing_door(x,y,z,nx,ny):
    # Reuse the panel, hinges and dog on the front and angled walls.
    start=len(base.v)
    door(0,0,z,1)
    n=V((nx,ny)).normalized()
    for i in range(start,len(base.v)):
        a,b,h=base.v[i]
        base.v[i]=(x+n.x*a-n.y*b,y+n.y*a+n.x*b,h)


def bridge(z):
    # Long solid breakwater below the paired inclined racks, clipped bow.
    rim=[(8.96,-10),(8.96,14.85),(3.36,20.86),(-3.36,20.86),
         (-8.96,14.85),(-8.96,-10)]
    loft([[(x,y,h) for x,y in rim] for h in (z,z+2.7)],steel,deck)
    for a,b in zip(rim[1:4],rim[2:5]):
        rail((*a,z+2.7),(*b,z+2.7))
    box(0,2.47,z+2.7,14.52,25.41,2.61,steel,.58,deck)
    box(0,2.43,z+5.31,17.94,25.81,.21,pale,.86,deck)
    # Enclosed wings and a continuous band of raked panes.
    box(0,12.1,z+5.52,17.64,6.38,1.39,ash,1.19)
    lower=ring(0,12.1,z+6.91,17.64,6.38,1.19)
    upper=ring(0,12.18,z+7.89,17.88,6.64,1.24)
    for i,n in enumerate((2,4,2,16,2,4,2,16)):
        a,b,c,d=[V(p) for p in (lower[i-1],lower[i],upper[i-1],upper[i])]
        for j in range(n):
            for u,v,color in ((0,.18,pale),(.18,1,glass if j%3 else ink)):
                add([p.lerp(q,(j+t)/n) for p,q,t in
                     ((a,b,u),(a,b,v),(c,d,v),(c,d,u))],color)
    box(0,12.18,z+7.89,18.24,6.95,.24,pale,1.28,deck)
    box(0,-.19,z+5.52,10.41,19.38,2.55,ash,.51,deck)
    box(0,5,z+8.07,9.32,15.9,2.69,steel,1.34,deck)
    box(0,4,z+10.76,6.58,12.76,2.62,ash,.49,deck)
    director(8.04,z+13.38,1,1.14)
    rail((-4.93,-9.75,z+8.07),(4.93,-9.75,z+8.07))
    # Short service runs beneath the row of bridge windows.
    for a in (4.67,4.95):
        rod((-6.49,15.26,z+a),(6.49,15.26,z+a),.064,ash,6)
    for s in sides:
        facing_door(s*5.7,15.18,z+2.7,0,1)
        facing_door(s*8.12,15.7515,z,s*6.01,5.6)
        for x in (1.07,3.99,6.43):
            box(s*x,15.27,z+4.56,.078,.22,.51,shade)
        for y in (-7.62,2,9,13):
            door(s*7.28,y,z+2.7,s)
        for y in (8.09,11.12,13.98):
            rod((s*7.23,y,z+3.68),(s*8.83,y,z+5.32),.112,shade,4)
        vents(s*7.27,6,z+3.52,s,3.67)
        vents(s*5.21,1,z+6.26,s,4.8)
        virginia_bank(s,z)
        for x,h,a,b in ((8.87,2.7,-6.47,-2.30),(8.87,2.7,7.30,14.74),(8.86,5.52,-4.83,8.92),
                        (4.51,10.76,-1.46,11.51),
                        (3.22,13.38,-1.7,9.87)):
            rail((s*x,a,z+h),(s*x,b,z+h))
        box(s*6.07,15.48,z+8.13,3.44,.16,1.13,ash)
        box(s*8.9,12.18,z+8.13,.17,4.18,1.12,ash)
        corner=[(7.73,15.4),(8.82,14.21),(8.98,14.28),(7.81,15.56)]
        loft([[(s*x,y,z+h) for x,y in corner[::s]] for h in (8.13,9.25)],ash,pale)
        rail((s*8.88,10.1,z+8.13),(s*7.78,8.86,z+8.13))
        rail((s*7.78,8.86,z+8.13),(s*4.61,8.86,z+8.13))
        post(s*6.96,13.7,z+8.13,.23,1.42,steel)
        rod((s*6.96,13.48,z+9.55),(s*6.96,14.09,z+9.69),.44,shade,12)
        rod((s*6.96,14.08,z+9.69),(s*6.96,14.14,z+9.7),.35,white,12)
        rod((s*3.1,12.2,z+10.69),(s*3.76,17.82,z+18.17),.083,pale,5,.37)
        lifering(s*8.99,11.53,z+8.74,s)
        door(s*4.67,9.94,z+8.13,s)
        gun_platform(s,z)


def boats(z):
    box(0,-23.6,z,9.76,27.47,5.25,steel,.77,deck)
    box(0,-23.6,z+5.25,10.63,27.85,.23,pale,.88,deck)
    box(0,-20.46,z+5.48,6.89,18.39,2.72,ash,.52,deck)
    for y,h in ((-35.1,5.48),(-28.3,8.2)):
        box(0,y,z+h,4.76,4.41,3.17,steel,.33,deck,t=.78)
        box(0,y,z+h+3.17,4.89,4.86,.2,pale,.65,deck)
        director(y,z+h+3.37,-1,1.49)
        for s in sides:
            rail((s*2.31,y-1.81,z+h+3.37),(s*2.31,y+1.81,z+h+3.37))
    for s in sides:
        rail((s*3.34,-15.44,z+8.2),(s*3.34,-11.73,z+8.2))
        rail((s*3.34,-11.73,z+8.2),(s*2.86,-11.25,z+8.2))
        rail((s*2.86,-11.25,z+8.2),(0,-11.25,z+8.2))
        door(s*3.45,-13.74,z+5.48,s)
        vents(s*3.46,-18.1,z+6.39,s,3.85)
        rail((s*5.22,-36.41,z+5.48),(s*5.22,-10.53,z+5.48))
        for y in (-16,-27):
            start=len(base.v)
            launch(s,y,z+2.49)
            for i in range(start,len(base.v)):
                a,b,h=base.v[i]
                base.v[i]=(a+s*1.18,b,h)
            box(s*6.61,y,z+2.12,5.22,10.41,.22,steel,.33,deck)
            for a in (-2.98,2.57):
                # The translated davits otherwise stop above the planking.
                post(s*5.66,y+a,z,.32,.32,steel,8)
                post(s*5.66,y+a,z,.38,.08,ash,8)
                rod((s*8.94,y+a,z),(s*8.94,y+a,z+2.17),.16,steel)
                rod((s*8.94,y+a,z+2.17),(s*7.48,y+a,z+2.63),.12,shade)
            vents(s*4.89,y,z+3.2,s,3.43)
            door(s*4.89,y+3.44,z,s)
        lifering(s*4.91,-34.6,z+3.72,s)
        companionway(s*6.47,-35.45,z,3.34,2.34)
        door(s*4.89,-35.68,z,s)
        post(s*4.13,-35.89,z+5.48,.092,10.19,pale,5,.32)


def masts(z):
    # Both towers are dry. The forward SPS-48 rides above a white radome.
    box(0,2,z+13.38,5.64,7.32,7.14,ash,.46,deck,t=.67)
    box(0,3.52,z+20.52,6.73,9.74,.28,pale,.83,deck)
    post(0,6.01,z+20.8,1.22,.73,shade,16)
    rounded(0,6.01,z+22.69,1.74,1.74,1.69,white)
    platform(2.45,z+24.27,4.81,7.42,.72)
    post(0,2.22,z+20.79,1.27,3.32,steel,12,.76)
    planar(3.88,z+28.78,-.47)
    # Stepped after tower, with its lattice scanner abaft the pole.
    box(0,-19.51,z+8.2,6.11,8.39,10.55,ash,.44,deck,1.04,.52)
    box(0,-19.4,z+18.75,5.13,7.86,.29,pale,.57,deck)
    box(0,-19.5,z+19.04,3,5.71,2.97,steel,.32,deck)
    platform(-19.5,z+22.14,5.18,7.49,.69)
    post(0,-20.77,z+22.12,.81,1.86,steel,10,.82)
    scanner(-20.77,z+25.36,pi+.22,3.93,1.74,True)
    for y,b,h,r in ((.11,24.27,32.76,9.12),(-16.66,19.04,28.23,8.64)):
        post(0,y,z+b-.09,.5,h-b+.12,steel,10,.66)
        for s in sides:
            for t in sides:
                rod((s*.79,y+t*.61,z+b),(s*.22,y+t*.16,z+h),.116,shade)
            for j in range(7):
                x=s*(.79-.081*j)
                u=s*(.79-.081*(j+1))
                d=.61-.064*j
                rod((x,y+d,z+b+(h-b)*j/7),(u,y-d+.064,z+b+(h-b)*(j+1)/7),.062,shade)
            rod((s*1.56,y,z+h-.12),(0,y,z+h-2.42),.124,steel)
        platform(y,z+h,3.44,4.06,.64)
        pin=yard(y,z+h,r,(0,b-h))
        if y>0:
            flag=pin
            post(0,y,z+h,.21,8.71,deck,8,.53)
            for j in range(6):
                post(0,y,z+h+2.32+j*1.18,.332,.29,shade)
            box(0,y,z+23.88,15.79,.32,.22,steel)
        else:
            post(0,y,z+h,.18,6.89,steel,8,.53)
            post(0,y,z+h+6.89,.61,.18,pale,12)
        for s in sides:
            rod((0,y,z+h+4),(s*1.48,y,z+h),.029,shade,3)
            rod((s*r*.79,y,z+h),(s*4.67,y-1,z+10.74 if y>0 else z+5.48),.027,shade,3)
    for s in sides:
        rod((s*1.44,.11,z+32.7),(s*1.44,-16.66,z+28.2),.032,shade,3)
        rod((s*2.09,2,z+18.73),(s*6.41,.11,z+23.94),.144,steel)
        rod((s*2.12,2,z+17.86),(s*3.09,3.81,z+20.6),.141,steel)
    for h in (10.43,13.66,16.97):
        f=1-.48*(h-8.2)/10.55
        box(0,-19.51+(1-f)*2.17,z+h,6.11*f+.11,8.39*f+.11,.099,steel,.44*f)
    return flag


def draw(z,sheer):
    stations=weapons(z,sheer)
    bridge(z)
    boats(z)
    return masts(z),stations
