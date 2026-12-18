"""Kidd class elevated LAMPS I landing area, bow +Y, dimensions in metres."""
from slip import *


def _net(start, end, outward, count):
    """Outboard safety nets hinged down clear of the landing plane."""
    step = (V(end) - V(start)) / count
    reach = V((*outward, -.25))
    for i in range(count):
        def point(u, v):
            return V(start) + step * (i + .015 + .97 * u) + reach * v

        for a, b in [((0, 0), (1, 0)), ((1, 0), (1, 1)),
                     ((1, 1), (0, 1)), ((0, 1), (0, 0))]:
            rod(point(*a), point(*b), .049, ash, 3)
        for u in (.12, .88):
            rod(point(u-.055, 0), point(u+.055, 0), .084, shade, 3)

        # Thin two-sided webbing strips across the open frame.
        def web(points):
            points = [point(u, v) for u, v in points]
            add(points, '63747a')
            add(points[::-1], deck)

        for j in range(1, 7):
            u = j/7
            web([(u-.006, 0), (u+.006, 0), (u+.006, 1), (u-.006, 1)])
        for j in range(1, 3):
            v = j/3
            web([(0, v-.014), (1, v-.014), (1, v+.014), (0, v+.014)])


def pad(y, z):
    # White diagonal approaches, athwartships line, circle and clipped corners
    # based on sister Chandler's stern view (navysite.de/dd/ddg996_1.jpg).
    paint = 'dedfd2'
    surface = z + .022
    add(ring(0, y, surface, 16.12, 20.94, .82), '4d5e67')
    for i in range(8):
        add(ring((i-3.5)*1.92, y, surface+.006, 1.90, 19.60),
            ('4a5b65', '4c5c66', '485963')[i % 3])

    spot = y - .66
    outline = ring(0, spot, surface+.022, 14.65, 17.54, 1.45)
    join(ring(0, spot, surface+.022, 15.02, 17.91, 1.56), outline, paint)
    circle(0, spot, surface+.034, 4.01, .31, paint)
    stripe(-7.4, spot, surface+.041, 7.4, spot, .29, paint)
    for s in sides:
        stripe(-s*5.95, spot-8.77, surface+.053+s*.006,
               s*7.47, spot+11.02, .33, paint)

    # Flush tie-down sockets, omitted where the guide lines cross.
    for row in range(-5, 6):
        for col in range(-4, 5):
            x, dy = 1.48*col, 1.49*row
            if (not row or abs(hypot(x, dy)-4.16) < .34
                    or abs(abs(x)-.678*abs(dy)) < .4):
                continue
            add([(x+.105*cos(a*pi/3), spot+dy+.105*sin(a*pi/3),
                  surface+.018) for a in range(6)], black)
            stripe(x-.083, spot+dy, surface+.025, x+.083, spot+dy, .036, steel)

    def light(x, sy):
        # Bezel and flush lens share a lip. Drop the buried bottom faces.
        def edge(r, height):
            return [(x+r*cos(i*pi/3),sy+r*sin(i*pi/3),z+height) for i in range(6)]
        lip=edge(.097,.119)
        join(edge(.144,.025),lip,black)
        add(lip,'94edce')

    for s in sides:
        _net((s*8.16, y-9.4, z-.08), (s*8.16, y+9.8, z-.08), (s*1.06, 0), 6)
        for i in range(6):
            light(s*7.81, y-8.4+i*3.36)
    _net((-7.12, y-10.45, z-.08), (7.12, y-10.45, z-.08), (0, -1.06), 4)
    for i in range(5):
        light((i-2)*3.18, y-10.04)
