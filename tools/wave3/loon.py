"""Loon, a two-piece winter enamel ornament for the Canadian deck set."""
from math import cos, sin, tau, hypot
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).parent))
from arcade import add, base, begin, ink, ring, save, shell, sides, skin

snow, ivory, frost = 'faf4dd', 'dadfd4', 'afc2c2'
mist, slate, night = '778e99', '35495d', '222f42'
ochre, honey, red, wine = 'e49a32', 'ffce62', 'db3932', 'af292d'


def leaf(point, facing=1):
    # Mirrored notches with a darker half following the central vein.
    edge = [(0, 1), (.21, .57), (.4, .66), (.31, .18), (.62, .46),
            (.67, .31), (.96, .37), (.86, .04), (1, -.01),
            (.49, -.43), (.56, -.6), (0, -.53)]
    for s in sides:
        for a, b in zip(edge, edge[1:]):
            add([point(s*u, v) for u, v in [(0, 0), b, a]][::s*facing],
                wine if s < 0 else red)
    add([point(x, y) for x, y in [
        (-.073, -.92), (.073, -.92), (.045, -.54), (-.045, -.54)
    ]][::facing], wine)


def wing(s):
    def row(z, w, length, y):
        return [(s*(.656+x), y+v, z)
                for x, v, _ in ring(0, 0, z, w, length, .062)[::s]]

    skin(((row(z, w, length, y), c) for z, w, length, y, c in [
        (.27, .294, 1.02, -.05, night), (.41, .354, 1.16, -.055, mist),
        (.58, .354, 1.14, -.055, ivory), (.607, .354, 1.13, -.055, ochre),
        (.75, .354, 1.07, -.045, slate), (.79, .354, 1.04, -.04, frost),
        (1.05, .354, .944, -.02, ivory), (1.226, .354, .83, -.015, ivory),
        (1.345, .326, .66, -.01, frost), (1.427, .27, .42, 0, ivory),
        (1.46, .178, .214, 0, snow)]), ivory)

    skin((([(s*x, r*cos(a*tau/14), 1.049+r*sin(a*tau/14))
            for a in range(14)[::s]], c) for x, r, c in [
        (.815, .256, slate), (.845, .256, mist), (.862, .234, snow),
        (.865, .211, frost)]), snow)
    leaf(lambda u, v: (s*.869, u*.181, 1.049+v*.181), s)

    def paint(y, z, coords, c):
        add([(s*.837, y+u, z+v) for u, v in coords[::s]], c)

    for i in range(4):
        paint(-.449+.087*i, .63, [(0, 0), (.045, 0), (.095, .096), (.05, .096)],
              honey if i == 0 else mist)
    for y, z, h in [(.27, .635, .089), (.335, .635, .089), (-.38, .464, .061)]:
        paint(y, z, [(0, 0), (.035, 0), (.035, h), (0, h)], ivory if z > .6 else mist)
    for y, z, h in [(-.353, .862, .24), (-.312, .896, .112), (.32, .83, .151)]:
        paint(y, z, [(0, 0), (.031, .023), (.009, h)], frost)


def pedestal():
    begin('loon', 2.3)
    shell(18, [
        (0, 0, .811, .811, ink), (.086, 0, .879, .879, slate),
        (.118, 0, .918, .918, mist), (.203, 0, .918, .918, night),
        (.232, 0, .908, .908, ochre), (.29, 0, .895, .895, frost),
        (.362, 0, .838, .838, ivory), (.4, 0, .769, .769, mist)
    ], slate)
    for s in sides:
        wing(s)


def plume(x):
    # Solid painted forms with a sunlit ridge and dark dipped ends.
    skin((([(x+w*cos(a*tau/10), y, .038-h*sin(a*tau/10))
            for a in range(10)], c) for y, w, h, c in [
        (.28, .209, .216, ink), (.525, .209, .216, slate),
        (.572, .192, .197, frost), (.687, .186, .183, ivory),
        (.724, .161, .163, mist), (.764, .16, .163, ochre),
        (.782, .15, .15, honey), (1.191, .116, .122, slate),
        (1.214, .138, .14, mist), (1.27, .138, .14, frost),
        (1.295, .144, .144, night), (1.474, .144, .144, slate),
        (1.511, .112, .114, night)]), ink)


def hood():
    begin('loon_top', 3.1)
    skin(((ring(0, y, z, w, length, cut), c)
          for z, y, w, length, cut, c in [
        (-.284, -.062, .716, .881, .121, ink),
        (-.185, -.106, .912, 1.074, .159, night),
        (.094, -.106, .912, 1.074, .159, mist),
        (.186, -.106, .912, 1.074, .159, slate),
        (.224, -.106, .912, 1.074, .159, ochre),
        (.331, -.119, .89, 1.023, .148, ivory),
        (.414, -.135, .805, .94, .13, frost),
        (.46, -.143, .676, .79, .093, snow)]), ivory)
    leaf(lambda u, v: (.279*u, -.143+.302*v, .464))
    for s in sides:
        plume(.225*s)
        skin((([(s*x, .178*cos(a*tau/10), .178*sin(a*tau/10))
                for a in range(10)[::s]], c) for x, c in [
            (.442, ink), (.51, slate)]), night)
        for i in range(3):
            add([(s*x, -.648, z+i*.06) for x, z in [
                (.038, -.137), (.235, -.137), (.256, -.105), (.059, -.105)
            ]][::s], night)
        for length, x in [(.095, .219), (.057, .25)]:
            add([(s*u, y, .464) for u, y in [
                (x, -.442), (x+.018, -.431), (x-.025, length-.442)
            ]][::s], frost)


def finish(upper):
    # Conservative bounds for the entire tilt interval, including extrema.
    width = 2*max(abs(x) for x, y, z in base.v)
    radius = max(hypot(x, hypot(y, z) if upper else y) for x, y, z in base.v)
    dz = max(abs(z)+(abs(y)*sin(.32) if upper else 0) for x, y, z in base.v)
    limits = (1.05-dz, 1.05+dz) if upper else (min(z for x, y, z in base.v), dz)
    count = sum(len(f)-2 for f in base.f)
    print(base.name, 'triangles', count, 'width', width, 'radius <=', radius, 'Z', limits)
    assert radius <= 1.63 and 0 <= limits[0] <= limits[1] <= 2
    save()
    return count


if __name__ == '__main__':
    pedestal()
    triangles = finish(False)
    hood()
    triangles += finish(True)
    print('Loon triangles', triangles)
    assert triangles < 1850
