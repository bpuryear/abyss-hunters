"""Kiev 051. Estimated sponsons and independent 12-second readiness sweeps."""
from slip import *
from batteries.rig import place
import ak726, shtorm


class CloseIn:
    """Beam version of the destroyer yard's rounded, rail-equipped AK-630."""
    @staticmethod
    def draw(b):
        from batteries import ak630
        from coastal import compact_painter
        ak630.draw(compact_painter(),pivot_y=.48)


def gallery(s,x,y,z,r,reach,launcher=False):
    # Shared shelf for a pair, or the deeper single launcher well.
    def point(u,v,h=0):
        return (s*(x+u),y+v,z+h)
    edge=[(-4,-r),(reach-1,-r),(reach,1-r),(reach,r-1),(reach-1,r),(-4,r)]
    def level(h):
        return [point(u,v,h) for u,v in [(-x+10,-r)]+edge[1:-1]+[(-x+10,r)]][::s]
    loft([level(-.54),level(0)],steel,'9e513f')
    # Web frames run from the hull side to the overhanging lip.
    for d in (-r+.75,0,r-.75):
        def web(offset):
            return [point(u,d+offset,h) for u,h in
                    [(10-x,-3.8),(reach-5,-3.8),(reach-.2,-.51),(10-x,-.51)]][::-s]
        loft([web(-.09),web(.09)],shade)
        rod(point(reach-5,d,-3.8),point(reach-.2,d,-.51),.13,steel,4)
    if launcher:
        # Estimated ribbed apron and socket trunk below the two deck covers.
        # Framing reference only: missilery.info/files/m/shtorm/minsk.jpg.
        box(*point(-2.3,0,-3.72),6.6,5.45,3.2,shade,.44)
        box(*point(-2.3,0,-3.59),6.72,5.57,.16,steel,.49)
        box(*point(reach-.46,0,-1.04),.27,6,.51,shade)
        box(*point(reach-.43,0,-1.09),.42,6.1,.1,steel)
        for i in range(-3,4):
            box(*point(reach-.25,i*.96,-1),.17,.09,.48,steel)
        # Continuous toe plate with three courses of rail. Share corner
        # stanchions across the clipped ends of the shelf.
        for a,d in zip(edge,edge[1:]):
            p,q=V(point(*a)),V(point(*d))
            count=ceil((q-p).length/1.65)
            for i in range(count):
                post(*p.lerp(q,i/count),.045,.93,ash,3)
            for h,radius,color in [(.062,.088,steel),(.35,.024,ash),
                                   (.63,.024,ash),(.93,.036,pale)]:
                lift=V((0,0,h))
                rod(p+lift,q+lift,radius,color,4 if color==steel else 3)
        post(*point(*edge[-1]),.045,.93,ash,3)
        circle(x,y,z+.009,2.82,.047,'b09682')
    else:
        for a,d in zip(edge,edge[1:]):
            rail(point(*a),point(*d),.65)
    for v in (-r+.7,r-.7):
        box(*point(-1.15,v),.78,.88,1,ash,.06,pale)
        box(*point(-.75,v,.17),.042,.67,.69,shade)


def quarter_gallery(x,y,z):
    # Starboard quarter, NARA 6406991. Infer the sheltered access and
    # underside. The two launch bays are abaft this platform.
    box(15.8,y,z,.8,16,2.3,'394d58')
    for side,lip in [(-1,x+2.45),(1,x+1.67)]:
        def point(u,v,h=0):
            return (u,y+side*v,z+h)

        # Both aprons project equally beyond their respective gun axes.
        # Fold the lower face back to a chine just outside the hull.
        def section(edge,cut,h):
            outline=[(15,.18),(edge-cut,.18),(edge,.18+cut),
                     (edge,8-cut),(edge-cut,8),(15,8)]
            return [point(u,v,h) for u,v in outline][::side]
        rim=section(lip,.85,-.46)
        loft([section(16.92,.36,-2.26),rim],shade)
        # Join only the exposed faces to avoid a second cap at the chine.
        top=section(lip,.85,0)
        join(rim,top,ash)
        add(top,'94503f')
        for h in (.32,.67):
            rod(point(lip,1.03,h),point(lip,7.15,h),.038,pale,4)
        for j in range(5):
            post(*point(lip,1.03+j*1.53),.043,.67,ash,4)
        box(*point(lip,4.09),.11,6.14,.14,steel,top=pale)

        # Solid clipped corners shelter the rail ends. Set a dogged
        # access door into the shadow behind each gun, off its axis.
        for v,d in [(.18,1),(8,-1)]:
            a=V(point(lip-.85,v))
            b=V(point(lip,v+d*.85))
            delta=V((-.11,side*d*.11,0))
            foot=[a,b,b+delta,a+delta][::side*d]
            loft([foot,[p+V((0,0,h)) for p,h in
                       zip(foot,[1.09,.67,.67,1.09][::side*d])]],ash,pale)
        box(*point(16.23,6,.08),.09,1.02,1.93,shade)
        box(*point(16.29,6,.16),.06,.84,1.75,steel)
        # Exposed dogs, sill, cable and a small bulkhead lamp.
        for h in (.44,1.45):
            box(*point(16.36,6.41,h),.11,.19,.12,ash)
        box(*point(16.37,5.78,1),.11,.31,.064,pale)
        box(*point(16.45,6),.55,1.14,.105,shade,top=ash)
        box(*point(16.37,6,2.04),.3,.56,.165,'e2d3a8',.06,steel)
        rod(point(16.28,.3,1.85),point(16.28,5.39,1.85),.046,steel,5)
        for v in (1.12,4.45):
            box(*point(16.28,v,1.74),.16,.068,.22,ash)
        # The pale kick plate carries drain slots just below the rails.
        for v in (1.8,3.32,4.86,6.36):
            box(*point(lip+.009,v,-.21),.029,.32,.083,deck)
        circle(lip-2.1,y+side*3.5,z+.012,1.34,.044,'c59d78')

    # The shared diaphragm bridges the step between the two lips.
    # Pitch the three cheeks down from the flight deck soffit.
    for v,end in [(-7.81,x+1.6),(0,x+1.6),(7.81,x+.82)]:
        def cheek(d):
            return [(u,y+v+d,z+h) for u,h in
                    [(15,-.44),(15,2.3),(17,2.3),(end,1.09),(end,-.44)]]
        loft([cheek(-.19),cheek(.19)],ash)
        rod((17,y+v,z+2.3),(end,y+v,z+1.09),.085,pale,4)


def draw(H,L,flight):
    base.limits,base.mounts,base.pivots=[],[],[]
    base.smooth=set()
    def train():
        base.limits.append(len(base.v))
    def elevate(pivot):
        train()
        base.pivots.append(pivot)
    base.train,base.elevate=train,elevate

    def occupy(artist,x,y,z,dx,dy,delay,yaw,pitch):
        keys=[(0,0,0),(delay,0,0),(delay+2.75,yaw,pitch),
              (delay+4,yaw,pitch),(delay+7,-yaw*.8,7),
              (delay+8,-yaw*.8,7),(12,0,0)]
        if artist is shtorm:
            # Hold the centreline pair high through the turn. The beam
            # pair dips while facing outboard, then swings back.
            if dx:
                keys.insert(4,(delay+5,yaw,7))
            else:
                keys.insert(4,(delay+6.25,-yaw*.8,pitch))
        place(base,artist,x,y,z,dx,dy,keys)

    for y,r in [(110,2.86),(94,3.68)]:
        post(0,y,H-.08,r,.28,steel,20)
        circle(0,y,H+.212,r-.23,.078,'e3cd9c')
    # Put the fixed gallery and stern plinth before the paint boundary
    # so deck wear stays visible beside the moving fittings.
    x=max(18,max(flight(v/L,1) for v in range(-63,-54))+3.45)
    gallery(1,x,-59,H-2.5,4,4.25,launcher=True)
    post(9,-122,H-.1,2.92,1.24,steel,16,.89)
    post(9,-122,H+1.14,2.83,.21,shade,16)
    circle(9,-122,H+1.36,2.55,.09,'e3cd9c')

    # Include the entire fixed quarter in the hull wear pass.
    quarter_x=max(flight((-86+i*.5)/L,1) for i in range(-9,24))+2.25
    quarter_gallery(quarter_x,-82.5,H-3.75)

    occupy(ak726,0,110,H+.2,0,1,.5,21,14)
    occupy(shtorm,0,94,H+.2,0,1,1.75,-15,18)
    occupy(shtorm,x,-59,H-2.5,1,0,.875,16,16)
    occupy(ak726,9,-122,H+1.35,0,-1,2,-22,12)

    for s in sides:
        for y in (74,-86):
            x=max(s*flight((y+i*.5)/L,s) for i in range(-9,24))+2.25
            z=H-3.75
            if s<0 or y>0:
                gallery(s,x,y+3.5,z,8,2.1)
            lag=(1 if s>0 else .25)+(.75 if y<0 else 0)
            for i in (0,1):
                # On the quarter the rear housing sits farther outboard.
                dx=(.35-.78*i) if y<0 else 0
                occupy(CloseIn,s*(x+dx),y+i*7,z,s,0,lag+.25*i,
                       s*(24 if y>0 else -24),18+i*2)
    smooth.extend(sorted(base.smooth))
    return base.limits,base.mounts
