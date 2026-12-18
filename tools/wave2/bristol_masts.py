"""D23 after refit. Mast proportions from DN-SC-87-01109 (1982).
For Type 1022 see Illustrious at Amsterdam p4 and Ark Royal p7.
"""
from slip import *


def spar(a,b,r=.05,c=deck):
    axis=(V(b)-V(a)).normalized()
    u=axis.orthogonal().normalized()*r
    v=axis.cross(u)*.866
    section=(u,-.5*u+v,-.5*u-v)
    join([V(a)+p for p in section],[V(b)+p for p in section],c)


def gallery(y,z,r,c):
    box(0,y,z-.2,2*r,2*r,.2,c,r*.55,deck)
    pts=ring(0,y,z,2*r-.14,2*r-.14,.52*r)
    for i,p in enumerate(pts):
        a=V(p)
        spar(a,a+V((0,0,.94)),.048,c)
        for h in (.45,.94):
            up=V((0,0,h))
            spar(a+up,V(pts[i-1])+up,.041,c)
        spar(a-V((0,0,.16)),(0,y,z-1.21),.107,c)


def yard(y,z,w,c,sweep=0):
    for s in sides:
        def p(u,h=0):
            return V((s*w*u,y+sweep*u,z+h))
        rod(p(0),p(1),.127,c,6,.61)
        for a in (-.57,.57):
            spar((0,y+a,z-1.99),p(.86),.095,c)
            for i in range(2,6):
                u=i*.14
                spar(p(u),(s*w*u,y+sweep*u+a*(1-u/.86),z-1.99*(1-u/.86)),.048,c)
        # Footropes, blocks and the insulators on the tips of the yards.
        for i in range(4):
            u=.6+.12*i
            spar(p(u),p(u,-.78),.033,c)
            post(*p(u,-.21),.091,.17,shade,5)
        spar(p(.6,-.78),p(.96,-.78),.034,c)
        post(*p(1,-.24),.066,1.81,c,5)
        for h in (.14,.63,1.12):
            post(*p(1,h),.145,.16,ash if h==1.12 else c,6,.72)


def type1022(y,z):
    box(0,y,z,2.21,2.1,.83,steel,.34,shade,t=.67)
    post(0,y,z+.8,.62,.49,deck,10,.55)
    post(0,y,z+1.19,.48,.36,shade,10)
    u=V((.906,-.423,0))
    n=V((.423,.906,0))
    def p(i,h,d):
        return V((0,y,z+1.47+h))+u*(i*.53)+n*d
    def beam(i,j,h,d,r,c):
        rod(p(i,h,d),p(j,h,d),r,c,6)
    # Curved screen above the feed bank. Offset the web from the outer ribs.
    profile=[(.32,-.31),(.83,-.57),(1.45,-.63),(2.08,-.49),(2.64,-.16)]
    for j,((h,d),(k,e)) in enumerate(zip(profile,profile[1:])):
        for m in range(4):
            a,b=m/4,(m+.76)/4
            low=p(-8,h,d).lerp(p(-8,k,e),a)
            high=p(-8,h,d).lerp(p(-8,k,e),b)
            add([low,high,high+8.48*u,low+8.48*u],steel)
            add([v-.014*n for v in (low+8.48*u,high+8.48*u,high,low)],shade)
        spar(p(-8,k,e),p(8,k,e),.062,ash)
    for i in range(-8,9):
        for a,b in zip(profile,profile[1:]):
            spar(p(i,*a),p(i,*b),.055,shade)
        spar(p(i,.32,-.31),p(i,.05,1.34),.072,shade)
        spar(p(i,.32,-.31),p(i,.05,-.9),.068,shade)
        spar(p(i,.05,-.9),p(i,1.47,-1.05),.062,steel)
        spar(p(i,1.47,-1.05),p(i,2.64,-.16),.05,steel)
        spar(p(i,1.47,-1.05),p(i,1.45,-.63),.055,steel)
        if i<8:
            spar(p(i,.32,-.31),p(i+1,1.45,-.63),.043,shade)
            spar(p(i+1,1.45,-.63),p(i,2.64,-.16),.043,shade)
            a=i%2
            spar(p(i+a,.05,-.9),p(i+1-a,1.47,-1.05),.081,ash)
            spar(p(i,.05,-.9),p(i+1,.05,1.34),.054,steel)
    for h,d in ((.05,-.9),(1.47,-1.05),(.27,-.34),(.04,.33)):
        beam(-8,8,h,d,.096,steel)
    for s in sides:
        spar(p(0,-.44,0),p(4*s,.05,-.9),.11,deck)
        spar(p(0,-.44,0),p(4*s,.05,.98),.11,deck)
    # Bank of slanted feed horns and the smaller bar on top.
    beam(-8,8,.13,1.31,.23,steel)
    for i in range(36):
        x=(i-17.5)*16/36
        rod(p(x,.09,1.33),p(x,.54,1.12),.108,ash,4,.83)
    beam(-8,8,.54,1.12,.068,pale)
    rod(p(0,2.6,-.19),p(0,3.09,-.19),.14,shade)
    beam(-3,3,3.09,-.19,.195,ash)
    beam(-.53,.53,3.26,-.19,.116,steel)


def ladder(y,z,r,top,h,c):
    # The ladder follows the rake of the after face, with safety hoops above
    # head height. Split the runs at the galleries and the paint boundary.
    def p(x,k,d=0):
        return V((x,y-r-.19+(r-top)*k/h-d,z+k))
    for side in sides:
        x=.26*side
        spar(p(x,0),p(x,h),.062,c)
        for i in range(ceil(h/1.62)):
            k=i*1.62+.18
            spar(p(x,k),p(x,k,-.23),.06,c)
    for i in range(1,ceil(h/.35)):
        k=.35*i
        spar(p(-.26,k),p(.26,k),.049,c)
    for i in range(2,ceil(h/1.19)):
        k=1.19*i
        for side in sides:
            spar(p(.26*side,k),p(.42*side,k,.45),.042,c)
            spar(p(.42*side,k,.45),p(.23*side,k,.74),.042,c)
        spar(p(.23,k,.74),p(-.23,k,.74),.042,c)


def foremast(y,z):
    box(0,y,z,3.1,3.1,7.36,ash,.79,shade,t=.78)
    gallery(y,z+7.41,1.95,steel)
    ladder(y,z,1.55,1.21,7.41,steel)
    type1022(y,z+7.41)
    yard(y,z+4.91,7.17,steel,-.48)
    for s in sides:
        for i in range(2):
            h=z+2.24+i*.75
            rod((s*1.27,y,h),(s*1.53,y,h),.23,steel,8)
            rod((s*1.53,y,h),(s*1.56,y,h),.17,ink,8)
        spar((s*4.48,y-.3,z+4.78),(s*3.55,y,z),.032,shade)
        spar((s*5.01,y-.34,z+4.78),(s*3.79,y,z),.032,shade)
        # Flared loudspeaker mouths under the forward edge of the gallery.
        a=V((s*.72,y+1.04,z+5.76))
        d=V((s*.41,.89,-.18)).normalized()
        rod(a,a+d*.69,.19,steel,9,2.26)
        rod(a+d*.69,a+d*.72,.37,deck,9)
        rod(a+d*.72,a+d*.74,.23,ink,9)
        spar(a+d*.37,(s*1.02,y+1.49,z+7.32),.089,steel)
        post(s*1.48,y-.49,z+4.9,.086,1.87,steel,5,.5)
    pin=(-6.27,y-.42,z+4.91)
    tack=(-6.27,y-.42,z+1.32)
    rod(pin,tack,.042,shade,4)
    spar(tack,(-3.87,y-.21,z),.033,shade)
    post(*pin,.102,.27,gold,5)
    return pin


def mainmast(y,z):
    # Black upper portion and two levels of signal yards below the 992Q.
    box(0,y,z,4.7,4.7,9.5,ash,1.29,t=.76)
    box(0,y,z+9.5,3.572,3.572,10.75,black,.98,t=.67)
    ladder(y,z,2.35,1.786,9.5,steel)
    ladder(y,z+9.5,1.786,1.56,3.74,deck)
    ladder(y,z+13.24,1.56,1.19,7.08,deck)
    gallery(y,z+13.24,2.09,black)
    gallery(y,z+20.32,1.86,black)
    yard(y,z+18.96,6.85,black,.23)
    yard(y,z+17.38,5.74,black,-2.11)
    for s in sides:
        for i in range(3):
            x=5.75-.47*i
            spar((s*x,y+.23*x/6.85,z+18.83),(s*(4.63-.31*i),y+.91,z),.033,deck)
            x=5.51-.69*i
            spar((s*x,y-2.11*x/5.74,z+17.25),(s*(4.06-.43*i),y-1.81,z),.031,deck)
        # The side lights sit on little triangular shelves.
        for h,r,c in ((7.72,1.9,steel),(15.74,1.43,black)):
            box(s*(r+.33),y,z+h,.95,.78,.12,c,.16)
            spar((s*(r-.12),y,z+h-.57),(s*(r+.69),y,z+h),.084,c)
            post(s*(r+.49),y,z+h+.11,.18,.21,c,6)
            post(s*(r+.49),y,z+h+.32,.146,.22,pale,6)
            post(s*(r+.49),y,z+h+.54,.178,.11,c,6,.7)
        # Forward projecting bracket for a small aerial.
        spar((s*.63,y+1.14,z+13.19),(0,y+4.05,z+13.19),.092,black)
        spar((s*.63,y+1.24,z+11.68),(0,y+4.05,z+13.19),.082,black)
        box(s*2.09,y,z+.11,.49,.97,2.12,steel)
        box(s*2.35,y,z+.28,.06,.81,1.79,deck)
        for i in range(6):
            box(s*2.4,y,z+.41+.3*i,.088,.83,.061,ash)
    post(0,y+4.05,z+13.14,.084,1.27,black,5)
    rod((-.49,y+3.59,z+14.47),(.49,y+4.51,z+14.28),.089,black)
    post(0,y,z+20.32,.87,1.16,black,10,.55)
    gallery(y,z+21.48,1.32,black)
    post(0,y,z+21.48,.56,2.88,deck,10,.66)
    post(0,y,z+23.88,.58,.49,black,9)
    post(0,y,z+24.36,.29,.65,steel)
    u=V((.798,-.603,0))
    pivot=V((0,y,z+25.07))
    rod(pivot-u*3.3,pivot+u*3.3,.28,pale,8)
    for s in sides:
        spar((0,y,z+24.39),pivot+u*s*1.28,.125,steel)


def mast(forward,y,z):
    if forward:
        return foremast(y,z)
    mainmast(y,z)
