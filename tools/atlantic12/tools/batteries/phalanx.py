"""Early Mk 15, local +Y forward. Form study after the USS King photo
in NavWeaps' Phalanx gallery (WNUS_Phalanx_King_pic.jpg).
"""
from math import cos, sin, tau


def draw(b):
    body, edge, light = '94a6ac', 'b6c2c3', 'cdd4d1'
    seam, shadow, iron = '637681', '394b56', '192633'
    ivory, chalk = 'e5e5db', 'f4f3e9'

    def shell(rows, colors, smooth=False):
        b.add(rows[0][::-1], colors[0])
        for lo, hi, color in zip(rows, rows[1:], colors):
            for i in range(len(lo)):
                if smooth:
                    b.smooth.add(len(b.f))
                b.add([lo[i-1], lo[i], hi[i], hi[i-1]], color)
        b.add(rows[-1], colors[-1])

    # Cabinet with recessed access covers, corner posts and keeper plates.
    b.box(0, 0, 0, 1.8, 1.8, .09, seam, .07)
    b.box(0, 0, .09, 1.74, 1.74, .75, body, .08)
    for x in (-.824, .824):
        for y in (-.824, .824):
            b.rod((x, y, .07), (x, y, .87), .071, edge, 7)
    for i in range(4):
        def trim(a, z, width, height, depth, color):
            x, y = [(0, 1), (1, 0), (0, -1), (-1, 0)][i]
            b.add([(x*(.87+depth)+y*u, y*(.87+depth)-x*u, v)
                   for u, v in [(a+width/2, z), (a-width/2, z),
                                (a-width/2, z+height), (a+width/2, z+height)]], color)
        trim(0, .125, 1.52, .68, .005, shadow)
        trim(0, .145, 1.48, .64, .01, body)
        trim(0, .164, 1.45, .6, .014, body)
        trim(0, .43, .204, .072, .018, seam)
        trim(0, .482, .15, .014, .022, light)
        for a in (-.69, -.33, .33, .69):
            for z in (.19, .693):
                trim(a, z, .039, .04, .018, seam)
                trim(a, z+.013, .039, .027, .022, light)
    b.box(0, 0, .84, 1.8, 1.8, .065, seam, .08, shadow)
    b.rod((0, 0, .905), (0, 0, 1), .81, shadow, 16)

    b.train()
    b.box(0, 0, 1, 1.76, 1.72, .16, body, .12, edge)
    b.box(0, 0, 1.16, 1.53, 1.45, .42, seam, .06)
    b.box(0, -.27, 1.58, 1.28, .91, .82, body)
    # Two rising shoulders with the small early drum between them.
    b.rod((0, .15, 2), (0, .76, 2), .315, shadow, 12)
    b.rod((0, .76, 2), (0, .802, 2), .294, body, 12)
    b.rod((0, .8, 2), (0, .89, 2), .127, seam, 8, .8)
    b.box(0, .68, 1.575, .42, .32, .27, edge, .04, dy=.07, t=.8)
    for s in (-1, 1):
        def cheek(z, outer, fore, aft):
            return [(s*x, y, z) for x, y in [
                (.327, aft), (outer, aft), (outer, fore), (.327, fore)]][::s]
        shell([cheek(*row) for row in [
            (1.155, .758, .81, -.752), (1.59, .758, .81, -.752),
            (2.15, .737, .552, -.748), (2.41, .672, .44, -.66)]],
            [body, 'a3b2b7', edge])
        # Dark sloping edging and the exposed diagonal steps on USS King.
        b.rod((s*.35,.83,1.58),(s*.35,.448,2.38),.038,shadow,5)
        b.rod((s*.732,.83,1.58),(s*.655,.448,2.38),.036,seam,5)
        # Steps and diagonal braces along the inclined forward faces.
        for z, y in [(1.68, .787), (2.02, .63), (2.36, .486)]:
            b.box(.514*s, y, z, .298, .181, .034, edge)
            for x in (.401, .627):
                b.rod((x*s, y+.055, z), (x*s, y+.04, z-.122), .022, seam, 4)
        for y, z in [(-.4, 1.87), (.25, 1.87), (-.129, 2.239)]:
            b.box(.745*s, y, z, .114, .204, .042, edge)
            for dy in (-.083, .083):
                b.rod((.798*s, y+dy, z), (.737*s, y+dy, z-.091), .02, seam, 4)
        b.box(.757*s, -.24, 1.228, .024, .741, .279, seam)
        b.box(.771*s, -.24, 1.25, .02, .69, .234, body)
    b.box(0, -.055, 2.41, 1.338, 1.198, .044, shadow, .05)
    b.box(0, -.055, 2.454, 1.354, 1.224, .518, body, .055, dy=.058, t=.88)
    b.box(0, .012, 2.972, 1.192, 1.096, .06, edge, .049)
    b.box(0, .56, 2.461, .91, .094, .485, shadow)
    b.box(0, .604, 2.491, .747, .036, .383, iron)
    for s in (-1, 1):
        b.box(s*.535, .508, 2.706, .159, .203, .152, edge, .024)
        b.rod((s*.535, .603, 2.782), (s*.535, .64, 2.782), .061, seam, 8)
    # The radome is part of the rotating body. Fine bands suggest the
    # removable cover and the break under the rounded cap.
    profile = [(3.03, .55), (3.082, .55), (3.082, .518),
               (4.16, .518), (4.173, .518), (4.306, .501),
               (4.433, .449), (4.541, .366), (4.623, .259),
               (4.677, .134), (4.696, .044)]
    shell([[(r*cos(i*tau/18), -.012+r*sin(i*tau/18), z)
            for i in range(18)] for z, r in profile],
          [seam, light, ivory, light, ivory, ivory, ivory, chalk, chalk, chalk], True)

    b.elevate((0, .3, 2.66))
    def sleeve(y, end, r, color, taper=1):
        b.rod((0, y, 2.66), (0, end, 2.66), r, color, 12, taper)
    sleeve(.32, .729, .16, shadow, .83)
    sleeve(.729, .798, .132, seam, .78)
    sleeve(.799, 2.139, .041, iron)
    for i in range(6):
        angle = tau*i/6
        x = .069*cos(angle)
        z = 2.66+.069*sin(angle)
        b.rod((x, .785, z), (x, 2.2, z), .026, '293844', 6)
        b.rod((x, 2.155, z), (x, 2.204, z), .029, seam, 6)
        b.add([(x+.019*cos(k*tau/6), 2.205, z+.019*sin(k*tau/6))
               for k in reversed(range(6))], '0b141a')
    sleeve(1.437, 1.49, .103, shadow)
    sleeve(2.085, 2.146, .103, iron)
