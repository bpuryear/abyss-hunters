"""Nimitz deck-edge lifts, hangar openings, sponson structure and raft racks."""
from slip import *


def draw(H,L,B,flight):
    # Coordinates in each section are measured outboard from the centreline.
    def face(x,y,z,w,h,c):
        add([(s*x,y+i*w,z+j*h) for i,j in [(-.5,0),(.5,0),(.5,1),(-.5,1)]][::s],c)

    def lift(n,y):
        # A shallow well behind the guide columns, with the hangar in shadow.
        box(s*19,y,5.7,6.6,23.6,12.7,shade)
        face(22.34,y,9,22,8.7,'0c171e')
        face(22.38,y,9.02,21.9,1.2,'29343b')
        for i in range(-3,4):
            face(22.41,y+3*i,10.23,.25,6.4,'1a2731')
            face(22.43,y+3*i,15.95,1.34,.14,'a98e63')
        for i in [-6,1,7]:
            face(22.42,y+i,9.27,2.61,.67,'67563f')
            face(22.45,y+i,9.72,1.8,.14,'c19550')
        box(s*23.3,y,8.42,2.4,22.7,.59,steel,top=deck)
        face(22.35,y,6.2,22,.26,deck)
        for j in sides:
            a=y+j*11.22
            box(s*23.2,a,6,2.4,1.44,12.4,shade,.19)
            face(24.43,a,6.28,.78,11.5,ink)
            face(24.46,a,6.31,.29,11.5,pale)
            rod((s*24,a,10),(s*31.7,a,H-1.34),.27,deck,4)
            rod((s*24,a,15),(s*28.9,a,H-1.34),.17,steel,4)
            box(s*24.4,y+j*9.6,8.97,.17,2,.94,ash)
        # Clipped outer corners and recessed framing on the underside.
        x0=21.4 if s<0 else 19.4
        edge=[(x0,-11.5),(33,-11.5),(35,-9.5),(35,9.5),(33,11.5),(x0,11.5)]
        def platform(z):
            return [(s*x,y+t,z) for x,t in edge][::s]
        low,high=platform(H-1.65),platform(H+.052)
        join(low,high,steel)
        add(low[::-1],deck)
        add(high,'414d59')
        for k in range(-9,10,3):
            box(s*28,y+k,H-1.94,12.7,.22,.35,shade)
        face(35.04,y,H-1.44,18.9,1.18,shade)
        for k in range(-9,10,2):
            face(35.08,y+k,H-1.51,.17,1.42,ash)
        for k in (-7,0,7):
            face(35.11,y+k,H-.91,.38,.4,'d9ae55')
        for (x,a),(u,b) in zip(edge,edge[1:]+edge[:1]):
            stripe(s*x,y+a,H+.071,s*u,y+b,.16,'202a32')
        stripe(s*34.34,y-9.75,H+.089,s*34.34,y+9.75,.23,white)
        # Alternating red and white foul line and a worn lift number.
        for i in range(23):
            stripe(s*(x0+.49),y+i-11.5,H+.09,s*(x0+.49),y+i-10.5,.26,white if i%2 else orange)
        for j in sides:
            for i in range(12):
                a=x0+(32.9-x0)*i/12
                stripe(s*a,y+11*j,H+.09,s*(a+(32.9-x0)/12),y+11*j,.26,orange if i%2 else white)
        for k in ('bc','abdeg','abcdg','bcfg')[n-1]:
            a,b,u,v=dict(a=(-1,2,1,2),b=(1,2,1,0),c=(1,0,1,-2),d=(-1,-2,1,-2),
                         e=(-1,0,-1,-2),f=(-1,2,-1,0),g=(-1,0,1,0))[k]
            stripe(s*32+.54*a,y+.54*b,H+.103,s*32+.54*u,y+.54*v,.28,'c6cbc5')
        for x in range(23,34,3):
            for k in range(-9,10,3):
                add(ring(s*x,y+k,H+.081,.21,.21),'202d34')

    def edge(y):
        return s*flight(y/L,s)

    def walk(a,b):
        # Narrow gutter outside the flight deck, with splinter plating below.
        def section(y):
            x=edge(y)
            return [(s*(x+dx),y,H-z) for dx,z in
                    [(-.23,2.12),(1,2.12),(1,.7),(.86,.7),(.86,1.64),(-.23,1.64)]]
        p,q=section(a),section(b)
        for i,c in enumerate([deck,shade,steel,pale,deck,shade]):
            add([p[i-1],q[i-1],q[i],p[i]][::s],c)
        for i in range(ceil((b-a)/4)):
            y=a+(i+.5)*(b-a)/ceil((b-a)/4)
            add([(s*(edge(y+d)+1.04),y+d,H-z) for d,z in
                 [(-.09,2.12),(.09,2.12),(.09,.7),(-.09,.7)]][::s],ash)

    def rafts(a,count):
        # Cylindrical rescue canisters in paired tiers. The retaining bands
        # are visible on the exposed half of each canister.
        def at(y,x,z):
            return (s*(edge(y)+x),y,H-z)
        b=a+count*1.93
        for h in [.94,1.71]:
            rod(at(a,1.31,h+.39),at(b,1.31,h+.39),.116,deck,4)
            for k in range(count):
                y=a+(k+.5)*1.93
                rod(at(y-.875,1.34,h),at(y+.875,1.34,h),.37,'cdd2c9',6)
                for t in [-.54,.54]:
                    add([at(y+t+v,1.69,h-z) for v,z in
                         [(-.062,-.27),(.062,-.27),(.062,.27),(-.062,.27)]][::s],shade)
        for k in range(0,count+1,2):
            y=a+k*1.93
            rod(at(y,.9,2.04),at(y,1.6,2.14),.1,steel,4)
            face(edge(y)+1.74,y,H-2.14,.28,1.57,gold if k%6==0 else shade)

    def wing(a,b,recess):
        # The cantilever rises from a chine low on the hull to the deck lip.
        def section(y):
            x=edge(y)-.56
            step=[]
            if recess:
                step=[(20.8+(x-20.8)*.34,9),(23,9),(23,12),(20.8+(x-20.8)*.643,12)]
            return [(s*u,y,z) for u,z in [(16,5.6),(20.8,5.6),*step,(x,15.55),(x,H-1.36),(16,H-1.36)]]
        p,q=section(a),section(b)
        for i,c in enumerate([deck,deck]+(['596e7b',deck,ink,black] if recess else [])+['596e7b',shade,deck]):
            add([p[i-1],q[i-1],q[i],p[i]][::s],c)
        add(p[::s],shade)
        add(q[::-s],shade)
        if recess:
            def lip(y,z):
                return (s*(20.8+(edge(y)-21.36)*.34),y,z)
            for z in [9.45,9.94]:
                rod(lip(a,z),lip(b,z),.05,pale,4)
            for i in range(7):
                y=a+(i+.5)*(b-a)/7
                face(abs(lip(y,9)[0]),y,8.96,.13,1.04,ash)
                face(23.06,y,11.38,1,.16,'af9160')
                if i%3==1:
                    box(s*24,y,9,1.4,1.86,1.16,shade,top=steel)
                    face(24.72,y,9.54,.56,.36,gold)
        for i in range(ceil((b-a)/5.5)):
            y=a+(i+.5)*(b-a)/ceil((b-a)/5.5)
            x=edge(y)-.56
            if not recess:
                rod((s*20.84,y,5.66),(s*x,y,15.65),.14,steel,4)
            if i%4!=2:
                for j in [-1,1]:
                    t=y+j*.84
                    add([(s*(edge(t+dy)-.48),t+dy,z) for dy,z in
                         [(-.66,16.1),(.66,16.1),(.66,16.8),(-.66,16.8)]][::s],black)

    # Split at the plan's knuckles to keep rails and vent strips against the edge.
    stations=[u*L for u in (-.956,-.88,-.82,-.76,-.73,-.46,-.395,-.28,-.21,.23,.31,.36,.41,.48,.55,.57,.94)]
    for s in sides:
        lifts=[(4,-108)] if s<0 else [(3,-80),(2,21),(1,60)]
        for n,y in lifts:
            lift(n,y)
        bays=[(-58,-48),(-27,-14),(7,24)] if s<0 else [(-63,-51),(-7,5),(38.5,47)]
        racks=[(-142,9),(-95,8),(-79,4),(-49,7),(-31,8),(-12,4),(0,7),(15,8),(31,6),(54,7),(102,6),(117,8)] if s<0 else [(-151,8),(-110,8),(-68,6),(-51,9),(-30,10),(-9,8),(33,6),(73,9),(115,8)]
        for a,count in racks:
            rafts(a,count)
        cuts=sorted(stations+[y for bay in bays for y in bay])
        start=-157
        for end in [y-11.5 for _,y in lifts]+[155]:
            knots=[start]+[y for y in cuts if start<y<end]+[end]
            for a,b in zip(knots,knots[1:]):
                walk(a,b)
                if min(edge(a),edge(b))>22.5:
                    wing(a,b,any(u<=a and b<=v for u,v in bays))
            start=end+23
