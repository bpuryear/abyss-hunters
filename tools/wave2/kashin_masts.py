"""Project 61 upperworks. Strogiy from the starboard quarter and the
Mediterranean stern view show the split uptakes and blackened second mast.
"""
from slip import *

up=V((0,0,1))
soot='202934'


def spar(a,b,r=.044,c=shade):
    axis=(V(b)-V(a)).normalized()
    u=axis.orthogonal().normalized()*r
    v=axis.cross(u)*.866
    section=(u,v-.5*u,-v-.5*u)
    join([V(a)+p for p in section],[V(b)+p for p in section],c)


def fence(points,c):
    for i,p in enumerate(points):
        a,b=V(points[i-1]),V(p)
        spar(b,b+.89*up,.052,c)
        for h in (.45,.89):
            spar(a+h*up,b+h*up,.037,c)


def uptake(y,s,fore):
    # Both the lip and the courses of vents follow the rising forward edge.
    h=8.1 if fore else 5.26
    rise=.183 if fore else .151
    def point(x,d,a):
        k=a/h
        return V((s*(3.28+x+.24*k),y+d-k*.54,6.94+a+k*rise*d))
    def throat(a,inset=0):
        return [point(x,d,a) for x,d,_ in ring(0,0,0,4.44-2*inset,7.15-2*inset,.82)][::s]
    lo=throat(0)
    lip=throat(h)
    # Keep the lower casing pale and darken the exhaust lip.
    join(lo,throat(h*.69),steel)
    join(throat(h*.69),throat(h-.37),'7b8e97')
    join(throat(h-.37),lip,'43525c')
    join(throat(h-.24,-.07),throat(h,-.07),shade)
    join(throat(h,-.07),throat(h,.14),deck)
    join(throat(h,.14),throat(h-1.44,.19),black)
    add(throat(h-1.44,.19),ink)
    for k in ((.13,.5,.786) if fore else (.35,.64)):
        a=k*h
        join(throat(a,-.045),throat(a+.077,-.045),ash)
        for j in range(-5,6):
            d=.49*j
            add([point(2.242,d+i,a+t) for i,t in
                 ((-.104,.13),(.104,.13),(.104,.37),(-.104,.37))][::s],black)
        for j in range(-2,3):
            add([point(.48*j+i,-3.59,a+t) for i,t in
                 ((-.11,.13),(.11,.13),(.11,.37),(-.11,.37))][::s],deck)
    # Service trunk, projection brackets and prominent diagonal brace.
    spar(point(2.31,-2.5,.1),point(2.31,-2.5,h*.63),.184,ash)
    if fore:
        spar(point(2.32,-2.5,.2),point(2.32,2.6,5.9),.17,pale)
        spar(point(2.32,.4,3.48),point(2.32,2.64,3.48),.096,shade)
    else:
        for i in range(3):
            box(*point(2.32,-.85+i*.48,1.28),.44,.33,.5,ash)
        post(*point(.97,-3.69,.01),.072,9.7,deck,5,.51)
        post(*point(.97,-3.69,.01),.16,1.14,shade,6)
        spar(point(.97,-3.69,1),point(.97,-3.29,1),.116,steel)
    for d in (-1,1):
        for i in range(3):
            a=h*(.18+i*.27)
            spar(point(2.21,d*2.29,a),point(2.35,d*2.29,a),.069,ash)
        spar(point(2.35,d*2.29,.18*h),point(2.35,d*2.29,.72*h),.055,shade)
    for i in range(2):
        a=.47+i*1.09
        add([point(x,3.59,k+a) for x,k in
             ((-.94,0),(-.94,.82),(.94,.82),(.94,0))][::s],black)
        for j in range(4):
            b=a+.17*j+.12
            spar(point(-.98,3.61,b),point(.98,3.61,b),.061,steel)


def peel(y,z,s):
    if s<0:
        box(0,y,z-.04,3.96,3.89,3.92,steel,.37,deck,dy=.42,t=.85)
        for t in sides:
            spar((t*1.92,y+1.57,z),(t*2.45,y+1.57,z+3.92),.14)
            box(t*1.89,y-.38,z+1.94,.84,1.58,.14,shade)
            post(t*2.03,y-.38,z+2.08,.33,.73,ash)
        for t in sides:
            spar((t*.28,y-2.14,z),(t*.28,y-1.64,z+4.68),.075,ash)
            for a in (.35,1.74,3.69):
                spar((t*.28,y-2.14+a*.107,z+a),(t*.28,y-1.19+a*.107,z+a),.061,steel)
        for i in range(12):
            a=i*.38+.24
            spar((-.28,y-2.14+a*.107,z+a),(.28,y-2.14+a*.107,z+a),.054,ash)
        z+=3.88
    box(0,y,z-.02,5.44,4.07,.19,ash,.72,deck)
    fence(ring(0,y,z+.17,5.34,3.97,.69),ash)
    post(0,y,z+.17,1.08,.45,shade,10,.69)
    post(0,y,z+.62,.67,1.68,steel,10,.67)
    post(0,y,z+2.27,.83,.64,shade)
    pivot=V((0,y,z+2.95))
    # The silhouette changes from fin to fan across the beam.
    f=V((.27,s*.963,0))
    u=f.cross(up)
    def p(x,d,h=0):
        return pivot+x*u+d*f+h*up
    rod(p(-2.19,0),p(2.19,0),.285,ash)
    for t in sides:
        rod(p(t*.26,0),p(t*1.29,0),.43,steel,7,.76)
        spar(p(t*.36,0,-1.31),p(t*1.66,0),.149,steel)
        a=p(t*2.05,.03)
        # Clipped paddle reflectors.
        outline=[(-.46,-1.43),(.37,-1.43),(.71,-.66),(.71,.78),
                 (.37,1.43),(-.46,1.43),(-.7,.52),(-.7,-.44)]
        loft([[a+x*u+h*up+d*f for x,h in outline[::-1]] for d in (-.17,.02)],ash,pale)
        for h in (-1.27,1.27):
            spar(a-.22*f+h*up,a-.48*f,.09,shade)
        rod(a,a+f*1.29,.111,deck,5)
        rod(a+f*1.14,a+f*1.47,.19,steel,6,.64)
    rod(p(0,-.4),p(0,.73),.51,steel,8)
    for h in (-.86,.79):
        spar(p(0,.4),p(0,1,h),.19,shade)
        rod(p(0,.71,h),p(0,1.06,h),.34,steel,7,1.87)
        rod(p(0,1.07,h),p(0,1.69,h),.097,deck)
    spar(p(0,.4),p(0,1.76),.124,ash)
    rod(p(-1.31,1.76),p(1.31,1.76),.128,deck)
    for t in sides:
        rod(p(t*1.06,1.76,-.68),p(t*1.06,1.76,.68),.143,ash)
    post(*p(0,0,.26),.32,.79,pale,7,.47)


def screen(y,z,fore):
    # Two dished open wire arrays. The after one is taller and more upright.
    c,edge=(ash,shade) if fore else (deck,soot)
    post(0,y,z,.92,.54,edge,10,.72)
    post(0,y,z+.54,.59,1.68,c,9,.65)
    f=V((-.34,.94,0)) if fore else V((.73,-.684,0))
    u=f.cross(up)
    centre=V((0,y,z+2.33))
    w,h=(5.85,1.68) if fore else (4.72,2.36)
    def p(x,t):
        return centre+u*w*x+up*h*t+f*(1.62*x*x+.68*t*t-.46*t)
    for i in range(-9,10):
        x=i/9
        t=sqrt(1-.96*x*x)
        for m in range(-2,2):
            spar(p(x,m*t*.5),p(x,(m+1)*t*.5),.057,c)
        if i==-9:
            continue
        a=x-1/9
        b=sqrt(1-.96*a*a)
        for m in (-1,-.5,0,.5,1):
            spar(p(a,b*m),p(x,t*m),.082 if m==0 else .052,edge)
    for s in sides:
        for i in range(4):
            a=s*i/4
            b=s*(i+1)/4
            spar(p(a,0)-f*.86*(1-abs(a)),p(b,0)-f*.86*(1-abs(b)),.108,edge)
            if i or s==1:
                spar(p(a,0)-f*.86*(1-abs(a)),p(a,0),.085,edge)
            spar(p(a,0)-f*.86*(1-abs(a)),p(b,0),.061,edge)
        spar(centre-1.47*up,p(.48*s,0),.144,edge)
        spar(p(.46*s,0),centre+2.85*f,.086,c)
        spar(p(0,.84*s),centre+2.85*f,.079,c)
    rod(centre+2.43*f,centre+3.08*f,.33,edge,7,.59)
    rod(centre-.31*f,centre+.34*f,.68,c,9)


def mast(y,fore):
    c,light=(steel,ash) if fore else (soot,deck)
    z=6.94  # 20 mm seat in the 6.96 m deck
    top=23.86 if fore else 18.95
    if not fore:
        box(0,y,z,4.48,3.19,3.5,steel,.33,deck)
        z+=3.49
    def frame(k):
        w=4.42-2.69*k
        d=(5.54 if fore else 3.38)*(1-k)+1.76*k
        return ring(0,y, z+k*(top-z),w,d)
    bays=6 if fore else 3
    for i in range(4):
        post(*frame(0)[i],.32,.34,shade,6,.81)
        rod(frame(0)[i],frame(1)[i],.22,c,6,.62)
        for j in range(bays):
            a,b=frame(j/bays),frame((j+1)/bays)
            spar(a[i],a[i-1],.139,c)
            spar(a[i],b[i-1],.114,light)
            spar(a[i-1],b[i],.114,c)
    post(0,y,z,.239,top-z,shade if fore else soot,7)
    for s in sides:
        spar((s*.32,y-.46,z),(s*.32,y-.46,top),.057,light)
    for i in range(1,int((top-z)/.44)):
        a=z+i*.44
        spar((-.32,y-.46,a),(.32,y-.46,a),.052,light)
    box(0,y,top-.24,3.31,3.43,.24,c,.56,deck)
    fence(ring(0,y,top,3.19,3.31,.53),light)
    screen(y,top,fore)
    for s in sides:
        for a,w in ((top-.15,7.46),(top-2.97,5.94)):
            def p(x,h=0,d=0):
                return V((s*x,y+d,a+h))
            for d in (-.79,.79):
                spar(p(.87,0,d),p(w),.11,light)
                spar(p(.98,-1.91,d),p(w-.66),.117,c)
            for i in range(1,7):
                x=.92+i*(w-1.57)/7
                b=.79*(w-x)/(w-.87)
                spar(p(x,0,b),p(x,0,-b),.066,c)
                spar(p(x),p(x,-1.91*(1-i/7)),.062,c)
            spar(p(w,-.4),p(w,1.19),.086,c)
            post(*p(w,.72),.16,.28,red if s<0 else '4f8574',5)
            spar(p(w-.66),p(w-.66,.9),.063,light)
            spar(p(w-.66,.9),p(1,.9),.04,light)
            for x in (2.3,3.8,5):
                spar(p(x),p(x,.9),.051,light)
        if fore:
            for x in (3.64,4.21,4.78):
                spar((s*x,y,top-2.97),(s*(x-.44),y+.6,z),.034,deck)
        for d in (-.4,.4):
            spar((s*1.35,y+d,top-3),(s*4.91,y+d*.26,top-3),.14,c)
        post(4.2*s,y,top-3,.213,.88,light,7)
        post(4.2*s,y,top-2.12,.151,.45,c,6,.64)
        for r in (1.6,2.16):
            post(4.2*s,y,top-3+r,.31,.109,light,7)
        post(4.2*s,y,top-1.7,.081,.96,c,5)
    if fore:
        # Cantilevered smaller aerial ahead of the foremast.
        a=top-3.05
        box(0,y+2.1,a-.18,2.73,3.67,.18,c,.41,deck)
        fence(ring(0,y+2.59,a,2.61,2.56,.39),light)
        for s in sides:
            spar((s,y+1.66,a-1.86),(s,y+3.53,a),.144,c)
        post(0,y+3,a,.31,2.4,c)
        box(0,y+3,a+2.36,3.24,.69,.33,pale)
        # Offset jackstaff clears the sweep of the large reflector.
        x=-6.73
        post(x,y,top-.18,.14,6.34,deck,6,.41)
        for i in range(5):
            h=top+1.38+i*.92
            spar((x,y,h),(x-.58,y,h),.071,c)
            post(x-.58,y,h,.089,.18,pale,5)
        spar((x,y,top+2.8),(x+2.62,y,top),.04,shade)
        spar((x,y,top-.2),(x,y,19),.059,shade)
        spar((x,y,19),(x,y,14.36),.046,ash)
        spar((x,y,14.36),(-4.94,y,z),.037,shade)
        return (x,y,19)


def rigging():
    for s in sides:
        uptake(3.8,s,True)
        uptake(-27.2,s,False)
    peel(22.8,12.06,1)
    peel(-14.6,9.51,-1)
    for s in sides:
        for x in (6.9,7.3):
            a=V((s*x,-1.6,18.96))
            b=V((s*x,11,23.86))
            mid=(a+b)/2-.41*up
            spar(a,mid,.034,deck)
            spar(mid,b,.034,deck)
    mast(-1.6,False)
    return mast(11,True)
