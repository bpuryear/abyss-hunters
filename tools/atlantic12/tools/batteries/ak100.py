"""Local-space AK-100 miniature for the Project 1155 forecastle."""
from math import cos, sin, tau


def draw(b):
    hull, shoulder, crown = '909fa9', 'a2b0b9', 'b7c2c7'
    trim, seam, dark = 'c3cbca', '586976', '293641'
    box, rod = b.box, b.rod

    def vertical(profile, n, colors):
        rings = [[(r*cos(i*tau/n), r*sin(i*tau/n), z) for i in range(n)]
                 for z, r in profile]
        b.loft(rings, colors, rounded=True)

    # The red foot is nearly lost against the anti-slip deck paint.
    # Keep the gray cylindrical seat and the narrow shadow below the rim.
    vertical([(0, 2.82), (.15, 2.82), (.19, 2.77), (.64, 2.77),
              (.68, 2.72), (.69, 2.22), (.80, 2.22)], 32,
             ['743e33', seam, '73858f', '8697a1', '536571', dark])
    b.train()
    rotating=len(b.vs)

    # Rounded stern, broad flats for the doors and a raked, split brow.
    # Each section terminates at the two lips of the central opening.
    def outline(z, w, nose, rear):
        half = [(.39, nose), (.49*w, nose-.07), (.78*w, nose-.53),
                (.95*w, nose-1.13), (w, .56), (w, -.92*rear),
                (.95*w, -1.37*rear), (.81*w, -1.8*rear),
                (.57*w, -2.12*rear), (.29*w, -2.3*rear)]
        return ([(-x, y, z) for x, y in half] + [(0, -2.36*rear, z)]
                + [(x, y, z) for x, y in reversed(half)])

    sections = [(.41, 2.14, 2.42, .98), (.49, 2.22, 2.5, 1),
                (.56, 2.22, 2.5, 1), (.98, 2.18, 2.48, 1),
                (2.22, 2.13, 2.39, .98), (2.7, 2.02, 2.16, .94),
                (2.75, 2.02, 2.13, .94), (3.03, 1.9, 1.84, .89),
                (3.23, 1.67, 1.42, .79), (3.34, 1.36, .98, .66)]
    rings = [outline(*row) for row in sections]
    b.face(rings[0][::-1], seam)
    for k, (lower, upper, color) in enumerate(zip(rings, rings[1:],
            [seam, shoulder, hull, hull, shoulder, seam, shoulder, crown, crown])):
        for i in range(0 if k < 3 else 1, len(lower)):
            b.curved([lower[i-1], lower[i], upper[i], upper[i-1]], color)

    # Carry the slot over the roof, ending in a half-round cutout.
    rim = [(y, z) for z, w, y, rear in sections[3:]] + [(.22, 3.34)]
    arc = [(.39*cos(i*tau/12), .22-.39*sin(i*tau/12), 3.34) for i in range(7)]
    b.face(rings[-1] + arc, crown)

    # Recessed articulated-looking cover inside the cheeks.
    def inset(y, z):
        return .22+(y-.22)*.89, 1.97+(z-1.97)*.88

    for i, (a, d) in enumerate(zip(rim, rim[1:])):
        for s in (-1, 1):
            x = s*.39
            b.face([(x, *a), (x, *d), (x, *inset(*d)), (x, *inset(*a))][::-s], seam)
        p, q = inset(*a), inset(*d)
        b.face([(.39, *p), (-.39, *p), (-.39, *q), (.39, *q)],
               [dark, '667683', '758491', seam, dark, dark, dark][i])
    b.face([(-.39, *inset(*rim[0])), (.39, *inset(*rim[0])),
            (.39, *rim[0]), (-.39, *rim[0])], seam)
    inner = [(x, y, inset(.22, 3.34)[1]) for x, y, z in arc]
    for i in range(1, len(arc)):
        b.face([arc[i], arc[i-1], inner[i-1], inner[i]], seam)
    b.face(inner[::-1], dark)

    def pipe(points, radius, color, n=4):
        for a, d in zip(points, points[1:]):
            rod(a, d, radius, color, n, cap=False)

    # Inspection covers below the slot and on the forward flats.
    def cover(cx, cy, cz, nx, ny, w, h):
        for depth, scale, color in [(.04, 1, '71818a'), (.062, .915, shoulder)]:
            profile = [(w, h*.6), (w*.72, h), (-w*.72, h), (-w, h*.6),
                       (-w, -h*.6), (-w*.72, -h), (w*.72, -h), (w, -h*.6)]
            b.loft([[(cx+nx*(d-v*.06)-ny*u*scale, cy+ny*(d-v*.06)+nx*u*scale,
                      cz+v*scale) for u, v in profile] for d in (-.1, depth)], color)

    cover(0, 2.49, .755, 0, 1, .355, .196)
    for s in (-1, 1):
        cover(s*1.38, 2.18, .87, s*.59, .81, .34, .23)
        cover(s*2.104, .93, 1.42, s*.98, .2, .24, .42)
        # Bevelled access door, gasket, hinges, latch and lower foothold.
        def door(x, w, h, depth, color):
            profile = [(-w+.15, -h), (w-.15, -h), (w, .15-h), (w, h-.15),
                       (w-.15, h), (.15-w, h), (-w, h-.15), (-w, .15-h)]
            b.loft([[(s*(r-z*.05), -.21+y, 1.43+z) for y, z in profile[::s]]
                    for r in (x, x+depth)], color)

        door(2.12, .55, .74, .07, seam)
        door(2.18, .51, .7, .05, shoulder)
        for z in (.91, 1.76):
            box(2.24*s, -.72, z, .13, .17, .22, hull)
        box(2.25*s, .16, 1.34, .1, .12, .26, seam)
        box(2.3*s, .08, 1.48, .07, .28, .064, trim)
        for z, y, w in [(.66, -.2, .42), (.39, .27, .17), (1.26, -.21, .38)]:
            pipe([(s*x, y+dy, z+dz) for x, dy, dz in
                  [(2.19, -w, .1), (2.39, -w, 0), (2.39, w, 0), (2.19, w, .1)]],
                 .031, seam if z > 1 else shoulder)

        # Grab irons follow the sloped nose up to the crown.
        for z, y in [(.77, 2.49), (1.25, 2.46), (1.73, 2.43),
                     (2.21, 2.39), (2.64, 2.19), (3, 1.87)]:
            pipe([(s*x, y+dy, z+dz) for x, dy, dz in
                  [(.5, -.05, .06), (.5, .1, 0), (.86, .055, 0), (.86, -.13, .06)]],
                 .026, seam)
        pipe([(s*.68, y, z) for y, z in
              [(1.44, 3.14), (1.44, 3.34), (.07, 3.47), (.07, 3.3)]], .032, hull)

    b.elevate((0, .22, 2.30))

    # Rings in the XZ plane face forward. Continue back inside the lip
    # so the bore remains visibly hollow in views down the deck.
    profile = [(1.85, .32), (2.4, .32), (2.45, .29), (2.61, .29),
               (2.74, .205), (3.47, .195), (3.48, .218), (3.56, .218),
               (3.57, .19), (5.12, .155), (5.23, .137), (6.91, .119),
               (6.94, .15), (7.04, .15), (7.06, .126), (7.3, .126),
               (7.34, .154), (7.45, .154), (7.45, .091), (7.02, .091)]
    b.loft([[(r*cos(i*tau/12), y, 1.97-r*sin(i*tau/12)) for i in range(12)]
            for y, r in profile],
           [hull, trim, seam, shoulder, hull, seam, seam, trim, shoulder,
            hull, '7c8991', seam, hull, seam, hull, trim, seam, '414d55', '131b22'],
           top='080f13', rounded=True)
    pipe([(.235, 2.44, 2.09), (.32, 2.87, 1.99), (.305, 3.16, 1.86), (.28, 3.38, 1.79),
          (.22, 3.91, 1.67), (.16, 4.39, 1.69), (.14, 4.78, 1.78), (.12, 5.14, 1.94)], .047, dark, 6)
    for j in range(rotating,len(b.vs)):
        x,y,z=b.vs[j]
        b.vs[j]=(x,y,z+.33)
