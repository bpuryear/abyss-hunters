"""Petrel • fictional two-piece deck ornament, +Y forward."""
from math import cos, sin, tau
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).parent))
from arcade import add, base, begin, export, ink, save, shell, sides, skin

foam, salt, patina = 'a3c2bf', 'd0ded5', '68898d'
deep, slate, tar = '38525e', '516b76', '131c29'
wine, scarlet, ochre = '822f38', 'ad4a41', 'f6b34a'


def cheek(s):
    # Broad swept cheeks frame the dark central recess.
    def outline(x, scale):
        return [(s*x, y*scale, 1.05+z*scale) for y, z in [
            (-.54, -.69), (.5, -.69), (.45, -.32), (.35, .08),
            (.22, .27), (0, .35), (-.22, .29), (-.39, .1)][::s]]

    skin(((outline(x, k), c) for x, k, c in [
        (.395, .91, deep), (.45, 1, patina), (.65, 1, foam),
        (.74, .9, salt)]), foam)

    # Layered enamel roundel with a small flying bird in silhouette.
    skin((([(s*x, r*cos(i*tau/12), 1.05+r*sin(i*tau/12))
            for i in range(12)][::s], c) for x, r, c in [
                (.723, .26, deep), (.788, .26, deep), (.824, .23, salt),
                (.824, .19, wine), (.845, .162, scarlet)]), wine)
    for direction in sides:
        add([(.848*s, direction*y, 1.05+z) for y, z in [
            (0, -.079), (.06, .005), (.137, .049), (.052, .04),
            (0, .009)][::s*direction]], ochre)
    for y in (-.23, -.102, .026):
        add([(.744*s, y+u, z) for u, z in [
            (0, .555), (.075, .555), (.159, .726), (.084, .726)][::s]], deep)
    for y, z, h, c in [(-.31, .96, .169, patina), (-.286, .93, .094, salt),
                       (.29, .87, .132, patina), (.264, .85, .084, slate)]:
        add([(.744*s, y+u, z+v) for u, v in [
            (0, 0), (.034, -.018), (.011, h)][::s]], c)


def petrel():
    begin('petrel', 2.7)
    shell(20, [
        (0, 0, .82, .82, ink), (.074, 0, .89, .89, deep),
        (.128, 0, .89, .89, slate), (.158, 0, .99, .99, ink),
        (.205, 0, .99, .99, patina), (.232, 0, .977, .977, salt),
        (.278, 0, .94, .94, foam), (.369, 0, .877, .877, wine),
        (.388, 0, .859, .859, scarlet), (.478, 0, .739, .739, foam),
        (.53, 0, .586, .586, patina), (.54, 0, .45, .45, deep)], ink)
    for s in sides:
        cheek(s)
    # Short worn dashes follow individual facets of the red band.
    for i in range(20):
        a, b = i*tau/20, (i+1)*tau/20
        def mark(u, v):
            r = .945-.063*v
            return (r*((1-u)*cos(a)+u*cos(b)), r*((1-u)*sin(a)+u*sin(b)),
                    .278+.091*v)
        if i % 5 in (0, 4):
            add([mark(u, v) for u, v in [
                (.29, 0), (.71, 0), (.71, 1), (.29, 1)]], ochre)
        else:
            u = .11*(1+i % 6)
            add([mark(u, .95), mark(u+.06, .22), mark(u+.27, .95)], patina)
    return export(1.98, 2.03)


def petrel_top():
    begin('petrel_top', 3.25)

    def bevel(y, w, h, z):
        return [(x, y, z+v) for x, v in [
            (-w, -.46*h), (-w, .46*h), (-.57*w, h), (.57*w, h),
            (w, .46*h), (w, -.46*h), (.57*w, -h), (-.57*w, -h)]]

    skin(((bevel(y, w, h, z), c) for y, w, h, z, c in [
        (-.82, .23, .18, .132, deep), (-.738, .335, .271, .116, slate),
        (-.645, .347, .284, .108, wine), (-.58, .372, .32, .091, salt),
        (.26, .372, .32, .091, foam), (.315, .36, .313, .09, patina),
        (.36, .36, .313, .09, wine), (.485, .273, .242, .09, slate),
        (.505, .266, .237, .09, salt)]), deep)
    for s in sides:
        # Dark undersurface visible in the gap around the cheeks.
        skin((([(s*x, .175*cos(i*tau/8), .175*sin(i*tau/8))
                for i in range(8)][::s], deep) for x in (.32, .45)), ink)

    for y in (-.446, -.314, -.182):
        add([(x, y+v, .414) for x, v in [
            (-.154, 0), (.154, 0), (.154, .073), (-.154, .073)]], deep)
    for x, length, c in [(.176, .39, patina), (.155, .21, salt),
                         (-.192, .52, patina), (-.16, .231, salt)]:
        add([(x, -.3, .414), (x+.022, -.24, .414), (x, length-.3, .414)], c)

    def rim(y, r, flute):
        return [((r-flute*(i % 2))*cos(i*tau/16), y,
                 .09-(r-flute*(i % 2))*sin(i*tau/16)) for i in range(16)]

    skin(((rim(y, r, flute), c) for y, r, flute, c in [
        (.492, .204, 0, ink), (.614, .204, 0, patina), (.65, .187, 0, salt),
        (.7, .187, 0, ochre), (.745, .156, .028, deep),
        (1.491, .113, .023, [slate, deep]*8), (1.535, .137, 0, ink),
        (1.592, .137, 0, ochre), (1.646, .137, 0, tar),
        (1.68, .137, 0, salt), (1.846, .166, 0, deep),
        (1.909, .166, 0, ink), (1.934, .143, 0, patina),
        (1.934, .104, 0, slate)]), tar)
    # A sphere bounds horizontal reach at every pitch. Bound Z separately.
    for x, y, z in base.v:
        assert x*x+y*y+z*z <= 1.98**2
        assert abs(z)+abs(y)*sin(.34) <= .98
    count = sum(len(face)-2 for face in base.f)
    save(())
    return count


if __name__ == '__main__':
    triangles = petrel()+petrel_top()
    print('Petrel triangles', triangles)
    assert triangles < 1950
