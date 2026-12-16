"""Bison deck miniature. The game poses the two vertex-painted pieces."""
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).parent))
from arcade import skin, shell
from slip import *

blue, dusk, salt, coal = '617d93', '334b62', 'c8d5d9', '101924'


def cheek(s):
    # Outline in the YZ plane, with a pale rolled edge around the side.
    outline = [(-1.02, .48), (-.81, .24), (.46, .24), (.7, .57),
               (.54, 1.17), (.28, 1.45), (-.29, 1.45), (-.95, 1.19)]
    def panel(x, scale):
        return [(s*x, -.16+(y+.16)*scale, .85+(z-.85)*scale)
                for y, z in outline[::s]]
    skin([(panel(.76, .9), deck), (panel(.79, 1), steel),
          (panel(.97, 1), shade), (panel(1.03, .93), salt)], blue)

    def paint(points, color, depth=.004):
        add([(s*(1.03+depth), y, z) for y, z in points[::s]], color)

    # Stencil reads left to right on either flank.
    for x, z, w, h in [(0, 0, 4, 1), (0, 1, 1, 5), (3, 1, 1, 2),
                       (1, 3, 3, 1), (0, 6, 4, 1)]:
        paint([(-.495+s*(u-2)*.083, .586+v*.086) for u, v in
               [(x,z), (x+w,z), (x+w,z+h), (x,z+h)][::s]], white)
    for y in (-.25, -.12, .01, .14, .27):
        paint([(y,.415), (y+.072,.415), (y+.151,.62), (y+.079,.62)], dusk)
        paint([(y,.4), (y+.072,.4), (y+.072,.415), (y,.415)], ash)
    for y, z, length, color in [(-.86,.68,.18,steel), (-.83,.62,.1,shade),
                                (-.26,1.29,.34,steel), (.38,.74,.105,deck),
                                (-.69,.395,.24,'897a71'), (-.71,.43,.13,ash)]:
        paint([(y,z), (y+length,z+.026), (y+.03,z+.038)], color)

    def disk(x, r):
        return [(s*x, r*cos(i*tau/12), 1.05+r*sin(i*tau/12))
                for i in range(12)[::s]]
    skin([(disk(.715,.214), black), (disk(1.048,.284), dusk),
          (disk(1.08,.269), steel), (disk(1.102,.206), pale),
          (disk(1.116,.17), deck)], dusk)
    paint([(-.124,-.029+1.05), (.124,1.021), (.124,1.079), (-.124,1.079)], gold,.09)


def bison():
    begin('bison', 2.5)
    shell(16, [(0,0,.86,.86,black), (.105,0,.94,.94,dusk),
               (.154,0,.94,.94,steel), (.212,0,.88,.88,deck)], shade)
    skin([(ring(0,-.12,z,w,l,.22), c) for z,w,l,c in [
        (.155,1.68,1.5,ink), (.24,1.95,1.74,dusk), (.38,1.95,1.74,blue),
        (.456,1.82,1.61,ash)]], deck)
    for s in sides:
        cheek(s)
    return export_piece(False)


def horn(x, z):
    def section(y, r):
        return [(x+r*cos(i*tau/8), y, z-r*sin(i*tau/8)) for i in range(8)]
    skin([(section(y,r), c) for y,r,c in [
        (.24,.148,deck), (.46,.148,shade), (.51,.135,salt),
        (.62,.135,dusk), (.64,.098,steel), (.76,.098,gold),
        (.79,.085,deck), (1.479,.066,'455564'), (1.49,.087,ash),
        (1.55,.087,steel), (1.55,.095,coal), (1.78,.095,black),
        (1.8,.08,deck)]], coal)


def crown():
    begin('bison_top', 2.6)
    skin([(ring(0,y,z,w,l,.147), c) for z,y,w,l,c in [
        (-.268,-.11,1.22,.85,black), (-.157,-.11,1.46,1.1,dusk),
        (.145,-.11,1.46,1.1,blue), (.168,-.11,1.46,1.1,ink),
        (.373,-.11,1.46,1.1,steel), (.47,-.16,1.25,.88,salt)]], blue)
    for s in sides:
        horn(.544*s, .098)
        horn(.185*s, .267)
        for y in (-.46,-.33,-.2,-.07):
            box(.33*s,y,.469,.37,.078,.032,dusk,top=deck)
        for i in range(4):
            box(s*(.148+i*.105),-.668,-.08,.059,.019,.174,ink)
    return export_piece(True)


def export_piece(mobile):
    count = sum(len(face)-2 for face in base.f)
    for step in range(38 if mobile else 1):
        a = (step-3)/100 if mobile else 0
        for x,y,z in base.v:
            assert hypot(x, y*cos(a)-z*sin(a)) <= 1.98
            assert 0 <= y*sin(a)+z*cos(a)+(1.05 if mobile else 0) <= 2.03
    print(base.name, count, 'triangles')
    save(())
    return count


if __name__ == '__main__':
    total = bison()+crown()
    assert total < 2050, total
