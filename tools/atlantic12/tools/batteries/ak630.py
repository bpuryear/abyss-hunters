"""Deck-mounted AK-630 miniature, local +Y forward."""
from math import cos, sin, tau


def draw(b, pivot_y=0, worn=False, shrouded=False):
    steel, pale, edge = '8797a2', 'a5b3bb', 'bdc7cb'
    seam, dark, iron = '53616d', '202a32', '38434c'

    # Bare metal at the sleeve shoulder and mouth on weathered mounts.
    lip = steel if worn else seam
    collar = seam if worn else iron

    # Kirov’s forward pair shows a clean pale skirt between flanges.
    # Other fittings expose the radial stiffeners.
    circle = [(cos(i*tau/16), sin(i*tau/16)) for i in range(16)]
    foot = [(0, 1.22), (.023, 1.18), (.075, 1.18), (.075, 1.105), (.735, .838),
            (.735, .91), (.775, .91), (.775, .79), (.815, .79)]
    skirt = edge if shrouded else steel
    b.loft([[(x*r, y*r, z) for x, y in circle] for z, r in foot],
           [iron, steel, pale, skirt, seam, pale, steel, dark], rounded=True)
    if not shrouded:
        for x, y in circle:
            b.loft([[(x*r-y*t, y*r+x*t, z)
                     for r, t in [(a, -.018), (a+.095, -.018),
                                  (a+.095, .018), (a, .018)]]
                    for z, a in [(.075, 1.064), (.735, .789)]], pale, caps=False)

    b.train()

    # Raise a broad central ridge from the round shoulders. Leave the
    # forward ends of the two cheeks open above the sill.
    def section(z, radius, rise):
        half = [(.132, .812, 1), (.312, .76, .954), (.39, .719, .76),
                (.49, .659, .27), (.63, .515, 0), (.777, .252, 0),
                (.82, 0, 0), (.76, -.31, 0), (.58, -.58, 0),
                (.395, -.715, .51), (.31, -.755, .9)]
        points = [(-x, y, h) for x, y, h in half] + [(0, -.82, .84)] + half[::-1]
        return [(x if abs(x) <= .132 else x*radius, y*radius, z+h*rise)
                for x, y, h in points]

    rings = [section(*row) for row in [
        (.8, 1.02, 0), (.84, 1.02, 0), (.88, 1, 0), (1.07, .99, .09),
        (1.19, .935, .19), (1.26, .815, .235), (1.285, .68, .255)]]
    b.face(rings[0][::-1], seam)
    for k, (lo, hi, color) in enumerate(zip(rings, rings[1:],
            [steel, edge, pale, pale, pale, edge])):
        for j in range(0 if k < 2 else 1, len(lo)):
            b.curved([lo[j-1], lo[j], hi[j], hi[j-1]], color)

    # Run the slot over the crown to a blind end. Bridge each pair of
    # roof points separately to keep the changing camber across the top.
    roof = rings[-1]
    for s in (-1, 1):
        side = roof[::s]
        # From the front along the cheek toward the stern, then back
        # along the ridge. Wind the broad shoulder faces upward.
        for i in range(1, 4):
            b.curved([side[i], side[i+1], side[10-i], side[11-i]][::s], edge)
        b.curved(side[4:8][::s], edge)
        # The first point of roof is on the negative X cheek. Crossing
        # the two inner edges here used to leave a dark triangular fold.
        b.curved([side[0], (-s*.132, -.09, 1.54), side[10], side[1]][::-s], edge)
    b.curved([(-.132, -.09, 1.54), roof[10], roof[11], roof[12],
              (.132, -.09, 1.54)], edge)
    rim = [ring[0][1:] for ring in rings[2:]] + [(-.09, 1.54)]
    # Return the lip around a U-shaped sill just above the bearing.
    rim[0] = (.80852, 1.)
    inside = [(y*.89, 1.17+(z-1.17)*.86) for y, z in rim]
    for i, (p, q) in enumerate(zip(inside, inside[1:])):
        for s in (-1, 1):
            x = .132*s
            b.face([(x, *rim[i]), (x, *rim[i+1]), (x, *q), (x, *p)][::-s], seam)
        b.face([(.132, *p), (-.132, *p), (-.132, *q), (.132, *q)],
               [dark, seam, steel, seam, dark][i])
    b.face([(-.132, *rim[-1]), (.132, *rim[-1]), (.132, *inside[-1]),
            (-.132, *inside[-1])], seam)
    arc = [(-.132, *rim[0]), (-.097, .811, .922), (-.037, .812, .88),
           (.037, .812, .88), (.097, .811, .922), (.132, *rim[0])]
    inner = [(x, y*.89, z+inside[0][1]-rim[0][1]) for x, y, z in arc]
    for s in (-1, 1):
        b.curved(([(s*.132, .812, .88)] + arc[::s][-3:])[::s], pale)
    for j in range(1, len(arc)):
        b.curved([arc[j], arc[j-1], inner[j-1], inner[j]], seam)
    b.face(inner[::-1], dark)

    # Thin guard rail interrupted at the gun, on short dark brackets.
    rail = [(.885*sin(i*tau/16), .885*cos(i*tau/16), .968) for i in range(1, 16)]
    b.loft([[(x*(1+.019*cos(j*tau/5)), y*(1+.019*cos(j*tau/5)),
              z+.017*sin(j*tau/5)) for j in range(5)]
            for x, y, z in rail], iron, rounded=True)
    for x, y, z in rail[::3][:3] + rail[::-3][:3]:
        b.rod((x*.9, y*.9, z), (x, y, z), .032, seam, 3, cap=False)

    # Hiddensee reference, 25 August 1993. Small plates under the
    # interrupted handrail rotate with the housing.
    for sign in (-1, 1):
        for r, h, color in [(.077, .013, seam), (.07, .015, edge)]:
            b.face([(sign*(.469+u*.82+h*.57), .668-u*.57+h*.82, z)
                    for u,z in [(-r,.866), (r,.866), (r,.932), (-r,.932)]][::-sign], color)

    b.elevate((0, pivot_y, 1.17))
    profile = [(.48, .119), (.838, .119), (.87, .104), (2.29, .104),
               (2.31, .11), (2.452, .11), (2.46, .101)]
    b.loft([[(r*cos(i*tau/10), y, 1.17-r*sin(i*tau/10)) for i in range(10)]
            for y, r in profile], [iron, lip, dark, lip, collar, lip],
           top='11191e', rounded=True)
    # The same recessed black end plate shows through the central ring
    # and each of the six darker ferrules around it.
    b.loft([[(r*cos(j*tau/8), y, 1.17-r*sin(j*tau/8)) for j in range(8)]
            for y, r in [(2.46, .042), (2.476, .037)]], steel, caps=False)
    for i in range(6):
        x, z = .069*cos(i*tau/6), 1.17+.069*sin(i*tau/6)
        b.loft([[(x+r*cos(j*tau/6), y, z-r*sin(j*tau/6)) for j in range(6)]
                for y, r in [(2.46, .027), (2.476, .022)]], lip, caps=False)
