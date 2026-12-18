"""Twin AK-725. Local +Y faces along both tubes."""
from math import cos, sin, tau
from mathutils import Vector


def draw(b):
    skirt, rim, shell, crown = '91a4af', 'b5c4ca', 'bdc9cd', 'cbd5d6'
    seam, gasket, gun, collar = '50616b', '25323b', '26323b', '455361'

    def skin(rows, colors, lid, smooth=False):
        b.add(rows[0][::-1], colors[0])
        for lower, upper, color in zip(rows[:-1], rows[1:], colors, strict=True):
            start = len(b.f)
            b.join(lower, upper, color)
            if smooth:
                b.smooth.update(range(start, len(b.f)))
        b.add(rows[-1], lid)

    def drum(profile, colors):
        skin([[(r*cos(i*tau/20), r*sin(i*tau/20), z) for i in range(20)]
              for z, r in profile], colors, colors[-1], True)

    drum([(0, 1.30), (.08, 1.30), (.12, 1.24), (.26, 1.24)],
         ['834637', seam, skirt])
    b.train()
    drum([(.23, 1.23), (.34, 1.23)], [gasket])

    # From the shutter out to the flank and around to the transom.
    # Each station records the foot, the lip above the doors and the
    # seam sweeping back up to the barrel roots on the smaller dome.
    half = [(.43, 1.65, .90, .43, 1.57, 1.73),
            (.48, 1.65, .90, .48, 1.56, 1.73),
            (.65, 1.65, .90, .64, 1.52, 1.51),
            (1.01, 1.62, .95, .97, 1.40, 1.30),
            (1.33, 1.51, .99, 1.17, 1.26, 1.20),
            (1.55, 1.29, 1.02, 1.35, 1.08, 1.23),
            (1.60, .98, 1.10, 1.48, .87, 1.34),
            (1.60, .45, 1.32, 1.53, .45, 1.55),
            (1.60, -.24, 1.64, 1.56, -.24, 1.81),
            (1.60, -.73, 1.81, 1.55, -.70, 1.93),
            (1.60, -1.02, 1.79, 1.54, -.98, 1.90),
            (1.54, -1.32, 1.67, 1.48, -1.26, 1.78),
            (1.32, -1.51, 1.53, 1.27, -1.45, 1.65),
            (1.04, -1.57, 1.48, 1.00, -1.51, 1.59)]

    def mirror(points):
        return [(-x, y, z) for x, y, z in points] + points[::-1]

    foot = mirror([(x, y, z) for x, y, z, *_ in half])
    dome = mirror([(x, y, z) for *_, x, y, z in half])

    def section(points, scale, height, wave=0, offset=0):
        return [(scale*x, scale*y+offset, height+wave*z) for x, y, z in points]

    def shutter(paint, metal):
        return [metal, seam] + [paint]*(len(foot)-3) + [seam]

    # Keep the wide lower flats crisp and roll the shoulders over the seam.
    rows = [section(foot, .97, .31), section(foot, 1, .37),
            section(foot, 1, .42), section(foot, 1, -.045, 1), foot,
            section(dome, 1, -.06, 1), dome,
            section(dome, .968, .72, .65, -.01),
            section(dome, .89, 1.43, .32, -.04),
            section(dome, .77, 1.94, .14, -.08),
            section(dome, .61, 2.32, .04, -.13),
            section(dome, .43, 2.48, 0, -.17),
            section(dome, .19, 2.55, 0, -.19)]
    # Keep one metal tone across the bend. The smooth normals supply
    # the highlight as the housing turns underneath the light.
    skin(rows, [seam, rim, skirt, rim, shutter('8295a1', 'bec5c5'),
                shutter(seam, 'b6c0c2')] + [shutter(shell, '99a8ad')]*4 +
         [shutter(crown, '99a8ad'), crown], crown, True)

    def conduit(points, radius, paint, clips=()):
        # Sweep one continuous tube, with a painted collar at each clip.
        # Relative to capped segments, this removes interior faces and
        # shares the rings at the bends. Neither run is vertical.
        points = list(map(Vector, points))
        rings, colors = [], []
        for i, point in enumerate(points):
            axis = (points[min(i+1, len(points)-1)] - points[max(i-1, 0)]).normalized()
            u = Vector((axis.y, -axis.x, 0)).normalized()*radius
            v = axis.cross(u)
            ring = [u*cos(j*tau/5) + v*sin(j*tau/5) for j in range(5)]
            rings.append([point+q for q in ring])
            if i:
                colors.append(paint)
            if i in clips:
                end = point.lerp(points[i+1], .17)
                rings.append([end+q*1.16 for q in ring])
                colors.append(skirt)
        skin(rings, colors, paint, True)

    for s in (-1, 1):
        line = [(s*x, y, z-.025) for *_, x, y, z in half[1:12]]
        conduit(line, .039, '394a54', (1, 3, 6, 8))
        # Each door follows the rising edge of the skirt. Wind the port
        # outlines in reverse so both inset rims face outboard.
        for y, w, h, rise in [(-.47, .40, 1.57, .32), (.48, .32, 1.29, .26)]:
            shape = [(-w+.07, .51), (w-.07, .51), (w, .58),
                     (w, h-rise-.06), (w-.06, h-rise), (-w+.12, h),
                     (-w+.06, h), (-w, h-.07)]
            if s < 0:
                shape.reverse()
            center = (.51+h-rise/2)/2
            skin([[(s*x, y+k*u, center+k*(v-center)) for u, v in shape]
                  for x, k in [(1.585, 1), (1.622, 1), (1.637, .92)]],
                 [seam, rim], '9eb0ba')
            for z in (.61, h-.20):
                b.box(s*1.628, y-w, z, .068, .077, .108, seam)
            b.box(s*1.651, y+.04, .85, .047, .30, .047, seam)
        # Rear doors and paired lower covers below the shutter.
        b.box(s*.53, -1.56, .50, .84, .09, .84, seam)
        b.box(s*.53, -1.62, .55, .76, .045, .74, skirt)
        b.box(s*.27, -1.65, .91, .19, .07, .058, gasket)
        for z in (.62, 1.10):
            b.box(s*.94, -1.62, z, .11, .11, .15, rim)
        b.box(s*.255-.25, 1.66, .47, .46, .064, .35, seam)
        b.box(s*.255-.25, 1.70, .49, .41, .047, .31, rim)
        b.box(s*.255-.25, 1.73, .57, .05, .04, .15, skirt)

    b.elevate((0, .22, 1.47))
    b.box(0, 1.485, 1.19, .86, .36, .56, collar, .05)
    # Dark water jackets, lighter collars and recessed muzzle bores.
    profile = [(1.12, .18), (1.79, .18), (1.84, .145), (1.97, .145),
               (2.00, .10), (2.91, .095), (2.92, .114), (3.01, .114),
               (3.02, .083), (4.34, .071), (4.40, .093), (4.55, .093),
               (4.55, .046), (4.29, .046)]
    for x in (-.265, .265):
        skin([[(x+r*cos(i*tau/10), y, 1.47-r*sin(i*tau/10)) for i in range(10)]
              for y, r in profile],
             [gasket, seam, gun, collar, gun, seam, collar, gasket, gun,
              collar, gun, '71808a', '151f26'], '090f13', True)
        for side in (-1, 1):
            a = (x+side*.112, 1.93, 1.455)
            d = (x+side*.112, 4.52, 1.455)
            b.rod(a, d, .026, gun, 6)
        line = [(x, y, z) for y, z in [(1.88, 1.35), (2.04, 1.21),
                (2.30, 1.19), (2.82, 1.25), (2.97, 1.39)]]
        conduit(line, .025, gun)
