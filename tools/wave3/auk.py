"""Auk, a folded seabird deck ornament in two vertex-painted pieces."""
from math import cos, hypot, sin
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).parent))
from puffin import angles, layers
from slip import add, base, begin, ring, save, sides

night, coal, fjord, blue = '1c2734', '304050', '465e76', '628097'
rain, ice, snow = '91abb6', 'ccd9d9', 'f4f2de'
honey, rust = 'ffb333', 'ce6229'


def wing(s):
    # One high shoulder and one swept tail.
    tail, peak = (-.87, 1.26) if s == 1 else (-.69, 1.44)
    outline = [(tail+.12, .29), (.49, .29), (.68, .48), (.39, 1.11),
               (.17, peak), (-.19, peak), (tail, .64)]
    layers((([(s*x, y*k, .78+(z-.78)*k) for y, z in outline[::s]], color)
            for x, k, color in [(.51, .91, coal), (.56, 1, fjord),
                                (.79, 1, blue), (.856, .89, rain)]), fjord)

    def paint(points, color, x=.859):
        add([(s*x, y, z) for y, z in points[::s]], color)

    paint([(tail*.86, .655), (tail*.86+.11, .37), (.412, .37),
           (.54, .512)], coal)
    for y, w, color in [(-.396, .164, honey), (-.193, .055, snow)]:
        paint([(y, .39), (y+w, .39), (y+w+.348, 1.147),
               (y+.348, 1.147)], color, .863)
    paint([(.075, .42), (.383, .42), (.485, .535), (.28, .981)], blue, .864)
    for i in range(3):
        y = .118+.074*i
        paint([(y, .467), (y+.04, .467), (y+.11, .615),
               (y+.07, .615)], coal, .868)
    for y, z, d in [(-.48, .63, .107), (-.43, .723, .064),
                    (.283, 1.006, .091), (-.18, .645, .095)]:
        paint([(y, z), (y+.026, z+.008), (y+.046, z+d)], rain, .87)

    # Raised diamond with a two-tone, folded gull motif.
    layers((([(s*x, r*cos(a), .99+r*sin(a)) for a in angles(6)[::s]], c)
            for x, r, c in [(.85, .215, coal), (.897, .215, blue),
                            (.924, .186, ice)]), night)
    paint([(-.14, 1.05), (-.012, .935), (.02, .993)], snow, .927)
    paint([(-.012, .935), (.144, 1.093), (.02, .993)], honey, .927)


def pedestal():
    begin('auk', 2.6)
    layers((([(r*cos(a), .92*r*sin(a), z) for a in angles(16)], c)
            for z, r, c in [(0, .91, night), (.08, .91, coal),
                            (.11, .98, blue), (.19, .98, fjord),
                            (.225, .935, ice), (.26, .895, night),
                            (.355, .893, blue), (.41, .831, rain)]), coal)
    for s in sides:
        wing(s)
    return export(False)


def feather(s):
    # Two offset paper pleats diverge and unfold into broad charcoal tips.
    reach = 1.46 if s == 1 else 1.205
    def fold(y, w, h):
        return [(s*(.183+.107*y)+x, y, .038+s*.081-z)
                for x, z, _ in ring(0, 0, 0, w, h, .068)]
    layers(((fold(y, w, h), c) for y, w, h, c in [
        (.31, .42, .397, coal), (.55, .416, .394, blue),
        (.625, .345, .31, ice), (.705, .312, .286, fjord),
        (reach-.315, .375, .344, blue), (reach-.27, .39, .36, snow),
        (reach-.192, .428, .403, honey), (reach-.167, .44, .417, rust),
        (reach-.055, .49, .488, coal), (reach, .427, .422, fjord),
        (reach, .322, .329, night)]), coal)


def crest():
    begin('auk_top', 3.2)
    layers(((ring(0, y, z, w, length, cut), c)
            for z, y, w, length, cut, c in [
                (-.31, -.08, .76, 1.01, .12, night),
                (-.2, -.098, .983, 1.28, .14, coal),
                (.207, -.098, .983, 1.28, .14, blue),
                (.265, -.098, .983, 1.28, .14, fjord),
                (.286, -.098, 1., 1.3, .14, night),
                (.335, -.098, 1., 1.3, .14, rain),
                (.465, -.142, .822, .98, .15, ice),
                (.48, -.142, .766, .924, .142, snow)]), ice)
    for s in sides:
        feather(s)
        layers((([(s*x, r*cos(a), r*sin(a)) for a in angles(8)[::s]], c)
                for x, r, c in [(.48, .177, night), (.56, .177, coal)]), coal)
    for x, w, c in [(-.235, .147, fjord), (-.062, .072, honey)]:
        add([(x, -.599, .484), (x+w, -.599, .484),
             (x+w+.231, .315, .484), (x+.231, .315, .484)], c)
    for x, y, d in [(-.308, -.32, .086), (-.266, -.302, .19),
                    (.204, -.49, .14), (.243, -.428, .039)]:
        add([(x, y, .486), (x+.017, y, .486), (x+.036, y+d, .486)], rain)
    for y, w, h, c in [(-.742, .302, .168, rain), (-.746, .27, .139, coal)]:
        add([(-w, y, -h), (w, y, -h), (w, y, h), (-w, y, h)], c)
    for i in range(6):
        x = -.247+i*.076
        add([(x, -.75, -.088), (x+.044, -.75, -.088),
             (x+.107, -.75, .088), (x+.063, -.75, .088)], honey if i==0 else night)
    return export(True)


def export(top):
    # A rigid tilt preserves distance from the pivot. Bound the vertical
    # displacement using the largest sine over the entire animation.
    for x, y, z in base.v:
        assert hypot(x, y, z if top else 0) <= 1.63
        if top:
            assert abs(z)+abs(y)*sin(.32) <= .95
        else:
            assert 0 <= z <= 2
    save()
    return sum(len(f)-2 for f in base.f)


if __name__ == '__main__':
    bottom, top = pedestal(), crest()
    print('Auk triangles', bottom, top, bottom+top)
    assert bottom+top < 1800
