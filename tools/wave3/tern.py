"""Tern. Two pieces of vertex-painted deck art, bow along Blender +Y."""
from math import cos, hypot, sin
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).parent))
from arcade import add, base, begin, export, save, shell, sides, skin
from puffin import angles
from slip import box, ring

void, soot, carbon, gunmetal = '090e15', '1c2631', '2e3945', '42515d'
slate, steel, haze, mist, salt = '596975', '74848c', '939fa3', 'adb9ba', 'cad3cf'
ochre = 'd3a457'


def cheek(s):
    # A thin swept shield turns into a deep, chamfered shoulder at the foot.
    outline = [(-.66, .29), (.46, .29), (.63, .57), (.48, 1.24),
               (.24, 1.46), (-.21, 1.46), (-.37, 1.32), (-.61, .68)]
    skin((([(s*x, k*y, .89+(z-.89)*k) for y, z in outline[::s]], c)
          for x, k, c in [(.424, .94, carbon), (.465, 1, steel),
                          (.659, 1, haze), (.715, .92, mist)]), steel)

    def panel(x, pts, c):
        add([(s*x, y, z) for y, z in pts[::s]], c)

    panel(.718, [(-.539, .47), (.416, .47), (.494, .614),
                 (.443, .777), (-.486, .777)], slate)
    for i in range(6):
        y = -.42+i*.138
        panel(.721, [(y, .543), (y+.086, .543), (y+.127, .716), (y+.04, .716)], carbon)
        panel(.723, [(y+.04, .716), (y+.127, .716),
                     (y+.13, .738), (y+.043, .738)], haze)

    # Recessed, stepped pivot cover and a faded registration tick.
    skin((([(s*x, r*cos(a), 1.05+r*sin(a)) for a in angles(10)[::s]], c)
          for x, r, c in [(.708, .24, soot), (.748, .24, carbon),
                          (.786, .213, mist), (.786, .156, slate),
                          (.815, .142, carbon), (.838, .127, steel)]), haze)
    panel(.84, [(-.075, 1.025), (.075, 1.025), (.075, 1.075), (-.075, 1.075)], gunmetal)
    panel(.719, [(-.024, 1.302), (.024, 1.302), (.024, 1.39), (-.024, 1.39)], ochre)
    for y, z, c in [(-.31, .91, haze), (.35, 1.04, slate), (.381, 1.01, mist)]:
        panel(.718, [(y, z), (y+.022, z-.023), (y+.039, z+.101)], c)


def pedestal():
    begin('tern', 2.6)
    shell(16, [(0, 0, .88, .88, soot), (.086, 0, .88, .88, gunmetal),
               (.11, 0, .948, .948, carbon), (.19, 0, .948, .948, steel),
               (.234, 0, .906, .906, mist), (.234, 0, .811, .811, haze),
               (.298, 0, .811, .811, soot), (.327, 0, .838, .838, slate),
               (.409, 0, .762, .762, steel), (.455, 0, .51, .51, gunmetal)], carbon)
    for s in sides:
        cheek(s)
    return export(1.645, 2)


def twin(s):
    # Painted ribs emerge from stepped collars. Returning the lip inwards
    # leaves a real shadow well when seen from the bow.
    def section(y, r):
        return [(s*.197+r*cos(a), y, .042-r*sin(a)) for a in angles(10)]

    skin(((section(y, r), c) for y, r, c in [
        (.259, .163, soot), (.406, .163, slate), (.438, .151, haze),
        (.456, .151, carbon), (.51, .147, gunmetal), (.541, .121, steel),
        (.65, .121, carbon), (.678, .098, slate), (.691, .095, soot),
        (1.318, .072, [carbon, carbon, soot, soot, soot, carbon,
                       carbon, gunmetal, gunmetal, gunmetal]),
        (1.355, .085, soot), (1.407, .085, slate), (1.426, .079, carbon),
        (1.53, .095, gunmetal), (1.593, .095, carbon), (1.61, .089, steel),
        (1.61, .063, haze), (1.583, .059, soot), (1.494, .059, void)]), void)

    skin((([(s*x, .17*cos(a), .17*sin(a)) for a in angles(8)[::s]], c)
          for x, c in [(.37, soot), (.47, gunmetal)]), carbon)
    box(.246*s, -.125, .254, .145, .581, .074, slate, .035, haze, t=.8)


def crest():
    begin('tern_top', 3.2)
    # Clipped rear counterweight with a dark belt and a sloping back.
    skin(((ring(0, y, z, w, length, cut), c) for z, y, w, length, cut, c in [
        (-.29, -.21, .61, .83, .08, soot), (-.22, -.235, .784, 1.07, .1, carbon),
        (-.128, -.278, .795, 1.16, .1, slate), (.081, -.278, .795, 1.16, .1, steel),
        (.116, -.278, .795, 1.16, .1, carbon), (.22, -.248, .79, 1.1, .1, haze),
        (.285, -.216, .676, .936, .086, mist)]), steel)
    box(0, -.53, .282, .517, .245, .047, carbon, .042, slate, t=.92)
    for i in range(5):
        x = -.192+.082*i
        box(x, -.53, .327, .055, .152, .024, gunmetal, top=haze, dy=.023)
    for s in sides:
        twin(s)
    for x, y, z in base.v:
        assert hypot(x, y, z) <= 1.645
        assert abs(z)+abs(y)*sin(.32) <= .97
    save()
    return sum(len(f)-2 for f in base.f)


if __name__ == '__main__':
    lower, upper = pedestal(), crest()
    print('Tern triangles', lower, upper, lower+upper)
    assert lower+upper <= 2100
