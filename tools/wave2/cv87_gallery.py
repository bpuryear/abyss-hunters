"""Deck-edge elevators and gallery structure for the two conventional CVs."""
from slip import *


lifts = {
    'forrestal': [(1,63),(1,-48),(1,-94),(-1,15)],
    'kittyhawk': [(1,66),(1,27),(1,-86),(-1,-64)]
}


def limits(key,s):
    if key=='kittyhawk':
        return 22,38
    return (31,44) if s<0 else (22,37)


def panel(s,x,y,z,w,h,c):
    add([(s*x,y+i*w,z+j*h) for i,j in [(-.5,0),(.5,0),(.5,1),(-.5,1)]][::s],c)


def platform(key,H,side,y,flight,L):
    s=side
    a,b=limits(key,s)
    edge=[(a+.035,-10.96),(b-1.3,-10.96),(b,-9.66),
          (b,9.66),(b-1.3,10.96),(a+.035,10.96)]
    def layer(h):
        return [(s*x,y+t,H+h) for x,t in edge][::s]
    loft([layer(-1.28),layer(-.24),layer(0)],shade,'414b56')
    # Open channel girders and stiffeners below the moving table.
    for t in range(-9,10,3):
        box(s*(a+b)/2,y+t,H-1.68,b-a-.3,.19,.41,deck)
        box(s*(a+b)/2,y+t,H-1.75,b-a-.3,.41,.09,steel)
    for x in (a+1,b-1):
        box(s*x,y,H-1.86,.24,20.8,.6,shade)
    panel(s,b+.035,y,H-1.21,19.2,.95,deck)
    for i in range(-9,10):
        panel(s,b+.07,y+i,H-1.27,.13,1.14,ash)
    for i in [-7.5,-.5,7.5]:
        panel(s,b+.09,y+i,H-.99,.42,.43,gold)
    # Black joint and continuous outer edge. The inboard warning stripe
    # belongs to the platform and goes down with it.
    for (x,t),(u,v) in zip(edge,edge[1:]+edge[:1]):
        stripe(s*x,y+t,H+.024,s*u,y+v,.06,ink)
    stripe(s*(b-.55),y-9.8,H+.04,s*(b-.55),y+9.8,.22,white)
    for i in range(-11,11):
        stripe(s*(a+.41),y+i*.982,H+.04,s*(a+.41),y+(i+1)*.982,.27,white if i%2 else orange)
    for j in sides:
        for i in range(b-a-2):
            stripe(s*(a+.56+i),y+j*10.55,H+.04,s*(a+1.56+i),y+j*10.55,.27,orange if i%2 else white)
    for x in range(a+2,b-3,3):
        for t in range(-9,10,3):
            add(ring(s*x,y+t,H+.031,.22,.22),ink)
    n=lifts[key].index((s,y))
    for k in ('bc','abdeg','abcdg','bcfg')[n]:
        u,t,v,r=dict(a=(-1,2,1,2),b=(1,2,1,0),c=(1,0,1,-2),d=(-1,-2,1,-2),
                     e=(-1,0,-1,-2),f=(-1,2,-1,0),g=(-1,0,1,0))[k]
        x=s*(b-2.5)
        stripe(x+.56*u,y+.56*t,H+.06,x+.56*v,y+.56*r,.29,'c3c7be')


def hangar(key,H,s,y):
    a,b=limits(key,s)
    z=H-8
    # Set the dark bulkhead just outside the shell. Forrestal's waist
    # elevator has a long gallery leading back to the hangar.
    box(s*19,y,z-1.8,4,22,8.3,'111e26')
    box(s*(16+a)/2,y,z-2,a-16,22,2,shade,top='374451')
    panel(s,21.03,y,z,22,6.42,'0b171d')
    for i in range(-9,10,3):
        panel(s,21.07,y+i,z,.24,6.34,'223038')
        panel(s,21.11,y+i,z+5.58,1.55,.13,'bca67c')
        panel(s,21.12,y+i,z+5.39,1.85,.11,deck)
    for i in [-7,1,7]:
        t=y+i
        box(s*21.4,t,z,.76,3.1,.72,'806441',top='af8646')
        box(s*21.4,t+.74,z+.7,.7,.96,.51,'63533c')
        panel(s,21.81,t,z+.45,2.84,.14,'d69443')
        for j in sides:
            rod((s*21.72,t+j,z+.24),(s*21.9,t+j,z+.24),.32,'15191b',7)
            panel(s,21.91,t+j,z+.15,.18,.18,shade)
    for j in sides:
        t=y+j*11.56
        box(s*(18+a)/2,t,5.6,a-17,1.11,H-7.1,shade)
        box(s*(a+1.1),t,6.45,2.1,1.03,H-7.95,steel,.13)
        panel(s,a+2.18,t,6.72,.75,H-8.3,ink)
        panel(s,a+2.21,t,6.85,.24,H-8.6,pale)
        rod((s*18,t,4.9),(s*(a+1.85),t,6.73),.44,shade,4)
        rod((s*(a+1.8),t,9),(s*(min(a+8,b-3)),t,H-1.55),.28,shade,4)
        for i in range(7):
            panel(s,a-.46,t,z+.88*i,.66,.42,gold)
    for t in (-8,-4,0,4,8):
        box(s*(18+a)/2,y+t,5.8,a-18,.28,z-7.72,deck)


def draw(key,H,L,B,flight):
    f=key=='forrestal'
    knots=([-.94,-.75,-.69,-.57,-.27,-.21,.27,.35,.43,.57,.63,.91] if f else
           [-.955,-.79,-.72,-.62,-.46,-.38,-.29,.24,.34,.39,.44,.5,.61,.94])
    for s,y in lifts[key]:
        hangar(key,H,s,y)

    def at(y,d,h):
        return (flight(y/L,s)+s*d,y,H-h)

    def walk(a,b):
        # Folded lip, drain channel and tubular guard. Narrow diagonal
        # ribbons represent the safety nets slung below the edge.
        section=[(-.12,2.08),(1.04,2.08),(1.04,1.21),(.89,1.21),(.89,1.76),(-.12,1.76)]
        for i,c in enumerate([deck,deck,shade,pale,steel,deck]):
            add([at(a,*section[i-1]),at(b,*section[i-1]),at(b,*section[i]),at(a,*section[i])][::s],c)
        rod(at(a,1,.57),at(b,1,.57),.063,pale,4)
        count=ceil((b-a)/3)
        for i in range(count):
            y=a+i*(b-a)/count
            t=y+(b-a)/count
            add([at(y+d,1.08,h) for d,h in [(0,2.09),(.1,2.09),(.1,.54),(0,.54)]][::s],steel)
            for p,q in [(y,t),(t,y)]:
                add([at(p,1.06,.6),at(q,1.06,1.19),at(q,1.06,1.25),at(p,1.06,.66)][::s if p>q else -s],ash)

    def rack(y):
        for h in [1.02,1.82]:
            rod(at(y,1.4,h+.38),at(y+11.4,1.4,h+.38),.09,deck,4)
            for i in range(6):
                t=y+.95+i*1.9
                rod(at(t-.87,1.42,h),at(t+.87,1.42,h),.37,'d2d6ca',6)
                for j in sides:
                    add([at(t+j*.54+d,1.81,h+z) for d,z in
                         [(-.06,.26),(.06,.26),(.06,-.26),(-.06,-.26)]][::s],deck)
        for i in range(4):
            t=y+i*3.8
            rod(at(t,.91,1.96),at(t,1.81,2.27),.11,steel,4)
            panel(s,s*flight(t/L,s)+1.87,t,H-2.25,.23,1.5,orange if i==0 else shade)

    def wing(a,b,bay):
        def section(y):
            x=abs(flight(y/L,s))-.43
            root=min(B,x-1.4)
            ledge=[]
            if bay:
                ledge=[(x-1.52,10),(root+.58,10),(root+.58,13.25),(x,13.25)]
            return [(s*u,y,h) for u,h in [(13,6),(root,6),*ledge,(x,H-3.74),(x,H-1.49),(13,H-1.49)]]
        p,q=section(a),section(b)
        colors=[deck,deck]+([shade,deck,ink,black] if bay else [])+['637a85',shade,deck]
        for i,c in enumerate(colors):
            add([p[i-1],q[i-1],q[i],p[i]][::s],c)
        add(p[::s],shade)
        add(q[::-s],shade)
        if bay:
            for h in [8.64,8.14]:
                rod(at(a,-1.93,h),at(b,-1.93,h),.06,pale,4)
            for i in range(6):
                t=a+(i+.5)*(b-a)/6
                post(*at(t,-1.93,H-10),.072,1.35,ash,4)
                panel(s,B+.64,t,12.7,.98,.14,'c5ab82')
                if i%3==1:
                    box(s*(B+1.8),t,10,2,2,1.38,steel,top=ash)
                    panel(s,B+2.84,t,10.5,.72,.47,orange)
        count=ceil((b-a)/4.7)
        for i in range(count):
            t=a+(i+.5)*(b-a)/count
            x=abs(flight(t/L,s))-.43
            if not bay:
                # Deep plate knees rising out of the hull, with flange.
                for j in sides:
                    add([(s*u,t+j*.1,h) for u,h in
                         [(min(B,x-1.4),6),(x,H-4),(x,H-4.79),(min(B,x-1.4)+.37,6)]][::s*j],deck)
                rod((s*(min(B,x-1.4)+.37),t,6),(s*x,t,H-4.73),.17,steel,4)
            w=min(.85,(b-a)/count*.31)
            add([at(t+d,-.38,h) for d,h in [(-w,3.43),(w,3.43),(w,2.54),(-w,2.54)]][::s],black)
            for h in [2.78,3.1]:
                add([at(t+d,-.34,h+z) for d,z in [(-w,.08),(w,.08),(w,0),(-w,0)]][::s],steel)

    for s in sides:
        if s>0:
            racks=[-151,-79,-35,-18,1,19,38,106,122] if f else [-115,-72,-52,-37,-19,1,40,116,131]
            bays=[(-78,-65),(-28,-15),(19,33)] if f else [(-68,-54),(-11,3),(41,52)]
        else:
            racks=[-151,-120,-88,-70,-39,-26,-13,29,45,101,118] if f else [-125,-110,-95,-50,-31,-14,4,22,42,62,127]
            bays=[(-83,-69),(-39,-25),(30,43)] if f else [(-48,-35),(-23,-9),(16,34)]
        for y in racks:
            rack(y)
        cuts=[k*L for k in knots]+[y for pair in bays for y in pair]
        start=-.975*L
        for end in sorted([y-11 for j,y in lifts[key] if s==j])+[.971*L]:
            stations=[start]+sorted(c for c in cuts if start<c<end)+[end]
            for a,b in zip(stations,stations[1:]):
                walk(a,b)
                if min(abs(flight(y/L,s)) for y in (a,b))>17:
                    wing(a,b,any(u<=a and b<=v for u,v in bays))
            start=end+22
