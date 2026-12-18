"""FFG-7 class. Distances above the 02 level, positive Y forward."""
from math import cos, sin, radians, tau

# The narrow scanner sits forward of the pole at the upper yard.
# Height is relative to the 02 level. Keep the stationary and rotating
# faces on the same plane without pushing either mesh through the other.
SCAN_Y = 8.65
YARD = 17.4
BEARING = YARD + .22 + 1.23


def static(b):
    z = b.Z + 5.92
    rod, post, box = b.rod, b.post, b.box

    def tower(y, height, width, depth, rake, bays):
        # Continuous legs, alternating Warren diagonals and transverse ties.
        def point(i, j, k):
            t = k / bays
            return (i * (width + (.78 - width) * t),
                    y - rake*t + j * (depth + (.72 - depth) * t), z + height*t)

        for i in b.sides:
            for j in b.sides:
                rod(point(i,j,0), point(i,j,bays), width*.086, b.steel, 5, .69)
                for k in range(bays):
                    a, c = (i,j), (j,-i)
                    rod(point(*a,k), point(*c,k), .081, b.ash, 3)
                    if k % 2:
                        a, c = c, a
                    rod(point(*a,k), point(*c,k+1), .082, b.shade, 3)
        rod((-.34,y,z), (-.34,y-rake,z+height), .155, b.shade, 4)

    tower(8, 17.4, 2.13, 1.57, 1.86, 7)
    tower(16, 9.65, 1.49, 1.32, .94, 4)

    # SPS-49 turntable and its maintenance platform.
    box(0,15.06,z+9.62,3.8,3.35,.23,b.steel,.42,b.deck)
    post(0,15.06,z+9.85,.77,.72,b.shade,8,.8)
    post(0,15.06,z+10.57,.73,.2,b.black,8)
    for s in b.sides:
        rod((s*.96,16.16,z+7.22),(s*1.64,15.06,z+9.65),.09,b.ash,4)
        for j in (-1,0,1):
            post(s*1.84,15.06+j,z+9.85,.045,.74,b.steel,3)
        rod((s*1.84,14.06,z+10.59),(s*1.84,16.06,z+10.59),.05,b.pale,3)

    # Forward extension, with a return in the guardrail at the pole.
    box(0,7.88,z+YARD,2.38,3.36,.22,b.steel,.26,b.deck)
    for side in b.sides:
        x = 1.06*side
        rod((side,7.32,z+14.22),(x,9.23,z+YARD),.085,b.shade,5)
        rod((x,9.23,z+YARD),(3.45*side,6.14,z+YARD),.062,b.steel,4)
        b.rail((x,6.59,z+YARD+.22),(x,9.23,z+YARD+.22),.83)
    b.rail((-1.06,9.23,z+YARD+.22),(1.06,9.23,z+YARD+.22),.83)

    # Each course shares its rim with the next so the entire plinth
    # survives component-based reduction, including the dark top seal.
    def rim(height,r):
        return [(r*cos(i*tau/12),SCAN_Y+r*sin(i*tau/12),z+BEARING+height)
                for i in range(12)]
    foot = rim(-1.23,.48)
    b.add(foot[::-1],b.shade)
    for height,r,color in [(-1.14,.48,b.steel),(-1.10,.34,b.shade),
                           (-.27,.25,b.ash),(-.22,.34,b.steel),
                           (-.08,.34,b.shade),(0,.30,b.black)]:
        top = rim(height,r)
        b.join(foot,top,color)
        foot = top
    b.add(foot,b.deck)

    # Note the low yard carries the existing long wire runs to the after mast.
    for y,h,d in ((7.38,5.61,4.83),(6.62,14.03,5.28),(6.14,17.4,8.22)):
        cap = d > 8
        box(0,y,z+h,2*d,1.02,.22,b.shade,top=b.deck)
        t = (h - 2.32) / 17.4
        foot = 2.13 - 1.35*t
        link = h / 17.4
        for s in b.sides:
            x = s*(2.13 - 1.35*link)
            rod((x,6.43 - 1.01*link,z+h+.1),(x,9.57 - 2.71*link,z+h+.1),.126,b.steel,4)
            rod((s*foot,9.57 - 2.71*t,z+h-2.32),(s*(d-.55),y,z+h),.11,b.steel,4)
            rod((s*foot,6.43 - 1.01*t,z+h-2.32),(s*(d*.56),y,z+h),.071,b.ash,3)
            for x in (d-.15,d*.58):
                post(s*x,y,z+h+.22,.124,.34,b.black,5)
                post(s*x,y,z+h+.56,.064,1.98 if x>d*.6 else 1.28,b.pale,4,.45)
            if cap:
                for n in range(1,9):
                    post(s*n,y-.47,z+h+.22,.044,.86,b.ash,3)
                rod((0,y-.47,z+h+1.08),(s*8,y-.47,z+h+1.08),.048,b.pale,3)
                rod((s*7.97,y+.32,z+h+.22),(s*.22,y,z+h+3.37),.037,b.deck,3)
                post(s*7.37,y+.21,z+h+.22,.138,.27,'429988' if s>0 else b.orange,5)
            elif h>10:
                rod((s*d,y,z+h+.22),(s*.85,6.14,z+17.4),.04,b.deck,3)

    # Signal halyards, cable fairleads and small boxes on the lower yard.
    for s in b.sides:
        for i in range(3):
            rod((s*(5.65+.67*i),6.14,z+17.4),
                (s*(3.18+.52*i),7.38,z+5.8),.027,b.deck,3)
        box(s*2.06,7.38,z+5.83,.68,.91,.88,b.deck,.09,b.steel)
        post(s*2.06,7.38,z+6.71,.24,.43,b.shade,6)
        post(s*2.06,7.38,z+7.14,.26,.12,b.pale,6)
    box(0,6.14,z+17.33,2.68,2.36,.32,b.steel,.32,b.deck)
    post(0,6.14,z+17.65,.39,7.85,b.steel,6,.32)
    for h,d in ((18.53,1.91),(21.14,1.41),(23.52,1.08),(25.33,.94)):
        post(0,6.14,z+h,.39,.23,b.black,6)
        box(0,6.14,z+h,2*d,.21,.13,b.shade)
        for s in b.sides:
            post(s*d,6.14,z+h+.12,.068,.64,b.ash,3)
    post(0,6.14,z+25.56,.145,.25,b.white,5)

    # Open tripod under the after director, facing the uptake.
    for side in b.sides:
        foot = (1.35*side,-6.42,z)
        rod(foot,(.68*side,-5.68,z+4.76),.105,b.steel,5)
        rod(foot,(0,-5.4,z+2.43),.075,b.shade,4)
        rod((0,-5.4,z+2.43),(.86*side,-5.89,z+3.64),.067,b.steel,4)
    rod((0,-4.1,z),(0,-5.1,z+4.75),.105,b.steel,5)
    box(0,-5.4,z+4.73,3.31,2.47,.2,b.steel,.42,b.deck)
    for x in b.sides:
        rod((0,-5.4,z+3.44),(x*1.47,-5.4,z+4.73),.08,b.shade)
    post(0,-6.1,z+4.93,.43,.51,b.steel,10)
    rod((0,-5.91,z+5.65),(0,-6.82,z+6.12),.4,b.pale,14,2.47)
    rod((0,-6.82,z+6.12),(0,-6.87,z+6.15),.95,b.shade,14)


def moving(b, add):
    z = b.Z + 5.92

    def frame(y,h,angle):
        u, v = cos(radians(angle)), sin(radians(angle))
        def point(x,d,t):
            return (x*u-d*v,y+x*v+d*u,z+h+t)
        return point

    def air_search():
        p = frame(15.06,10.77,-35)
        def tube(a,c,r=.057,color=b.black,n=3):
            b.rod(p(*a),p(*c),r,color,n)

        # Parabolic vertical section. Long chords run through all ribs.
        tube((0,0,0),(0,0,1.13),.54,b.deck,8)
        tube((-1.24,0,.83),(1.24,0,.83),.29,b.black,5)
        rows = ((.14,1.22,3.21),(-.39,1.87,3.69),(-.62,2.66,3.76),
                (-.57,3.39,3.61),(-.28,4.02,3.25))
        for d,t,w in rows:
            tube((-w,d,t),(w,d,t),.076,b.black,4)
        for i in range(-7,8):
            rib = [(i*w/7,d,t) for d,t,w in rows]
            for a,c in zip(rib,rib[1:]):
                tube(a,c,.087 if abs(i)==7 else .059,b.deck if i%2 else b.black)
        for s in b.sides:
            # Rear truss and cantilevered feed horn.
            hub = (s*.73,0,.82)
            spine = (s*1.42,-1.26,2.5)
            for end in (hub,(s*3.25,-.28,4.02),(0,-.28,4.02),
                        (s*3.21,.14,1.22),(0,.14,1.22)):
                tube(spine,end,.08,b.black,4)
            tube(hub,(s*3.21,.14,1.22),.095,b.deck,4)
            tube(hub,(0,2.18,1.26),.097,b.black,4)
            tube((s*2.25,.14,1.22),(0,2.18,1.26),.056,b.deck)
        tube((-1.42,-1.26,2.5),(1.42,-1.26,2.5),.078)
        tube((0,2.18,1.26),(0,1.86,1.72),.204,b.shade,5)
        tube((-.49,1.86,1.72),(.49,1.86,1.72),.19,b.black,4)

    def surface_search():
        p = frame(SCAN_Y,BEARING,-47)
        b.rod(p(0,0,0),p(0,0,.09),.28,b.deck,12)
        b.rod(p(0,0,.09),p(0,0,.39),.215,b.steel,10,.79)

        # Slim horizontal housing with clipped edges, recessed face,
        # dark end covers and open braces under its back.
        def section(x,scale=1):
            return [p(x,d*scale,.49+h*scale) for d,h in
                    ((-.13,-.072),(-.078,-.122),(.113,-.122),(.15,-.09),
                     (.15,.09),(.113,.122),(-.078,.122),(-.13,.072))]
        b.join(section(-1.8),section(1.8),
               [b.deck,b.shade,b.deck,b.steel,b.black,b.ash,b.steel,b.shade])
        for side in b.sides:
            end = section(1.8*side)
            cap = section(1.86*side,.84)
            b.join(end[::side],cap[::side],b.shade)
            b.add(cap[::side],b.ash)
            b.rod(p(0,-.06,.16),p(1.38*side,-.06,.405),.039,b.shade,4)
            b.rod(p(.77*side,-.06,.295),p(.77*side,-.06,.41),.032,b.steel,4)

    add(0,15.06,z+10.77,-1,air_search)
    add(0,SCAN_Y,z+BEARING,-2,surface_search)
