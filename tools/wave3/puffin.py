"""Puffin deck miniature. The upper piece tilts around its local X axis."""
from pathlib import Path
import sys
from math import cos, sin, tau

sys.path.insert(0, str(Path(__file__).parent))
from slip import add, base, begin, ink, join, ring, save, sides

ivory, chalk, worn = 'd5d8ce', 'f1efde', 'a3aea9'
slate, mist, steel = '405669', '82969a', '607886'
amber, flame = 'ffb23f', 'de602e'


def layers(rows, cap):
    for i, (points, paint) in enumerate(rows):
        if i:
            join(last, points, paint)
        else:
            add(points[::-1], paint)
        last = points
    add(last, cap)


def angles(n):
    return [tau*(i+.5)/n for i in range(n)]


def cheek(s):
    # A swept back edge and a rounded forehead like a seabird's hood.
    outline = [(-.72, .26), (.57, .26), (.55, .46), (.39, 1.09),
               (.32, 1.24), (.19, 1.355), (0, 1.39), (-.19, 1.355),
               (-.33, 1.24), (-.44, 1.04), (-.72, .54)]
    layers((([(s*x, y*k, .79+(z-.79)*k) for y, z in outline[::s]], paint)
            for x, k, paint in [(.505, .93, slate), (.55, 1, worn),
                                (.746, 1, ivory), (.805, .91, chalk)]), ivory)

    layers((([(s*x, r*cos(a), 1.05+r*sin(a)) for a in angles(14)[::s]], color)
            for x, r, color in [(.795, .255, mist), (.826, .255, worn),
                                (.844, .228, ink), (.859, .204, slate)]), slate)

    def mark(x, points, paint):
        add([(s*x, y, z) for y, z in points[::s]], paint)

    # Three swept feathers with a tangerine tip.
    for i in range(3):
        z = 1.09-i*.061
        y = -.157+i*.043
        mark(.863, [(y+.043, z-.008), (.033, z-.008), (.079, z+.035),
                    (y, z+.035)], chalk if not i else amber)
    mark(.863, [(.074, 1.022), (.165, 1.06), (.105, 1.124)], flame)
    mark(.809, [(-.583, .396), (.351, .396), (.286, .622),
                (-.48, .622)], worn)
    mark(.813, [(-.53, .424), (.31, .424), (.26, .59), (-.453, .59)], slate)
    for y in (-.418, -.311, -.204, -.097):
        mark(.817, [(y, .45), (y+.046, .45), (y+.099, .562),
                    (y+.053, .562)], ink)
    for y in (.145, .205):
        mark(.817, [(y, .45), (y+.032, .45), (y+.004, .562),
                    (y-.028, .562)], amber)
    for y, z, length in [(-.335, .818, .146), (-.302, .773, .066),
                          (.24, .745, .097), (-.208, 1.255, .076)]:
        mark(.809, [(y-.025, z-length), (y+.016, z), (y-.011, z-.01)], worn)


def pedestal():
    begin('puffin', 2.6)
    layers((([(r*cos(a), r*.92*sin(a), z) for a in angles(20)], color)
            for z, r, color in [(0, .86, ink), (.066, .86, slate),
                                (.095, .94, mist), (.173, .94, slate),
                                (.215, .908, worn), (.308, .9, ivory),
                                (.388, .79, worn), (.406, .74, slate)]), slate)
    for s in sides:
        cheek(s)
    save()
    return sum(len(face)-2 for face in base.f)


def plume(x):
    # Flat painted end discs and broad contrasting cuffs.
    layers((([(x+r*cos(a), y, .06-r*sin(a)) for a in angles(10)], color)
            for y, r, color in [(.31, .214, ink), (.511, .214, slate),
                                (.548, .194, steel), (.654, .194, ivory),
                                (.684, .165, worn), (.684, .135, ink),
                                (.765, .135, slate), (.794, .145, mist),
                                (.866, .145, amber), (.894, .12, flame),
                                (1.49, .102, slate), (1.52, .131, steel),
                                (1.595, .131, worn), (1.61, .14, ink),
                                (1.786, .14, slate), (1.82, .12, steel),
                                (1.82, .086, mist)]), ink)


def crest():
    begin('puffin_top', 3.4)
    layers(((ring(0, y, z, w, length, cut), color)
            for z, y, w, length, cut, color in [
                (-.267, -.09, .81, .9, .13, ink),
                (-.17, -.105, .96, 1.04, .12, slate),
                (.19, -.105, .96, 1.04, .12, ivory),
                (.255, -.105, .96, 1.04, .12, worn),
                (.284, -.105, .98, 1.06, .12, slate),
                (.369, -.157, .844, .88, .12, ivory),
                (.405, -.165, .701, .739, .1, chalk)]), ivory)
    for s in sides:
        plume(.257*s)
        layers((([(s*x, r*cos(a), r*sin(a)) for a in angles(10)[::s]], paint)
                for x, r, paint in [(.47, .16, slate), (.535, .16, steel)]), ink)
        for x, length in [(.223, .295), (.189, .126), (.232, .063)]:
            add([(s*u, v, .409) for u, v in
                 [(x, -.45), (x+.018, -.407), (x-.011, length-.45)][::s]], worn)
    for y, w, h, color in [(-.629, .307, .143, mist), (-.633, .28, .119, slate)]:
        add([(-w, y, -h), (w, y, -h), (w, y, h), (-w, y, h)], color)
    for z in (-.079, -.011, .057):
        add([(-.226, -.637, z), (.226, -.637, z), (.206, -.637, z+.029),
             (-.206, -.637, z+.029)], ink)
    save()
    return sum(len(face)-2 for face in base.f)


if __name__ == '__main__':
    triangles = pedestal() + crest()
    print('Puffin triangles', triangles)
    assert triangles < 1950
