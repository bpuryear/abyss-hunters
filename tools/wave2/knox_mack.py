"""FF-1052 combined mast and stack. Bow +Y. See USN 6349373/75/76, 6408115."""
from slip import *

soot='232931'
frame='353d42'
wire='566064'


def scanner(y,z,angle,r,h,air):
    # Parabolic screen, rim clipped on all four corners. Use open lattice
    # so the truss behind the reflector is visible in silhouette.
    def p(u,v,d=0):
        x=u*r
        a=r*(.20*u*u+.19*v*v-.12*v+d)
        return (x*cos(angle)-a*sin(angle),y+x*sin(angle)+a*cos(angle),z+v*h)
    def bar(a,b,w,c=frame):
        rod(a,b,w,c,3)
    m=12 if air else 6
    for i in range(-m,m+1):
        u=i/m
        limit=min(1,1.63-abs(u))
        for j in range(-2,2):
            bar(p(u,j*limit/2),p(u,(j+1)*limit/2),.036 if i%2 else .052)
    for j in range(-6,7,1 if air else 2):
        v=j/6
        limit=min(1,1.63-abs(v))
        for i in range(-3,3):
            bar(p(i*limit/3,v),p((i+1)*limit/3,v),.052 if j%6==0 else .032,wire)
    for s in sides:
        for t in sides:
            bar(p(s,.63*t),p(.63*s,t),.062)
            bar(p(.82*s,.8*t),p(0,0,-.12),.073,soot)
            bar(p(.72*s,.67*t),p(0,0,.54),.037)
        bar(p(.85*s,0),p(0,-1),.089,soot)
    rod(p(-.12,0,.54),p(.12,0,.54),.13,soot,6)
    if air:
        # Overhanging IFF array
        for s in sides:
            bar(p(s*.53,1),p(s*.53,1,.43),.077)
            bar(p(s*.53,.36),p(s*.53,1,.43),.053)
        rod(p(-.74,1,.43),p(.74,1,.43),.135,soot,4)


def mack(y,z):
    def ellipse(h,a,b):
        return [(a*cos(i*tau/20),y+b*sin(i*tau/20),z+h) for i in range(20)]
    def pipe(a,b,r=.045,c=soot):
        rod(a,b,r,c,3)
    # Tapered trunk, annular catwalk and flared exhaust deflectors
    loft([ellipse(0,2.99,3.58),ellipse(8.48,2.41,2.99)],steel)
    loft([ellipse(8.16,3.53,3.95),ellipse(8.35,3.53,3.95)],ash,deck)
    loft([ellipse(8.35,3.21,3.53),ellipse(11.76,3.21,3.53)],ash,soot)
    for i,a in enumerate(ellipse(8.35,3.48,3.91)):
        pipe(a,(a[0],a[1],z+9.23),.041,steel)
        for h in (8.8,9.22):
            row=ellipse(h,3.48,3.91)
            pipe(row[i-1],row[i],.034,pale)
        if i%2==0:
            pipe(ellipse(8.35,3.21,3.53)[i],ellipse(11.76,3.21,3.53)[i],.063,steel)
            pipe(ellipse(7.45,2.44,3.02)[i],ellipse(8.2,3.34,3.8)[i],.088,shade)
    for s in sides:
        def vent(h,inner,outer,l):
            return ring(s*(outer+inner)/2,y,z+h,outer-inner,l,.28)
        rings=[vent(11.66,1.04,3.07,3.78),vent(13.19,1.18,3.96,4.54),
               vent(13.19,1.31,3.78,4.25),vent(11.81,1.25,2.93,3.47)]
        for lo,hi,c in zip(rings,rings[1:],(soot,wire,'15191c')):
            join(lo,hi,c)
        add(rings[-1],'0e1216')
        pipe((s*2.93,y-.74,z),(s*2.42,y-.74,z+8.18),.116,shade)
        pipe((s*1.4,y-3.15,z),(s*.59,y-2.94,z+8.18),.104,ash)
        box(s*.72,y+3.42,z+1.02,.59,.14,.68,shade)
        box(s*.72,y+3.50,z+1.1,.44,.05,.50,ink)
        pipe((s*.27,y+3.72,z),(s*.27,y+3.12,z+8.21),.045,shade)
    for j in range(24):
        d=y+3.71-.025*j
        pipe((-.27,d,z+.32*j+.26),(.27,d,z+.32*j+.26),.032,pale)
    box(0,y+3.38,z+6.56,1.66,1.42,.16,shade,.21,deck)
    post(0,y+3.6,z+6.7,.26,.61,steel)
    rod((0,y+3.51,z+7.31),(0,y+4.34,z+7.31),.21,ash,8,1.36)
    rod((0,y+4.33,z+7.31),(0,y+4.38,z+7.31),.19,black,8)
    for s in sides:
        pipe((s*.64,y+2.97,z+5.86),(s*.64,y+4,z+6.57),.078,shade)
        pipe((s*.77,y+3.05,z+6.72),(s*.77,y+3.05,z+7.59),.046,ash)
        pipe((s*.77,y+4,z+6.72),(s*.77,y+4,z+7.59),.046,ash)
        pipe((s*.77,y+3.05,z+7.59),(s*.77,y+4,z+7.59),.042,pale)
        # Relief piping and stand-offs aft
        pipe((s*1.93,y-2.72,z),(s*1.93,y-2.72,z+8.2),.094,steel)
        for h in (1.62,3.94,6.26):
            pipe((s*1.93,y-2.72,z+h),(s*1.31,y-1.95,z+h),.085,shade)
            post(s*1.93,y-2.72,z+h,.139,.16,ash,6)
    # Signal yard with suspended footrope and halyards
    box(0,y+3.26,z+11.65,4.63,3.38,.38,soot,.66,frame)
    box(0,y+4.55,z+12,16,.31,.26,frame)
    for s in sides:
        pipe((s*1.4,y+2.63,z+10.56),(s*4.79,y+4.55,z+12),.122)
        pipe((s*1.4,y+2.63,z+12),(s*6.36,y+4.55,z+12),.086)
        pipe((s*1.46,y+4.55,z+11.18),(s*7.74,y+4.55,z+11.18),.044,wire)
        for i in range(9):
            x=s*(2.06+i*.71)
            pipe((x,y+4.55,z+11.18),(x,y+4.55,z+12))
        for x in (4.36,5.78,7.47):
            pipe((s*x,y+4.55,z+11.18),(s*2.85,y+2.28,z+8.89),.022,ash)
        post(s*5.13,y+4.55,z+12.21,.049,1.32,frame,5)
        box(s*5.13,y+4.55,z+13.51,.49,.19,.16,white)
        post(s*7.75,y+4.55,z+12.24,.074,.23,soot,5)
    post(0,y+2.09,z+11.74,.94,.7,frame,10,.8)
    post(0,y+2.09,z+12.44,.68,1.58,soot,10,.76)
    scanner(y+2.09,z+15.14,.28,3.21,1.44,True)

    # After tower. Tubular back legs and crossed webs either side of
    # the enclosed forward cable duct, supporting the upper table.
    box(0,y-2.76,z+11.62,2.83,3.33,.3,soot,.36,frame)
    box(0,y-1.93,z+11.85,1.65,1.09,7.13,soot,.15,dy=-.38,t=.83)
    for s in sides:
        def leg(k,aft):
            return (s*(.81-k*.041),y-3.84+.067*k if aft else y-2.26-.068*k,z+11.88+1.39*k)
        for aft in (True,False):
            rod(leg(0,aft),leg(5,aft),.128,frame,5)
        for k in range(5):
            pipe(leg(k,True),leg(k+1,False),.092)
            pipe(leg(k,False),leg(k+1,True),.092)
            pipe(leg(k,True),(-leg(k+1,True)[0],*leg(k+1,True)[1:]),.08)
        pipe(leg(4,True),(s*2.21,y-3.34,z+18.92),.12)
        pipe(leg(4,False),(s*1.02,y+.48,z+18.92),.13)
    box(0,y-2.11,z+18.78,4.89,5.85,.22,soot,.82,frame)
    rim=ring(0,y-2.11,z+19,4.77,5.77,.81)
    for a,b in zip(rim,rim[1:]+rim[:1]):
        n=ceil((V(a)-V(b)).length/1.6)
        for i in range(n):
            p=V(a).lerp(V(b),i/n)
            pipe(p,p+V((0,0,1.06)),.04)
        for h in (.51,1.03):
            v=V((0,0,h))
            pipe(V(a)+v,V(b)+v,.038,frame)
    # Access ladder up the rear of the tower
    for s in sides:
        pipe((s*.28,y-4.14,z+11.92),(s*.28,y-3.81,z+18.84),.051,frame)
    for i in range(20):
        d=y-4.14+i*.0165
        pipe((-.28,d,z+12.17+i*.34),(.28,d,z+12.17+i*.34),.036,wire)
    post(0,y-.48,z+19,.36,1.67,soot)
    post(0,y-.48,z+20.62,.48,.32,frame)
    scanner(y-.48,z+21.47,-.41,1.79,.69,False)
    post(0,y-3.78,z+19,.365,10.21,soot,8,.47)
    post(0,y-3.78,z+29.17,.49,.32,frame)
    post(0,y-3.78,z+29.48,.24,.31,soot)
    for s in sides:
        pipe((0,y-3.78,z+29.1),(s*2.26,y-3.71,z+19),.031,ash)
        pipe((0,y-3.78,z+29.1),(s*1.37,y+.21,z+19),.028,steel)
        post(s*2.29,y-2.44,z+19,.046,3.37,frame,4,.53)
    for h,d in ((22.16,1.46),(26.22,1.46)):
        box(0,y-3.78-d*.5,z+h,.21,d,.13,frame)
        post(0,y-3.78-d,z+h,.11,.22,ash)
    post(0,y-5.24,z+22.16,.046,4.15,ash,5)
    post(0,y-5.24,z+26.31-4.65/1.9,.078,.091,steel,6)
    return (0,y-5.24,z+26.31)
