"""June 1944 Take layout. Dimensions in metres, +Z aft."""
from math import cos, sin, tau


def antiair(b):
    steel, edge, dark = "#72787b", "#959b9e", "#25292b"
    frame, jacket = "#535c61", "#41484b"

    def mount(origin, dx, dz, triple):
        x0, y0, z0 = origin
        height = 1.26 if triple else 1.37
        elevation = .27 if triple else .18
        c, s = cos(elevation), sin(elevation)

        # Right-handed mount frame, with the firing direction along local -Z.
        def point(x, y, z):
            return x0 - dz*x - dx*z, y0 + y, z0 + dx*x - dz*z

        def gun(x, y, z):
            return point(x, height + c*y - s*z, s*y + c*z)

        def block(color, x, y, z, w, h, length, cut=0):
            px, py, pz = point(x, y, z)
            if dx:
                w, length = length, w
            b.box(color, px, py, pz, w, h, length, cut)

        def pitched(color, x, y, z, w, h, length):
            corners = [gun(x + i*w/2, y + j*h, z + k*length/2)
                       for k in (-1, 1) for i, j in ((-1, 0), (1, 0), (1, 1), (-1, 1))]
            for indices in ((3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4),
                            (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)):
                b.face(color, *(corners[i] for i in indices))

        def post(color, x, z, bottom, top, radius, sides=6):
            b.tube(color, point(x, bottom, z), point(x, top, z), radius, sides)

        def hoop(at, radius, thickness, n):
            # Three-sided rim section. Positive axial coordinate faces the operator.
            rings = [[at(r*cos(i*tau/n), r*sin(i*tau/n), depth) for i in range(n)]
                     for r, depth in ((radius, -thickness), (radius, thickness),
                                      (radius-thickness, 0))]
            for j, color in enumerate((frame, steel, edge)):
                a, d = rings[j-1], rings[j]
                for i in range(n):
                    b.face(color, a[i-1], a[i], d[i], d[i-1])

        if triple:
            post(steel, 0, 0, .18, .74, .57)
            block(frame, 0, .72, 0, 1.15, .43, .59, .13)
            if b.fine:
                for side in (-1, 1):
                    # Elevated trunnions, trainer and pointer stations.
                    block(steel, side*.55, .96, 0, .12, .41, .32)
                    block(steel, side*.64, .22, .29, .31, .085, 1.31)
                    block(frame, side*.80, .30, .01, .35, .055, .30)
                    post(frame, side*.78, .76, .30, .66, .07, 4)
                    post(dark, side*.78, .76, .66, .74, .19, 6)
                    block(steel, side*.78, .72, .91, .30, .16, .05)

                    # Cranked handwheel with open rim and through spoke.
                    def wheel(u, v, depth):
                        return point(side*(.78 + depth), 1.01 + v, .14 - side*u)

                    b.tube(frame, wheel(0, 0, -.25), wheel(0, 0, .04), .067, 4)
                    hoop(wheel, .20, .038, 8)
                    b.tube(edge, wheel(0, -.18, 0), wheel(0, .18, 0), .031, 3)
                    b.tube(dark, wheel(0, .178, 0), wheel(0, .178, .13), .032, 4)

                    # Forward ring and rear eyepiece aligned with the firing plane.
                    def sight(u, v, depth):
                        return gun(side*.55 + u, .30 + v, -.23 + depth)

                    pitched(edge, side*.55, .05, -.04, .05, .25, .055)
                    b.tube(dark, sight(0, 0, 0), sight(0, 0, .42), .037, 5)
                    hoop(sight, .123, .024, 6)
                    b.tube(edge, sight(0, -.11, 0), sight(0, .11, 0), .016, 3)
        else:
            if b.fine:
                post(frame, 0, 0, 0, .12, .32, 8)
            post(steel, 0, 0, 0, 1.28, .113)
            block(frame, 0, .95, 0, .31, .34, .34)

        for x in ((-.36, 0, .36) if triple else (0,)):
            # The 2.296 m weapon includes a 1.5 m barrel (NavWeaps Type 96).
            pitched(frame, x, -.14, .09, .235, .265, .796)
            pitched(dark, x, .118, .195, .136, .34, .27)
            b.tube(dark, gun(x, 0, -.30), gun(x, 0, -1.795), .044, 5)
            if not b.fine:
                continue

            # Flash cone and raised cooling jacket over the common barrel.
            last = None
            profile = [(-1.808, .06, dark), (-1.56, .034, jacket),
                       (-.94, .034, None), (-.91, .073, edge)]
            if triple:
                for z in (-.85, -.69, -.53):
                    profile.extend(((z, .096, steel), (z+.032, .073, dark)))
            profile.extend(((-.37, .08, jacket), (-.30, .08, steel)))
            for z, radius, color in profile:
                ring = [gun(x + radius*cos(i*tau/5), radius*sin(i*tau/5), z)
                        for i in range(5)]
                if last is None:
                    for i in range(1, 4):
                        b.face(dark, ring[0], ring[i+1], ring[i])
                elif color:
                    for i in range(5):
                        b.face(color, last[i-1], last[i], ring[i], ring[i-1])
                last = ring
            pitched(steel, x, .09, -.13, .26, .07, .28)
            pitched(edge, x, .444, .195, .148, .026, .28)
            if not triple:
                pitched(steel, 0, -.05, .484, .39, .06, .08)
                for side in (-1, 1):
                    pitched(dark, side*.17, -.18, .504, .046, .2, .055)
                pitched(edge, 0, .14, -.215, .033, .17, .045)
                pitched(dark, 0, .30, -.215, .06, .045, .24)

    for name, origin, dx, dz, sweep, cycles in (
        ("AAFore", (0, 6.68, -24.7), 0, -1, .25, 1),
        ("AAPort", (-2.57, 4.95, 4.85), -1, 0, .31, 2),
        ("AAStarboard", (2.57, 4.95, 4.85), 1, 0, -.285, 1),
        ("AAAft", (0, 5.12, 22.1), 0, 1, -.23, 2),
    ):
        x, y, z = origin
        b.tube(frame, origin, (x, y + .19, z), .88, 10)
        with b.part(name, origin, 'y', sweep, cycles):
            mount(origin, dx, dz, True)
    for x, y, z in ((3, 4.45, -20.8), (3.47, 4.45, -14.3),
                    (3.88, 2.55, 1.8), (3.3, 2.55, 19.5)):
        for side in (-1, 1):
            mount((side*x, y, z), side, 0, False)
