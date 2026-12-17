"""Standing rig, stowed cargo booms and the slewing hose derrick."""

from math import cosh


PAINT = '#969b99'
SHADE = '#727b79'
IRON = '#444c4c'
WIRE = '#41494b'
LIGHT = '#c1bdae'


def rigging(yard):
    tube, box = yard.tube, yard.box

    def cable(a, b, sag=0, radius=.072):
        # Shallow sag below the chord, sampled more closely on long spans.
        count = 4 if sag else 1
        prev = a
        for i in range(1, count+1):
            t = i/count
            x, y, z = (p+(q-p)*t for p, q in zip(a, b))
            drop = sag*(cosh(.5)-cosh(t-.5))/(cosh(.5)-1)
            point = x, y-drop, z
            tube(WIRE, prev, point, radius, 3)
            prev = point

    # Both masts carry a short platform, light and signal yard. The foremast
    # has the heavier partners for the four cargo booms.
    for z, deck, peak in [(-56, 7.6, 34.8), (31, 7.5, 34.25)]:
        tube(SHADE, (0,deck,z), (0,deck+.54,z), .89, 8)
        tube(PAINT, (0,deck+.5,z), (0,22.65,z), .45 if z < 0 else .38, 8)
        tube(PAINT, (0,22.6,z), (0,29.7,z), .24, 6)
        tube(IRON, (0,29.65,z), (0,peak,z), .157, 5)
        tube(IRON, (0,22.36,z), (0,22.65,z), 1.06, 8)
        tube(PAINT, (-4.2,22.25,z), (4.2,22.25,z), .123, 5)
        box(SHADE, 0,22.65,z-.68, .76,.97,.56)
        box(LIGHT, 0,23.62,z-.68, .62,.32,.48)
        for s in (-1, 1):
            cable((0,25.6,z), (4.12*s,22.25,z))
            cable((0,22.15,z), (5*s,deck,z+(-2 if z < 0 else 1)), .19)
            if yard.fine:
                tube(SHADE, (0,28.7,z), (2.57*s,28.7,z), .083, 4)
                cable((0,30.3,z), (2.5*s,28.7,z), radius=.054)
                cable((2.47*s,28.7,z), (3.86*s,22.25,z), radius=.039)
                cable((3.86*s,22.25,z), (.34*s,10.8,z), .26, .042)
                tube(SHADE, (.36*s,20.35,z), (1.85*s,22.25,z), .1, 4)
                tube(PAINT, (.76*s,22.59,z), (.76*s,23.58,z), .067, 4)
        if yard.fine:
            tube(PAINT, (-.8,23.56,z), (.8,23.56,z), .065, 4)
            tube(IRON, (0,31,z), (0,31,z-.53), .107, 4)
            box(LIGHT, 0,30.84,z-.55, .33,.5,.36)
            for s in (-1, 1):
                tube(IRON, (5*s,deck,z+(-2 if z < 0 else 1)),
                     (5*s,deck+.25,z+(-2 if z < 0 else 1)), .14, 5)
                tube(PAINT, (.68*s,deck+.4,z), (0,deck+2.1,z), .137, 4)
            tube(SHADE, (0,10.48,z), (0,10.78,z), .53, 7)
    cable((0,31.65,-56), (0,31.65,31), 2.16)
    if yard.fine:
        for s in (-1, 1):
            cable((2.44*s,28.7,-56), (2.44*s,28.7,31), 2.45, .053)

    for s in (-1, 1):
        x = 3*s
        for z in (-43.5, 16):
            tube(PAINT, (x,3.3,z), (x,12.98,z), .366, 6)
            tube(SHADE, (x,12.75,z), (x,14.27,z-.46), .286, 5)
            if yard.fine:
                tube(SHADE, (x,3.3,z), (x,3.89,z), .6, 7)
                tube(IRON, (x,11.84,z), (x,12.13,z), .485, 6)
                tube(IRON, (x,14.17,z-.43), (x,14.31,z-.47), .304, 5)
                # Forward posts carry the spare topping lifts. Both sets
                # have a small side block and fall led to a heel winch.
                if z < 0:
                    cable((x,12,z), (s*3.66,22.25,-56), .37)
                tube(IRON, (x,12,z), (x+s*.53,12,z), .176, 5)
                cable((x+s*.45,12,z), (x+s*.45,4.26,z+.44))
                tube(SHADE, (x,4.26,z+.44), (x+s*.57,4.26,z+.44), .26, 6)
                box(IRON, x+s*.33,3.3,z+.41, .34,.89,.36)
        # The inboard booms land against the forward posts. A shorter pair
        # rests in crutches just abaft the forecastle gun.
        tube(SHADE, (x,7.6,-66), (x,10.27,-66), .17, 5)
        for end in [(x,10.27,-66), (x,9.38,-43.5)]:
            foot = (.32*s,9.48,-56)
            tube(PAINT, foot, end, .218, 6)
            cable((0,22.24,-56), end, .29, .073)
            if yard.fine:
                tube(IRON, (x-.31,end[1],end[2]), (x+.31,end[1],end[2]), .264, 6)
                cable((.36*s,9.66,-56), (x,end[1]+.2,end[2]), .61, .042)
        if yard.fine:
            cable((0,10.64,-56), (1.67*s,22.23,-56), radius=.043)
        cable((0,12.9,31), (x,11.96,16), .52)
        if yard.fine:
            tube(SHADE, (0,12.7,31), (s*.95,12.9,31), .15, 5)
            cable((s*.94,12.9,31), (x,3.33,16), .2)
            tube(SHADE, (s*.94,12.9,31), (0,11.9,31), .086, 4)

    tube(SHADE, (4,3.3,-12), (4,3.78,-12), 1.26, 10)
    tube(PAINT, (4,3.74,-12), (4,5.47,-12), .79, 8)
    tube(IRON, (4,5.45,-12), (4,5.72,-12), .83, 8)
    with yard.part('Derrick', (4,5.7,-12), 'y', .37, 1):
        # Local +Z along the boom, with an initial outboard lead of 20°.
        def p(x, y, z):
            return (4+.94*x+.342*z, y, -12+.94*z-.342*x)

        tube(SHADE, p(0,5.7,0), p(0,5.93,0), .98, 8)
        tube(PAINT, p(0,5.9,0), p(0,7.53,0), .61, 7)
        tube(IRON, p(-.64,7.35,0), p(.64,7.35,0), .32, 6)
        tube(SHADE, p(0,7.35,0), p(0,14,7.28), .294, 6)
        tube(IRON, p(-.36,14,7.28), p(.36,14,7.28), .283, 6)
        for s in (-1, 1):
            tube(SHADE, p(.51*s,7.35,0), p(.23*s,11.45,-.91), .125, 4)
            cable(p(.23*s,11.45,-.91), p(.22*s,14,7.28))
        tube(IRON, p(-.39,11.45,-.91), p(.39,11.45,-.91), .229, 5)
        cable(p(0,14,7.42), p(0,11.81,7.42), radius=.071)
        tube(IRON, p(0,11.49,7.42), p(0,11.99,7.42), .211, 5)
        if yard.fine:
            tube(IRON, p(-.77,6.7,-1.06), p(.77,6.7,-1.06), .394, 8)
            for s in (-1, 1):
                tube(PAINT, p(.56*s,6.04,0), p(.56*s,6.7,-1.06), .171, 5)
                tube(SHADE, p(.56*s,6.7,-1.06), p(.56*s,7.35,0), .143, 4)
                tube(PAINT, p(.64*s,6.7,-1.06), p(.8*s,6.7,-1.06), .48, 8)
            cable(p(0,6.7,-1.41), p(0,11.44,-1.09))
            cable(p(0,11.6,-.91), p(0,14.22,7.28))
            tube(SHADE, p(0,11.54,7.42), p(0,11.14,7.31), .084, 4)
            tube(SHADE, p(0,11.14,7.31), p(0,11.08,7.59), .08, 4)
            tube(SHADE, p(0,11.08,7.59), p(0,11.3,7.66), .076, 4)
