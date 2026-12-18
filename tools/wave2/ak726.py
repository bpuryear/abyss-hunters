"""AK-726 twin 76.2 mm shield. Local +Y forward.
Race, side doors and roof after https://upload.wikimedia.org/wikipedia/commons/6/6d/AK-726.jpg
Profile after Grozny (IWM HU 101495) and the frontal detail at
https://www.navweaps.com/Weapons/WNRussian_3-60_ak726.php
"""
from math import cos, sin, tau


def draw(b):
    grey, light, steel = 'a6b4bc', 'c2cdd0', '899ba6'
    seam, dark, black = '536572', '303e49', '192530'
    escort = getattr(b, 'escort_726', False)
    if escort:
        grey, light, steel = 'b3bfc1', 'd4dcd9', '84979e'
        seam, dark, black = '45545b', '26353d', '101920'
    axis = 1.94

    def skin(rows, colors, lid):
        b.add(rows[0][::-1], colors[0])
        for a, d, color in zip(rows, rows[1:], colors):
            b.join(a, d, color)
        b.add(rows[-1], lid)

    def race(profile, colors):
        skin([[(r*cos(i*tau/24), r*sin(i*tau/24), z) for i in range(24)]
              for z, r in profile], colors, colors[-1])

    race([(0, 1.58), (.07, 1.58), (.12, 1.50), (.26, 1.50), (.30, 1.44)],
         ['73483e', steel, dark, black] if escort else ['844e43', seam, steel, dark])
    b.train()
    race([(.27, 1.39), (.39, 1.39)], [black])

    # Height, beam radius, back, face of the cutaway, depth of shutter.
    # The long parallel flats carry the access doors. Round off the after
    # corners and roll both shoulders into the low, almost level roof.
    stations = [
        (.36, 1.77, -2.13, 2.07, 2.07),
        (.42, 1.79, -2.15, 2.09, 2.09),
        (1.09, 1.79, -2.15, 2.09, 2.09),
        (1.13, 1.79, -2.15, 2.085, .79),
        (1.60, 1.79, -2.15, 1.88, .76),
        (2.08, 1.79, -2.15, 1.60, .74),
        (2.47, 1.78, -2.14, 1.30, .68),
        (2.72, 1.72, -2.08, 1.07, .58),
        (2.90, 1.60, -1.96, .83, .41),
        (3.015, 1.41, -1.77, .54, .18),
        (3.055, 1.19, -1.55, .32, .04),
    ]

    def section(z, w, aft, fore, back):
        side = [(.64, fore), (.95, fore-.105), (w*.78, fore-.43),
                (w*.94, fore-.77), (w, fore-1.07), (w, -1.07),
                (w*.96, aft+.66), (w*.86, aft+.34), (w*.66, aft+.09),
                (w*.48, aft)]
        return [(-x, y, z) for x, y in side] + [(x, y, z) for x, y in side[::-1]]

    rows = [section(*station) for station in stations]
    b.add(rows[0][::-1], black if escort else seam)
    for i, (a, d) in enumerate(zip(rows, rows[1:])):
        for j in range(1, len(a)):
            if i > 0:
                b.smooth.add(len(b.f))
            b.add([a[j-1], a[j], d[j], d[j-1]], seam if i == 0 else grey)
        if i < 2:
            b.add([a[-1], a[0], d[0], d[-1]], seam if i == 0 else grey)
            continue
        # Return the walls down the sides of the open trough.
        def inset(row, k):
            return [(x, stations[k][-1], z) for x, y, z in (row[-1], row[0])]
        lo, hi = inset(a, i), inset(d, i+1)
        b.add([lo[0], lo[1], hi[1], hi[0]], '994f38' if i == 2 else black)
        for j in (0, 1):
            wall = [a[j-1], lo[j], hi[j], d[j-1]]
            b.add((wall[1:] if i == 2 else wall)[::1-2*j], dark)
    b.add(rows[-1] + hi, light)

    # Raised hood over the centreline, its brow following the cutaway.
    b.box(0, -.72, 3.03, 1.22, 1.53, .16, steel, .065, grey, -.095)
    b.box(0, -.815, 3.18, 1.24, 1.55, .048, light, .075)

    # Lower bow cover with a dark gasket, dogs and a narrow drip strip.
    if escort:
        # Peaked cover and folded drip edge over a recessed gasket.
        def cover(y, scale):
            return [(x*scale, y, .73+z*scale) for x, z in
                    [(-.52,-.26), (-.52,.18), (0,.31), (.52,.18), (.52,-.26)]]
        skin([cover(2.08,1), cover(2.125,1), cover(2.14,.92), cover(2.17,.86)],
             [black, seam, light], grey)
        for s in (-1, 1):
            b.rod((0,2.13,1.044), (s*.54,2.13,.91), .027, steel, 4)
    else:
        b.box(0, 2.07, .47, 1.03, .084, .525, seam, .025)
        b.box(0, 2.125, .50, .96, .063, .46, grey, .023, light)
    b.box(.275, 2.17, .69, .054, .042, .165, dark)
    if escort:
        # The frontal photo shows a dark channel above a red ledge.
        b.rod((-.627,1.12,1.31), (.627,1.12,1.31), .048, seam, 6)
        for x in (-.137,.137):
            b.rod((x,1.81,1.09), (x,1.81,1.17), .017, '784736', 4)
        b.rod((-.15,1.81,1.17), (.15,1.81,1.17), .019, 'ac674b', 4)
    for z in (.56, .84):
        b.box(-.49, 2.145, z, .094, .085, .071, steel)

    for s in (-1, 1):
        # Oval-topped side doors and retaining hardware.
        def hatch(x, w, h):
            return [(s*x, -.18+y*w, 1.72+z*h) for y, z in
                    [(-.76,-1), (.76,-1), (1,-.78), (1,.55), (.72,.86),
                     (.35,1), (-.35,1), (-.72,.86), (-1,.55), (-1,-.78)]][::s]
        skin([hatch(1.78,.39,.61), hatch(1.822,.39,.61),
              hatch(1.85,.345,.565), hatch(1.875,.32,.54)],
             [steel, seam, light], grey)
        for z in (1.31, 1.97):
            b.post(s*1.86, .19, z, .052, .17, steel, 6)
        b.box(s*1.885, -.395, 1.66, .069, .19, .054, dark)
        if escort:
            # Short dark ladder below the hatch and a grip on the roof.
            for y in (-.33, -.03):
                b.box(s*1.82, y, .41, .08, .045, .71, dark)
            for z in (.48, .75, 1.02):
                b.box(s*1.855, -.18, z, .085, .36, .05, seam, top=steel)
            for y in (-.48, -.19):
                b.post(s*.91, y, 3.04, .023, .105, seam, 4)
            b.rod((s*.91,-.48,3.145), (s*.91,-.19,3.145), .024, steel, 4)
        else:
            b.box(s*1.795, -.16, .88, .09, .34, .065, seam)
        for y, z, h in ((-.46,1.11,.26), (.15,1.26,.22), (-.07,.88,.28)):
            b.add([(s*1.793, y+v, z-u) for v, u in
                   [(-.03,0), (0,h), (.028,0)]][::s], '918e82')
        # Steps follow the sloping cheek on either side of the guns.
        for z, _, _, y, _ in stations[3:9]:
            p = [(s*x, y+v, z) for x, v in
                 [(.72,-.10), (.72,.062), (1.03,-.05), (1.03,-.25)]]
            for a, d in zip(p, p[1:]):
                b.rod(a, d, .021, seam, 4)
        p = [(s*x, y, .78) for x, y in
             [(.59,2.04), (.59,2.18), (.96,2.06), (.96,1.93)]]
        for a, d in zip(p, p[1:]):
            b.rod(a, d, .024, steel, 5)

    b.elevate((0, .49, axis))
    # Common rolling mantlet, twin canvas boots, collars, tapered tubes.
    b.rod((-.624,.49,axis), (.624,.49,axis), .566, dark, 16)
    profile = [(.89,.242), (1.12,.244), (1.20,.21), (1.26,.22),
               (1.36,.17), (1.42,.164), (1.46,.135), (2.23,.13),
               (2.25,.145), (2.34,.145), (2.39,.099)]
    # The frontal reference has caps. For the open escort display use
    # a worn outer bevel, steel annulus and deep shadow inside.
    bore = .055 if escort else .043
    if not escort:
        profile.append((3.84,.087))
    profile.extend([(4.41,.082), (4.43,.10), (4.97,.098), (5,.088),
                    (5,bore), (4.66,bore)])
    for x in (-.31, .31):
        if escort:
            # Keep the close spacing. Shade the opposed flats of the two
            # tubes, with a lighter crown over the blue-grey enamel.
            tube = [steel, steel, seam, seam, seam, steel,
                    seam, seam, grey, light, grey, grey]
            if x < 0:
                tube = [tube[(7-i) % 12] for i in range(12)]
            colors = [black, '504b42', '80796c', '625e55', seam, dark, tube,
                      dark, grey, seam, tube, black, '384951', 'adbabb', steel, '080e13']
        else:
            colors = [black, '594f44', '72695a', '847969', seam, dark, grey, seam,
                      light, seam, light, grey, black, '26343c', seam, dark, '101920']
        skin([[(x+r*cos(i*tau/12), y, axis-r*sin(i*tau/12)) for i in range(12)]
              for y, r in profile], colors, '030508' if escort else '080e13')
