"""1980s Nimitz. Parked air group during transit."""
from slip import *


def markings(H,L,flight):
    # Work from deck centre lines. Leave lift outlines to the gallery builder.
    z=H+.084
    def track(x,y,a,b,w,color,h=0):
        stripe(x,y,z+h,a,b,w,color)
    # Arresting area and interrupted deck-edge foul lines.
    def line(y):
        return -(y+L-7)*.141
    track(0,-159,line(43),43,1.07,ink)
    for y in range(-159,43,7):
        track(line(y),y,line(y+5),y+5,.55,'e6b84d',.015)
    for s in sides:
        y0=-118 if s<0 else -159
        track(line(y0)+13*s,y0,line(47)+13*s,47,.54,white)
        for y in range(y0,44,5):
            x=line(y)+12.48*s
            track(x,y,x-.423,y+3,.34,'d66f45',.01)
    for y in (-112,-100,-88,-76):
        x=line(y)
        for s in sides:
            box(x+s*12.6,y+s*1.77,z,1.08,1.62,.13,shade,.23,black)
        rod((x-12.6,y-1.77,z+.11),(x+12.6,y+1.77,z+.11),.078,ink,5)
    # Four recessed shuttle tracks, flanking alignment marks and closed deflectors.
    for x,y,a,b in [(-9.6,52,-11.1,160),(10.3,50,8.5,158),
                    (-14.3,-56,-25.8,44),(-20,-57,-31.4,43)]:
        track(x,y,a,b,.9,black)
        track(x,y,a,b,.24,ash,.024)
        for s in sides:
            track(x+5*s,y,x+1.2*s,y,.26,pale)
            track(x+4*s,y+2,x+4*s,y+5,.16,white)
        for k in range(6):
            u=x+(k-2.5)*1.51
            track(u,y-10,u,y-6,1.5,'27323b')
            track(u,y-9.82,u,y-6.18,1.35,'515963',.02)
    # Slightly different anti-skid tones by panel. Worn rubber around touchdown.
    for y in range(-155,154,6):
        w=flight(y/L,-1)
        e=flight(y/L,1)
        for x in range(-39,33,5):
            if x<w+2 or x>e-2 or random.random()<.18:continue
            stripe(x,y,H+.025,x+.23,y,.22,'65727a')
    for i in range(218):
        y=random.uniform(-118,-43)
        x=random.gauss(line(y)+random.choice([-2.7,2.7]),1.34)
        stripe(x,y,H+.041,x-.76,y+random.uniform(2,7),
               random.uniform(.14,.52),random.choice(['2f3941','303d45','434c55']))
    # White, clipped-corner 68 with a short black painted drop shadow.
    for x,n in [(-4,6),(4,8)]:
        y=142
        points=[(-2.57,0),(-2.57,5.2),(-1.47,6.3),(1.47,6.3),(2.57,5.2),
                (2.57,0),(2.57,-5.2),(1.47,-6.3),(-1.47,-6.3),(-2.57,-5.2),(-2.57,0),(2.57,0)]
        for i,((u,v),(a,b)) in enumerate(zip(points,points[1:])):
            if n==6 and i==4:continue
            for off,col,height in [(.27,black,.004),(0,white,.026)]:
                d=V((a-u,b-v)).normalized()*.30
                track(x+u+off-d.x,y+v-off-d.y,x+a+off+d.x,y+b-off+d.y,1.14,col,height)


# Model, starboard offset, forward offset, heading and side number.
spots=[
    ('F14',18,-121,248,101),('F14',20,-106,252,104),('F14',21,-91,253,110),
    ('A6',23,-78,270,502),('E2',11.8,-65,-7,601),('A6',23,-65,-16,505),
    ('A6',21,3,250,507),('F14',20,19,249,205),('F14',19,35,248,207),
    ('F14',-9,119,187,210),('F14',5,119,187,212),
    ('A6',-32,-52,7,510),('F14',-33,-30,8,113),
    ('A6',-35,-9,14,513),('A6',-39,9,2,515),
    ('A6',20,60,266,504),('A6',20,72,262,503),
    ('F14',-10,95,193,213),('F14',5,96,187,215),
    ('A6',12,-137,212,511)
]


def air_group(H,tractor):
    from cvn68_wing import park
    from mathutils.bvhtree import BVHTree
    # Exclude the slab and paint below the wheels. Check every plane
    # against the island, gallery fittings and its neighbours.
    fixtures=[face for face in base.f if any(base.v[j][2]>H+.3 for j in face)]
    planes=[(BVHTree.FromPolygons(base.v,fixtures),'island or deck fitting')]
    for kind,x,y,angle,num in spots:
        start=len(base.f)
        park(kind,x,y,H+.01,angle,num)
        tree=BVHTree.FromPolygons(base.v,base.f[start:])
        for other,no in planes:
            assert not other.overlap(tree),('parked aircraft overlap',num,no)
        planes.append((tree,num))
    for x,y in [(16,-40),(16,-35),(14,-29),(11,-29),(10,1),(14,46)]:
        start=len(base.f)
        tractor(x,y)
        tree=BVHTree.FromPolygons(base.v,base.f[start:])
        for other,no in planes:
            assert not other.overlap(tree),('tractor overlap',x,y,no)
        planes.append((tree,(x,y)))
