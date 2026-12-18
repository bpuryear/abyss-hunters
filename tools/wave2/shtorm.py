"""Project 1134A, B-187. Empty as in AdmiralYumashev1985.jpg.
Exterior details estimated from missilery.info/files/m/shtorm/minsk.jpg.
"""
from math import cos, sin, tau


def draw(b):
    light, grey, steel = 'c9d1cf', 'a4b3b8', '85969e'
    dark, seam, red = '596a72', '303f47', '944c40'
    sides = (-1, 1)
    y, z = .82, 3.68

    # Deck sockets and separate paired covers beneath the guides.
    b.post(0, 0, 0, .934, .13, red, 20)
    b.post(0, 0, .12, .891, .097, steel, 20)
    b.post(0, 0, .21, .79, .117, seam, 20)
    for s in sides:
        x = s*1.82
        b.box(x, 0, .002, 1.19, 1.49, .129, dark, .13)
        for k in sides:
            b.box(x, k*.363, .121, 1.143, .701, .106, steel, .074, grey)
            for i in sides:
                b.box(x+i*.39, k*.714, .146, .171, .089, .139, light)

    b.train()
    b.post(0, 0, .317, .841, .093, grey, 20)
    b.post(0, 0, .405, .813, 1.788, grey, 20, .864)
    b.post(0, 0, .768, .804, .045, steel, 20)
    b.post(0, 0, 2.18, .745, .15, steel, 20)
    b.post(0, 0, 2.319, .782, .148, grey, 20, 1.11)
    for i in range(5):
        h = .58+i*.326
        for s in sides:
            b.box(s*.149, -.875+.062*h, h, .036, .165, .042, steel)
        b.box(0, -.95+.062*h, h, .334, .04, .046, light)

    # Cantilevered cabinet, round nose, rear catwalk guard.
    b.loft([b.ring(0, -.614, h, w, length, .119) for h, w, length in [
        (2.419, 1.45, 3.604), (2.575, 1.595, 3.869),
        (3.46, 1.595, 3.869), (3.549, 1.499, 3.78)]], grey, light)
    b.rod((-.78, y, z), (.78, y, z), .668, grey, 20)
    b.box(0, -.961, 3.528, 1.546, 3.101, .079, steel, .081, light)
    b.rod((0, -2.53, 3.053), (0, -2.582, 3.053), .383, steel, 16)
    b.rod((0, -2.58, 3.053), (0, -2.603, 3.053), .35, grey, 16)
    b.rod((-.66, -2.362, 4.116), (.66, -2.362, 4.116), .025, light, 5)
    for s in sides:
        for j in range(4):
            b.post(s*.66, -2.362+j*.818, 3.589, .024, .538, steel, 5)
        b.rod((s*.66, -2.362, 4.116), (s*.66, .123, 4.116), .026, light, 5)
        for p, length in [(-2.051, .717), (-1.136, 1.046), (-.124, .841)]:
            b.box(s*.798, p, 2.666, .039, length, .708, dark)
            b.box(s*.824, p, 2.69, .033, length-.051, .661, grey)
            for k in sides:
                b.box(s*.858, p+k*.211, 3.016, .053, .068, .103, steel)
            b.box(s*.888, p, 3.044, .033, .469, .039, light)
        b.rod((s*.755, y, z), (s*.871, y, z), .497, steel, 16)
        b.rod((s*.865, y, z), (s*.937, y, z), .406, dark, 16)

    b.elevate((0, y, z))
    for s in sides:
        x = s*1.82
        b.rod((s*.924, y, z), (s*1.676, y, z), .303, grey, 16)
        b.rod((s*1.414, y, z), (s*1.651, y, z), .339, steel, 16)
        # Solid back with a sloping head, open dark track and twin lips below.
        profile = [(-3.19, -.217), (2.761, -.217), (2.761, .242),
                   (2.682, .341), (.06, .341), (-2.98, .061), (-3.19, .015)]
        b.loft([[(x+i*.264, y+p, z+h) for p,h in profile] for i in sides], grey)
        b.box(x, y-.214, z-.316, .494, 5.894, .104, seam)
        for k in sides:
            b.box(x+k*.211, y-.214, z-.367, .092, 5.873, .103, steel)
            b.box(x+k*.264, y-.213, z-.189, .031, 5.88, .048, light)
        b.rod((x+s*.249, y, z+.142), (x+s*.319, y, z+.142), .242, steel, 14)
        b.rod((x+s*.315, y, z+.142), (x+s*.351, y, z+.142), .211, light, 14)
        # Rounded fairing peeking over the tapered rear of each beam.
        b.loft([[(x+k*.221, y-1.643+.363*cos(i*tau/20), z+.093+.281*sin(i*tau/20))
                 for i in range(11)] for k in sides], grey, light)
        for p in (-1.47, 1.452):
            b.box(x+s*.283, y+p, z+.009, .072, .274, .223, steel)
            for k in sides:
                b.box(x+s*.322, y+p+k*.074, z+.022, .057, .046, .218, light)
        for p in (-2.586, -1.961, -.986, -.284, .542, 2.171):
            b.box(x+s*.265, y+p, z-.098, .034, .486, .073, dark)
            b.box(x+s*.296, y+p, z-.072, .045, .513, .052, light)
