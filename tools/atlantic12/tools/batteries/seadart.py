"""Type 42 twin Sea Dart display. Local +Y points towards the bow."""
from math import cos, sin, tau


def draw(b):
    grey, light, edge = '95a5ad', 'aebdc3', 'c6cfcf'
    shadow, seam, ink = '62747e', '404e58', '1a2730'
    white, ivory, gold = 'e1e4dc', 'efece1', 'cd963e'
    pivot = 3.18

    def shell(a, c, paint, smooth=False):
        for i in range(len(a)):
            if smooth:
                b.smooth.add(len(b.f))
            b.add([a[i-1], a[i], c[i], c[i-1]], paint)

    def solid(a, c, paint):
        b.add(a[::-1], paint)
        shell(a, c, paint)
        b.add(c, paint)

    # Fixed deck flange and rotating plinth.
    b.post(0, 0, 0, 2.25, .11, seam, 20)
    b.post(0, 0, .11, 2.12, .10, ink, 20)
    b.train()
    b.post(0, 0, .21, 2.18, .09, shadow, 20)
    b.box(0, 0, .30, 3.84, 1.79, .83, grey, .37, light, t=.92)
    b.post(0, 0, 1.12, .76, .69, grey, 14, .92)
    b.post(0, 0, 1.81, .72, .12, shadow, 14)
    b.post(0, 0, 1.93, .67, .12, light, 14)
    for s in (-1, 1):
        x = 1.21*s
        # Paired rounded covers with outside tubes and folded stiffeners.
        b.post(x, 0, .30, .59, .97, light, 12, .92)
        b.post(x, 0, 1.27, .557, .05, grey, 12)
        b.post(x, 0, 1.32, .543, .28, light, 12, .48)
        b.box(x, 0, 1.57, .56, .65, .09, shadow, .07)
        b.box(x, 0, 1.66, .43, .51, .036, seam)
        b.rod((1.83*s, -.92, 1.18), (1.83*s, .92, 1.18), .068, edge, 7)
        for y in (-.53, .53):
            b.box(1.78*s, y, .99, .21, .09, .23, grey)
            u = [(1.73*s, y, .3), (2.02*s, y, .3), (1.73*s, y, .94)]
            solid(u[::s], [(a, y-.06, z) for a, y, z in u[::s]], shadow)
        b.box(0, .887*s, .68, .39, .027, .23, seam)
        b.box(0, .903*s, .70, .35, .012, .19, gold)
        for z in (.75, .81):
            b.box(0, .912*s, z, .26, .01, .022, ink)

    # Rounded roof on the central pedestal, clipped access plates on both ends.
    profile = [(-.52, 2.03), (.52, 2.03)] + [
        (.52*cos(i*tau/24), pivot+.52*sin(i*tau/24)) for i in range(13)]
    solid(*[[(x, y, z) for y, z in profile] for x in (-.51, .51)], light)
    b.box(0, 0, 2.02, 1.12, 1.1, .21, grey, .06, t=.94)
    for s in (-1, 1):
        for offset, k, paint in ((.526, 1, seam), (.535, .94, grey)):
            b.add([(x*k, s*offset, 2.75+h*k) for x, h in
                   [(-.36,-.48), (.36,-.48), (.36,.4), (-.1,.4), (-.36,.06)]][::-s], paint)
        b.rod((-.16, .53*s, 2.74), (-.16, .55*s, 2.74), .067, seam, 8)
        for z in (2.4, 2.72, 3.04):
            b.box(.356, .546*s, z, .056, .05, .088, edge)
        b.rod((.5*s, 0, pivot), (.6*s, 0, pivot), .39, shadow, 10)

    b.elevate((0, 0, pivot))
    for s in (-1, 1):
        x = 1.21*s
        b.rod((.59*s, 0, pivot), (.71*s, 0, pivot), .325, seam, 10)
        b.rod((.68*s, 0, pivot), (.82*s, 0, pivot), .47, grey, 10, .86)
        b.box(.893*s, .18, pivot-.115, .19, 1.9, .23, light, .06)
        for y in (-.56, .1, .94):
            b.box(.994*s, y, pivot-.077, .15, .16, .154, shadow)

        # White period finish, divided booster collar, black intake and centre cone.
        rings = [
            (-1.22, .109, ink), (-1.26, .146, seam), (-1.13, .145, grey),
            (-1.07, .191, white), (-.58, .191, white), (-.52, .19, '855441'),
            (-.47, .153, edge), (-.32, .153, seam), (-.26, .187, white),
            (.03, .187, white), (.08, .187, 'b79082'),
            (2.29, .185, ivory),
            (2.46, .169, white), (2.51, .166, gold), (2.89, .138, white),
            (2.89, .091, edge), (2.85, .084, ink), (2.85, .073, ink),
            (3.12, .009, '744452')]
        last = None
        for y, r, paint in rings:
            ring = [(x+r*cos(i*tau/12), y, pivot-r*sin(i*tau/12)) for i in range(12)]
            if last is None:
                b.add(ring[::-1], ink)
            else:
                shell(last, ring, paint, True)
            last = ring
        b.add(last, seam)
        for i in range(4):
            angle = tau*i/4
            def radial(y, r, w=0):
                return (x+r*cos(angle)-w*sin(angle), y, pivot+r*sin(angle)+w*cos(angle))

            # Four dark inset panels and pointed fairings around the nose.
            b.add([radial(y, .191, w) for y, w in
                   [(.58,-.037), (1.27,-.037), (1.27,.037), (.58,.037)]], ink)
            b.rod(radial(2.7, .14), radial(2.99, .135), .027, edge, 5, .16)
            angle += tau/8
            for outline, paint in [
                ([(.12,.166), (.29,.366), (.45,.358), (1.32,.168)], ivory),
                ([(-.24,.17), (-.19,.31), (-.12,.318), (-.095,.17)], white),
                ([(-1.03,.17), (-1.03,.401), (-.78,.401), (-.73,.17)], edge),
                ([(-1.24,.13), (-1.21,.237), (-1.126,.237), (-1.09,.13)], grey)
            ]:
                solid(*[[radial(y, r, w) for y, r in outline] for w in (-.016, .016)], paint)
