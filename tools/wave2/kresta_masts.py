"""Project 1134 and 1134A. Estimated from the 1986 Drozd quarter views
and the 1985 Yumashev bow view. The arrays are parked, in metres.
"""
from slip import *
from kashin_masts import spar, fence, screen, up, soot


def voskhod(y,z):
    # Large clipped, raked screen on a cylindrical pedestal. Its long
    # counterweight truss stands out against the sky in the port profile.
    post(0,y,z,1.21,.72,shade,14,.78)
    post(0,y,z+.72,.94,6.47,steel,14,.83)
    post(0,y,z+6.11,1.04,.4,deck,14)
    post(0,y,z+7.19,.78,3.63,shade,10,.33)
    post(0,y,z+10.8,.17,2.69,deck,6,.51)
    box(0,y+.22,z+11.75,.47,.51,.88,ash)
    o=V((0,y,z+7.8))
    f=V((.36,.933,0))
    u=f.cross(up)
    def point(a,b):
        h=min(1,1.68-.98*abs(a))
        return o+6.12*a*u+5.43*h*b*up+(2.2+1.61*a*a+.48*b*b-1.18*b*h)*f
    for i in range(-8,9):
        a=i/8
        for j in range(-5,6):
            b=j/5
            p=point(a,b)
            if j>-5:
                spar(point(a,b-.2),p,.098 if i%4==0 else .049,deck)
            if i>-8:
                spar(point(a-.125,b),p,.087 if j%5==0 else .058,shade)
            if i%4==0 and j%2==0:
                spar(p,p-.69*f,.078,shade)
                if j>-4:
                    spar(point(a,b-.4)-.69*f,p-.69*f,.107,deck)
                    spar(point(a,b-.4),p-.69*f,.067,deck)
    for s in sides:
        for j in (-.8,0,.8):
            spar(o+j*2.04*up,point(.5*s,j)-.69*f,.153,shade)
            spar(o+j*2.04*up,point(s,j)-.69*f,.118,deck)
        foot=o-5.21*f+s*.54*u-3.09*up
        spar(o+u*s*.61,foot+1.48*up,.125,deck)
        spar(o+u*s*.61-2.63*up,foot,.135,deck)
        spar(foot,foot+1.48*up,.11,deck)
        mid=o-2.62*f+s*.58*u
        spar(mid-.74*up,mid-2.86*up,.09,deck)
        spar(mid-.74*up,foot,.09,deck)
        spar(mid-2.86*up,o+s*.61*u,.09,deck)
    rod(o-5*f-2.26*up,o-6.31*f-2.26*up,1.07,shade,8,.76)


def angara(y,z):
    # Opposed scoops on the blackened after gallery.
    post(0,y,z,.83,2.16,soot,10,.68)
    o=V((0,y,z+2.28))
    for s in sides:
        f=V((.742,.67,0))*s
        u=f.cross(up)
        def point(a,b):
            t=b*sqrt(1-.91*a*a)
            return o+3.67*a*u+1.52*t*up+f*(.82+.87*a*a+.35*t*t-.58*t)
        for i in range(-6,7):
            a=i/6
            for j in range(-2,3):
                p=point(a,j/2)
                if j>-2:
                    spar(point(a,(j-1)/2),p,.077,soot)
                if i>-6:
                    spar(point((i-1)/6,j/2),p,.069,deck)
        for t in sides:
            for b in (-.66,.66):
                spar(o-.62*up,point(t*.72,b),.123,soot)
            spar(point(t*.56,0),o+3*f+up,.073,soot)
        rod(o-.5*up,o+1.54*f,.47,soot,8,.62)
        rod(o+1.5*f,o+3*f+up,.108,deck)
        rod(o+2.74*f+.81*up,o+3.19*f+1.12*up,.26,black,7)


def funnel(y,z):
    h=20.75
    def course(a,w,d):
        return ring(0,y,a,w,d,1.42)
    shell=[course(*k) for k in ((z-.03,8.4,9.6),(h-3.4,7.71,9.17),
           (h-3.32,7.95,9.38),(h-.36,7.36,8.98),(h,7.54,9.16),
           (h,7.03,8.68),(h-1.25,6.78,8.37))]
    for i,c in enumerate((steel,shade,soot,black,deck,ink)):
        join(shell[i],shell[i+1],c)
    add(shell[-1],black)
    for s in sides:
        for t in sides:
            post(s*1.65,y+t*2,h-1.25,1.37,.88,soot,12)
            post(s*1.65,y+t*2,h-.37,1.22,.04,ink,12)
        for i in range(3):
            a=z+1.41+2.1*i
            box(s*(4.15-.12*i),y,a,.14,5.99,.1,ash)
        for i in range(2):
            x=s*(4.13-.11*i)
            box(x,y-1.32,z+1.68+i*2.1,.23,2.55,1.47,deck)
            for j in range(5):
                box(x+s*.117,y-1.32,z+1.82+i*2.1+.251*j,.18,2.57,.112,steel)
        rod((s*4.18,y+2.58,z),(s*3.87,y+2.58,h-2.36),.16,shade,7)
        for i in range(4):
            a=z+.8+i*1.74
            spar((s*3.59,y+2.58,a),(s*4.43,y+2.58,a),.115,ash)
        # Overhang forward of the flue openings.
        for d in (1.71,3.75):
            spar((s*3.35,y+d,h-.54),(s*1.38,y+3.31,h+2.21),.22,black)
        spar((s*1.38,y+3.31,h+2.21),(-s*2.58,y+3.66,h-.62),.17,soot)
        spar((s*2.06,y+3.19,h+2.21),(s*5,y+2.95,h+2.21),.142,soot)
        spar((s*5,y+2.95,h+2.21),(s*3.56,y+2.96,h-.54),.118,soot)
        post(s*5,y+2.95,h+2.18,.089,1.37,deck,5)
    box(0,y+3.31,h+2.04,5.1,3.57,.33,soot,.85,deck)
    fence(ring(0,y+3.31,h+2.37,4.97,3.48,.82),soot)
    angara(y+3.31,h+2.37)


def yards(y,h,late):
    w=9.63 if late else 9.28
    for s in sides:
        def p(x,a=0,d=0):
            return V((s*x,y+d,h+a))
        for t in sides:
            spar(p(1,0,t),p(w),.146,steel)
            spar(p(1,-2.39,t),p(w-.91),.158,shade)
        for i in range(1,9):
            x=1+i*(w-1.91)/8
            a=-2.39*(1-i/8)
            b=(w-x)/(w-1)
            spar(p(x,0,b),p(x,0,-b),.069,ash)
            spar(p(x),p(x,.88),.053,ash)
            if i<8:
                spar(p(x),p(x,a),.073,steel)
                spar(p(x,a),p(x+.7),.063,shade)
        spar(p(1,.88),p(w-.91,.88),.045,ash)
        post(*p(w,-.34),.106,3.02,shade,6,.54)
        post(*p(w,.88),.155,.29,orange if s<0 else '458574',6)
        for i in range(4):
            x=5.01+.47*i
            spar(p(x),p(x*.77,-9.69),.039,deck)
        for x in (3.64,6.62):
            post(*p(x),.146,1.63,steel,6)
            post(*p(x,1.63),.29,.27,pale,7)
    x=-w+.91
    if not late:
        post(x,y,h-.14,.18,7.84,deck,7,.47)
        spar((x,y,h+5.7),(-3,y,h),.061,shade)
        for i in range(6):
            a=h+2.49+i*.86
            spar((x,y,a),(x+.64,y,a),.072,steel)
            post(x+.64,y,a,.11,.21,pale,5)
    spar((x,y,h),(x,y,h-5.87),.058,shade)
    spar((x,y,h-5.87),(x,y,h-9.69),.058,shade)
    spar((x,y,h-9.69),(-6.48,y,h-9.69),.111,steel)
    spar((x,y,h-9.69),(-6.27,y,h-10.51),.087,shade)
    spar((-6.27,y,h-10.51),(-6.27,y,h-9.69),.131,steel)
    return (x,y,h-5.87)


def pair(key,fore,aft):
    late=key=='kresta2'
    y,z=fore
    fy,fz=aft
    funnel(fy,fz)
    h=26.1 if late else 29.2
    # Tapered plated tower, broad signal deck and stepped service galleries.
    def section(a,extra=0):
        k=(a-z)/(h-z)
        return ring(0,y,a,8-4.86*k+extra,9.6-5.62*k+extra,1.14-.59*k)
    levels=[z-.04,h-9.69,h-6.18,h-3.16,h]
    for i,(a,b) in enumerate(zip(levels,levels[1:])):
        join(section(a),section(b-.21),steel if i!=2 else ash)
        join(section(b-.21),section(b),shade)
        w,d=[(13.41,10.25),(8.57,8.35),(7.67,7.78),(5.85,6.33)][i]
        box(0,y,b-.24,w,d,.24,ash,.94,deck)
        fence(ring(0,y,b,w-.14,d-.14,.93),steel)
        for s in sides:
            for t in sides:
                x=section(b-1.9)[0][0]
                spar((s*x,y+t*1.5,b-1.9),(s*(w/2-.52),y+t*2,b-.22),.139,shade)
    for s in sides:
        # Banks of spherical aerial covers on outboard brackets.
        stations=[(y+3.88,h-9.69,4.49),(y+3.23,h-6.18,4.04),
                  (y+2.89,h-3.16,3.64)]
        if late:
            stations.extend([(y-3.26,h-6.18,3.87),(y-2.88,h-3.16,3.51)])
        else:
            stations.append((y-3.66,h-9.69,4.22))
        for d,a,x in stations:
            box(s*(x-.63),d,a,2.94,2.18,.17,shade,.43,deck)
            if late:
                # The broad foot survives the 1.8 m cutoff. The lowest
                # forward pair rests directly on the wide signal deck.
                post(s*x,d,a+.17,.94,.45,steel,9,.54)
                rounded(s*x,d,a+1.51,1.21,1.21,1.18,'98a9ae',16,8)
                if a>levels[1]:
                    inset=section(a-.92)[0][0]-.16
                    for t in sides:
                        spar((s*inset,y+copysign(1.83,d-y),a-.92),
                             (s*(x+.52),d+t*.72,a+.02),.107,shade)
            else:
                post(s*x,d,a+.17,.63,.45,steel,9,.71)
                oval(s*x,d,a+1.51,1.21,1.21,1.18,'98a9ae',13)
                post(s*x,d,a+1.42,1.178,.084,shade,13)
        # Outboard derricks, with the heel at the base of the funnel.
        foot=V((s*5.5,fy+3.56,fz))
        head=V((s*5.51,y+.47,h-9.63))
        box(s*4.85,foot.y,fz-.3,2.71,1.88,.3,steel,.32,deck)
        for d in (-.61,.61):
            spar((s*4,foot.y+d,fz-1.95),(s*5.82,foot.y+d,fz-.26),.185,shade)
        post(*foot,.58,.57,shade,9)
        rod(foot,head,.31,steel,8,.59)
        rod(head-.24*up,head+.29*up,.33,deck,7)
        for i in range(1,5):
            p=foot.lerp(head,i/5)
            spar(p,p+up*(1-i/5),.094,ash)
        spar(foot+up,head,.113,ash)
        spar(head,(s*3.73,y,h-5.66),.058,deck)
        # Access trunk and ladder on the side of the plated tower.
        def rung(a,d):
            return (s*(section(a)[0][0]+.31),y+d,a)
        for d in (-.71,-.12):
            spar(rung(z,d),rung(h,d),.071,shade)
            for b in levels:
                spar(rung(b,d),(s*(section(b)[0][0]-.06),y+d,b),.079,ash)
        for i in range(1,int((h-z)/.41)):
            a=z+i*.41
            spar(rung(a,-.71),rung(a,-.12),.053,pale)
        rod(rung(z,-1.23),rung(h,-1.23),.19,steel,7)
        # Pairs of low-mounted covers below the signal deck.
        for i in range(2 if late else 1):
            x=s*5.54
            # Drozd has the close-in guns directly under this shelf.
            # Raise the brackets as well as the dome above the gunhouse.
            a=fz+(.29+i*2.76 if late else 2.82)
            d=y+3.41
            box(s*4.74,d,a,3.54,2.51,.21,shade,.33,deck)
            if late:
                post(x,d,a+.21,.94,.34,ash,9,.55)
                rounded(x,d,a+1.52,1.19,1.19,1.17,steel,16,8)
            else:
                post(x,d,a+.21,.73,.34,ash,9,.68)
                oval(x,d,a+1.52,1.19,1.19,1.17,steel,13)
            for t in sides:
                spar((s*3.51,d+t*.78,a-.88),(x,d+t*.78,a),.157,steel)
            if not late:
                post(x,d,a+2.69,.12,2.91,shade,6)
                post(x,d,a+3.37,.34,.42,ash,7)
        for i in range(2):
            a=z+.94+i*1.84
            if a+1<h-9.69:
                x=section(a)[0][0]
                box(s*x,y+1,a,.2,2.44,1.31,deck)
                for j in range(4):
                    box(s*(x+.1),y+1,a+.19+j*.29,.14,2.48,.114,steel)
    # Forward navigation scanner and its cantilever.
    a=h-3.16
    box(0,y+4.39,a-.21,3.06,3.59,.21,steel,.58,deck)
    for s in sides:
        spar((s,y+3.07,a-1.87),(s,y+5.58,a),.148,shade)
    post(0,y+5.29,a,.42,1.49,steel,8,.49)
    box(0,y+5.29,a+1.49,3.51,.58,.33,pale)
    if late:
        voskhod(y,h)
    else:
        post(0,y,h,1.17,1.51,steel,12,.68)
        screen(y,h+1.51,True)
    return yards(y,h,late)
