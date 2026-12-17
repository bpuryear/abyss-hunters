"""Merlin, an original hooded mount miniature. Blender +Y points forward."""
from math import cos, hypot, sin, tau
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).parent))
from arcade import add, base, begin, export, save, shell, sides, skin
from puffin import angles
from slip import box, ring

void, soot, iron, navy = '090f17', '1c2832', '313d48', '364d60'
blue, steel, ash, worn = '526978', '72818b', '939fa2', 'abb6b5'
mist, bone, chalk, gold = 'bdc6c3', 'd9dbcf', 'e7e7dd', 'ce9a4a'


def shoulder(s):
    outline = [(-.71, .26), (.57, .26), (.57, .72), (.32, .91),
               (.26, 1.25), (-.26, 1.25), (-.39, .88), (-.71, .75)]
    skin((([(s*x, y*k, .75+(z-.75)*k) for y, z in outline[::s]], c)
          for x, k, c in [(.536, .94, navy), (.58, 1, steel),
                          (.793, 1, worn), (.852, .91, mist)]), ash)

    def mark(x, pts, color):
        add([(s*x, y, z) for y, z in pts[::s]], color)

    def rect(x, y, z, w, h, c):
        mark(x, [(y, z), (y+w, z), (y+w, z+h), (y, z+h)], c)

    # Offset sheetwork, with the dark return under each louvre.
    rect(.855, -.594, .377, .698, .333, navy)
    rect(.858, -.553, .408, .612, .268, soot)
    for i in range(3):
        rect(.861, -.548, .46+i*.085, .602, .037, blue)
        rect(.862, -.548, .485+i*.085, .602, .015, ash)
    rect(.855, .184, .396, .25, .046, gold)
    # Broken stencil 17.
    def stencil(points, color, x=.855):
        mark(x, [(.32+s*(y-.32), z) for y, z in points[::s]], color)

    for y, z, w, h in [(.203, .628, .074, .044), (.234, .48, .043, .139),
                       (.312, .628, .125, .044)]:
        stencil([(y, z), (y+w, z), (y+w, z+h), (y, z+h)], navy)
    stencil([(.331, .48), (.377, .48), (.434, .618), (.388, .618)], navy)
    stencil([(.224, .496), (.27, .515), (.24, .514)], worn, .858)
    stencil([(.36, .654), (.43, .641), (.412, .653)], ash, .858)

    skin((([(s*x, r*cos(a), 1.05+r*sin(a)) for a in angles(8)[::s]], c)
          for x, r, c in [(.798, .28, iron), (.878, .28, navy),
                          (.905, .248, worn), (.905, .164, steel),
                          (.948, .164, iron), (.967, .138, ash)]), mist)
    for a in angles(8):
        mark(.909, [(.21*cos(a)+.024*cos(t), 1.05+.21*sin(a)+.024*sin(t))
                    for t in angles(5)], iron)
    rect(.97, -.075, 1.027, .15, .046, blue)


def pedestal():
    begin('merlin', 2.6)
    shell(16, [(0, 0, .89, .89, soot), (.081, 0, .89, .89, iron),
               (.095, 0, 1, 1, navy), (.187, 0, 1, 1, steel),
               (.217, 0, .962, .962, mist), (.217, 0, .878, .878, ash),
               (.273, 0, .878, .878, soot), (.354, 0, .828, .828, blue),
               (.39, 0, .793, .793, worn)], iron)
    for s in sides:
        shoulder(s)
    return export(1.645, 2)


def cluster():
    def circle(y, r, n=12, x=0, z=0):
        return [(x+r*cos(a), y, z-r*sin(a)) for a in angles(n)]

    skin(((circle(y, r), c) for y, r, c in [
        (.265, .298, soot), (.348, .298, navy), (.392, .268, steel),
        (.442, .268, iron), (.466, .241, ash), (.584, .241, blue),
        (.616, .225, steel)]), soot)
    for y, w in [(.845, .067), (1.333, .093)]:
        skin(((circle(y+d, r), c) for d, r, c in [
            (0, .209, soot), (.014, .222, blue),
            (w, .222, iron), (w+.013, .208, steel)]), soot)

    # Five separate silhouettes with bright bevels and deep dark wells.
    for i in range(5):
        t = i*tau/5
        skin(((circle(y, r, 8, .13*sin(t), .13*cos(t)), c)
              for y, r, c in [(.59, .065, soot), (1.49, .065, iron),
                              (1.506, .073, soot), (1.572, .073, blue),
                              (1.588, .068, worn), (1.588, .049, mist),
                              (1.573, .046, iron), (1.514, .046, soot)]), void)


def crest():
    begin('merlin_top', 3.2)
    # Deep overhanging brow and a stepped seam under the roof.
    def frame(y, w, h, z, k):
        return [(x, y, z-d) for x, d, _ in ring(0, 0, 0, w, h, k)]

    skin(((frame(y, w, h, z, k), c) for y, w, h, z, k, c in [
        (-.823, .852, .787, .113, .145, navy),
        (-.749, 1.01, .925, .117, .158, worn),
        (.226, 1.01, .925, .117, .158, bone),
        (.292, .913, .841, .118, .145, mist),
        (.292, .813, .751, .101, .145, navy),
        (.273, .79, .729, .101, .145, soot)]), iron)
    skin(((ring(0, y, z, w, l, k), c) for z, y, w, l, k, c in [
        (.443, -.144, .916, 1.186, .126, iron),
        (.493, -.133, 1.034, 1.294, .134, blue),
        (.541, -.133, 1.034, 1.294, .134, mist),
        (.657, -.179, .839, 1.08, .123, bone),
        (.681, -.195, .734, .975, .108, chalk)]), bone)
    box(-.134, -.237, .68, .346, .602, .019, navy, .039, blue)
    for i in range(6):
        box(-.134, -.475+i*.092, .698, .28, .057, .035, iron, top=ash, dy=.018)
    box(.193, -.213, .68, .213, .764, .026, worn, .034, chalk)
    for s in sides:
        skin((([(s*x, .18*cos(a), .18*sin(a)) for a in angles(8)[::s]], c)
              for x, c in [(.49, iron), (.59, blue)]), navy)
    # A recessed-looking rear inspection panel and worn keeper tabs.
    for y, w, h, c in [(-.826, .331, .244, soot), (-.829, .308, .224, steel),
                       (-.832, .283, .199, ash)]:
        add([(x, y, .113+z) for x, z in [(-w, -h), (w, -h), (w, h), (-w, h)]], c)
    for s in sides:
        box(.267*s, -.842, .046, .067, .05, .134, iron, top=mist)
        for z in (-.043, .268):
            add([(.202*s+.024*cos(a), -.836, z+.024*sin(a)) for a in angles(6)], navy)
        for y, h in [(-.535, .115), (-.492, .058), (.12, .092)]:
            add([(.509*s, y+d, z) for d, z in
                 [(0, .401), (.018, .401-h), (.03, .394)][::s]], worn)
    for z, w, c in [(.053, .112, navy), (.138, .149, gold)]:
        add([(-w, -.836, z), (w, -.836, z), (w, -.836, z+.04), (-w, -.836, z+.04)], c)
    cluster()
    for x, y, z in base.v:
        assert hypot(x, y, z) <= 1.645
        assert abs(z)+abs(y)*sin(.32) <= .97
    save()
    return sum(len(f)-2 for f in base.f)


if __name__ == '__main__':
    lower, upper = pedestal(), crest()
    print('Merlin triangles', lower, upper, lower+upper)
    assert lower+upper <= 2100
