"""Project 61 Volna miniature. Bow +Y. Exterior proportions after
missilery.info/missile/m1 and Commons File:SA-N-1_launcher.jpg.
"""
from math import cos, sin, tau


def draw(b):
    light, grey, steel = 'c6cecb', 'a5b2b3', '819093'
    shade, seam, black = '59696d', '35454b', '1b282f'
    ivory, red, blue = 'e2e3da', 'a14b35', '304d61'
    pivot = 3.29
    sides = (-1, 1)

    # Fixed red lead coaming, lower flange and paired split deck covers.
    b.post(0, 0, 0, .77, .266, red, 14)
    b.post(0, 0, .237, .793, .09, steel, 14)
    b.post(0, 0, .322, .71, .043, seam, 14)
    for s in sides:
        x = s*1.65
        b.box(x, 0, 0, 1.12, 1.55, .113, shade, .106)
        for k in sides:
            b.box(x, k*.379, .105, 1.09, .72, .101, steel, .073, grey)
            for i in sides:
                b.box(x+i*.419, k*.736, .161, .127, .078, .082, light)

    b.train()
    b.post(0, 0, .352, .747, .051, steel, 14)
    b.post(0, 0, .396, .703, .317, grey, 14)
    b.post(0, 0, .705, .766, .094, steel, 14, .904)
    b.box(0, 0, .792, .932, .978, .955, grey, .122, t=.93)
    b.post(0, 0, 1.73, .434, .175, shade, 12)
    # Flared gearbox with a bolted waist and the narrow crown between forks.
    b.loft([b.ring(0, y, z, w, l, .125) for y, z, w, l in [
        (0, 1.866, .903, .96), (-.139, 2.124, 1.14, 1.68),
        (-.166, 2.8, 1.29, 1.91), (-.164, 3.038, 1.232, 1.78),
        (-.111, 3.204, .69, 1.236)]], grey, light)
    b.box(0, -.16, 2.771, 1.369, 1.99, .074, steel, .149, light)
    b.rod((-.254, 0, pivot), (.254, 0, pivot), .309, grey, 14)
    for s in sides:
        b.box(0, s*.488, .926, .671, .069, .654, steel, .031, light)
        for i in sides:
            b.box(i*.189, s*.524, 1.325, .058, .054, .183, light)
        for i in range(-2, 3):
            b.box(i*.221, -.16+s*.988, 2.704, .068, .063, .094, shade)
        b.rod((s*.563, 0, pivot), (s*.907, 0, pivot), .351, grey, 14)
        b.box(s*.744, 0, 2.614, .398, 1.231, .686, grey, .054, light, t=.743)
        b.rod((s*.886, 0, pivot), (s*.97, 0, pivot), .23, shade, 12)

    b.elevate((0, 0, pivot))
    for s in sides:
        x = s*1.89
        b.rod((s*.949, 0, pivot), (s*1.746, 0, pivot), .176, grey, 12)
        b.rod((s*1.625, 0, pivot), (s*1.763, 0, pivot), .232, steel, 12)
        b.box(x, .22, pivot-.161, .419, 4.53, .339, grey, .041, light)
        b.box(x, .22, pivot-.228, .317, 4.469, .081, seam)
        b.box(x, .22, pivot-.264, .371, 4.434, .041, steel)
        b.rod((s*2.073, 0, pivot), (s*2.151, 0, pivot), .14, steel, 10)
        b.rod((s*2.145, 0, pivot), (s*2.175, 0, pivot), .099, light, 10)
        for i in sides:
            b.box(x+i*.174, .214, pivot+.172, .053, 4.387, .045, grey, 0, light)
            b.box(x+i*.211, .22, pivot-.067, .027, 4.321, .052, steel)
        # Curved cheek over the outer part of each slide.
        b.loft([[(x+s*.119+k*.044, 1.519+.736*cos(i*tau/20),
                  pivot+.149+.387*sin(i*tau/20)) for i in range(11)]
                for k in sides], steel, grey)
        for y in (-1.611, .301, 1.939):
            b.box(x, y, pivot-.365, .155, .185, .115, shade)
            b.box(x+s*.213, y, pivot-.097, .053, .104, .149, red)

        # Suspended two-tone display rounds. Dark inset tails and swept fins.
        h = pivot-.502
        last = None
        for y, r, paint in [
            (-3.025, .146, black), (-3.119, .182, seam), (-3.114, .265, steel),
            (-2.967, .265, grey), (-1.389, .265, light), (-1.284, .267, steel),
            (-1.089, .193, grey), (-1.048, .193, blue), (1.987, .193, ivory),
            (2.047, .193, steel), (2.696, .191, ivory), (2.736, .189, blue),
            (3.177, .126, light), (3.592, .009, ivory)
        ]:
            rim = [(x+r*cos(i*tau/12), y, h-r*sin(i*tau/12)) for i in range(12)]
            if last is None:
                b.add(rim[::-1], black)
            else:
                for j in range(12):
                    b.smooth.add(len(b.f))
                    b.add([last[j-1], last[j], rim[j], rim[j-1]], paint)
            last = rim
        b.add(last, light)
        for i in range(4):
            a = (i+.5)*tau/4
            for outline, paint in [
                ([(-3.083, .246), (-3.145, 1.087), (-2.722, 1.087), (-2.45, .246)], grey),
                ([(-.994, .177), (-.845, .608), (-.663, .608), (-.341, .177)], light),
                ([(2.087, .176), (2.132, .392), (2.216, .392), (2.451, .176)], ivory)
            ]:
                b.loft([[(x+r*cos(a)-w*sin(a), y, h+r*sin(a)+w*cos(a))
                         for y, r in outline] for w in (-.019, .019)], paint, light)
