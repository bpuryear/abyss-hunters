"""DDG-2, late fit. 1987 cruise book pp. 10 and 49, NavySite ddg2_4 for the tripod."""
from slip import *


def spar(a,b,r=.052,c=black):
    # Triangular sections, with end caps buried in adjoining members omitted.
    d=(V(b)-V(a)).normalized()
    u=d.orthogonal().normalized()*r
    w=d.cross(u)*.866
    profile=(u,-.5*u+w,-.5*u-w)
    join([V(a)+v for v in profile],[V(b)+v for v in profile],c)


def platform(y,z,width,depth,c=black):
    box(0,y,z-.22,width,depth,.22,c,.35,deck)
    pts=ring(0,y,z,width-.23,depth-.23,.31)
    for i,(x,t,h) in enumerate(pts):
        spar((x,t,h),(x,t,h+.86),.054,c)
        for k in (.44,.86):
            v=V((0,0,k))
            spar(V(pts[i-1])+v,V(pts[i])+v,.041,c)


def ladder(y,z,h):
    for s in sides:
        post(s*.27,y,z,.045,h,deck,4)
        for i in range(1,ceil(h/1.5)):
            a=z+i*1.5
            spar((s*.27,y,a),(0,y-.68,a),.052,deck)
    for i in range(1,ceil(h/.38)):
        a=z+i*.38
        spar((-.27,y,a),(.27,y,a),.047,shade)


def air_search(y,z):
    # Wide open reflector. Three chords follow the curved ribs in elevation.
    post(0,y,z,.64,.94,black,10,.79)
    post(0,y,z+.77,.7,.21,deck)
    u=V((.85,.527,0))
    n=V((-.527,.85,0))
    def p(i,j,d=0):
        return V((0,y,z+1.09+.54*j))+u*(.77*i)+n*(d+.084*(j-3)**2-.16*j)
    for i in range(-4,5):
        for j in (0,2,4):
            spar(p(i,j),p(i,j+2),.068)
        spar(p(i,0),p(i,3,-.49),.045,deck)
        spar(p(i,6),p(i,3,-.49),.045,deck)
        if i<4:
            for j in (0,3):
                spar(p(i,j),p(i+1,j+3),.046,deck)
    for i in range(-4,4):
        for j in (1,3,5):
            spar(p(i,j-1),p(i+.5,j),.032,deck)
            spar(p(i+.5,j),p(i+1,j-1),.032,deck)
        for j in (0,2,4):
            spar(p(i+.5,j),p(i+.5,j+2),.031,deck)
    for j in range(7):
        spar(p(-4,j),p(4,j),.078 if not j%3 else .046)
    spar(p(-4,3,-.49),p(4,3,-.49),.091)
    rod(p(-2,6,.14)+V((0,0,.31)),p(2,6,.14)+V((0,0,.31)),.134,deck,5)
    rod(p(-2,1,1.78),p(2,1,1.78),.137,black,6)
    for s in sides:
        spar(p(s,6),p(s,6,.14)+V((0,0,.31)),.092)
        spar((0,y,z+.5),p(3*s,0),.118)
        spar((0,y,z+.5),p(2*s,3,-.49),.114)
        spar(p(3*s,0),p(2*s,1,1.78),.082)
        spar(p(3*s,3),p(2*s,1,1.78),.059)


def height_finder(y,z):
    # AN/SPS-39A on a short pedestal just ahead of the after stack.
    post(0,y,z,.59,7.94,steel,9,.68)
    ladder(y+.6,z,7.7)
    for s in sides:
        rod((s*1.46,y-.79,z),(0,y,z+6.71),.164,steel)
        spar((0,y,z+5.37),(s*1.41,y+.87,z+7.56),.13,steel)
        spar((0,y,z+5.37),(s*1.41,y-.87,z+7.56),.13,steel)
    platform(y,z+7.78,3.55,2.68,ash)
    for s in sides:
        post(s*1.46,y-.79,z,.25,.17,ash)
        spar((s*.82,y-.44,z+2.94),(0,y,z+2.94),.096,steel)
    post(0,y,z+7.78,.88,1.31,black,10,.76)
    post(0,y,z+8.51,.96,.23,deck,10)
    u=V((.69,-.724,0))
    n=V((.724,.69,0))
    def p(x,h,d=0):
        return V((0,y,z+8.91+h))+x*u+(.93-.23*h+d)*n
    loft([[p(x,h,d) for x,h in [(-2.1,0),(2.1,0),(2.1,4.45),(-2.1,4.45)]]
          for d in (0,-.41)],black)
    for j in range(14):
        h=.09+.306*j
        for x in (-2.02,.027):
            add([p(i,k,.015) for i,k in [(x,h),(x,h+.27),(x+1.99,h+.27),(x+1.99,h)]],'354552')
    for x in (-2,0,2):
        spar(p(x,0,-.43),p(x,4.45,-.43),.113,deck)
        spar(p(x,0,-1.44),p(x,4.45,-.43),.105)
        spar(p(x,0,-1.44),p(x,0,-.43),.121)
        for j in range(4):
            spar(p(x,j*1.1,-1.44+.25*j),p(x,(j+1)*1.1,-.43),.087,deck)
    for x in (-1,1):
        spar(p(x,4.27,-.25),p(x,4.99,-.25),.112)
        for j in range(4):
            spar(p(x*2,j*1.1,-1.44+.25*j),p(0,(j+1)*1.1,-1.19+.25*j),.071,deck)
    rod(p(-1.47,4.98,-.25),p(1.47,4.98,-.25),.169,black,6)
    for j in (0,2,4):
        spar(p(-2,j*1.1,-1.44+.25*j),p(2,j*1.1,-1.44+.25*j),.111)


def yard(y,z,w,offset=0):
    box(0,y,z-.17,w*2,.6,.21,black)
    for s in sides:
        rod((s*.28,y+offset,z-2.65),(s*w*.74,y,z),.103,black,4)
        spar((s*w*.45,y+offset*.39,z-1.04),(s*w*.45,y,z),.079)
        for i in range(1,6):
            x=s*i*w*.19
            spar((x,y,z),(x,y,z+.69),.038,deck)
        spar((0,y,z+.69),(s*w*.95,y,z+.69),.043)
        post(s*(w-.18),y,z,.092,1.24,black,4,.55)
        post(s*(w-.18),y,z+1.2,.104,.15,pale,5)
        post(s*w*.74,y,z,.087,1.19,deck,4,.45)
        for i in range(3):
            x=s*w*(.6+.18*i)
            spar((x,y,z),(x,y,z-.91),.049)
        spar((s*w*.6,y,z-.91),(s*w*.96,y,z-.91),.051)
        post(s*w*.96,y,z-.95,.134,.24,deck,6)
        # Running bight of the signal halyard below the outboard block.
        for i in range(5):
            def point(k):
                return (s*w*(.32+.053*k),y,z-.14-.42*sin(pi*k/5))
            spar(point(i),point(i+1),.029,deck)


def mast(forward,y,z):
    if not forward:
        return height_finder(y,z)
    pole=y+.74
    post(0,pole,z,.68,6.16,steel,10,.88)
    post(0,pole,z+6.16,.6,11.31,black,10,.79)
    ladder(pole+.72,z,17.2)
    for s in sides:
        foot=V((s*3.71,y-1.06,z))
        head=V((0,pole,z+13.37))
        post(*foot,.35,.21,ash)
        joint=foot.lerp(head,.46)
        rod(foot,joint,.239,steel,7)
        rod(joint,head,.239,black,7,.82)
        for h in (2.36,5.92,9.89):
            a=foot.lerp(head,h/13.37)
            c=steel if h<6 else black
            spar(a,(0,pole,z+h),.119,c)
            spar(a,(0,pole,z+h-1.87),.103,c)
    platform(y+.49,z+5.96,5.34,3.06,steel)
    platform(y+.57,z+9.93,5.16,3.02)
    for s in sides:
        post(s*2,y+1.09,z+9.93,.34,1.54,black)
        post(s*2,y+1.09,z+11.39,.38,.22,deck)
    for s in sides:
        for h in (5.96,9.93):
            c=steel if h<6 else black
            for t in (-.72,1.72):
                spar((0,pole,z+h-1.78),(s*2.23,y+t,z+h-.17),.109,c)
            spar((s*2.43,y-.63,z+h),(s*2.43,y-.63,z+h+.86),.046,c)
        post(s*1.92,y-.46,z+9.93,.21,.61,deck,6)
        post(s*1.92,y-.46,z+10.54,.08,1.78,black,4,.56)
    # Starboard radome and forward surface search scanner.
    post(2.08,y+1.24,z+5.96,.55,1.32,pale)
    oval(2.08,y+1.24,z+7.23,.55,.55,.61,white,8)
    box(0,pole+1.49,z+12.98,1.86,3.19,.25,black,.21)
    spar((0,pole,z+10.71),(0,pole+2.81,z+13.11),.168)
    post(0,pole+2.46,z+13.22,.42,.78,deck)
    # Shallow, rounded ends of the smaller surface search antenna.
    def dish(i,j):
        u=i/5
        return (1.82*u,pole+2.46+.29*(j-1)**2+.14*u*u,z+14.02+j*(.65-.31*u*u))
    for i in range(-5,6):
        for j in (0,1):
            spar(dish(i,j),dish(i,j+1),.046)
            if i<5:
                spar(dish(i,j),dish(i+1,j+1),.03,deck)
    for j in range(3):
        for i in range(-5,5):
            spar(dish(i,j),dish(i+1,j),.061)
    rod((-.76,pole+3.61,z+14.42),(.76,pole+3.61,z+14.42),.096,deck,5)
    for s in sides:
        spar((0,pole+2.46,z+13.79),dish(s*4,0),.093)
        spar((s*.61,pole+3.61,z+14.42),dish(s*4,0),.052)
        spar((s*.61,pole+3.61,z+14.42),dish(s*3,2),.052)
    yard(pole,z+13.02,7.68)
    platform(pole,z+16.38,3.04,2.83)
    air_search(pole,z+16.38)
    # The offset topmast clears the rotating reflector.
    aft=y-4.36
    for s in sides:
        rod((s*.32,pole,z+10.66),(s*.28,aft,z+18.42),.171,black,6)
        spar((s*.31,pole,z+13.03),(s*.28,aft+1.57,z+16.03),.113)
        spar((s*.28,pole,z+15.97),(s*.28,aft,z+18.32),.149)
        spar((s*.28,pole,z+15.97),(s*.28,aft+1.56,z+16.04),.14)
    for i in range(1,7):
        h=10.66+7.76*i/7
        t=pole+(aft-pole)*i/7
        spar((-.31,t,z+h),(.31,t,z+h),.064,deck)
    post(0,aft,z+18.08,.47,1.39,black,9,.72)
    yard(aft,z+18.41,5.57,1.75)
    platform(aft,z+18.64,2.59,2.57)
    # The tall, stepped pole and flat disc are visible in the cruise book.
    post(0,aft,z+19.29,.27,7.53,black,8,.57)
    for i in range(7):
        h=z+19.72+i*1.03
        post(0,aft,h,.37-.02*i,.14,deck,7)
        if i in (1,3,5):
            rod((-.48,aft,h),(.48,aft,h),.062,black,4)
    post(0,aft,z+26.67,.62,.19,black,12)
    post(0,aft,z+26.84,.44,.11,deck,9,.54)
    post(0,aft,z+26.93,.055,.63,black,4)
    for s in sides:
        spar((s*.28,aft,z+18.21),(s*.99,aft,z+18.43),.128)
        spar((s*.2,aft,z+20.27),(s*1.42,aft,z+18.52),.092)
        for i in range(3):
            spar((s*(5.64-.91*i),pole,z+12.99),(s*(3.81-.41*i),y+1.1,z),.031,deck)
        spar((s*4.53,aft,z+18.41),(s*5.64,pole,z+13.02),.031,deck)
        spar((s*4.53,aft,z+18.41),(s*3.87,y-1.1,z),.028,deck)
    pin=(-6.17,pole,z+13.02)
    tack=(-6.17,pole,z+9.19)
    rod(pin,tack,.045,ash,4)
    spar(tack,(-3.88,pole,z),.036,ash)
    post(*pin,.106,.33,gold,5)
    return pin
