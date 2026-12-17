"""Gannet. Open-sided fictional deck miniature, bow along Blender +Y."""
from math import cos, hypot, sin
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).parent))
from arcade import add, base, begin, export, save, shell, sides, skin
from puffin import angles
from slip import box, ring

well, ink, iron, lead = '090f16', '192632', '314150', '485966'
steel, zinc, haze, frost, glint = '657983', '889da6', 'adbec2', 'ccd8d7', 'e5e6d8'
brass, bronze = 'e3ae52', '966738'


def wing(s):
    # A thin backstay leaves daylight beneath the forward shield.
    def plate(points, y0, z0, rows, cap):
        skin((([(s*x, y0+k*(y-y0), z0+k*(z-z0)) for y, z in points[::s]], c)
              for x, k, c in rows), cap)

    plate([(-.664, .369), (-.451, .369), (.11, 1.075), (-.16, 1.13)],
          -.31, .71, [(.442, 1, ink), (.597, 1, steel), (.632, .9, haze)], zinc)
    plate([(.14, .317), (.55, .317), (.71, .56), (.362, 1.275),
           (-.215, 1.49), (-.353, 1.358), (-.203, .975)],
          .2, .93, [(.433, .937, lead), (.47, 1, zinc), (.6, 1, haze),
                    (.66, .93, frost)], haze)
    box(.536*s, -.038, .349, .26, 1.31, .084, lead, .047, zinc, t=.94)

    def mark(x, pts, color):
        add([(s*x, y, z) for y, z in pts[::s]], color)

    # Louvered intake with a pale upper edge on each slat.
    mark(.663, [(.137,.453),(.486,.453),(.578,.587),(.387,.949)], lead)
    for i in range(4):
        y, z = .169+.052*i, .496+.095*i
        end = .456+.058*min(i, 1)-.051*max(i-1, 0)
        mark(.665, [(y,z),(end,z),(end-.025,z+.055),(y+.028,z+.055)], ink)
        mark(.667, [(y+.028,z+.055),(end-.025,z+.055),
                    (end-.034,z+.073),(y+.037,z+.073)], zinc)
    mark(.663, [(-.233,1.28),(.332,1.222),(.031,1.334),(-.186,1.416)], frost)
    mark(.666, [(-.195,1.326),(.023,1.302),(-.165,1.397)], brass)
    for y,z in [(.36,.998),(.394,.995),(.53,.737),(.211,1.185)]:
        mark(.664, [(y,z),(y+.026,z+.009),(y-.041,z+.098)], zinc)
    mark(.634, [(-.543,.461),(-.464,.461),(-.183,.839)], lead)

    # A pair of enamel dashes at the foot of the stay.
    for y, color in [(-.588, brass), (-.52, frost)]:
        mark(.668, [(y,.362), (y+.041,.362), (y+.077,.416), (y+.036,.416)], color)

    # Bronze ring and a dark six-sided plug.
    skin((([(s*x, r*cos(a), 1.05+r*sin(a)) for a in angles(10)[::s]], c)
          for x,r,c in [(.424,.205,iron),(.675,.205,lead),(.703,.188,frost),
                        (.703,.147,iron),(.73,.138,bronze),(.73,.11,brass)]), ink)
    mark(.733, [(.085*cos(a),1.05+.085*sin(a)) for a in angles(6)], steel)
    mark(.735, [(-.054,1.033),(.054,1.033),(.054,1.067),(-.054,1.067)], iron)


def pedestal():
    begin('gannet', 2.6)
    shell(16, [(0,0,.875,.875,ink),(.087,0,.875,.875,iron),
               (.122,0,.965,.965,lead),(.185,0,.965,.965,zinc),
               (.22,0,.927,.927,haze),(.22,0,.863,.863,steel),
               (.264,0,.863,.863,ink),(.306,0,.92,.92,lead),
               (.36,0,.88,.88,zinc)], iron)
    for s in sides:
        wing(s)
    return export(1.645, 2)


def spar(s):
    x = .24*s
    # Independent clipped casings with raised cooling ribs over each spine.
    skin(((ring(x,y,z,w,l,.052), c) for z,y,w,l,c in [
        (-.211,-.17,.28,.88,ink),(-.138,-.192,.362,1.01,lead),
        (.067,-.192,.362,1.01,iron),(.129,-.16,.362,.95,steel),
        (.201,-.176,.287,.833,lead)]), ink)
    box(x, .121, .195, .221, .21, .033, steel, .034, haze, t=.91)
    for dx, c in [(-.062, lead), (-.032, bronze), (.024, lead)]:
        add([(x+dx+u, .121+v, .231) for u,v in
             [(0,-.052),(.022,-.052),(.054,.052),(.032,.052)]], c)
    for i in range(6):
        box(x, -.527+i*.09, .197, .232, .049, .041, lead, top=zinc, dy=.021)
    box(x, -.705, -.087, .238, .05, .138, lead, top=steel)
    for z,c in [(-.066,ink),(-.014,bronze)]:
        add([(x+u, -.732, z+v) for u,v in
             [(-.084,0),(.084,0),(.084,.027),(-.084,.027)]], c)

    # Alternating dark faces catch a long reflection. The bright edge
    # folds back in on itself, framing a recessed dark opening.
    def loop(y,r):
        return [(x+r*cos(a), y, .012-r*sin(a)) for a in angles(8)]

    skin(((loop(y,r),c) for y,r,c in [
        (.24,.146,ink),(.384,.146,lead),(.419,.126,haze),
        (.465,.126,iron),(.493,.14,steel),(.56,.14,zinc),
        (.594,.107,lead),(.631,.107,bronze),(.641,.094,brass),
        (.676,.072,ink),(1.361,.057,[iron,ink,ink,ink,iron,lead,steel,lead]),
        (1.39,.076,iron),(1.431,.076,steel),(1.449,.067,ink),
        (1.552,.087,lead),(1.577,.087,iron),(1.59,.081,zinc),
        (1.59,.059,glint),(1.571,.055,iron),(1.486,.055,ink)]),well)


def crest():
    begin('gannet_top', 3.2)
    skin((([(x,.149*cos(a),.149*sin(a)) for a in angles(8)], c)
          for x,c in [(-.46,ink),(.46,lead)]), ink)
    box(0, -.425, -.105, .242, .13, .205, iron, top=steel)
    for s in sides:
        spar(s)
    for x,y,z in base.v:
        assert hypot(x,y,z) <= 1.645
        assert abs(z)+abs(y)*sin(.32) <= .97
    save()
    return sum(len(f)-2 for f in base.f)


if __name__ == '__main__':
    lower, upper = pedestal(), crest()
    print('Gannet triangles', lower, upper, lower+upper)
    assert lower+upper < 2100
