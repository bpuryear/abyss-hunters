"""Fleet tender cargo gear. Reach is measured from pedestal centre on deck.
The optional raised pose is for harbour studies only.
"""
from slip import *


def land_crane(x, y, z, reach, raised=False):
    _crane(x, y, z, reach, True, raised)


def yellow_crane(x, y, z, reach, raised=False):
    _crane(x, y, z, reach, False, raised)


def _crane(x, y, z, reach, lattice, raised):
    d = 1 if reach > 0 else -1
    span = abs(reach)
    scale = 1.14 if lattice else 1
    heel = 2.45 * scale
    axis = 7.4 * scale
    apex = 14.1 * scale
    run = span - heel
    drop = 2 * scale
    length = hypot(run, drop)
    angle = radians(57) if raised else atan2(-drop, run)
    ca, sa = cos(angle), sin(angle)

    def p(i, j, h):
        return (x + i, y + d*j, z + h)

    def block(i, j, h, w, l, height, color, k=0, top=None):
        box(*p(i, j, h), w, l, height, color, k, top)

    def axle(i, j, h, width, radius, color):
        rod(p(i-width/2, j, h), p(i+width/2, j, h), radius, color, 12)

    # The revolving machinery house rides above the service platform.
    for h, r, height, t, c in [
        (-.05, 2.38, .34, 1, shade), (.29, 2.18, 2.9, .83, steel),
        (3.19, 2.26, .24, 1, pale), (3.43, 2.15, .22, 1, black),
        (3.65, 2.23, .35, 1, shade)
    ]:
        post(x, y, z+h, r*scale, height, c, 20, t)
    w = 2.86 * scale
    block(0, -.65, 4, 2*w, 7.2, .52, steel, .58, deck)
    block(0, -1.42, 4.52, 2*w-.72, 5.18, axis-3.25, ash, .38, shade)
    block(0, -1.42, axis+1.27, 2*w-.47, 5.42, .16, pale, .38, steel)
    block(0, -3.99, 4.65, 2*w-1.38, .53, 2.28, shade, .1)
    for s in sides:
        for h in range(6):
            block(s*(w-.36), -2.32, 5.76+h*.22, .09, 1.92, .11, deck)
        block(s*(w-.36), -.42, 4.69, .085, .88, 1.97, steel)
        block(s*(w-.36), -.42, 6, .11, .56, .44, glass)
        rail(p(s*(w-.2), -3.59, axis+1.43), p(s*(w-.2), .65, axis+1.43), .86)
        rod(p(s*1.53, .87, 4.5), p(s*1.53, heel, axis), .38, steel, 6)
        rod(p(s*1.53, 2.5, 4.5), p(s*1.53, heel, axis), .27, ash, 6)
    axle(0, heel, axis, 3.7, .42, shade)
    # Outboard cab, wraparound glazing and projecting brow.
    cab = (1 if x >= 0 else -1) * (w-.63)
    block(cab, 1.94, 4.5, 1.78, 2.26, 1.29, ash, .22)
    block(cab, 1.94, 5.79, 1.75, 2.23, 1.38, glass, .2)
    for s in sides:
        for j in (1.08, 2.18, 2.8):
            block(cab+s*.87, j, 5.79, .1, .09, 1.38, pale)
    block(cab, 3.06, 5.79, .08, .1, 1.38, ash)
    block(cab, 1.94, 7.17, 2, 2.56, .18, pale, .22, steel)

    # Luffing frame, hoist drums and sheaves.
    for s in sides:
        head = p(s*.84, -.68, apex)
        for j in (-3.45, .68):
            rod(p(s*1.68, j, axis+1.39), head, .22, ash, 6)
        rod(p(s*1.68, -3.45, axis+1.39), p(-s*.84, -.68, apex), .095, steel)
        axle(s*.83, -.68, apex, .52, .55, deck)
        axle(s*.83, -.68, apex, .32, .58, ash)
    for j in (-2.065, 0):
        mid = (apex+axis+1.43)/2
        rod(p(-1.26, j, mid), p(1.26, j, mid), .12, steel)
    axle(0, -.68, apex, 2.7, .2, shade)
    axle(0, -1.65, axis+2.01, 2.25, .59, deck)
    for i in (-1.13, 0, 1.13):
        axle(i, -1.65, axis+2.01, .14, .72, steel)

    def boom(t, i=0, h=0):
        return p(i, heel+length*t*ca-h*sa, axis+length*t*sa+h*ca)

    # A tapered quadrangular truss on Land, welded box girders on Yellowstone.
    def section(t):
        factor = min(1, t/.17, (1-t)/.29)
        return (.68+.68*factor, .45+.88*factor) if lattice else (.57+.44*factor, .49+.64*factor)

    def corner(t, s, a):
        b, h = section(t)
        return boom(t, s*b, a*h)

    def shell(stations, color, lip=0):
        rings = []
        for t in stations:
            b, h = section(t)
            rings.append([boom(t, s*(b+lip), a*(h+lip))
                          for s, a in [(1,d), (1,-d), (-1,-d), (-1,d)]])
        loft(rings, color)

    if lattice:
        shell((0, .056), steel)
        shell((.96, 1), ash)
        stations = [0, .17, .71, 1]
        for s in sides:
            for a in sides:
                for u, v in zip(stations, stations[1:]):
                    rod(corner(u, s, a), corner(v, s, a), .165, white if a>0 else pale, 5)
            for n in range(20):
                u, v = .056+n*.0452, .056+(n+1)*.0452
                a = (-1)**n
                rod(corner(u, s, a), corner(v, s, -a), .11, pale, 4)
                rod(corner(u, a, s), corner(v, -a, s), .078, steel, 4)
                if n%4 == 0:
                    rod(corner(u, s, 1), corner(u, s, -1), .11, steel)
                    rod(corner(u, 1, s), corner(u, -1, s), .11, steel)
    else:
        stations = [0, .17, .71, 1]
        shell(stations, pale)
        for u, v in zip(stations, stations[1:]):
            for s in sides:
                rod(corner(u, s, -1), corner(v, s, -1), .095, shade, 4)
                rod(corner(u, s, 1), corner(v, s, 1), .106, white, 4)
        for u in (.14, .51, .72, .94):
            shell((u, u+.012), steel, .055)

    # Wire runs stay attached to the moving boom. Gravity keeps the falls vertical.
    for s in sides:
        rod(p(s*.83, -1.63, axis+2.5), p(s*.83, -.68, apex+.41), .06, black)
        rod(p(s*.83, -.68, apex+.41), corner(.92, s, 1), .079, deck)
        rod(p(s*.71, -.68, apex+.23), boom(.99, s*.4, .62), .056, black)
    tx, ty, tz = boom(1)
    rod((tx-.98, ty, tz), (tx+.98, ty, tz), .61, shade, 12)
    hook = tz - (7.2 if raised else 2.84)
    for s in sides:
        rod((tx+s*.61, ty, tz), (tx+s*.35, ty, hook), .062, black)
        post(tx+s*.35, ty, hook-.35, .09, .7, gold, 6)
    rod((tx-.39, ty, hook), (tx+.39, ty, hook), .41, deck, 10)
    post(tx, ty, hook-.81, .14, .52, black)
    rod((tx, ty, hook-.81), (tx+.28, ty, hook-.67), .1, black)

    # The stowage saddle stays on deck when the boom is raised.
    rest = span*.84
    t = (rest-heel)/run
    b, h = section(t)
    seat = axis-drop*t-h*length/run-(.1 if lattice else 0)
    block(0, rest, seat-.31, 2*b+.94, .81, .31, shade)
    for s in sides:
        block(s*(b+.29), rest, seat, .2, .64, .62, steel)
        block(s*1.43, rest, 0, .74, 1.76, .21, shade)
        for j in sides:
            rod(p(s*1.43, rest+j*.65, .2), p(s*b, rest, seat-.2), .17, steel, 6)
        rod(p(s*1.43, rest, .2), p(-s*b, rest, seat-.2), .11, ash)
