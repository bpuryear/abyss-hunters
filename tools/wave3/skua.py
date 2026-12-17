"""Skua, a miniature twin mount in weathered grey deck paint."""
from math import cos, hypot, sin
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).parent))
from arcade import add, base, begin, export, save, shell, sides, skin
from puffin import angles
from slip import box, rod

black, tar, iron, slate = '101516', '252c2f', '424d51', '637075'
grey, zinc, paint, light = '859194', '939fa0', 'a6afaf', 'bcc3c1'


def pedestal():
    begin('skua', 2.6)
    shell(16, [(0,0,.85,.85,tar), (.102,0,.85,.85,slate),
               (.142,0,.79,.79,grey), (.214,0,.79,.79,iron)], tar)

    # The inner cheeks bracket a deep, square-cut shadow in the nose.
    outline = [(-.86,.19),(.649,.19),(.759,.274),(.784,.41),
               (.775,.564),(.594,1.208),(.449,1.464),(.313,1.556),
               (.136,1.597),(-.555,1.597),(-.723,1.552),(-.826,1.442),
               (-.93,.51),(-.93,.31)]
    split = outline[:5]+[(-.439,.564),(-.439,1.464)]+outline[6:]
    skin([([(x,y,z) for y,z in split], c) for x,c in [
        (-.37,iron),(.37,[grey,iron,slate,grey,paint,iron,black,tar,
                          paint,light,paint,paint,zinc,zinc,zinc])]], iron)

    for s in sides:
        def cheek(x,k,c):
            return [(x*s, k*(y+.13)-.13, k*(z-.83)+.83)
                    for y,z in outline[::s]], c
        skin([cheek(*row) for row in [
            (.368,1,iron),(.493,.992,paint),(.582,.958,paint),
            (.675,.885,zinc),(.744,.778,zinc),(.779,.665,grey)]], zinc)

        # A pressed inspection lid, hinge tabs and a few rain streaks.
        def lid(x,k,c):
            border = [(-.34,-.189),(-.293,-.229),(.26,-.229),(.31,-.175),
                      (.31,.169),(.255,.223),(-.293,.223),(-.34,.176)]
            return [(s*x,-.15+y*k,.83+z*k) for y,z in border[::s]], c
        skin([lid(.772,1,iron),lid(.793,1,slate),lid(.813,.936,light)], paint)
        for y in (-.38,.022):
            box(s*.815,y,1.012,.039,.122,.052,grey,top=light)
            add([(s*.816,y+dy,z) for dy,z in
                 [(-.035,1.01),(-.018,.893),(-.009,1.01)][::s]], zinc)
        box(s*.815,-.156,.648,.047,.079,.064,slate,top=grey)

        for y in (-.261,-.051):
            box(s*.837,y,.854,.058,.028,.034,iron)
        box(s*.866,-.156,.854,.024,.238,.034,grey,top=light)

        # Forward of the lid, a projecting round end cap and raised boss.
        def cap(x,r,c):
            return [(s*x,.322+r*cos(a),1.05+s*r*sin(a)) for a in angles(10)], c
        skin([cap(.665,.132,iron),cap(.797,.132,slate),
              cap(.82,.111,light)], zinc)
        rod((s*.816,.322,1.05), (s*.836,.322,1.05), .058, slate, 6)

        # Paired roof grabs stand proud of the rolled shoulders.
        x = s*.414
        for y in (-.492,.08):
            rod((x,y,1.548), (x,y,1.694), .022, slate, 6)
        rod((x,-.512,1.694), (x,.1,1.694), .021, light, 6)

    # Flush aft hatch and a low roof ventilator.
    def hatch(y,k,c):
        return [(x*k,y+.111*z,.955+z*k) for x,z in [
            (-.4,-.325),(.4,-.325),(.447,-.278),(.447,.275),
            (.396,.326),(-.396,.326),(-.447,.275),(-.447,-.278)]], c
    skin([hatch(-.868,1,iron),hatch(-.894,1,slate),hatch(-.904,.945,light)], zinc)
    for s in sides:
        box(s*.335,-.919,.691,.069,.058,.131,grey,top=paint)
    for i in range(4):
        box(0,-.91+i*.009,.948+i*.067,.53,.048,.029,iron,top=paint)
    box(0,-.342,1.59,.514,.31,.042,slate,.045,paint)
    box(0,-.342,1.632,.551,.349,.034,zinc,.06,light)
    return export(1.645,2)


def crest():
    begin('skua_top', 3.2)
    skin([([(x,r*cos(a),r*sin(a)) for a in angles(16)],c)
          for x,r,c in [(-.361,.386,tar),(-.339,.4,slate),
                        (.339,.4,grey),(.361,.386,slate)]], iron)
    for s in sides:
        # Folded canvas at the slot gives way to a slim dark silhouette.
        profile = [(.349,.132,iron),(.431,.134,tar),(.454,.142,'605f57'),
                   (.488,.127,'77766a'),(.51,.119,'54564e'),(.526,.123,'737267'),
                   (.57,.096,'696b61'),(.57,.083,tar),(.689,.081,iron),
                   (.697,.09,zinc),(.752,.09,slate),
                   (.782,.065,grey),(.807,.065,iron),(.827,.052,tar),
                   (1.482,.044,'343d40'),(1.494,.056,slate),(1.59,.056,iron),
                   (1.59,.032,grey),(1.524,.032,black)]
        skin([([(s*.185+r*cos(a),y,-r*sin(a)) for a in angles(8)],c)
              for y,r,c in profile], '060708')
    for x,y,z in base.v:
        assert hypot(x,y,z) <= 1.645
        assert abs(z)+abs(y)*sin(.32) < .65
    save()
    return sum(len(face)-2 for face in base.f)


if __name__ == '__main__':
    lower, upper = pedestal(), crest()
    print('Skua triangles',lower,upper,lower+upper)
    assert lower+upper <= 1920
