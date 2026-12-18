"""Transverse liferaft packs on the three nuclear cruisers."""
from math import cos, sin, tau
from slip import add, base, box, join, pale, rod, shade, steel


def canisters(s, x, y, z):
    # Winding follows the outboard axis. Keep the lower shell a little
    # darker under the horizontal split, including on the exposed end.
    angles = [tau*i/10 for i in range(10)]
    shell = [pale if 1 <= i <= 5 else 'a5b4b8' for i in range(10)]
    for i in range(3):
        b = y + 1.04*i
        box(s*x, b, z, 1.91, .34, .23, steel)
        # California and Virginia already have braced shelves.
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
