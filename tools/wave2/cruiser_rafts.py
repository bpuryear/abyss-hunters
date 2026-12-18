"""Liferaft packs on the three nuclear cruisers."""
from math import cos, sin, tau
from slip import add, base, box, join, pale, rod, shade, steel, white


def canisters(s, x, y, z):
    # Winding follows the outboard axis. Keep the lower shell a little
    # darker under the horizontal split, including on the exposed end.
    angles = [tau*i/10 for i in range(10)]
    shell = [pale if 1 <= i <= 5 else 'a5b4b8' for i in range(10)]
    for i in range(3):
        b = y + 1.04*i
        box(s*x, b, z, 1.91, .34, .23, steel)
        # California already has braced shelves.
        if base.name == 'longbeach':
            rod((s*x, b, z-.88), (s*(x+.76), b, z+.03), .08, shade, 4)

        def section(d, r):
            return [(s*(x+d), b+s*r*cos(a), z+.62+r*sin(a)) for a in angles]

        # Two webbing bands share edges with the case. No buried end caps.
        rim = section(-.91, .34)
        add(rim[::-1], pale)
        for d, r, color in ((-.82, .44, shell), (-.57, .44, shell),
                            (-.46, .44, shade), (.46, .44, shell),
                            (.57, .44, shade), (.82, .44, shell), (.91, .34, shell)):
            end = section(d, r)
            join(rim, end, color)
            rim = end
        add(rim[:6], pale)
        add(rim[5:] + rim[:1], 'a5b4b8')


def virginia_bank(s, z):
    # The cases run fore and aft. Only the after two bays carry a third tier.
    # Tie the rack into the walkway edge and the underside of the roof.
    for i in range(5):
        box(s*8.88, -2.30+2.40*i, z+2.68, .14, .13, 2.67, shade)

    # A right-handed section about +Y on either beam. Webbing shares the
    # shell rings, with a lighter upper half above the horizontal seam.
    angles = [tau*i/8 for i in range(8)]
    shell = [white] + [pale]*4 + [white]*3
    for tier, count in enumerate((4, 4, 2)):
        h = z+4.99-.94*tier
        box(s*9.52, -2.30+1.20*count, h-.50, .21, 2.4*count, .14, steel)
        for i in range(count+1):
            box(s*9.47, -2.30+2.40*i, h-.48, 1.22, .12, .15, shade)
        for i in range(count):
            y = -1.10+2.40*i

            def section(d, r):
                return [(s*9.58+r*cos(a), y+d, h-r*sin(a)) for a in angles]

            rim = section(-1.12, .26)
            add(rim[::-1], white)
            for d, r, color in ((-.99, .38, shell), (-.67, .38, shell),
                                (-.58, .38, shade), (.58, .38, shell),
                                (.67, .38, shade), (.99, .38, shell),
                                (1.12, .26, shell)):
                end = section(d, r)
                join(rim, end, color)
                rim = end
            add(rim, white)
