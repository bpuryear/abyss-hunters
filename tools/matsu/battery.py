"""Matsu's single shielded and twin open 12.7 cm Type 89 mountings."""

from math import cos, sin, tau


def battery(b):
    steel, edge, shade = '72787b', '959b9e', '565e62'
    iron, black, bright = '383e42', '15191b', 'adb0ac'
    fine = b.fine

    # In each mounting's frame +Z points downrange, +X to the layer's left.
    def p(x, y, z):
        return (d*x, deck+y, pivot+d*z)

    def box(c, x, y, z, w, h, l):
        b.box(c, *p(x, y, z), w, h, l)

    def tube(c, a, end, r, n=6):
        b.tube(c, p(*a), p(*end), r, n)

    def gun(x):
        # Lathe profile continues around the muzzle crown and down the bore.
        # Rotate the inner facets progressively to suggest the rifling twist.
        n = 12
        rings = [(0, .224), (1.96, .164), (2, .141), (4.28, .106)]
        rings += [(4.29, .114), (4.35, .114)]
        rings += [(4.35, .0635), (3.83, .0635)]
        colors = [steel, edge, shade, edge, steel, bright, black]

        def axis(y, z):
            return height+y+slope*z

        def ring(z, r):
            twist = .49 if z == 3.83 else 0
            return [p(x+r*cos(a), axis(r*sin(a), z), z)
                    for a in (tau*i/n + twist for i in range(n))]

        previous = ring(*rings[0])
        for color, (z, radius) in zip(colors, rings[1:]):
            current = ring(z, radius)
            for i in range(n):
                tint = '333639' if color == black and i % 2 else color
                b.face(tint, previous[i-1], previous[i], current[i], current[i-1])
            previous = current
        for i in range(2, n):
            b.face(black, previous[0], previous[i-1], previous[i])

        # Recoil cylinders, cradle and sliding breech block.
        for side in (-1, 1):
            u = x+.176*side
            tube(steel, (u, axis(.267, -.55), -.55),
                 (u, axis(.267, 1.65), 1.65), .111, 7)
            if fine:
                tube(edge, (u, axis(.267, 1.59), 1.59),
                     (u, axis(.267, 1.7), 1.7), .117)
        box(shade, x, height-.28, -.18, .61, .58, 1.06)
        box(iron, x, height-.31, -.775, .528, .54, .33)
        if fine:
            box(edge, x, height+.05, .53, .61, .343, .115)
            tube(steel, (x, height, -.92), (x, height, -.971), .195, 8)
            tube(black, (x, height, -.965), (x, height, -.981), .118, 8)
            box(steel, x, height+.16, -.746, .35, .12, .316)
            box(edge, x, height-.32, -.99, .365, .15, .092)
            # Extractor lever and its knob, alongside the loading trough.
            tube(edge, (x+.235, height-.06, -.71),
                 (x+.32, height+.15, -1.065), .035, 4)
            tube(iron, (x+.317, height+.14, -1.05),
                 (x+.34, height+.2, -1.14), .057, 4)
        box(shade, x, height-.315, -1.43, .366, .086, 1.14)
        if fine:
            for side in (-1, 1):
                box(edge, x+.168*side, height-.236, -1.45, .04, .093, 1.1)
                tube(iron, (x+.23*side, height-.27, -.63),
                     (x+.14*side, height-.308, -1.86), .041, 5)

    def hood(x0, x1, profile, close):
        # Folded sheet with a dark inside and an exposed rolled trailing lip.
        skin = profile[:-1] if close else profile
        def lining(x, h, depth):
            return p(x, h-.018, depth-.018)

        for (y, z), (v, w) in zip(skin, skin[1:]):
            quad = [p(x0, y, z), p(x1, y, z), p(x1, v, w), p(x0, v, w)]
            b.face(steel, *quad)
            if fine:
                b.face(shade, lining(x0, v, w), lining(x1, v, w),
                       lining(x1, y, z), lining(x0, y, z))
        if close:
            end = [p(close, y, z) for y, z in profile]
            inside = close + (.021 if close == x0 else -.021)
            inner = [p(inside, y, z) for y, z in profile]
            if close == x1:
                end.reverse()
                inner.reverse()
            for i in range(2, len(end)):
                b.face(steel, end[0], end[i-1], end[i])
                if fine:
                    b.face(shade, inner[0], inner[i], inner[i-1])
        if fine:
            y, z = skin[-1]
            box(edge, (x0+x1)/2, y-.045, z, x1-x0, .064, .065)

    def shield():
        # Starboard wing, raised gun port, port sighting recess.
        shape = [(.65, 1.32), (2.49, 1.32), (2.99, 1.11),
                 (3.34, .71), (3.47, .2), (3.47, -1.72), (.65, -1.03)]
        hood(-1.56, -.373, shape, -1.56)
        hood(.373, 1.49, shape[:-2]+[(3.47, -.48), (.65, -.22)], 1.49)
        box(shade, 0, .54, .85, 1.85, .16, .96)
        box(steel, 0, .65, 1.28, .746, 1.28, .08)
        # Return both cheeks into the gun port. The recessed sliding plate
        # follows the crown and meets the roof at its first horizontal seam.
        outer = [(1.93, 1.32)]+shape[1:5]
        inset = [(1.93, 1.16), (2.49, 1.16), (2.89, .98), (3.19, .65), (3.33, .2)]
        for (y, z), (h, depth) in zip(inset, inset[1:]):
            b.face(iron, p(-.373, y, z), p(.373, y, z),
                   p(.373, h, depth), p(-.373, h, depth))
        for side in (-1, 1):
            x = side*.373
            for i in range(1, len(outer)):
                path = [outer[i-1], outer[i], inset[i], inset[i-1]]
                if side < 0:
                    path.reverse()
                b.face(shade, *(p(x, y, z) for y, z in path))
        box(steel, 0, 3.33, .183, .746, .14, .034)
        hood(-.373, .373, shape[4:6], None)
        box(shade, 0, 1.934, 1.186, .63, .192, .252)
        if fine:
            for x in (-.375, .375):
                box(edge, x, 1.9, 1.33, .042, .61, .032)
                for i in range(2, len(outer)):
                    tube(edge, (x, *outer[i-1]), (x, *outer[i]), .024, 4)
            box(edge, 0, 1.9, 1.329, .785, .052, .053)
            for x in (-1.56, 1.49):
                rear = -1.03 if x < 0 else -.22
                box(shade, x, .64, (1.32+rear)/2, .058, .089, 1.32-rear)
            tube(edge, (-1.56, .67, -1.03), (-1.56, 3.47, -1.72), .044)
            tube(edge, (1.49, .67, -.22), (1.49, 3.47, -.48), .033)
            tube(shade, (-1.554, .7, -.64), (-1.554, 3.47, -1.15), .026, 4)
            box(steel, -1.576, 2.29, -.74, .072, .224, .286)
            box(iron, -1.61, 2.344, -.74, .024, .103, .206)
            box(shade, 1, 2.52, 1.276, .536, .177, .066)
            box(black, 1, 2.555, 1.316, .454, .09, .02)

    def station(side):
        x = side*(.44 if fore else .88)
        box(shade, x, .54, 0, .215, height-.35, 1.05)
        tube(steel, (x, height, 0), (x+.31*side, height, 0), .385, 8)
        a = x+.47*side
        # Training gear sits below the pivot, exposing the bearing boss.
        b.box(steel, *p(a, height-.696, .032), .452, .518, .73, .085)
        if not fore:
            tube(shade, (x, .65, .213), (a, 1.29, .302), .112)
            box(shade, a, 1.156, .039, .51, .087, .737)
        if fine:
            tube(edge, (x+.305*side, height, 0), (x+.365*side, height, 0), .248, 8)
            if not fore:
                tube(shade, (x+.36*side, height, 0), (x+.415*side, height, 0), .154, 7)
                tube(steel, (x+.41*side, height, 0), (x+.446*side, height, 0), .083)
                tube(shade, (a+.211*side, 1.45, .04), (a+.264*side, 1.45, .04), .181, 7)
                tube(edge, (a+.26*side, 1.45, .04), (a+.296*side, 1.45, .04), .117, 7)
                box(edge, a, 1.66, .04, .478, .051, .605)
                tube(steel, (x, .565, -.47), (a, 1.23, -.231), .066, 4)
            tube(iron, (a, height-.3, -.3), (a, height-.3, -.608), .077)
            tube(edge, (a, height-.3, -.565), (a, height-.3, -.617), .227, 10)
            tube(iron, (a, height-.3, -.61), (a, height-.3, -.627), .171, 8)
            tube(steel, (a+.121, height-.23, -.61), (a+.121, height-.23, -.766), .036)
            box(shade, a, height-.66, -.68, .099, .113, .86)
            box(iron, a, height-.56, -.97, .446, .105, .42)
            box(steel, a, height-.52, -1.16, .411, .315, .071)

    for name, deck, pivot, d in [('ForeGun', 4.45, -33.5, -1), ('AftGun', 2.55, 32.4, 1)]:
        fore = d == -1
        height, slope = (2.21, .061) if fore else (1.89, .106)
        n = 12
        tube(iron, (0, 0, 0), (0, .36, 0), .86, n)
        if fine:
            tube(shade, (0, .01, 0), (0, .098, 0), 1.02, n)
        with b.part(name, p(0, 0, 0), 'y', .24 if fore else -.18, 1):
            tube(steel, (0, .36, 0), (0, .56, 0), 1.2, n)
            span = .44 if fore else .88
            tube(shade, (-span, height, 0), (span, height, 0), .203)
            for side in (-1, 1):
                station(side)
            if fore:
                gun(0)
                shield()
            else:
                gun(-.413)
                gun(.413)
                box(shade, 1.395, 1.22, .583, .666, .093, .65)
                tube(steel, (1.09, 1.263, .837), (1.09, 2.006, .837), .052)
                tube(steel, (1.68, 1.263, .837), (1.68, 2.006, .837), .052)
                if fine:
                    tube(edge, (1.696, 1.265, -.442), (1.696, 2.69, -.704), .042)
                    tube(shade, (1.68, 1.27, -.415), (1.68, 1.27, .837), .051)
                    tube(steel, (1.091, 2.67, -.624), (.954, 2.144, -.058), .038)
                    box(steel, 1.385, 2.188, .824, .435, .187, .107)
                    box(black, 1.385, 2.227, .88, .364, .088, .023)
                hood(1.066, 1.723, [(1.24, .88), (2, .88), (2.43, .724),
                                    (2.69, .326), (2.69, -.704), (1.24, -.442)], 1.723)
