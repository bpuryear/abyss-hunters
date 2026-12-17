"""Take's machinery spaces and fittings between the masts."""
from math import cos, sin, tau


def stacks(b):
    steel, light, dark = '#72787b', '#959b9e', '#25292b'
    shadow, trim, tan = '#51595e', '#82898c', '#b19674'
    box, tube, face = b.box, b.tube, b.face

    def skirt(color, start, end):
        for i in range(len(start)):
            face(color, start[i-1], end[i-1], end[i], start[i])

    def cap(color, ring):
        for i in range(2, len(ring)):
            face(color, ring[0], ring[i-1], ring[i])

    def funnel(x, z, forward):
        # Elliptical uptake with a rolled lip and recessed flue.
        n = 12
        def axis(y):
            return z + .123*(y-3.7)

        def rim(y, scale):
            return [(x + .91*scale*cos(tau*i/n), y,
                     axis(y) + 1.09*scale*sin(tau*i/n)) for i in range(n)]

        foot = rim(3.45, 1.14)
        shell = rim(4.15, 1)
        band = rim(8.54, 1)
        crown = rim(9.50, 1)
        inner = rim(9.50, .83)
        pit = rim(8.92, .83)
        skirt(shadow, foot, shell)
        skirt(steel, shell, band)
        skirt(dark, band, crown)
        skirt('#40474a', crown, inner)
        skirt('#191b1c', inner, pit)
        cap('#111415', pit[::-1])

        # Steam pipe up the forward face and its clamps.
        tube(shadow, (x, 3.45, axis(3.45)-1.28), (x, 9.71, axis(9.71)-1.28), .115)
        for y in (5.15, 8.64):
            box(shadow, x, y, axis(y)-1.16, .33, .12, .45)
        if b.fine:
            for y in (5.50, 7.03, 8.49, 9.31):
                skirt(shadow if y < 9 else dark, rim(y, 1.024), rim(y+.053, 1.024))
            for side in (-1, 1):
                tube(dark, (x+.77*side, 9.49, axis(9.5)),
                     (x, 9.75, axis(9.5)), .048, 4)
                tube(trim, (x+.7*side, 3.55, axis(3.55)-.83),
                     (x+.7*side, 8.59, axis(8.59)-.83), .065, 5)
            # Ladder on the after seam of the uptake.
            for dx in (-.21, .21):
                tube(shadow, (x+dx, 3.64, axis(3.64)+1.16),
                     (x+dx, 9.57, axis(9.57)+1.16), .035, 4)
            for i in range(16):
                y = 3.96 + i*.35
                box(shadow, x, y, axis(y)+1.16, .44, .04, .048)
        if forward:
            for dx in (-.43, .43):
                box(dark, x+dx, 9.42, axis(9.5)-.86, .18, .59, .32)
            box(dark, x, 9.83, axis(9.5)-.86, .98, .14, .28)

    def boat(side):
        # Flared sides, rising stem, transom and inset well.
        x = side*3.22
        stations = [(-10.33, .06, .27), (-9.29, .7, .09),
                    (-8.12, .92, 0), (-6.68, .89, 0), (-5.23, .56, .12)]
        def section(z, w, lift):
            return [(x + sign*w*scale, y+lift, z) for sign, scale, y in (
                (-1, .44, 3.37), (1, .44, 3.37), (1, 1, 4.14),
                (1, 1, 4.26), (-1, 1, 4.26), (-1, 1, 4.14))]
        rings = [section(*s) for s in stations]
        for ring in (rings[0][::-1], rings[-1]):
            face(trim, ring[0], ring[1], ring[2], ring[5])
            face(light, ring[5], ring[2], ring[3], ring[4])
        for a, c in zip(rings, rings[1:]):
            for i, color in enumerate((shadow, trim, light, tan, light, trim)):
                j = (i+1)%6
                face(color, a[i], a[j], c[j], c[i])
        for z in (-9.05, -6.38):
            box(shadow, x, 2.55, z, 1.22, .91, .17)
            heel = (side*2.16, 2.57, z)
            bend = (side*2.16, 4.84, z)
            tip = (x, 5.26, z)
            tube(steel, heel, bend, .092, 5)
            tube(steel, bend, tip, .092, 5)
            if b.fine:
                tube(dark, tip, (x, 4.26, z), .026, 4)
                tube(light, (side*2.16, 4.35, z), (side*2.88, 5.12, z), .046, 4)
        if b.fine:
            box('#664c39', x, 4.25, -7.74, 1.22, .072, 3.08, .22)
            for z in (-8.8, -8.1, -7.4, -6.7):
                box(tan, x, 4.316, z, 1.38, .069, .19)

    box(steel, 0, 2.54, -8.2, 3.42, .97, 4.31, .37)
    box(trim, 0, 3.51, -8.2, 3.56, .13, 4.44, .39)
    funnel(0, -8, True)
    for side in (-1, 1):
        boat(side)

    # Quadruple launcher stowed fore and aft. Four distinct mouths at the bow end.
    tube(shadow, (0, 2.54, -1.4), (0, 3.17, -1.4), 1.47, 12)
    box(shadow, 0, 3.08, -1.4, 3.67, .22, 3.36, .39)
    for x in (-1.14, -.38, .38, 1.14):
        tube(steel, (x, 3.54, -5.69), (x, 3.54, 1.77), .36, 8)
        tube(dark, (x, 3.54, -5.71), (x, 3.54, -5.68), .29, 8)
        if b.fine:
            for z in (-5.59, -4.12):
                tube(trim, (x, 3.54, z), (x, 3.54, z+.15), .38, 8)
    # Faceted shield with a low, tapered rear.
    def shield(z, width, height):
        return [(-width, 3.24, z), (width, 3.24, z),
                (width, height-.21, z), (width-.21, height, z),
                (.21-width, height, z), (-width, height-.21, z)]
    panels = [shield(-3.08, 1.78, 4.86), shield(-2.68, 2.13, 4.86),
              shield(-.66, 2.13, 4.86), shield(1.62, 1.57, 4.03)]
    cap(steel, panels[0][::-1])
    cap(steel, panels[-1])
    for a, c in zip(panels, panels[1:]):
        skirt(steel, c, a)
    for side in (-1, 1):
        box(dark, 2.13*side, 4.22, -2.27, .045, .28, .43)
        if b.fine:
            box(trim, 2.13*side, 3.43, -1.44, .06, 1.06, .76)
            box(shadow, 2.17*side, 3.89, -1.67, .065, .055, .21)
    box(trim, 0, 4.85, -2, 1.07, .16, 1.12, .16)

    # A common platform carries both triples. Keep the whole top clear.
    box(steel, 0, 2.54, 4.85, 4.3, 2.16, 3.85, .39)
    box(shadow, 0, 4.66, 4.85, 8.92, .17, 4.46, .86)
    box(trim, 0, 4.83, 4.85, 9.1, .12, 4.6, .94)
    for side in (-1, 1):
        for z in (3.55, 6.15):
            tube(steel, (2.08*side, 3.21, z), (4.04*side, 4.7, z), .123, 5)
        if b.fine:
            box(trim, side*2.15, 2.7, 4.85, .09, 1.72, .8)
            box(shadow, side*2.21, 3.56, 5.06, .05, .07, .24)

    box(steel, 0, 2.54, 11.82, 3.69, 1.02, 9.12, .49)
    box(trim, 0, 3.56, 11.82, 3.81, .11, 9.16, .49)
    funnel(.28, 10.1, False)
    # Hooded engine-room ventilators.
    for x, z in ((.31, 8.04), (-.09, 13.18)):
        box(steel, x, 3.66, z, 1.56, 1.04, 1.04, .14)
        box(trim, x, 4.66, z+.29, 1.59, .75, 1.08, .13, .66)
        box(dark, x, 4.82, z+.86, 1.32, .49, .84, .08, .44)
    if b.fine:
        for side in (-1, 1):
            for z in (9.58, 11.32, 13.06, 14.8):
                box(shadow, side*1.85, 2.81, z, .052, .52, 1.42)
                for y in (2.93, 3.11):
                    box(trim, side*1.89, y, z, .081, .058, 1.44)
