"""After accommodation, engine casing and boat deck, in ship metres."""
from math import cos, sin, tau


PAINT = '#a1abaa'
LIGHT = '#b3bbba'
DECK = '#626765'
STEEL = '#788483'
WIRE = '#4a5759'
DARK = '#303b40'


def skin(yard, color, lo, hi, smooth=False):
    # Rings run from +X towards +Z as seen in ship coordinates.
    for i in range(len(lo)):
        yard.face(color, lo[i-1], hi[i-1], hi[i], lo[i], smooth=smooth)


def stack(yard):
    # Broad oval uptake with a rolled lip, recessed throat and soot band.
    n = 16

    def oval(y, scale):
        return [(2.18*scale*cos(i*tau/n), y, 50.5 + 3.58*scale*sin(i*tau/n))
                for i in range(n)]

    ring = oval(11.78, 1)
    stages = [(16.27, 1, PAINT), (17.96, 1, '#292f34')]
    stages += [(18.04, 1.03, DARK), (18.16, 1.03, '#41494a')]
    stages += [(18.16, .84, '#373e42'), (17.25, .84, '#20272a')]
    for y, scale, color in stages:
        upper = oval(y, scale)
        skin(yard, color, ring, upper, smooth=scale == 1)
        ring = upper
    yard.face('#191d20', *reversed(ring))
    if yard.fine:
        for y in (12.4, 15.8):
            skin(yard, STEEL, oval(y, 1.02), oval(y+.095, 1.02))
        for s in (-1, 1):
            yard.tube(STEEL, (s*.85, 11.8, 47), (s*.85, 16.85, 47), .105)
            for z in (44.5, 56):
                yard.tube(WIRE, (s*1.7, 15.83, 50.5), (s*5.2, 9.8, z), .038, 3)


def cowl(yard, x, z, top, radius):
    """Turn a round trunk through a quarter bend and flare its mouth."""
    n = 8

    def section(y, offset, turn, width):
        r = width*radius
        return [(x+r*cos(i*tau/n), y-r*sin(turn)*sin(i*tau/n),
                 z+offset+r*cos(turn)*sin(i*tau/n)) for i in range(n)]

    ring = section(9.7, 0, 0, .52)
    stages = [(top-radius, 0, 0, .52)]
    stages.append((top-.28*radius, .28*radius, tau/8, .69))
    stages.append((top, radius, tau/4, 1))
    stages += [(top, 1.09*radius, tau/4, .88), (top, .82*radius, tau/4, .8)]
    for y, offset, turn, width in stages:
        upper = section(y, offset, turn, width)
        color = DARK if width == .8 else LIGHT if width == .88 else PAINT
        skin(yard, color, ring, upper, smooth=True)
        ring = upper
    yard.face('#30393b', *reversed(ring))


def boat(yard, side, z, length, motor):
    # Bow at -Z. The sheer rises towards both stems.
    x = side*7.6
    profile = [(0, -1), (.72, -.63), (1, -.19), (.97, .43), (.68, .88), (.3, 1)]
    line = profile + [(-u,v) for u,v in reversed(profile[1:])]

    def ring(y, w, l):
        return [(x+u*w, y+.25*v*v, z+v*l*length/2) for u,v in line]

    keel = ring(10.1, .44, .8)
    gunwale = ring(11.13, 1.21, 1)
    rim = ring(11.26, 1.22, 1)
    yard.face(STEEL, *keel)
    skin(yard, PAINT, keel, gunwale)
    skin(yard, WIRE, gunwale, rim)
    for a, b in zip(rim, rim[1:] + rim[:1]):
        yard.face('#898474' if motor else '#aba795', a, (x, 11.49, z), b)
    if motor:
        yard.box(STEEL, x, 11.25, z-.64, 1.55, .86, 2.81, .3)
        yard.box(LIGHT, x, 12.1, z-.64, 1.72, .12, 2.97, .3)
        if yard.fine:
            for s in (-1, 1):
                for d in (-1.16, -.14):
                    yard.box(DARK, x+s*.78, 11.62, z+d, .035, .37, .87)
            yard.box(DARK, x, 11.62, z-2.05, .89, .37, .04)
    for s in (-1, 1):
        p = z+s*.31*length
        yard.box(WIRE, x, 9.76, p, 2.08, .67, .23)
        heel = (side*9.13, 9.78, p)
        elbow = (side*9.32, 12.51, p)
        head = (x, 13.06, p)
        yard.tube(STEEL, heel, elbow, .135, 4)
        yard.tube(PAINT, elbow, head, .125, 4)
        if yard.fine:
            yard.tube(WIRE, head, (x, 11.35, p), .049, 3)
            yard.tube(STEEL, (side*9.25, 11.84, p), (side*8.34, 12.85, p), .069, 3)
            yard.tube(WIRE, (side*9.18, 9.8, p+s*.93), elbow, .041, 3)
            yard.tube(STEEL, (x, 12.77, p), head, .14, 5)


def derrick(yard):
    head = (0, 13.2, 66.8)
    foot = (0, 10.28, 59.3)
    yard.tube(PAINT, (0, 9.74, 66.8), head, .205, 7)
    yard.tube(STEEL, (0, 10.43, 66.8), (0, 11.13, 59.3), .136, 5)
    yard.tube(WIRE, head, (0, 11.13, 59.3), .052, 3)
    yard.tube(WIRE, foot, (0, 11.13, 59.3), .042, 3)
    yard.box(STEEL, 0, 9.76, 59.3, .68, .62, .69)
    for side in (-1, 1):
        yard.tube(WIRE, head, (side*3, 9.8, 68.1), .041, 3)
        x = side*3.15
        yard.box(STEEL, x, 9.76, 62, 1.98, .45, 1.08)
        yard.tube(WIRE, (x-.85, 10.46, 62), (x+.85, 10.46, 62), .36, 6)
        if yard.fine:
            for d in (-.63, 0, .63):
                yard.tube(PAINT, (x+d-.069, 10.46, 62), (x+d+.069, 10.46, 62), .51, 7)
    if yard.fine:
        yard.tube(STEEL, (0, 13, 66.8), (0, 13.38, 66.8), .27)
        yard.tube(PAINT, (-1.3, 10.23, 66.8), (1.3, 10.23, 66.8), .095, 5)


def aft(yard):
    box = yard.box
    box('#909b9c', 0, 7.5, 50.65, 11.48, 2.04, 35.3, .98)
    box(PAINT, 0, 9.54, 50.65, 12.35, .26, 36.4, .88)
    box(DECK, 0, 9.8, 50.65, 12.26, .036, 36.31, .88)
    box(PAINT, 0, 9.81, 49.87, 6.22, 1.94, 10.86, .75)
    box(DECK, 0, 11.75, 49.87, 6.56, .18, 11.18, .77)
    stack(yard)
    derrick(yard)
    for z in (38.2, 57.31):
        box(STEEL, 0, 9.8, z, 4.45, .54, 2.65)
        box(LIGHT, 0, 10.34, z, 4.62, .12, 2.79)
        if yard.fine:
            for i in range(-2, 3):
                for j in (-1, 1):
                    box(WIRE, i*.88, 10.45, z+j*.63, .73, .052, 1.08)
    for side in (-1, 1):
        # The wide boat galleries begin abaft the forward AA positions.
        box(PAINT, side*7.84, 9.53, 46.41, 3.35, .26, 20.46)
        box(DECK, side*7.84, 9.78, 46.41, 3.29, .05, 20.38)
        for z in (36.7, 41.4, 46.1, 50.8, 55.5):
            box(STEEL, side*8.98, 7.5, z, .21, 2.1, .21)
            if yard.fine:
                yard.tube(STEEL, (side*8.96, 8.38, z), (side*7.64, 9.6, z), .106, 4)
        boat(yard, side, 39.85, 6.3, False)
        boat(yard, side, 48.32, 10.04, True)
        cowl(yard, side*3.97, 33.96, 12.58, 1.05)
        cowl(yard, side*4.06, 41.36, 13.48, 1.33)
        cowl(yard, side*4.21, 52.94, 13.57, 1.59)
        if yard.fine:
            # Stairs from the poop to the aft edge of the galleries.
            for x in (side*6.45, side*7.38):
                for h in (7.55, 8.4):
                    yard.tube(STEEL, (x, h, 58.85), (x, h+2.25, 56.55), .066, 3)
                for t in (0, .5, 1):
                    z = 58.85-2.3*t
                    y = 7.55+2.25*t
                    yard.tube(PAINT, (x, y, z), (x, y+.85, z), .05, 3)
            for i in range(1, 9):
                box(STEEL, side*6.915, 7.47+i*.25, 58.85-i*2.3/9, .95, .1, .27)
            for z in (57.2, 58.5):
                x = side*4.53
                yard.tube(PAINT, (x, 9.8, z), (x, 11.68, z), .268)
                yard.tube(STEEL, (x, 11.5, z), (x, 11.81, z), .443)
            for z in (35, 36.6, 38.2, 42.1, 43.7, 45.3, 49.5, 51.1, 52.7, 56.6, 58.2,
                      59.8, 61.4, 65.3, 66.9):
                x = side*5.78
                yard.face(DARK, *[(x, 8.92+.2*cos(i*tau/8), z+side*.2*sin(i*tau/8))
                                  for i in range(8)])
            for z in (40, 47.5, 55, 63.5):
                box(STEEL, side*5.78, 7.62, z, .12, 1.74, .85)
                box(PAINT, side*5.85, 7.71, z, .04, 1.57, .71)
            for z in (45.9, 48.4, 50.9):
                box(WIRE, side*3.12, 10.33, z, .075, .92, 1.82)
                for y in (10.63, 10.93):
                    box(PAINT, side*3.19, y, z, .15, .066, 1.93)
            for a, b in ((33.5, 36.16), (56.7, 67.83)):
                x = side*6.04
                for y in (10.29, 10.74):
                    yard.tube(STEEL, (x, y, a), (x, y, b), .046, 3)
                posts = round((b-a)/1.48)
                for i in range(posts+1):
                    z = a+(b-a)*i/posts
                    yard.tube(PAINT, (x, 9.82, z), (x, 10.76, z), .058, 3)
