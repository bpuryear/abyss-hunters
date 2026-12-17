"""Fulmar. Open deck miniature with two seats and a folded front shield."""
from math import cos, hypot, sin
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).parent))
from arcade import base, begin, export, save, shell, sides, skin
from puffin import angles
from slip import box, rod

void, soot, carbon, gunmetal = '151c20', '293338', '39454a', '49565b'
slate, steel, haze, mist = '616e71', '7b898c', '95a1a3', 'aab5b6'


def station(s):
    x = s*.576
    # Two simple bent steel stools on the outer platform.
    rod((x, -.51, .265), (x, -.51, .627), .055, slate, 8)
    box(x, -.51, .612, .35, .332, .048, haze, .055, steel)
    box(x, -.518, .653, .321, .308, .043, gunmetal, .055, slate)
    for u in (-.111, .111):
        rod((x+u, -.654, .617), (x+u, -.741, .925), .022, steel)
    box(x, -.72, .837, .354, .053, .157, haze, .02, mist, dy=-.043)
    box(x, -.696, .858, .309, .036, .117, slate, dy=-.034)

    # Raised foot boards with anti-slip strips.
    box(x, .005, .283, .344, .396, .058, slate, top=steel)
    for y in (-.129, -.041, .047, .135):
        box(x, y, .34, .311, .023, .014, slate)

    # Trapezoidal cast side and a small spoked wheel.
    profile = [(-.355, .36), (.347, .36), (.118, 1.107),
               (.068, 1.159), (-.104, 1.159), (-.172, 1.112)]
    skin((([(u*s, y, z) for y, z in profile[::s]], c)
          for u, c in [(.19, slate), (.288, haze)]), steel)
    rod((s*.146, 0, 1.05), (s*.322, 0, 1.05), .091, slate, 10)
    rod((s*.32, 0, 1.05), (s*.34, 0, 1.05), .069, haze, 8)
    rod((s*.271, -.115, .848), (s*.426, -.115, .848), .047, slate, 6)
    def point(a):
        return (s*.412, -.115+.154*cos(a), .848+.154*sin(a))
    loop = angles(12)
    for i, a in enumerate(loop):
        rod(point(loop[i-1]), point(a), .016, gunmetal, 4)
        if i%3 == 0:
            rod((s*.412, -.115, .848), point(a), .012, steel, 4)
    _, y, z = point(loop[4])
    rod((s*.412, y, z), (s*.507, y, z), .021, slate, 5)


def shield(s):
    # Sheared plate with cropped corners and a bent-back outer edge.
    def edge(x, z):
        return .453 - .164*(z-.9) - max(0, x-.675)*.844
    for profile in [
            [(.167, .358), (.675, .358), (.675, 1.287),
             (.286, 1.287), (.167, 1.151)],
            [(.675, .358), (.859, .358), (.997, .496),
             (.997, 1.078), (.844, 1.287), (.675, 1.287)]]:
        skin((([(s*x, edge(x, z)+offset, z) for x, z in profile[::-s]], c)
              for offset, c in [(-.042, steel), (0, mist)]), mist)
    for x in (.237, .591):
        rod((s*x, edge(x,.385)-.05, .385),
            (s*x, edge(x,1.151)-.05, 1.151), .025, haze, 4)
        for z in (.462, .808, 1.124):
            y = edge(x,z)
            rod((s*x,y-.009,z), (s*x,y+.015,z), .023, steel, 6)
    rod((s*.257, .178, .611), (s*.59, edge(.59, .93)-.05, .93), .03, steel, 5)


def pedestal():
    begin('fulmar', 2.6)
    shell(16, [(0, 0, .691, .691, carbon), (.079, 0, .691, .691, steel),
               (.079, 0, .58, .58, haze), (.172, 0, .567, .567, slate),
               (.235, 0, .567, .567, carbon)], slate)
    box(0, -.168, .213, 1.78, 1.51, .078, slate, .209, steel)
    box(0, 0, .286, .644, .787, .114, slate, .075, haze)
    for s in sides:
        station(s)
        shield(s)
    box(0, .521, .287, 1.34, .066, .134, steel)
    box(0, .491, .391, .346, .047, .262, mist, dy=-.043)
    return export(1.645, 2)


def crest():
    begin('fulmar_top', 3.2)
    # A long exposed casting, dark on the underside, with two flanges.
    box(0, -.241, -.153, .326, .961, .253, slate, .039, steel)
    box(0, -.198, .097, .354, .801, .048, steel, .028, haze)
    box(0, -.68, -.127, .337, .195, .202, gunmetal, .034, slate)
    box(0, -.313, .14, .224, .277, .112, gunmetal, top=carbon)
    for s in sides:
        box(s*.114, -.313, .141, .028, .316, .233, steel, top=haze, dy=-.06)
        box(s*.164, -.432, -.096, .032, .367, .057, haze)
    rod((0, .203, -.093), (0, .578, -.093), .053, steel, 8)
    skin((([(r*cos(a), y, -r*sin(a)) for a in angles(10)], c) for y, r, c in [
        (.196, .106, carbon), (.267, .106, steel),
        (.283, .092, haze), (.469, .082, slate),
        (.488, .08, steel), (.488, .053, gunmetal),
        (1.469, .033, carbon), (1.504, .033, soot),
        (1.606, .058, gunmetal), (1.625, .058, carbon),
        (1.625, .043, steel), (1.565, .03, soot)]), void)
    for x, y, z in base.v:
        assert hypot(x, y, z) <= 1.645
        assert abs(z)+abs(y)*sin(.32) <= .97
    save()
    return sum(len(f)-2 for f in base.f)


if __name__ == '__main__':
    lower, upper = pedestal(), crest()
    print('Fulmar triangles', lower, upper, lower+upper)
    assert lower+upper <= 2100
