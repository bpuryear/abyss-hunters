"""D 187 on the flared Type 103 bow, from the 1986 broadside and bow views."""
from slip import add, ink, white


def pennant():
    # Paired outside and inside contours, counterclockwise from the baseline.
    def loop(outer, inner):
        for i in range(len(outer)):
            yield outer[i-1], outer[i], inner[i], inner[i-1]

    yield from loop(
        [(0,0),(.68,0),(.98,.07),(1.23,.28),(1.36,.61),(1.36,1.39),
         (1.23,1.72),(.98,1.93),(.68,2),(0,2)],
        [(.29,.27),(.65,.27),(.85,.32),(1,.47),(1.07,.68),(1.07,1.32),
         (1,1.53),(.85,1.68),(.65,1.73),(.29,1.73)])

    # The 1 has an angled flag and no foot.
    yield (2.53,0),(2.82,0),(2.82,2),(2.53,2)
    yield (2.13,1.36),(2.53,1.66),(2.53,2),(2.13,1.69)

    # The loops share a straight waist. Use a slightly smaller upper bowl.
    for z,w in ((.54,.58),(1.54,.52)):
        def contour(a,b):
            return [(3.97+x*a,z+y*b) for x,y in (
                (-.4,-1),(.4,-1),(.84,-.76),(1,-.39),(1,.39),(.84,.76),
                (.4,1),(-.4,1),(-.84,.76),(-1,.39),(-1,-.39),(-.84,-.76))]
        yield from loop(contour(w,.54 if z<1 else .46),contour(w-.28,.28 if z<1 else .22))

    yield (4.94,1.73),(6.11,1.73),(6.11,2),(4.94,2)
    yield (4.94,1.46),(5.21,1.46),(5.21,1.73),(4.94,1.73)
    yield (5.18,0),(5.49,0),(6.11,1.73),(5.8,1.73)


def markings(s,breadth):
    def paint(points,y0,z0,offset,color):
        face=[]
        for u,v in points:
            y,z=y0+s*u,z0+v
            face.append((s*(breadth(y,z)+offset),y,z))
        add(face,color)

    # Project each vertex at its own height. The small dark drop shadow falls
    # down and to the right as seen from either beam.
    for dx,dz,offset,color in ((.085,-.105,.106,ink),(0,0,.141,white)):
        for quad in pennant():
            paint(quad,35+s*(dx-3.055),2.02+dz,offset,color)

    # Simplified shield. The bow view resolves the dark rim, pale blue field
    # and spread wings better than the heraldic detail under the bird.
    outline=[(0,-.7),(.25,-.63),(.44,-.47),(.53,-.23),(.53,.65),
             (-.53,.65),(-.53,-.23),(-.44,-.47),(-.25,-.63)]
    for scale,offset,color in ((1,.065,ink),(.86,.09,'a9d5d2')):
        paint([(x*scale,z*scale) for x,z in outline],57,5.55,offset,color)
    for wing in (-1,1):
        points=[(.08,-.04),(.27,.09),(.33,.35),(.08,.19)]
        paint([(wing*x,z) for x,z in points][::wing],57,5.55,.114,ink)
    paint([(-.14,-.2),(.14,-.2),(.08,.19),(-.08,.19)],57,5.55,.114,ink)
    paint([(-.08,.19),(.08,.19),(.05,.38),(-.14,.34)],57,5.55,.114,ink)
    paint([(-.29,-.32),(.29,-.32),(.33,-.24),(-.33,-.24)],57,5.55,.114,'a88c44')


def transom():
    # Narrower characters on the flat transom. Viewed from astern, +X is right.
    for dx,dz,y,color in ((.06,-.075,-66.64,ink),(0,0,-66.675,white)):
        for quad in pennant():
            add([(.64*(u-3.055)+dx,y,2.23+.82*v+dz) for u,v in quad],color)
