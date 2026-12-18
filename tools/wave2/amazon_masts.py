"""F169. Tapered plated masts and stacked scanners from the RIMPAC broadside."""
from slip import *


def stay(a,b,r=.04,c=shade):
    # Leave buried ends open on the light steelwork.
    axis=(V(b)-V(a)).normalized()
    u=axis.orthogonal().normalized()*r
    v=axis.cross(u)*.866
    section=(u,v-.5*u,-v-.5*u)
    join([V(a)+p for p in section],[V(b)+p for p in section],c)


def guard(points):
    for i,p in enumerate(points):
        stay(p,V(p)+V((0,0,.92)),.052,steel)
        for h in (.46,.92):
            rise=V((0,0,h))
            stay(V(points[i-1])+rise,V(p)+rise,.038,ash)


def tower(y,z,w,d,h,t):
    # Almost vertical trailing edge, steeper forward rake. Ladder up the back.
    aft=y-d/2
    handholds(aft,z,h)
    def frame(k,lip=0):
        q=1-(1-t)*k/h
        return ring(0,aft+d*q/2,z+k,w*q+lip,d*q+lip,w*q*.19)
    loft([frame(0),frame(h)],steel,deck)
    for k in (.04,h*.47,h-.22):
        loft([frame(k,.09),frame(k+.1,.09)],shade)
    for s in sides:
        x=s*.29
        stay((x,aft-.22,z),(x,aft-.22,z+h),.062,ash)
        for i in range(1,7):
            a=z+h*i/7
            stay((x,aft-.22,a),(x,aft,a),.056)
    for i in range(1,int(h/.38)):
        a=z+i*.38
        stay((-.29,aft-.22,a),(.29,aft-.22,a),.049,ash)
    return aft+d*t/2


def yards(y,z,w,fore):
    # Tubular truss with two roots and a single outboard spar.
    for s in sides:
        def p(k,h=0,d=0):
            return V((s*w*k,y+d,z+h))
        for d in (-.58,.58):
            stay(p(.05,0,d),p(1),.094,ash)
            stay(p(.05,-1.95,d),p(.84),.093,steel)
        for i in range(2,10):
            k=i/10
            stay(p(k,0,.58*(1-k)),p(k,0,-.58*(1-k)),.068)
            if i<8:
                for d in (-.58,.58):
                    stay(p(k,0,d*(1-k)),p(k,-1.95*(.84-k)/.79,d*(.84-k)/.79),.059,steel)
        # Footrope and stirrups.
        for k in (.63,.78,.93):
            stay(p(k),p(k,-.58))
        stay(p(.63,-.58),p(.93,-.58))
        stay(p(1,-.3 if fore else 0),p(1,1.01),.077,deck)
        for a in (.25,.68):
            post(*p(1,a),.155,.15,ash,5)
        post(*p(1,.94),.089,.23,red if s<0 else '498574',5)
        if fore:
            stay(p(1,-1.27),p(1),.066,deck)
            for a in (-1.13,-.69):
                post(*p(1,a),.159,.18,shade,6,.64)
            stay(p(1),p(.61,-15.76,-.54),.029,deck)
            # Second pair of swept yards with vertical receiving aerials.
            tip=p(.82,.48,-1.93)
            for h in (0,-1.74):
                stay(p(.08,h,-.63),tip,.092,steel)
            stay(p(.82),tip,.068)
            stay(p(.46,-.79,-1.28),p(.46,.24,-1.28),.057)
            post(*p(.82,-.52,-1.93),.192,1.55,pale,7)
            post(*p(.82,1.02,-1.93),.047,1.36,shade,4,.55)
            stay(p(.45,0),p(.45,.95),.092,ash)
            stay(p(.45,.95),p(.45,2.87),.044)
            for i in range(3):
                stay(p(.48+.097*i),p(.38+.041*i,-15.76,.82),.031,deck)


def bar(a,b,r):
    a,b=V(a),V(b)
    u=(b-a).normalized()
    rod(a,b,r,ash,8)
    for p,s in ((a,-1),(b,1)):
        rod(p-u*.08*s,p+u*.09*s,r*1.15,pale,6)


def scanners(y,z):
    # The upper scanner sits off-centre on a tall open pedestal.
    post(0,y,z-.19,2.39,.29,shade,14)
    guard([(2.25*cos(i*tau/10),y+2.25*sin(i*tau/10),z+.1) for i in range(10)])
    post(0,y,z+.1,1.86,.59,steel,12,.53)
    post(0,y,z+.65,1.13,.53,pale,12)
    post(0,y,z+1.17,1.13,.37,ash,12,.52)
    post(0,y,z+1.53,.44,2,deck,9)
    for h in (1.6,2.42):
        post(0,y,z+h,.61,.14,black,10)
    post(0,y,z+2.57,.5,.85,steel,9)
    for i in range(6):
        a=i*tau/6
        stay((.54*cos(a),y+.54*sin(a),z+1.56),(.54*cos(a),y+.54*sin(a),z+2.54),.063,shade)
    for s in sides:
        stay((s*.24,y-1.27,z+.1),(s*.24,y-1.27,z+3.48),.053,ash)
    for i in range(9):
        a=z+.32+i*.36
        stay((-.24,y-1.27,a),(.24,y-1.27,a),.042,ash)
    post(0,y,z+3.34,1.19,.66,shade,14,2.22)
    post(0,y,z+4,2.65,.21,steel,14)
    guard([(2.56*cos(i*tau/10),y+2.56*sin(i*tau/10),z+4.21) for i in range(10)])
    for i in range(8):
        a=tau*i/8
        stay((cos(a),y+sin(a),z+3.4),(2.55*cos(a),y+2.55*sin(a),z+4.01),.11,deck)
    u=V((.74,.673,0))
    n=V((-.673,.74,0))
    centre=V((0,y,z+4.21))
    low=centre+1.6*u
    high=centre-1.04*u
    post(*low,.36,1.11,shade)
    post(*high,.57,1.76,steel,8,.64)
    for s in sides:
        stay(centre+n*s*1.39,high+V((0,0,1.72)),.13,ash)
    lower=low+V((0,0,1.23))
    bar(lower-2.21*n,lower+2.21*n,.215)
    for s in sides:
        stay(lower+2.2*n*s,lower+2.2*n*s+V((0,0,.54)),.098,ash)
    post(*high+V((0,0,1.72)),1.15,.19,shade,10)
    guard([high+V((1.1*cos(i*tau/8),1.1*sin(i*tau/8),1.91)) for i in range(8)])
    post(*high+V((0,0,1.91)),.48,1.29,ash)
    post(*high+V((0,0,3.2)),.57,.44,deck)
    pivot=high+V((0,0,3.56))
    top=pivot+V((0,0,.92))
    for s in sides:
        stay(pivot,top+u*s*1.14,.16,steel)
    bar(top-u*4.09,top+u*4.09,.19)
    rod(top-.94*u,top+.94*u,.24,steel,6)


def direction_finder(y,z):
    post(0,y,z-.16,.93,.19,shade,9)
    guard([(.85*cos(i*tau/6),y+.85*sin(i*tau/6),z+.03) for i in range(6)])
    post(0,y,z,.233,5.75,black,8,.61)
    for h in (1.64,4.26):
        post(0,y,z+h,.312,.58,black,8)
        for a in (0,.47):
            post(0,y,z+h+a,.363,.11,deck,8)
    rod((-.54,y,z+3.19),(.54,y,z+3.19),.064,deck,4)
    head=V((0,y,z+5.69))
    ring1=[head+V((.85*cos(i*tau/4),.85*sin(i*tau/4),0)) for i in range(4)]
    ring2=[head+V((.51*cos(i*tau/4),.51*sin(i*tau/4),1.18)) for i in range(4)]
    tip=head+V((0,0,1.73))
    for i in range(4):
        for pts in (ring1,ring2):
            stay(pts[i-1],pts[i],.036,deck)
        stay(ring1[i],ring2[i])
        stay(ring1[i],ring2[i-1],.032)
        stay(ring1[i],head,.05,deck)
        stay(ring2[i],tip,.043,black)
    post(*tip,.05,.52,black,4,.51)
    for i in range(4):
        post(0,y,z+4.92+i*.18,.29-i*.031,.073,deck,7)


def fore_fittings(y,z):
    for s in sides:
        # Paired pointed countermeasures housings.
        def p(x):
            return (s*x,y,z+5.25)
        rod(p(1.41),p(2.06),.72,shade,10,.93)
        rod(p(2.05),p(2.77),.65,ash,10,.77)
        rod(p(2.74),p(2.87),.52,deck,10)
        rod(p(2.87),p(4.43),.51,steel,10,.06)
        for h in (7.1,10.26):
            box(1.77*s,y-.31,z+h,1.03,1.21,.13,shade,.19)
            stay((1.35*s,y-.31,z+h-.51),(2.24*s,y-.31,z+h),.081)
            post(2.07*s,y-.31,z+h+.13,.15,.24,pale,6)
    # Navigation radar gallery cantilevers over the director.
    a=z+8.66
    box(0,y+3.16,a-.19,2.25,4.47,.19,shade,.41,deck)
    for s in sides:
        stay((s*.83,y+1,a+1.32),(s*.83,y+4.72,a),.082,steel)
    guard(ring(0,y+3.92,a,2.1,2.78,.33))
    for i in range(3):
        stay((-.35,y+4.38,a+.39+i*.31),(.35,y+4.38,a+.39+i*.31),.072,deck)
    post(0,y+4.38,a,.27,1.19,steel)
    post(0,y+4.38,a+1.16,.39,.26,shade)
    box(0,y+4.38,a+1.41,.34,2.97,.34,pale)
    box(0,y+4.38,a+1.74,.25,.63,.14,ash)


def mast(forward,y,z):
    if not forward:
        aft=tower(y,z,2.5,2.85,13.3,.48)
        galleries(y,z+4.3)
        direction_finder(aft,z+13.3)
        yards(y-.32,z+8.38,7.5,False)
        return
    top=tower(y,z,3.85,4.45,14.5,.707)
    fore_fittings(y,z)
    scanners(top,z+14.5)
    yards(y,z+13.21,8.3,True)
    pin=(-6.89,y,z+11.76)
    stay((-6.89,y,z+13.21),pin,.044,shade)
    tack=(-6.89,y,z+8.37)
    stay(pin,tack,.052,ash)
    stay(tack,(-4.25,y,z-2.55),.038,shade)
    post(*pin,.094,.22,gold,5)
    return pin


def galleries(y,z):
    for s in sides:
        x=4.6*s
        # The two white aerial covers sit clear of the aft tower on outriggers.
        box(3.2*s,y,z-.24,5.18,2.86,.24,steel,.47,deck)
        for t in sides:
            a=y+t*.91
            stay((s*.86,a,z-2.09),(s*5.19,a,z-.23),.127,steel)
            stay((s*2.82,a,z-1.25),(s*2.82,a,z-.21),.096,ash)
            stay((s*.77,a,z-.7),(s*2.82,a,z-1.25),.082)
        guard(ring(3.33*s,y,z,4.83,2.71,.44))
        post(x,y,z,.77,.42,shade,10)
        post(x,y,z+.41,.88,.13,deck,12)
        profile=[(0,.81),(.97,.97),(1.39,.966),(1.76,.81),(2.06,.49),(2.17,.19)]
        loft([[(x+r*cos(i*tau/20),y+r*sin(i*tau/20),z+.54+h) for i in range(20)]
              for h,r in profile],white)
        post(x,y,z+.62,.846,.063,pale,12)
        stay((s*5.36,y-.39,z+.02),(s*7.19,y,z+4.08),.036)
        stay((s*5.36,y+.39,z+.02),(s*7.19,y,z+4.08),.036)


def handholds(y,z,h):
    # Narrow hoops guarding the ladder on the back of each tower.
    for i in range(1,8):
        a=z+i*h/8
        path=[(-.41,y,a),(-.41,y-.62,a),(-.27,y-.88,a),
              (.27,y-.88,a),(.41,y-.62,a),(.41,y,a)]
        for p,q in zip(path,path[1:]):
            stay(p,q,.036)
    for s in sides:
        stay((s*.27,y-.88,z+h/8),(s*.27,y-.88,z+h*7/8),.039,steel)
