"""Take, summer 1944. Bridge, signal deck and forward rig."""
from math import cos, sin, tau


def bridge(b):
    steel, edge, shadow = '#72787b', '#959b9e', '#464e53'
    dark, glass, deck = '#25292b', '#233b43', '#755446'
    box, tube = b.box, b.tube

    def rail(y, path):
        for x, z in path:
            tube(steel, (x, y, z), (x, y+.85, z), .031, 3)
        for (x, z), (u, v) in zip(path, path[1:]):
            for h in (.42, .85):
                tube(edge, (x, y+h, z), (u, y+h, v), .025, 3)

    # The chart house straddles the break in the forecastle.
    box(steel, 0, 2.55, -15.71, 3.62, 4.54, 3.24, .24)
    box(steel, 0, 4.44, -19.29, 3.94, 2.65, 4.92, .44)
    box(shadow, 0, 6.96, -18.08, 4.12, .13, 7.42, .48)
    box(steel, 0, 7.09, -18.08, 4.84, .19, 7.6, .54)
    box(deck, 0, 7.28, -18.12, 4.7, .03, 7.45, .54)

    # Forward enclosed wheelhouse with a projecting visor and open wings.
    box(steel, 0, 7.29, -19.39, 3.8, 1.18, 4.72, .53)
    box(glass, 0, 8.47, -19.63, 3.76, .82, 4.2, .52)
    box(shadow, 0, 9.29, -19.38, 4.15, .11, 4.96, .58)
    box(edge, 0, 9.4, -19.38, 4.22, .14, 4.98, .59)
    box(steel, 0, 9.54, -19.38, 4.1, .04, 4.86, .55)
    for i in range(-3, 4, 1 if b.fine else 3):
        box(edge, i*.45, 8.46, -21.74, .064, .84, .075)
    for s in (-1, 1):
        for z in ([-21.2, -20.47, -19.74, -19.01, -18.28, -18.05]
                  if b.fine else [-21.2, -18.05]):
            box(steel, s*1.89, 8.46, z, .09, .84, .09)
        box(steel, s*2.35, 7.28, -18.6, .14, .87, 3.86)
        box(steel, s*2.13, 7.28, -20.49, .49, .87, .12)
        box(edge, s*2.33, 8.15, -18.6, .18, .06, 3.86)
        box(shadow, s*2.34, 7.51, -20.09, .18, .51, .82)
        box('#279b58' if s > 0 else '#b63527', s*2.41, 7.6, -20.18,
            .09, .28, .53)
        if b.fine:
            # Wing lookout with a short outboard-facing signal lamp.
            x = s*2.18
            tube(steel, (x, 7.3, -17.69), (x, 8.68, -17.69), .085, 5)
            tube(shadow, (x-s*.16, 8.67, -17.57), (x+s*.17, 8.76, -17.83), .19, 8)
            tube('#d3cdbc', (x+s*.16, 8.76, -17.82), (x+s*.19, 8.77, -17.85), .147, 8)
            rail(7.31, [(s*2.34, -16.69), (s*2.34, -15.5)])
            rail(7.31, [(s*2.34, -14.92), (s*1.82, -14.37)])
            for z in (-19.51, -18.42, -17.31):
                tube(edge, (s*2.42, 7.28, z), (s*2.42, 8.15, z), .047, 3)
            tube(steel, (s*2.31, 8.21, -17.14), (s*2, 9.34, -17.14), .047)
            tube(steel, (s*1.95, 6.24, -19.56), (s*2.35, 7.1, -19.56), .083)
            # Scuttles, recessed doorway and swung-back watertight door.
            for z in (-20.86, -20.1, -17.61):
                tube(shadow, (s*1.96, 6.07, z), (s*2.02, 6.07, z), .213, 8)
                tube(dark, (s*2.01, 6.07, z), (s*2.04, 6.07, z), .148, 8)
            box(dark, s*1.97, 4.65, -18.96, .043, 1.83, .78)
            box(edge, s*2, 4.65, -18.13, .089, 1.83, .76)
            box(steel, s*2.05, 4.75, -18.13, .03, 1.63, .6)
            # Access from the waist to the signal deck.
            for z in (-15.45, -14.93):
                tube(edge, (s*2.28, 2.56, z), (s*2.52, 8.13, z), .032, 4)
            for i in range(14):
                x = s*(2.29 + i*.014)
                tube(steel, (x, 2.9+i*.32, -15.45), (x, 2.9+i*.32, -14.93), .028, 4)

    # Compass platform, binocular stands and transverse optical rangefinder.
    box(shadow, 0, 9.58, -19.43, 3.26, .09, 3.73, .44)
    box(deck, 0, 9.67, -19.43, 3.09, .03, 3.58, .4)
    box(steel, 0, 9.66, -21.25, 3.05, .74, .12)
    for s in (-1, 1):
        box(steel, s*1.53, 9.66, -20.16, .12, .74, 2.3)
        if b.fine:
            x = s*.88
            tube(steel, (x, 9.7, -20.4), (x, 10.99, -20.4), .108)
            box(shadow, x, 10.9, -20.43, .4, .13, .28)
            for dx in (-.112, .112):
                p = (x+dx+s*.18, 11.18, -20.83)
                tube(steel, (x+dx-s*.12, 11.04, -20.18), p, .105, 6)
                tube(dark, p, (p[0]+s*.016, 11.19, -20.87), .092, 5)
            tube(edge, (s*1.53, 10.41, -21.26), (s*1.53, 10.41, -19.01), .051, 4)
            rail(9.58, [(s*1.56, -19.05), (s*1.76, -18.2),
                        (s*1.44, -17.2), (s*.39, -17.2)])
            tube(edge, (s*1.56, 10.39, -21.22), (s*1.56, 11.55, -21.22), .029)
    if b.fine:
        tube(edge, (-1.53, 10.41, -21.25), (1.53, 10.41, -21.25), .051, 4)
        for x in (-.82, 0, .82):
            tube(edge, (x, 9.65, -21.31), (x, 10.4, -21.31), .052, 3)
        # Binnacle inboard of the forward screen.
        tube(steel, (0, 9.69, -20.08), (0, 10.59, -20.08), .155)
        tube(shadow, (0, 10.58, -20.08), (0, 10.9, -20.08), .25, 8)
        tube(edge, (0, 10.9, -20.08), (0, 10.96, -20.08), .19, 8)
        for x in (-.32, .32):
            tube(edge, (x, 7.31, -16.56), (x, 9.57, -16.93), .044, 4)
            tube(edge, (x, 9.57, -16.93), (x, 10.43, -17.2), .04, 3)
        for i in range(7):
            z = -16.61-i*.05
            tube(steel, (-.32, 7.61+i*.31, z), (.32, 7.61+i*.31, z), .037, 3)
    tube(steel, (0, 9.69, -18.42), (0, 10.78, -18.42), .38, 8)
    box(shadow, 0, 10.73, -18.42, .86, .66, .79, .09)
    tube(steel, (-1.54, 11.13, -18.42), (1.54, 11.13, -18.42), .172, 8)
    for s in (-1, 1):
        tube(edge, (s*1.28, 11.13, -18.42), (s*1.61, 11.13, -18.42), .239)
        if b.fine:
            tube(dark, (s*1.45, 11.13, -18.55), (s*1.45, 11.13, -18.68), .118)

    # Elevated after platform and its exposed supporting columns.
    box(steel, 0, 7.3, -14.71, 3.32, .14, .81)
    box(shadow, 0, 7.43, -12.93, 3.48, .19, 4.76, .55)
    box(steel, 0, 7.62, -12.93, 3.56, .49, 4.76, .55)
    box(shadow, 0, 8.11, -12.93, 3.33, .025, 4.52, .53)
    for s in (-1, 1):
        tube(steel, (s*1.12, 2.54, -11.05), (s*1.12, 7.5, -11.05), .126)
        if b.fine:
            tube(shadow, (s*1.12, 6.56, -11.05), (s*1.12, 7.5, -12.2), .08)
            tube(edge, (s*1.68, 8.13, -14.45), (s*1.68, 8.13, -11.15), .047)
            rail(8.13, [(s*1.68, -14.47), (s*1.68, -12.76),
                        (s*1.68, -11.15), (s*1.1, -10.64)])
            # Steps to signal deck and flag locker.
            for i in range(3):
                box(steel, s*1.04, 7.32+i*.24, -15.95+i*.25, .67, .21, .26)
            tube(edge, (s*1.37, 8.14, -16.04), (s*1.68, 8.98, -14.47), .033, 3)
            box(steel, s*1.22, 8.13, -13.43, .51, .63, 1.04)
            box(edge, s*1.22, 8.76, -13.43, .57, .06, 1.12)
    if b.fine:
        for y in (8.55, 8.98):
            tube(edge, (-1.1, y, -10.64), (1.1, y, -10.64), .026, 3)

    # Type 22 radar with two flared horns on a separate light tower.
    for s in (-1, 1):
        for z in (-15.81, -15.03):
            tube(steel, (s*.43, 7.31, z), (s*.35, 12.06, z), .075, 4)
        if b.fine:
            for i in range(5):
                y = 7.58+i*.86
                x = s*(.425-i*.014)
                tube(shadow, (x, y, -15.81), (x, y, -15.03), .049, 4)
                tube(steel, (x, y, -15.03), (x, y+.86, -15.81), .04, 4)
    box(shadow, 0, 12, -15.42, 1.09, .24, 1.1)
    tube(steel, (0, 12.23, -15.36), (0, 13.92, -15.36), .109)
    for y, offset in ((12.8, -.33), (13.84, .33)):
        z = -15.36+offset
        tube(shadow, (0, y, -14.81), (0, y, z-.48), .114)
        def rim(i, radius, depth):
            return (radius*cos(i*tau/8), y+radius*sin(i*tau/8), z-depth)
        for i in range(8):
            j = i-1
            b.face(steel, rim(i, .11, .43), rim(j, .11, .43),
                   rim(j, .41, 1.16), rim(i, .41, 1.16))
            b.face(edge, rim(i, .41, 1.16), rim(j, .41, 1.16),
                   rim(j, .35, 1.16), rim(i, .35, 1.16))
            b.face(dark, rim(i, .35, 1.16), rim(j, .35, 1.16), (0, y, z-.58))

    # Raked tripod, shrinking triangular spreaders and signal yards.
    def legs(y):
        t = (y-8.13)/9.65
        a = 1.09-.97*t
        return [(-a, y, -11.15), (a, y, -11.15), (0, y, -13.38+2*t)]

    for p, q in zip(legs(8.13), legs(17.78)):
        tube(steel, p, q, .086)
    for level in ((9.68, 11.34, 13, 14.66, 16.32) if b.fine else (11.34, 14.66)):
        pts = legs(level)
        for i in range(3):
            tube(shadow, pts[i-1], pts[i], .052, 4)
    box(shadow, 0, 17.68, -11.26, .41, .24, .46)
    tube(shadow, (0, 17.58, -11.24), (0, 19.52, -11.08), .089)
    tube(steel, (-3.83, 15.97, -11.23), (3.83, 15.97, -11.23), .086)
    tube(steel, (-2.08, 17.86, -11.24), (2.08, 17.86, -11.24), .058)
    for s in (-1, 1):
        tube(dark, (0, 18.87, -11.11), (s*3.75, 15.97, -11.23), .025, 4)
        if b.fine:
            tube(dark, (s*3.75, 15.97, -11.23), (s*.88, 11.34, -11.15), .023, 4)
            for x in (2.03, 2.91):
                tube(shadow, (s*x, 15.97, -11.23), (s*1.42, 8.12, -13.88), .016, 4)
            tube(steel, (0, 18.31, -11.16), (s*1.74, 18.95, -11.19), .039, 4)
