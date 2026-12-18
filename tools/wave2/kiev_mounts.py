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


def gallery(s,x,y,z,r,reach):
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
    for a,d in zip(edge,edge[1:]):
        rail(point(*a),point(*d),.65)
    for v in (-r+.7,r-.7):
        box(*point(-1.15,v),.78,.88,1,ash,.06,pale)
        box(*point(-.75,v,.17),.042,.67,.69,shade)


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
        place(base,artist,x,y,z,dx,dy,keys)

    for y,r in [(110,2.86),(94,3.68)]:
        post(0,y,H-.08,r,.28,steel,20)
        circle(0,y,H+.212,r-.23,.078,'e3cd9c')
    occupy(ak726,0,110,H+.2,0,1,.5,21,14)
    occupy(shtorm,0,94,H+.2,0,1,1.75,-15,18)
    x=max(18,max(flight(v/L,1) for v in range(-63,-54))+3.45)
    gallery(1,x,-59,H-2.5,4,4.25)
    occupy(shtorm,x,-59,H-2.5,1,0,.875,16,16)
    post(9,-122,H-.1,2.92,1.24,steel,16,.89)
    post(9,-122,H+1.14,2.83,.21,shade,16)
    circle(9,-122,H+1.36,2.55,.09,'e3cd9c')
    occupy(ak726,9,-122,H+1.35,0,-1,2,-22,12)

    for s in sides:
        for y in (74,-86):
            x=max(s*flight((y+i*.5)/L,s) for i in range(-9,24))+2.25
            z=H-3.75
            gallery(s,x,y+3.5,z,8,2.1)
            lag=(1 if s>0 else .25)+(.75 if y<0 else 0)
            for i in (0,1):
                # On the quarter the rear housing sits farther outboard.
                dx=(.35-.78*i) if y<0 else 0
                occupy(CloseIn,s*(x+dx),y+i*7,z,s,0,lag+.25*i,
                       s*(24 if y>0 else -24),18+i*2)
    smooth.extend(sorted(base.smooth))
    return base.limits,base.mounts
