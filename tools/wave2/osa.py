"""Osa-M deck miniature. Local +Y forward. Exterior views and split cover
after https://missilery.info/files/m/osa_m/04.jpg through 06.jpg.
"""
from math import cos, sin, tau


def draw(b):
    light, grey, steel = 'd1d1c8', 'adada5', '848c8d'
    shade, seam, ink = '606969', '394349', '18242a'
    white, tip, red = 'eceade', '244d41', 'ad5139'
    pivot = 2.46

    def solid(lo, hi, paint, top):
        b.add(lo[::-1], paint)
        b.join(lo, hi, paint)
        b.add(hi, top)

    # Recessed drum with two sliding segments masking the edges of the well.
    last = None
    for r, z, paint in [(1.75, 0, shade), (1.75, .09, steel), (1.69, .16, grey),
                        (1.53, .16, light), (1.53, .063, seam)]:
        rim = [(r*cos(i*tau/28), r*sin(i*tau/28), z) for i in range(28)]
        if last is None:
            b.add(rim[::-1], shade)
        else:
            b.join(last, rim, paint)
        last = rim
    b.add(last, ink)
    for s in (-1, 1):
        arc = [(s*1.63*cos(i*tau/32), s*1.63*sin(i*tau/32)) for i in range(-5, 6)]
        solid(*[[(x, y, z) for x, y in arc] for z in (.148, .233)], steel, grey)
        b.box(s*.915, 0, .16, .052, 2.66, .093, shade, 0, light)
        for y in (-1.07, 1.07):
            b.box(s*1.012, y, .226, .19, .13, .05, steel)
            b.box(s*1.018, y, .269, .108, .047, .033, light)
        b.box(0, 1.255*s, .058, 1.83, .47, .123, shade, 0, steel)
        b.box(0, 1.058*s, .176, 1.82, .063, .041, grey)
        b.box(0, 1.605*s, .152, .23, .094, .02, red)
    b.post(0, 0, .06, .75, .17, seam, 16)
    b.post(0, 0, .219, .665, .078, steel, 16)

    b.train()
    b.post(0, 0, .282, .576, .18, shade, 16)
    b.box(0, 0, .446, .795, .768, 1.288, grey, .084)
    for s in (-1, 1):
        for x in (-.27, .27):
            b.box(x, s*.391, .452, .053, .048, 1.217, light)
        b.box(s*.394, 0, .478, .064, .41, 1.163, steel)
    b.box(0, 0, 1.61, .896, .912, .186, steel, .077, grey)
    b.post(0, 0, 1.79, .434, .13, seam, 14)
    b.box(0, 0, 1.88, 1.014, .97, 1.097, grey, .095, light, t=.91)
    b.post(0, 0, 2.96, .37, .089, shade, 12)
    b.box(0, 0, 3.038, .879, .814, .079, grey, .062, light)
    for s in (-1, 1):
        b.rod((0, s*.454, 2.269), (0, s*.494, 2.269), .173, shade, 12)
        b.rod((0, s*.49, 2.269), (0, s*.51, 2.269), .153, light, 12)
        b.rod((0, s*.505, 2.269), (0, s*.546, 2.269), .055, steel, 6)
        for x in (-.32, -.16, 0, .16, .32):
            b.box(x, s*.484, 1.919, .076, .058, .054, shade)
        b.rod((s*.455, 0, pivot), (s*.583, 0, pivot), .312, steel, 12)

    b.elevate((0, 0, pivot))
    for s in (-1, 1):
        x = s*.842
        b.rod((s*.566, 0, pivot), (s*.689, 0, pivot), .245, seam, 12)
        # Stepped slide, raised shoulders, exposed catches and outer roundel.
        b.box(x, -.126, pivot-.143, .39, 2.379, .316, grey, .05, light)
        b.box(x, -.104, pivot+.163, .323, 2.196, .064, steel, .026, light)
        b.box(x, -.15, pivot-.207, .202, 2.225, .078, seam)
        for y in (-.83, .697):
            b.box(x, y, pivot-.283, .134, .221, .089, steel)
            b.box(x+s*.193, y, pivot-.073, .044, .138, .126, shade)
            b.box(x+s*.221, y, pivot-.055, .026, .068, .121, red)
        b.rod((s*1.024, 0, pivot), (s*1.083, 0, pivot), .119, steel, 10)
        b.rod((s*1.075, 0, pivot), (s*1.106, 0, pivot), .093, light, 10)
        for k in (-1, 1):
            b.box(x+k*.14, -.167, pivot+.22, .042, 1.974, .028, light)

        # Underslung ivory display bodies with bottle-green caps.
        h = pivot-.381
        last = None
        for y, r, paint in [(-1.329, .072, ink), (-1.371, .097, shade),
                            (-1.346, .129, steel), (-1.193, .129, grey),
                            (.268, .129, white), (.317, .129, steel),
                            (1.217, .129, white), (1.243, .13, grey),
                            (1.479, .126, light), (1.51, .121, red),
                            (1.998, .009, tip)]:
            rim = [(x+r*cos(i*tau/12), y, h-r*sin(i*tau/12)) for i in range(12)]
            if last is None:
                b.add(rim[::-1], ink)
            else:
                for i in range(12):
                    b.smooth.add(len(b.f))
                    b.add([last[i-1], last[i], rim[i], rim[i-1]], paint)
            last = rim
        b.add(last, tip)
        for i in range(4):
            a = (i+.5)*tau/4

            def foil(y, r, w):
                return (x+r*cos(a)-w*sin(a), y, h+r*sin(a)+w*cos(a))

            for outline, paint in [
                ([(-1.32, .114), (-1.39, .34), (-1.211, .34), (-.997, .116)], light),
                ([(.911, .116), (.958, .211), (1.056, .211), (1.178, .116)], shade)
            ]:
                solid(*[[foil(y, r, w) for y, r in outline] for w in (-.014, .014)],
                      steel, paint)
