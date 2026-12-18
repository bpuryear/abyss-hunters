"""Project 1886 twin mount. Local +Y faces along both tubes."""
from math import cos, sin, tau


def draw(b):
    steel, ash, light = '8697a2', 'a4b2bc', 'c0cacc'
    seam, dark = '536471', '263540'

    def skin(rows, colors, lid):
        b.add(rows[0][::-1], colors[0])
        for lower, upper, color in zip(rows, rows[1:], colors):
            b.join(lower, upper, color)
        b.add(rows[-1], lid)

    def drum(profile, colors):
        skin([[(r*cos(i*tau/20), r*sin(i*tau/20), z) for i in range(20)]
              for z, r in profile], colors, colors[-1])

    drum([(0, 1.30), (.08, 1.30), (.12, 1.24), (.26, 1.24)],
         ['834637', seam, steel])
    b.train()
    drum([(.23, 1.15), (.34, 1.15)], [dark])

    # The shoulder joint sweeps down the cheeks to meet the nose.
    # Keep the lower skirt square at the back, drawing in the crown.
    half = [(.51, 1.65, .87), (.63, 1.64, .90), (1.13, 1.54, 1.03),
            (1.44, 1.29, 1.27), (1.57, .94, 1.61), (1.60, .46, 1.84),
            (1.60, -.55, 1.77), (1.52, -1.17, 1.55),
            (1.31, -1.49, 1.43), (1.00, -1.57, 1.42)]
    outline = [(-x, y, z) for x, y, z in half] + half[::-1]

    def section(w, length, offset, height, wave=0):
        return [(w*x, length*y+offset, height+wave*z) for x, y, z in outline]

    rows = [section(.96, .96, 0, .31), section(1, 1, 0, .41),
            section(1, 1, 0, -.04, 1), section(1, 1, 0, .025, 1),
            section(.95, .97, -.015, 1.29, .36),
            section(.86, .88, -.06, 2.10), section(.71, .72, -.12, 2.31),
            section(.55, .54, -.17, 2.43), section(.36, .34, -.21, 2.50)]
    # Central curved shutter with a narrow gasket on either side.
    def shutter(color, center):
        return [center, seam] + [color]*(len(outline)-3) + [seam]

    skin(rows, [seam, steel, seam, shutter(ash, steel), shutter(ash, steel),
                shutter(ash, steel), shutter(light, seam), light], light)

    for s in (-1, 1):
        # Two rear access panels with catches and hinges.
        x = s*.53
        b.box(x, -1.53, .50, .84, .13, .84, seam)
        b.box(x, -1.60, .55, .76, .045, .74, ash)
        b.box(s*.27, -1.64, .91, .19, .07, .058, dark)
        for z in (.62, 1.10):
            b.box(s*.94, -1.60, z, .11, .11, .15, steel)
        # Grab irons on the lower flats.
        for z in (.68, 1.16):
            b.rod((s*1.59, -.42, z), (s*1.59, .06, z), .047, light, 5)

    b.elevate((0, .22, 1.47))
    # Turn the muzzle lip back on itself for a shaded bore.
    profile = [(1.12, .18), (1.86, .18), (1.93, .135), (2.06, .135),
               (2.08, .10), (2.91, .095), (2.92, .114), (3.01, .114),
               (3.02, .083), (4.34, .071), (4.40, .093), (4.55, .093),
               (4.55, .051), (4.29, .051)]
    for x in (-.265, .265):
        skin([[(x+r*cos(i*tau/10), y, 1.47-r*sin(i*tau/10)) for i in range(10)]
              for y, r in profile],
             [dark, seam, steel, light, ash, seam, steel, seam, ash,
              steel, seam, '36444b', '151f26'], '090f13')
        # Cooling return line dips beneath each jacket.
        line = [(x, y, z) for y, z in [(1.85, 1.35), (2.04, 1.21),
                (2.30, 1.19), (2.82, 1.25), (2.97, 1.39)]]
        for a, d in zip(line, line[1:]):
            b.rod(a, d, .031, seam, 5)
