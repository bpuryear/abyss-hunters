"""Kiev 051. Estimated sponsons and independent 12-second readiness sweeps."""
from slip import *
from batteries.rig import place
import ak726, shtorm


class CloseIn:
    """Small-scale AK-630 with the rounded cheeks split at the jacket."""
    @staticmethod
    def draw(b):
        def course(z,r):
            return [(r*cos(i*tau/12),r*sin(i*tau/12),z) for i in range(12)]
        loft([course(0,1.17),course(.09,1.17),course(.68,.83)],steel)
        post(0,0,.68,.9,.11,deck,12)
        for i in range(6):
            a=i*tau/6
            rod((1.13*cos(a),1.13*sin(a),.08),(.82*cos(a),.82*sin(a),.68),.051,pale,3)
        b.train()
        # Open notch through the forward shoulder. The aft ridge closes above it.
        rows=[]
        for z,r,h in [(.78,.84,0),(.92,.84,0),(1.18,.76,.14),
                      (1.31,.54,.21),(1.34,.36,.23)]:
            rim=[(.14,r,h),(.33,.89*r,h),(.78*r,.58*r,0),
                 (r,0,0),(.8*r,-.6*r,0),(.35*r,-.94*r,h*.72)]
            rows.append([(x,y,z+u) for x,y,u in [(-x,y,u) for x,y,u in rim]+rim[::-1]])
        add(rows[0][::-1],shade)
        for j,(a,d) in enumerate(zip(rows,rows[1:])):
            for i in range(1,len(a)):
                b.smooth.add(len(b.f))
                add([a[i-1],a[i],d[i],d[i-1]],steel if not j else ash)
        add(rows[-1],pale)
        box(0,.475,.83,.284,.53,.525,black)
        b.elevate((0,.48,1.16))
        for a,d,r,c,t in [(.49,.98,.132,deck,.94),(.97,1.19,.122,steel,.78),
                          (1.18,2.38,.092,black,.87),(2.37,2.55,.098,shade,1),
                          (2.55,2.66,.084,steel,1)]:
            rod((0,a,1.16),(0,d,1.16),r,c,8,t)
        # Six dark apertures in the face of the water jacket.
        for j in range(6):
            a=j*tau/6
            add([(.055*cos(a)+.02*cos(i*tau/6),2.662,
                  1.16+.055*sin(a)+.02*sin(i*tau/6)) for i in reversed(range(6))],ink)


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
                occupy(CloseIn,s*x,y+i*7,z,s,0,lag+.25*i,
                       s*(24 if y>0 else -24),18+i*2)
    smooth.extend(sorted(base.smooth))
    return base.limits,base.mounts
