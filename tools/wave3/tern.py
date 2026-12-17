"""Tern. A single shielded deck mount, bow along Blender +Y."""
from math import cos, hypot, sin
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).parent))
from arcade import add, base, begin, export, save, shell, sides, skin
from puffin import angles
from slip import box, ring, rod

void, soot, carbon, gunmetal = '151c20', '293338', '39454a', '49565b'
slate, steel, haze, mist, salt = '616e71', '7b898c', '95a1a3', 'aab5b6', 'b9c2c1'


def shield(s):
    # Fold the corners of the sheet back at the bow. The sides stay flat
    # so the access panels, hinge straps and handles can sit flush.
    def section(x, rear, nose, height):
        profile = [(rear, .34), (nose, .34), (nose, .66),
                   (nose-.25, height), (rear+.08, height)]
        return [(x*s, y, z) for y, z in profile[::s]]

    skin(((section(x, rear, nose, h), c) for x, rear, nose, h, c in [
        (.178, -.82, .425, 1.46, slate),
        (.595, -.82, .425, 1.46, mist),
        (.75, -.82, .29, 1.46, haze),
        (.762, -.806, .276, 1.448, salt)]), mist)
    # Folded coaming and paired rows of fasteners alongside the slot.
    def face(x, z, w, h, d, c):
        add([(s*(x+i*w), .425-(z+j*h-.66)*.3125+d, z+j*h)
             for i,j in [(.5,0),(-.5,0),(-.5,1),(.5,1)][::s]], c)
    face(.215, .66, .074, .8, .003, gunmetal)
    face(.224, .66, .056, .8, .007, steel)
    for i in range(6):
        face(.222, .704+i*.137, .032, .029, .012, salt)
    for x, u in [(.35, .04), (.508, -.03)]:
        face(x, 1.31, .053, .045, .004, slate)
        face(x, 1.323, .041, .031, .009, salt)
        face(x, 1.142+u, .018, .167-u, .004, '93958d')
    # Change of plane on the folded corners. The broad return picks up
    # less sky than the center panel and catches a narrow worn edge.
    def fold(u, z):
        return (s*(.595+.155*u), .429-.135*u-(z-.66)*.3125, z)
    add([fold(u,z) for u,z in [(1,.66),(0,.66),(0,1.46),(1,1.46)][::s]], haze)
    face(.585, .66, .019, .8, .006, salt)
    # Flat seam and a single flush hatch with rounded-off corners.
    def panel(x, w, h, c):
        add([(s*x, y, z) for y, z, _ in ring(-.325, .87, 0, w, h, .055)[::s]], c)
    panel(.764, .667, .801, slate)
    panel(.767, .641, .775, haze)
    panel(.769, .616, .754, mist)
    for z in (.61, 1.11):
        box(s*.776, -.607, z, .024, .169, .052, steel, top=haze)
        rod((s*.789, -.65, z-.032), (s*.789, -.65, z+.087), .024, haze, 6)
    for z in (.77, .94):
        box(s*.793, -.102, z, .059, .042, .035, steel)
    rod((s*.82, -.102, .772), (s*.82, -.102, .973), .018, slate, 6)
    for z, length in [(.61, .166), (1.11, .124)]:
        add([(s*.771, y, h) for y,h in [(-.66,z),(-.637,z-length),
             (-.622,z-length*.55),(-.617,z)][::s]], '928e82')
    # Mark the recessed ventilator with a projecting rain hood.
    box(s*.778, -.328, 1.048, .038, .337, .15, gunmetal, top=steel)
    for i in range(3):
        box(s*.797, -.328, 1.073+i*.047, .036, .316, .023, haze, top=salt)
    box(s*.787, -.328, 1.198, .074, .375, .025, steel, top=salt)
    box(s*.771, -.358, .632, .015, .17, .087, gunmetal)
    box(s*.78, -.358, .691, .008, .154, .018, 'c4a262')
    # A low grab rail along the roof.
    for y in (-.59, -.05):
        box(s*.585, y, 1.455, .033, .036, .066, steel)
    rod((s*.585, -.604, 1.521), (s*.585, -.036, 1.521), .017, haze, 6)


def pedestal():
    begin('tern', 2.6)
    shell(20, [(0, 0, .826, .826, carbon), (.076, 0, .826, .826, slate),
               (.076, 0, .773, .773, steel), (.216, 0, .736, .736, haze),
               (.222, 0, .69, .69, steel), (.28, 0, .69, .69, carbon),
               (.28, 0, .766, .766, slate), (.354, 0, .766, .766, steel)], haze)
    for s in sides:
        shield(s)
    # Offset low hood with a recessed glass slit, opposite a flush roof hatch.
    box(-.393, -.18, 1.452, .345, .43, .028, slate, .037, haze)
    box(-.393, -.18, 1.48, .3, .387, .022, steel, .035, mist)
    for y in (-.322, -.048):
        box(-.258, y, 1.49, .076, .05, .027, steel, top=salt)
    box(.361, -.08, 1.441, .289, .357, .087, steel, .027, haze, .037, .86)
    box(.361, .106, 1.474, .212, .029, .047, soot)
    box(.361, .122, 1.482, .183, .009, .023, '466269')
    box(.361, -.043, 1.516, .272, .392, .021, slate, .021, salt)
    # Bridge the two sheets behind and below the canvas slot.
    skin((([(x, y, z) for y, z in [(-.82, .34), (-.47, .34),
                                    (-.47, 1.46), (-.74, 1.46)]], mist)
          for x in (-.178, .178)), mist)
    box(0, -.02, .34, .356, .89, .27, mist, top=steel)
    box(0, -.04, .61, .356, .77, .025, carbon)
    box(0, -.444, .613, .35, .05, .751, gunmetal)
    box(0, -.38, 1.357, .356, .18, .103, mist, top=mist)
    box(0, -.211, 1.44, .356, .158, .02, mist)
    # Thin overhanging rim around the bottom of the shroud.
    lip = [(-.774, -.831), (.774, -.831), (.774, .296),
           (.606, .438), (-.606, .438), (-.774, .296)]
    skin((([(x, y, z) for x, y in lip], steel) for z in (.317, .369)), haze)
    # Keeper bolts in the ledge exposed in front of the sloping shield.
    for x in (-.446, -.23, 0, .23, .446):
        box(x, .541, .35, .065, .065, .034, gunmetal, top=haze)
    return export(1.645, 2)


def crest():
    begin('tern_top', 3.2)
    # Muted folded canvas in the narrow opening, with a soft rolled edge.
    skin((([(x, r*cos(a), r*sin(a)) for a in angles(20)], c) for x, r, c in [
        (-.175, .38, carbon), (-.16, .398, slate), (-.142, .408, steel),
        (-.122, .396, slate), (.122, .396, slate), (.142, .408, steel),
        (.16, .398, slate), (.175, .38, carbon)]), carbon)
    # A long plain taper ending in a shallow bell. Return the lip inward
    # to put a dark well behind the muzzle in bow views.
    skin((([(r*cos(a), y, -r*sin(a)) for a in angles(10)], c) for y, r, c in [
        (.354, .136, carbon), (.405, .137, '625f51'),
        (.413, .122, '908773'), (.42, .119, '554f42'),
        (.442, .126, '948b76'), (.457, .107, '696458'),
        (.469, .117, 'a19985'), (.494, .087, '736e5e'),
        (.494, .082, steel),
        (.581, .082, steel), (.592, .078, haze), (.592, .055, slate),
        (.63, .055, carbon), (.693, .055, gunmetal),
        (.693, .067, carbon), (.737, .067, steel), (.737, .052, carbon), (1.477, .035, gunmetal),
        (1.502, .035, carbon), (1.602, .055, gunmetal),
        (1.62, .055, carbon), (1.62, .043, steel), (1.562, .029, soot)]), void)
    for x, y, z in base.v:
        assert hypot(x, y, z) <= 1.645
        assert abs(z)+abs(y)*sin(.32) <= .97
    save()
    return sum(len(f)-2 for f in base.f)


if __name__ == '__main__':
    lower, upper = pedestal(), crest()
    print('Tern triangles', lower, upper, lower+upper)
    assert lower+upper <= 2100
