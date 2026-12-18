"""Project 1134A, B-187. Empty as in AdmiralYumashev1985.jpg.
Exterior details estimated from missilery.info/files/m/shtorm/minsk.jpg.
"""
from math import cos, sin, tau


def drum(b, rings, paint):
    # Share the side vertices across neighbouring faces. The caps stay
    # flat, with a thin band of grime baked into the rim at each end.
    n = len(rings[0])
    start = len(b.v)
    b.v.extend(rings[0])
    b.v.extend(rings[1])
    rgb = [v/255 for v in bytes.fromhex(paint)]
    def face(indices, values):
        b.f.append(tuple(start+i for i in indices))
        for value in values:
            b.colors.extend([c*value for c in rgb]+[1.])
    face(range(n-1,-1,-1), [.84]*n)
    face(range(n,2*n), [.93]*n)
    for i in range(n):
        j = (i+1)%n
        b.smooth.add(len(b.f))
        v = 1-.054*cos(i*tau*3/n)**6
        w = 1-.054*cos(j*tau*3/n)**6
        face((i,j,n+j,n+i), (.94*v,.94*w,w,v))


def draw(b):
    light, grey, steel = 'c9d1cf', 'a4b3b8', '85969e'
    dark, seam, red = '596a72', '303f47', '885047'
    sides = (-1, 1)
    y, z = .82, 3.68

    # Deck sockets and separate paired covers beneath the guides.
    b.post(0, 0, 0, .934, .13, red, 20)
    b.post(0, 0, .12, .891, .097, steel, 20)
    b.post(0, 0, .21, .79, .117, seam, 20)
    for s in sides:
        x = s*1.82
        b.box(x, 0, .002, 1.19, 1.49, .129, dark, .13)
        for k in sides:
            b.box(x, k*.363, .121, 1.143, .701, .106, steel, .074, grey)
            for i in sides:
                b.box(x+i*.39, k*.714, .146, .171, .089, .139, steel, top='adb5b2')

    b.train()
    b.post(0, 0, .317, .841, .093, grey, 20)
    drum(b, [[(r*cos(i*tau/20), r*sin(i*tau/20), h) for i in range(20)]
             for h,r in ((.405,.813),(2.193,.7024))], grey)
    b.post(0, 0, .768, .804, .045, steel, 20)
    b.post(0, 0, 2.18, .745, .15, steel, 20)
    b.post(0, 0, 2.319, .782, .148, grey, 20, 1.11)
    for i in range(5):
        h = .58+i*.326
        for s in sides:
            b.box(s*.149, -.875+.062*h, h, .036, .165, .042, steel)
        b.box(0, -.95+.062*h, h, .334, .04, .046, light)

    # Rolled corners with a dark inset seam. The pedestal hatch follows
    # the taper of the drum, the cabinet doors stand vertical.
    def door(side, x, p, h, length, height, slope=0):
        radius = min(.14, height*.29)
        def rim(depth, inset):
            points = []
            for i, (u,v) in enumerate(((1,1),(-1,1),(-1,-1),(1,-1))):
                for j in range(3):
                    a = (2*i+j)*tau/8
                    along = u*(length/2-radius)+(radius-inset)*cos(a)
                    up = v*(height/2-radius)+(radius-inset)*sin(a)
                    points.append((side*(x+depth-slope*up), p+along, h+up))
            return points[::side]
        b.loft([rim(-.05 if slope else -.008, 0), rim(.031, .026)], dark, grey)

    door(1, .749, 0, 1.423, .453, .988, .062)
    for h in (1.12, 1.63):
        b.box(.773-.062*(h-1.42), -.206, h, .061, .081, .124, steel)
    b.box(.79, .161, 1.358, .038, .051, .137, dark)

    # The shadow in the bow view rises from the collar to the axle.
    # Round the lower cheek into the nose, leaving a narrow projecting rib.
    sections = [(2.419, 1.45, -2.416, .371), (2.575, 1.595, -2.548, .787),
                (2.771, 1.595, -2.548, 1.109), (3.023, 1.595, -2.548, 1.327),
                (3.268, 1.595, -2.548, 1.434), (3.46, 1.595, -2.548, 1.454),
                (3.549, 1.499, -2.504, 1.413)]
    b.loft([b.ring(0, (rear+front)/2, h, w, front-rear, .119)
            for h,w,rear,front in sections], grey, light)
    b.loft([[(x, front+offset, h-.057) for x,offset in
              ((.076,-.21),(.076,.038),(-.076,.038),(-.076,-.21))]
            for h,_,_,front in sections[:5]], steel)
    drum(b, [[(x, y+.668*cos(i*tau/20), z+.668*sin(i*tau/20))
              for i in range(20)] for x in (-.78,.78)], grey)
    # Worn lip and narrow oil trails at the pivot housing.
    for s in sides:
        b.rod((s*.64, 1.44, 3.37), (s*.64, 1.468, 3.42), .049, dark, 6)
        b.add([(s*x, a, h) for x,a,h in [
            (.59,1.421,3.22),(.647,1.437,3.26),(.631,1.339,3.02)]][::s], '888780')
    b.box(0, -.961, 3.528, 1.546, 3.101, .079, steel, .081, light)
    b.rod((0, -2.53, 3.053), (0, -2.582, 3.053), .383, steel, 16)
    b.rod((0, -2.58, 3.053), (0, -2.603, 3.053), .35, grey, 16)
    b.rod((-.66, -2.362, 4.116), (.66, -2.362, 4.116), .025, light, 5)
    for s in sides:
        for j in range(4):
            b.post(s*.66, -2.362+j*.818, 3.589, .024, .538, steel, 5)
        b.rod((s*.66, -2.362, 4.116), (s*.66, .123, 4.116), .026, light, 5)
        for p,h,length,height in [(-2.111, 2.886, .564, .441),
                                  (-1.277, 3.021, 1.033, .766),
                                  (-.286, 3.034, .881, .726)]:
            door(s, .798, p, h, length, height)
            for k in sides:
                b.box(s*.836, p+k*(length/2-.081), h+.034, .043, .062, .119, steel)
        b.box(s*.861, -.286, 2.98, .082, .264, .041, light)
        b.loft([[(s*x, .478+r*cos(i*tau/12), 2.993+s*r*sin(i*tau/12))
                 for i in range(12)] for x,r in ((.789,.246),(.83,.218))], steel, grey)
        b.rod((s*.755, y, z), (s*.871, y, z), .497, steel, 16)
        b.rod((s*.865, y, z), (s*.937, y, z), .406, dark, 16)

    b.elevate((0, y, z))
    for s in sides:
        x = s*1.82
        b.rod((s*.924, y, z), (s*1.676, y, z), .303, grey, 16)
        b.rod((s*1.414, y, z), (s*1.651, y, z), .339, steel, 16)
        # Solid back with a sloping head, open dark track and twin lips below.
        profile = [(-3.19, -.217), (2.761, -.217), (2.761, .242),
                   (2.682, .341), (.06, .341), (-2.98, .061), (-3.19, .015)]
        b.loft([[(x+i*.264, y+p, z+h) for p,h in profile] for i in sides], grey)
        b.box(x, y-.214, z-.316, .494, 5.894, .104, seam)
        for k in sides:
            b.box(x+k*.211, y-.214, z-.354, .092, 5.873, .081, steel)
            b.box(x+k*.264, y-.213, z-.189, .031, 5.88, .048, light)
        b.rod((x+s*.249, y, z+.142), (x+s*.319, y, z+.142), .242, steel, 14)
        b.rod((x+s*.315, y, z+.142), (x+s*.351, y, z+.142), .211, light, 14)
        # Rounded fairing peeking over the tapered rear of each beam.
        b.loft([[(x+k*.221, y-1.643+.363*cos(i*tau/20), z+.093+.281*sin(i*tau/20))
                 for i in range(11)] for k in sides], grey, light)
        for p in (-1.47, 1.452):
            b.box(x+s*.283, y+p, z+.009, .072, .274, .223, steel)
            for k in sides:
                b.box(x+s*.322, y+p+k*.074, z+.022, .057, .046, .218, light)
        # Short, separate shoes under the runner and stepped keeper plates.
        for p,length in [(-2.586,.53), (-1.961,.47), (-.986,.54),
                         (-.284,.57), (.542,.66), (2.171,.72)]:
            b.box(x+s*.265, y+p, z-.129, .034, length, .091, dark)
            b.box(x+s*.296, y+p, z-.068, .045, length+.046, .049, 'a9b3af', top=light)
            b.box(x, y+p, z-.418, .618, length-.098, .105, seam)
