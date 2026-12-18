"""Conventional carriers in 1987, metres above the flight deck.
Forrestal: https://www.navysite.de/cruisebooks/cv59-86/515.jpg
Port-side details inferred from Mayport, October 1988, photos 081/084:
https://www.seaforces.org/usnships/cv/CV-59-USS-Forrestal.htm
https://upload.wikimedia.org/wikipedia/commons/5/52/USS_Forrestal_%28CV-59%29_underway_at_sea_in_1987_%28NH_97657-KN%29.jpg
Kitty Hawk: https://commons.wikimedia.org/wiki/File:USS_Kawishiwi_%28AO-146%29_refuels_USS_Kitty_Hawk_%28CV-63%29_and_USS_Missouri_%28BB-63%29_in_25_July_1986.jpg
https://upload.wikimedia.org/wikipedia/commons/a/a8/A-7E_VA-146_over_USS_Kitty_Hawk_%28CV-63%29_1987.jpg
Fittings and hidden faces interpreted from the period views.
"""
from slip import *


def designation(text,y,z,s):
    # Navy block figures. Each stroke turns around a clipped corner.
    for j,d in enumerate(text):
        for depth,offset,c in ((5.034,.22,ink),(5.07,0,'f4f3e7')):
            def paint(*points):
                add([(25+s*depth,y+s*(u+4.4*j-4+offset),z+v-offset) for u,v in points],c)
            # Horizontal bars and short chamfers at closed corners.
            for row in range(3):
                h=3.18*row
                left=(d=='9' and row==2) or (d=='6' and row==0)
                right=(row==0 or (row==2 and d in '39'))
                l=.61 if left else 0
                r=2.99 if right else 3.6
                paint((l,h),(r,h),(r,h+.98),(l,h+.98))
                if left and row!=2:
                    paint((0,h+.61),(l,h),(l,h+.98),(0,h+.98))
                if right and row!=2:
                    paint((r,h),(3.6,h+.61),(3.6,h+.98),(r,h+.98))
                if row==2:
                    if left:
                        paint((0,h),(.61,h),(.61,h+.98),(0,h+.37))
                    if right:
                        paint((r,h),(3.6,h),(3.6,h+.37),(r,h+.98))
            for row in range(2):
                h=3.18*row
                if d=='6' or (row and d in '59'):
                    paint((0,h+.98),(.98,h+.98),(.98,h+3.18),(0,h+3.18))
                if not row or d in '39':
                    paint((2.62,h+.98),(3.6,h+.98),(3.6,h+3.18),(2.62,h+3.18))


def platform(x,y,z,w,l,k=.55,guard=True):
    box(x,y,z-.29,w,l,.29,ash,k,deck)
    if guard:
        rim=ring(x,y,z,w-.12,l-.12,k)
        for i,b in enumerate(rim):
            rail(rim[i-1],b,.88)


def watch(x,y,z,w,l,k):
    # Overhanging brow, raked dark glazing with a reflected strip along the sill.
    box(x,y,z,w,l,1.29,steel,k)
    box(x,y,z+1.19,w+.19,l+.19,.13,pale,k)
    a=ring(x,y,z+1.32,w,l,k)
    b=ring(x,y,z+2.74,w+.76,l+.76,k+.18)
    join(a,b,[ink,'203c4a',glass,ink,'305566','1c3643',glass,black])
    join(a,[V(p).lerp(V(q),.16)+V((p[0]-x,p[1]-y,0))*.004 for p,q in zip(a,b)],'496774')
    for i,p in enumerate(a):
        n=ceil((V(a[i-1])-V(p)).length/1.29)
        for j in range(n):
            rod(*[V(r[i-1]).lerp(V(r[i]),j/n) for r in (a,b)],.087,ash,4)
    box(x,y,z+2.74,w+1.14,l+1.14,.26,ash,k+.29,deck)


def trunk(a,b,H,f):
    mid=(a+b)/2
    box(25,mid,H,10,b-a,10.42,steel,.84)
    box(25,mid,H,10.13,b-a+.13,.45,deck,.87)
    platform(25,mid,H+10.53,12.8,b-a+1.7,1.28,False)
    for s in sides:
        x=25+s*5
        ny=(-5 if s<0 else 10) if f else -17
        designation('59' if f else '63',ny,H+2.67,s)
        for y in (a+2.2,ny-5.4,ny+5.4,b-2.3):
            box(x,y,H+.11,.26,1.26,2.24,shade)
            box(x+.14*s,y,H+.22,.1,1.07,2,ash)
            box(x+.2*s,y,H+1.48,.05,.44,.42,ink)
            box(x+.21*s,y-.31,H+.94,.1,.26,.088,black)
            box(x,y,H+2.41,.7,1.51,.13,ash)
            rod((x+s*.23,y+1,H+1.47),(x+s*.23,y+1,H+1.68),.31,orange,8)
        for y in range(a+2,b-1,4):
            if abs(y-ny)<4.6:continue
            post(x+s*.1,y,H+.45,.125,9.9,ash,5)
            rod((x,y,H+8.35),(x+s*1.3,y,H+10.26),.14,shade,4)
            for h in (3.3,6.64,9.53):
                box(x+s*.12,y,H+h,.38,.39,.12,shade)
                # Rain and oxide bleeding down from pipe clamps.
                add([(x+s*.017,y+s*u,H+h+v) for u,v in
                     ((-.19,0),(-.08,-1.2),(.15,-.38),(.16,0))],'847e71')
        vents=(-12,3,10,20) if s<0 else (-12,-6,0,21)
        for y in (vents if f else (-7,-3)):
            for h in (3.53,6.74):
                box(x,y,H+h,.22,3.23,1.98,black)
                for j in range(6):
                    box(x+s*.15,y,H+h+.13+.32*j,.13,3.2,.13,ash)
        for h in (3.52,6.85,10.19):
            platform(x,a+1.91,H+h,3.72,4.56)
            for u in sides:
                rod((x,a+1.91+u*1.47,H+h-1.88),
                    (x+s*1.65,a+1.91+u*1.47,H+h-.27),.12,shade,4)


def uptake(y,z,long):
    # Tall rounded rectangular casing and blackened coaming over twin banks of uptakes.
    length=15 if long else 10
    box(25,y,z,9.42,length,9.83,ash,2.24,dy=-.66,t=.89)
    box(25,y-.66,z+9.7,8.56,length*.90,2.42,'343c41',2.09,'141d23')
    box(25,y-.66,z+11.83,8.86,length*.93,.33,black,2.18,'101820')
    for s in sides:
        for j in range(4):
            post(25+s*1.67,y-.66+(j-1.5)*length*.18,z+12.13,1.22,.24,deck,10)
            post(25+s*1.67,y-.66+(j-1.5)*length*.18,z+12.36,1.05,.03,'0e1419',10)
        if long and s<0:
            # Engineering award on the port face of the smokestack.
            box(20.64,y-.66,z+9.95,.13,2.17,1.87,black)
            box(20.55,y-.03,z+10.02,.07,.33,1.69,'d8482b')
            for j in range(3):
                box(20.55,y-.79,z+10.02+j*.70,.07,1.19,.29,'d8482b')
        for i in range(-2,3):
            u=y+i*1.34
            if long and s<0 and i==0:continue
            post(25+s*4.56,u,z+.16,.19,9.64,shade,5)
            box(25+s*4.57,u,z+9.53,.54,.55,.41,black)
            add([(25+s*(4.19+.053*h),u-.66+s*v,z+9.77-h)
                 for v,h in ((-.46,0),(-.16,2.8+i*.37),(.41,.61),(.46,0))],'706e66')
        platform(25+s*5.29,y,z+6,2.34,length-1)
        for i in (-1,0,1):
            x=25+s*5.57
            box(x,y+i*3,z+6,1.28,2.06,1.26,steel,.18,shade)
            post(x,y+i*3,z+7.22,.085,4+i*.4,deck,4,.34)


def reflector(y,z):
    post(25,y,z,.88,1.83,shade)
    def grid(i,j):
        return (25+.51*i,y+.019*i*i-.18*j+.067*j*j,z+3.58+.41*j)
    for i in range(-9,10):
        for j in (-4,0):
            rod(grid(i,j),grid(i,j+4),.052,steel,3)
    for j in range(-4,5):
        for i in range(-9,9,3):
            rod(grid(i,j),grid(i+3,j),.073 if j%4==0 else .04,shade,3)
    for s in sides:
        rod((25,y,z+1.36),grid(s*8,0),.15,steel,4)
        rod(grid(s*6,-4),(25,y+3.9,z+3.92),.092,shade,4)
    box(25,y+3.9,z+3.76,.8,.51,.38,black)


def tower(y,z):
    def legs(i):
        return ring(25,y,z+.12+i*3.65,5.5-i*.46,5.5-i*.46)
    for i,p in enumerate(legs(0)):
        rod((p[0],p[1],p[2]+.1),legs(6)[i],.26,ash,6,.66)
        for j in range(6):
            a,b=legs(j),legs(j+1)
            rod(a[i-1],a[i],.13,shade,4)
            rod(a[i-1],b[i],.102,steel,4)
            rod(a[i],b[i-1],.102,ash,4)
    post(25,y,z,.55,22,shade)
    platform(25,y,z+22,6.94,6.94,.9)
    reflector(y,z+22)


def signal(y,H,f):
    h=40 if f else 37
    z=H+h
    post(25,y,H+18,.82,h-17,black,10,.44)
    for s in sides:
        rod((25+s*3.2,y-2.8,H+16.53),(25,y,z-5),.31,deck,6,.56)
        rod((25+s*5.95,y-3,H+16.53),(25,y,z),.045,black,3)
    for j,(drop,w) in enumerate(((12,4.6),(7,9.56 if f else 8.22),(1,6.99))):
        a=z-drop
        box(25,y,a,w*2,.85,.35,black)
        for s in sides:
            end=(25+s*w,y,a+.2)
            rod((25,y,a-3.3),end,.147,black,4)
            rod((25,y,a+2.7),end,.06,deck,3)
            for i in range(1,6):
                x=25+s*w*i/5
                post(x,y,a+.35,.084,1.46+i%2,black,4,.56)
                if i%2:post(x,y,a+2.6,.19,.42,pale,5)
                if j==1:
                    rod((x,y,a),(25+s*5.8,y-4+i*.39,H+16.53),.035,black,3)
            if j==0:
                post(25+s*3,y,a+.31,.38,1.25,shade)
                oval(25+s*3,y,a+2,.89,.89,1.04,pale,8)
    for s in sides:
        a=z-10.32+s*1.31
        box(25,y+s*2.43,a,1.91,5.09,.26,deck,.42)
        rod((25,y,a-2.7),(25,y+s*4.54,a),.13,black,4)
        post(25,y+s*4,a+.26,.3,1,shade)
        box(25,y+s*4,a+1.23,4.42,.39,.39,white)
    post(25,y,z,.21,10 if f else 8,black,6,.34)
    for i in range(4 if f else 3):
        box(25,y,z+1.45+i*2.4,1.38,.32,.16,black)
        post(25,y,z+1.6+i*2.4,.23,.38,pale,6)
    pin=(25,y-6,z)
    rod((25,y,z-1.69),pin,.116,deck,5)
    rod((25,y,z+3.7),pin,.055,black,3)
    rod(pin,(25,y-6,H+(16.53 if f else 22.93)),.04,deck,3)
    return pin


def array(y,z):
    post(25,y,z,.91,1.75,shade)
    box(25,y,z+1.71,5.04,.86,4.97,deck)
    for s in sides:
        for i in range(10):
            box(25,y+s*.48,z+1.84+i*.51,5,.13,.095,ash)
        for i in (-1,0,1):
            box(25+i*2.43,y+s*.55,z+1.71,.12,.17,4.97,steel)
        rod((25,y,z+.52),(25+s*2,y,z+1.87),.17,shade,5)


def topside(f,a,z):
    # Open bridge repeaters, forward lookouts and shaded signal lamps.
    y,h=(20.74,z+9.27) if f else (-2.82,z+6.26)
    for s in sides:
        x=25+s*5.67
        for j in range(3):
            u=y+3.91-j*2.49
            post(x,u,h,.167,1.18,shade,6)
            post(x,u,h+1.16,.374,.26,ash,8)
            if j==0:
                for k in sides:
                    rod((x+k*.14,u-.14,h+1.52),(x+k*.14,u+.4,h+1.64),.12,ink,6)
            elif j==1:
                rod((x,u,h+1.72),(x+s*.71,u,h+1.72),.44,steel,8)
                rod((x+s*.71,u,h+1.72),(x+s*.75,u,h+1.72),.34,pale,8)
            else:
                post(x,u,h+1.39,.19,.49,'398e72' if s>0 else 'bf493f',6)
        box(x,y-3.68,h,1.14,1.7,1.13,shade,.13,steel)
        post(x,y-3.68,h+1.13,.077,5.23,deck,4,.43)
        # Aft access ladders with handholds curling over the platforms.
        for level in range(3):
            p=25+s*6.32
            u=a+1.97
            h0=z-10.53+.19+level*3.33
            for k in sides:
                rod((p+k*.33,u-1.08,h0),(p+k*.33,u+.71,h0+3.33),.071,pale,4)
            for j in range(9):
                box(p,u-.91+j*.19,h0+.25+j*.37,.75,.21,.09,shade)
            for k in sides:
                rod((p+k*.33,u-1.08,h0+.8),(p+k*.33,u+.71,h0+4.13),.049,ash,4)
                for v in (0,1):post(p+k*.33,u-1.08+v*1.79,h0+v*3.33,.051,.85,ash,4)
    # Ladder down the forward face and protected doors below the flying bridge.
    b=27 if f else 1
    for k in sides:
        post(25+k*.41,b+.19,z-10.1,.072,9.84,ash,4)
        x=25+k*2.58
        box(x,b,z-10.4,1.35,.21,2.28,deck)
        box(x,b+.12,z-10.3,1.16,.11,2.08,ash)
        box(x,b+.2,z-8.95,.43,.06,.48,glass)
        for j in range(2):
            box(x,b,z-6.77+j*3.14,2.46,.24,1.5,deck)
            for t in range(5):
                box(x,b+.13,z-6.66+j*3.14+t*.3,2.39,.15,.09,steel)
    for j in range(26):
        box(25,b+.19,z-10+j*.37,.82,.092,.083,shade)


def draw(key,H):
    f=key in ('forrestal','cv59',59)
    a,b=(-19,27) if f else (-28,1)
    trunk(a,b,H,f)
    z=H+10.53
    if f:
        # Long built-up aft end carrying the air search antenna.
        uptake(-7,z,True)
        box(25,-17,z,9,5,7.32,steel,.88,deck)
        platform(25,-18.33,z+7.53,9.86,7.16,1.33)
        reflector(-18.33,z+7.53)
        box(25,6.68,z,10.6,13.43,6,steel,.78,deck)
        platform(25,7.28,z+6,13.64,13.52,1.04)
        watch(24.6,20.67,z,14.48,15.6,2.66)
        watch(24.6,20.91,z+3,14,16.14,2.63)
        watch(24.6,20.74,z+6,12.88,14.9,2.56)
        platform(24.6,20.74,z+9.27,14.39,16.32,2.85)
        array(21,z+9.27)
        for x in (20,22.38):
            rod((x,27.34,z+9.26),(x-1,30.88,z+14.13),.077,ash,5,.52)
        mast=15
    else:
        tower(-35,H)
        uptake(-18,z,False)
        box(25,-25,z,9.2,5.44,4.68,steel,.83,deck)
        platform(25,-25,z+4.91,10.56,6.62,.9)
        box(25,-10.24,z,10,7.04,6,ash,.67,deck)
        platform(25,-10.24,z+6,13.4,7.8,.82)
        watch(25,-2.36,z,14.89,12.57,1.69)
        watch(25,-2.82,z+3,14.55,12.46,1.64)
        platform(25,-2.82,z+6.26,15.99,13.87,1.89)
        box(25,-5,z+6.26,8.7,7.56,2.36,steel,.84,deck)
        array(-2.75,z+8.62)
        mast=-8
    # Primary flight control on the inboard shoulder overlooking the landing area.
    p=5 if f else -13
    platform(19.7,p,z+3,4.85,8.5,.87,False)
    watch(19.7,p,z+3,3.86,7.58,1.11)
    for i in sides:
        rod((20,p+i*2.51,z),(17.6,p+i*2.51,z+2.76),.19,shade,4)
        x=25+i*5.52
        for j in range(3):
            post(x,mast-1-j*1.62,z+6,.11,1.45,shade,4)
            post(x,mast-1-j*1.62,z+7.41,.31,.41,pale,6)
        for j in range(3):
            y=(.82 if f else -12.5)+j*1.66
            box(25+i*(5.3 if f else 5),y,z+1.31,.18,1.22,.84,glass)
        x=25+i*3.65
        y=-17 if f else -25
        h=z+(7.53 if f else 4.91)
        if f:
            x=25+i*6.08
            platform(x,y,h,3.34,4,.48)
            rod((25+i*4,y,h-2.89),(x,y,h-.22),.18,steel,5)
        post(x,y,h,.43,1.29,steel)
        oval(x,y,h+2.07,1.02,1.02,1.21,pale,8)
    topside(f,a,z)
    return signal(mast,H,f)
