"""Project 58. Paired pyramids and the unequal uptakes, Groznyy c.1985."""
from slip import *
from kashin_masts import spar, up, soot, fence


def funnel(y,fore):
    # Straight open forward lip, swept cowl and long external pipe aft.
    def p(i,t,d=0):
        a=i*tau/20
        k=1-.11*t
        return V(((2.5*k+d)*cos(a),y-.95*t+(2.9*k+d)*sin(a),
                  9.18+t*((6.06 if fore else 6.96)+.56*sin(a))))
    def band(t,d=0):
        return [p(i,t,d) for i in range(20)]
    courses=[(0,0,steel),(.18,0,steel),(.68,0,ash),(.706,.07,shade),
             (.73,0,steel),(.92,0,steel),(1,.08,deck),(1,-.16,black),(.79,-.19,ink)]
    a=band(0)
    for t,d,c in courses[1:]:
        b=band(t,d)
        join(a,b,c)
        a=b
    add(a,black)
    for t in (.18,.664,.912):
        join(band(t,.039),band(t+.016,.039),shade)
    for i in range(20):
        spar(p(i,.01),p(i,.197),.104,ash)
        for t in (.19,.74):
            def vent(j,h):
                return p(i,t+h,.021).lerp(p(i+1,t+h,.021),j)
            add([vent(j,h) for j,h in
                 ((.12,0),(.88,0),(.88,.143),(.12,.143))],deck)
            spar(vent(.5,0),vent(.5,.144),.055,steel)
            for h in (.047,.094):
                spar(vent(.1,h),vent(.9,h),.046,shade)
    for s in sides:
        i=0 if s>0 else 10
        spar(p(i,0),p(i,.94),.12,shade)
        for j in range(4):
            spar(p(i+s*(j-2),.04+.157*j),p(i+s*(j-1),.04+.157*(j+1)),.126,pale)
    if fore:
        for s in sides:
            post(s*.91,y-.94,13.39,.79,1.27,'14191d',10)
    else:
        # The hood rises from the front half of the lip and opens astern.
        def hood(i,j):
            a=pi*i/12
            return V(((2.31-.22*j)*cos(a),y-.95+2.65*(1-j)*sin(a)-3.36*j,
                      16.14+(.56+1.29*j)*sin(a)-.54*j))
        for i in range(12):
            q=[hood(i,0),hood(i+1,0),hood(i+1,1),hood(i,1)]
            add(q,soot)
            add([a-.09*up for a in reversed(q)],ink)
            spar(q[2],q[3],.102,black)
            if i in (0,11):
                spar(hood(0 if not i else 12,0),hood(0 if not i else 12,1),.12,deck)
        spar(p(6,0),p(6,1),.19,steel)


def scoop(o,f,width,height,c,n):
    # Open curved grid, rear truss and projecting feed.
    u=f.cross(up)
    def point(i,j):
        x=i/n
        h=j*.5*sqrt(1-.94*x*x)
        return o+width*x*u+height*h*up+(.87*x*x+.37*h*h-.21*h)*f
    for i in range(-n,n+1):
        for j in range(-2,3):
            a=point(i,j)
            if i>-n:
                spar(point(i-1,j),a,.086 if not j else .059,c)
            if j>-2:
                spar(point(i,j-1),a,.057,c)
    feed=o+f*1.87+.25*up
    rod(feed-.19*f,feed+.23*f,.25,ash,6)
    for s in sides:
        for j in (-1,1):
            spar(o-.55*f,point(s*(n-1),j),.092,shade)
            spar(point(s*(n//2),j),feed,.069,c)
    rod(o-.66*f,o+.17*f,.38,c,8,.73)


def head(y,z,angle):
    # The pale split counterweight opposite each masthead reflector.
    post(0,y,z,.73,.54,steel,12,.84)
    post(0,y,z+.51,.56,2.73,pale,10,.58)
    post(0,y,z+3.19,.127,.79,deck,6)
    post(0,y,z+3.92,.34,.117,steel)
    f=V((sin(angle),cos(angle),0))
    u=f.cross(up)
    o=V((0,y,z+2.66))
    scoop(o+1.36*f,f,3.73,1.32,shade,7)
    rod(o,o+1.21*f,.33,steel,8)
    for s in sides:
        spar(o-1.49*up,o+f*1.72+u*s*2.13,.12,steel)
        a=o-2.65*f+s*.61*up
        rod(a-.95*u,a+.95*u,.31,pale,8)
        for d in sides:
            b=a+.87*d*u
            spar(o,b,.099,ash)
            spar(o-1.49*up,b,.098,steel)


def platform(y,z,w,l):
    box(0,y,z-.24,w,l,.24,deck,.44,soot)
    fence(ring(0,y,z,w-.08,l-.08,.44),shade)


def tower(fore):
    y,z,w,l,top,h,d=(14,12.15,5.25,5.8,12.6,24.4,1) if fore else (-6.8,10.15,5.65,6,-8.6,26,-1)
    def section(t):
        return ring(0,y+(top-y)*t,z+(h-z)*t,w+(1.48-w)*t,l+(1.94-l)*t,.57-.35*t)
    split=.455
    join(section(0),section(split),ash)
    join(section(split),section(1),'303d48')
    for i in (0,1,4,5):
        for a,b,c in ((0,split,steel),(split,.97,soot)):
            spar(section(a)[i],section(b)[i],.128,c)
    platform(top,h-1.03,3.28,3.21)
    post(0,top,h-1.04,1.11,1.04,soot,12,.91)
    # Outboard equipment yards, stayed to the taper above and below.
    for j,t in enumerate((.45,.76)):
        a=y+(top-y)*t
        b=z+(h-z)*t
        r=6.43-j*1.31
        for s in sides:
            tip=V((s*r,a,b))
            for k in sides:
                p=V((0,a+.75*k,b))
                q=tip+V((0,.42*k,0))
                spar(p,q,.157,deck)
                spar(p-2.33*up,q,.123,shade)
                for i in range(5):
                    m=p.lerp(q,(i+1)/5)
                    spar(m,m+.75*up,.053,shade)
                spar(p+.75*up,q+.75*up,.047,shade)
            spar((s*r,a-.42,b),(s*r,a+.42,b),.138,deck)
            spar((0,a,b+2.48),tip,.061,deck)
            box(s*(r-.43),a,b-.08,1.36,1.23,.18,shade,.16)
            post(s*(r-.48),a,b+.1,.29,.5,black)
            post(s*(r-.48),a,b+.6,.406,.83,steel,8,.78)
            post(s*r,a,b,.067,2.1+j,soot,5)
            post(s*r,a,b+2+j,.113,.23,pale,6)
    # Access ladder and cable runs on the sloping sides.
    for s in sides:
        def step(t,dy):
            x=(w+(1.48-w)*t)*.5
            return V((s*(x+.065),y+(top-y)*t+dy,z+(h-z)*t))
        for k in sides:
            spar(step(0,.34*k),step(.88,.34*k),.077,shade)
        for j in range(1,29):
            spar(step(j*.03,-.34),step(j*.03,.34),.053,steel)
    # Lower fire control arrays on the projecting galleries.
    a=16.79 if fore else -12.36
    b=19.85 if fore else 20.12
    platform(a-1.7*d,b,3.27,6)
    for s in sides:
        spar((s*1.19,y,b-2.96),(s*1.19,a+.78*d,b-.21),.18,deck)
    post(0,a,b,.71,1.76,soot,10,.74)
    f=V((.19,.982*d,0))
    scoop(V((0,a,b+1.82)),f,3.39,1.31,steel,6)
    if fore:
        rod((0,a,b),(0,a,b-1.92),.52,deck,8)
        scoop(V((0,a,b-1.96)),f,2.86,1.04,shade,5)
    # Offset signal poles clear the whole sweep of the masthead.
    pole=top-5.17
    b=h-2.12
    platform(top-2.44,b,1.81,6.42)
    for s in sides:
        spar((s*.67,top,b-2.43),(s*.67,pole,b-.21),.128,shade)
        spar((s*.68,top,b-.2),(0,pole,b+2.17),.058,steel)
    post(0,pole,b,.182,7.17,deck,7,.48)
    for j in range(3):
        e=b+2.52+j*1.68
        r=1.44-.32*j
        spar((-r,pole,e),(r,pole,e),.082,steel)
        for s in sides:
            spar((s*r,pole,e),(s*r,pole,e+.71),.053,ash)
    if not fore:
        # The after pole and its asymmetric cluster stand well above the basket.
        post(0,pole,b+7.1,.091,2.58,soot,6,.49)
        post(0,pole,b+9.66,.118,.25,orange,6)
        for i in range(3):
            e=b+5.26+i*1.1
            spar((0,pole,e),(0,pole-1.12,e+.13),.082,soot)
            rod((0,pole-1.12,e-.1),(0,pole-1.12,e+.43),.25,deck,8)
        for s in sides:
            for t in (.48,.77):
                a=y+(top-y)*t
                z1=z+(h-z)*t
                x=s*(5.91 if t<.5 else 4.61)
                spar((x,a,z1-.45),(s*3.9,a,z1+1.04),.092,soot)
                box(s*3.93,a,z1+.53,1.28,1.22,.26,deck,.21)
                post(s*3.93,a,z1+.79,.42,1.16,soot,7,.71)
            spar((s*3.93,-8.19,23.62),(s*6.43,-7.61,17.28),.045,deck)
            spar((s*6.43,-7.61,17.28),(s*6.43,13.37,17.66),.042,deck)
    else:
        post(0,pole,b+7.1,.128,.31,orange,6)


def draw():
    funnel(6.8,True)
    funnel(-15,False)
    tower(True)
    tower(False)
    head(12.6,24.4,.67)
    return dict(base=[0,26,8.6],turns=-1)


def array():
    head(-8.6,26,2.83)
