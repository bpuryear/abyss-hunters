"""Osprey. Open British twin deck gun miniature, Blender +Y forward."""
from math import cos, hypot, sin, tau
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).parent))
from arcade import add, base, begin, export, save, shell, sides, skin
from puffin import angles
from slip import box, rod

black, rubber, steel, metal = '0d1216', '22282a', '353e43', '525d61'
slate, grey, paint, light = '687678', '8d999c', 'afb9ba', 'c7cfcd'


def pedestal():
    begin('osprey', 2.6)
    # Flared column with tapered webs, bolted directly to the deck.
    shell(12, [(0, 0, .528, .528, steel), (.064, 0, .528, .528, grey),
               (.064, 0, .345, .345, paint), (.137, 0, .282, .282, grey),
               (.471, 0, .179, .179, paint), (.497, 0, .219, .219, grey),
               (.572, 0, .219, .219, paint), (.606, 0, .184, .184, metal)], slate)
    for a in angles(6):
        x, y = cos(a), sin(a)
        rod((.442*x, .442*y, .062), (.442*x, .442*y, .094), .037, metal, 4)
    for i in range(6):
        x, y = cos(i*tau/6), sin(i*tau/6)
        skin((([(r*x-d*y, r*y+d*x, z) for r, z in
                [(.18, .063), (.172, .403), (.214, .403), (.455, .063)]], grey)
              for d in (-.021, .021)), paint)

    box(0, 0, .582, 1.056, .323, .124, grey, .036, paint)
    for s in sides:
        cheek = [(-.152, .644), (.152, .644), (.119, 1.071),
                 (.071, 1.144), (-.076, 1.144), (-.127, 1.066)]
        skin((([(s*x, y, z) for y, z in cheek[::s]], paint)
              for x in (.44, .523)), grey)
        rod((s*.421, 0, 1.05), (s*.548, 0, 1.05), .083, metal, 8)
        rod((s*.544, 0, 1.05), (s*.567, 0, 1.05), .047, light, 6)
        box(s*.526, 0, .705, .033, .05, .25, paint, top=light)
        rod((s*.163, 0, .48), (s*.47, 0, .61), .041, grey, 5)
    return export(1.645, 2)


def gun(s):
    x = s*.195
    # A slab-sided breech, dark slide, separate guide and magazine lid.
    box(x, -.122, -.074, .161, .781, .151, metal, .017, steel)
    box(x, -.113, .067, .135, .598, .057, steel, top=metal)
    box(x, -.393, -.112, .193, .233, .074, grey, top=paint)
    box(x, -.05, -.115, .216, .41, .043, paint, top=light)
    rod((x+s*.072, -.33, .033), (x+s*.072, .137, .033), .024, steel, 6)
    # Swept-back feed cases with pressed flutes and carrying handles.
    case = [(-.306, .02), (-.012, .02), (-.012, .236),
            (-.056, .342), (-.398, .342), (-.398, .23)]
    skin((([(s*u, y, z) for y, z in case[::s]], '4a555a')
          for u in (.224, .398)), '404b51')
    box(.311*s, -.227, .329, .198, .363, .039, grey, .018, paint)
    for y in (-.308, -.225, -.142):
        box(.4*s, y, .099, .019, .027, .222, slate, dy=-.063)
    for y in (-.309, -.145):
        box(.311*s, y, .367, .025, .029, .047, metal)
    box(.311*s, -.227, .408, .026, .192, .023, steel)
    box(.311*s, -.012, .15, .071, .027, .097, grey)
    box(.311*s, .002, .177, .103, .018, .038, steel)

    # Stepped jackets and light-catching ribs separate the paired tubes.
    rows = [(.241, .072, steel), (.33, .072, steel), (.348, .059, metal)]
    for y in (.366, .456, .546):
        rows.extend([(y, .069, slate), (y+.041, .069, grey),
                     (y+.05, .058, metal)])
    rows.extend([(.612, .046, steel),
                 (1.492, .033, [steel,rubber,rubber,rubber,steel,metal,slate,metal]),
                 (1.519, .042, steel), (1.595, .042, steel),
                 (1.595, .026, slate), (1.561, .026, black)])
    skin((([(x+r*cos(a), y, -r*sin(a)) for a in angles(8)], c)
          for y, r, c in rows), black)

    # Open shoulder frames and padded rests behind the manual grips.
    for z in (-.05, .048):
        rod((x, -.49, z), (s*.134, -.859, z+.028), .018, grey, 5)
    box(s*.134, -.856, -.06, .113, .057, .184, rubber, .022, steel)
    rod((x, -.439, -.054), (s*.309, -.528, -.05), .023, grey, 5)
    rod((s*.309, -.528, -.05), (s*.309, -.564, .109), .031, rubber, 7)


def sight():
    # One open hoop, edge-on wire cross and a rear bead.
    box(0, .112, -.01, .037, .047, .285, grey, top=paint)
    box(0, -.35, .006, .023, .029, .305, metal)
    rod((0, -.376, .313), (0, -.33, .313), .026, steel, 6)
    for s in sides:
        rod((s*.146, .112, .068), (0, .112, .212), .012, paint, 4)
    def hoop(r, y):
        return [(r*cos(a), y, .394-r*sin(a)) for a in angles(16)]
    contours = [hoop(.143, .094), hoop(.143, .13),
                hoop(.115, .13), hoop(.115, .094)]
    for i, loop in enumerate(contours):
        for j, p in enumerate(loop):
            prev = contours[i-1]
            add([prev[j-1], prev[j], p, loop[j-1]], [light, steel, paint, black][i])
    box(0, .112, .262, .014, .019, .264, steel)
    box(0, .112, .39, .264, .013, .014, steel)


def crest():
    begin('osprey_top', 3.2)
    rod((-.418, 0, 0), (.418, 0, 0), .065, grey, 8)
    box(0, .108, -.062, .414, .072, .07, paint)
    box(0, -.351, -.079, .414, .075, .094, grey, top=paint)
    for s in sides:
        gun(s)
    sight()
    for x, y, z in base.v:
        assert hypot(x, y, z) <= 1.645
        assert abs(z)+abs(y)*sin(.32) < .65
        assert abs(x) < .421
        # At either tilt limit, even the shoulder rests clear the fork.
        assert y*cos(.32)-abs(z)*sin(.32) > .528 or z-abs(y)*sin(.32) > -.344
    save()
    return sum(len(face)-2 for face in base.f)


if __name__ == '__main__':
    lower, upper = pedestal(), crest()
    print('Osprey triangles', lower, upper, lower+upper)
    assert lower+upper < 2100
