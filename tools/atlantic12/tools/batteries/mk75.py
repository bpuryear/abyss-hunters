"""Perry class Mk 75 Compact, local +Y forward. Dimensions in metres."""
from math import cos, sin, tau


def draw(b):
    steel, ash, pale = '93a4ad', 'a4b4bb', 'bfcbce'
    shadow, seam, black = '637581', '394955', '15232d'
    z0 = 1.269

    def strip(a, c, paint, closed=True, smooth=True):
        for i in range(0 if closed else 1, len(a)):
            if smooth:
                b.smooth.add(len(b.f))
            b.add([a[i-1], a[i], c[i], c[i-1]], paint)

    def lathe(profile, paints, n, height=None):
        # Vertical for the bearing, horizontal for the access door and gun.
        def point(d, r, t):
            if height is None:
                return (r*cos(t), r*sin(t), d)
            return (r*cos(t), d, height-r*sin(t))
        rings = [[point(d, r, i*tau/n) for i in range(n)] for d, r in profile]
        b.add(rings[0][::-1], paints[0])
        for i, (a, c, paint) in enumerate(zip(rings, rings[1:], paints)):
            strip(a, c, paint, smooth=profile[i][0] != profile[i+1][0])
        b.add(rings[-1], paints[-1])

    lathe([(0, 1.19), (.044, 1.19), (.044, 1.11), (.18, 1.11),
           (.21, 1.07)], [shadow, seam, seam, black], 24)
    for i in range(16):
        t = tau*i/16
        p = [(r*cos(t), r*sin(t), z) for r, z in
             [(1.18, .044), (1.1, .176), (1.1, .044)]]
        q = [(x+.028*sin(t), y-.028*cos(t), z) for x, y, z in p]
        b.add(p[::-1], shadow)
        b.add(q, shadow)
        strip(p, q, shadow, smooth=False)

    b.train()
    lathe([(.21, 1.07), (.222, 1.31), (.292, 1.31), (.32, 1.38)],
          [black, seam, shadow], 24)

    # Split GRP shield. Preserve the flat rear and the change of curvature
    # at the shoulder visible on USS Curts (FFG-38).
    def outline(z, width, nose, tail):
        half = [(.31 + (width-.31)*sin(i*tau/32), nose*cos(i*tau/32))
                for i in range(9)]
        half += [(width*x, -tail*y) for x, y in
                 [(.971, .275), (.868, .54), (.675, .823),
                  (.582, .93), (.47, .985), (.32, 1)]]
        return ([(-x, y, z) for x, y in half] +
                [(x, y, z) for x, y in half[::-1]])

    rings = [outline(*row) for row in [
        (.32, 1.43, 1.28, 1.746), (.35, 1.46, 1.31, 1.77),
        (.382, 1.46, 1.31, 1.77), (.52, 1.443, 1.293, 1.757),
        (1.56, 1.345, 1.195, 1.654), (1.577, 1.344, 1.194, 1.653),
        (1.77, 1.312, 1.166, 1.62), (1.98, 1.239, 1.083, 1.541),
        (2.155, 1.10, .926, 1.38), (2.288, .928, .74, 1.18),
        (2.368, .733, .524, .961), (2.397, .472, .237, .67)]]
    b.add(rings[0][::-1], shadow)
    b.add(rings[-1], ash)
    for i, (a, c) in enumerate(zip(rings, rings[1:])):
        strip(a, c, {0: shadow, 1: pale, 4: 'b4c2c7'}.get(i, steel if i<4 else ash),
              closed=i<3)
        if i >= 3:
            for side in (-1, 1):
                j = 0 if side < 0 else -1
                u, v = a[j], c[j]
                b.add([u, v, (u[0], 0, v[2]), (u[0], 0, u[2])][::-side], shadow)
    b.add([(-.31, 0, .52), (.31, 0, .52), (.31, 1.293, .52),
           (-.31, 1.293, .52)], seam)
    b.add([(-.31, 0, .52), (-.31, 0, 2.397), (.31, 0, 2.397),
           (.31, 0, .52)], black)
    # Curved shutter and bright guide strips inside the slot.
    def arc(x, r):
        return [(x, r*cos(i*.125), z0+r*sin(i*.125)) for i in range(-6, 13)]
    strip(arc(-.297, 1.115), arc(.297, 1.115), shadow, False)
    for s in (-1, 1):
        strip(arc(s*.248-.019, 1.124), arc(s*.248+.019, 1.124), ash, False)
        b.rod((s*.29, 1.17, .55), (s*.29, 1.08, 1.49), .026, pale, 5)

    # Aft access door, dogs, central locking wheel and hooded vent.
    lathe([(-1.93, .37), (-1.908, .413), (-1.89, .413), (-1.88, .433),
           (-1.57, .433)], [ash, seam, pale, ash], 20, 1.24)
    b.rod((0, -1.927, 1.24), (0, -2.073, 1.24), .048, shadow, 8)
    for i in range(8):
        t = i*tau/8
        x, z = .148*cos(t), 1.24+.148*sin(t)
        b.rod((x, -2.041, z), (.148*cos(t+tau/8), -2.041,
                               1.24+.148*sin(t+tau/8)), .015, seam, 4)
        if i%2 == 0:
            b.rod((0, -2.041, 1.24), (x, -2.041, z), .014, shadow, 4)
        x, z = .335*cos(t), 1.24+.335*sin(t)
        b.rod((x, -1.927, z), (x, -1.964, z), .024, shadow, 5)
    hood = [(.17*cos(i*tau/16), .17*sin(i*tau/16)+1.843) for i in range(9)]
    hood += [(-.17, 1.711), (.17, 1.711)]
    outer = [(x, -1.843, z) for x, z in hood]
    b.add(outer, ash)
    strip(outer, [(x, -1.44, z) for x, z in hood], pale)
    for s in (-1, 1):
        b.rod((s*.147, -1.847, 1.713), (s*.147, -1.67, 1.5), .018, seam, 4)
        for j in (4, 8, 11):
            x, y, _ = rings[2][j]
            a, c, _ = rings[3][j]
            b.rod((s*x, y, .383), (s*a, c, .5), .027, shadow, 5)

    b.elevate((0, 0, z0))
    lathe([(.88, .205), (1.17, .205), (1.19, .176), (1.797, .167),
           (1.84, .179), (1.883, .179), (1.883, .103), (2.27, .103),
           (2.27, .124), (2.33, .124), (2.387, .154), (2.519, .154),
           (2.622, .091), (4.85, .073), (4.85, .079), (4.909, .079),
           (4.909, .062), (5.016, .062), (5.016, .054), (5.17, .054),
           (5.17, .065), (5.268, .065), (5.286, .061), (5.286, .038),
           (5.058, .038)],
          [seam, pale, ash, steel, pale, shadow, '788591', seam, pale, steel,
           ash, shadow, '374048', seam, shadow, seam, '897f75', seam, '524f4b',
           seam, '847e77', 'aaa393', '655f59', black], 12, z0)
    # Staggered dark ports on the bronze-gray flash suppressor.
    for i in range(12):
        t = tau*(i+.5)/12
        for j in range(3):
            y = 5.045+.045*j+.009*(i%2)
            b.add([(.053*cos(t)+u*sin(t), y+v, z0-.053*sin(t)+u*cos(t))
                   for u, v in [(-.011, -.012), (-.011, .012), (.011, .012),
                                (.011, -.012)]], black)
