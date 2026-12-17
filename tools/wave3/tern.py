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
    # A low grab rail along the roof.
    for y in (-.59, -.05):
        box(s*.481, y, 1.455, .033, .036, .066, steel)
    rod((s*.481, -.604, 1.521), (s*.481, -.036, 1.521), .017, haze, 6)


def pedestal():
    begin('tern', 2.6)
    shell(20, [(0, 0, .826, .826, carbon), (.076, 0, .826, .826, slate),
               (.076, 0, .773, .773, steel), (.216, 0, .736, .736, haze),
               (.222, 0, .69, .69, steel), (.28, 0, .69, .69, carbon),
               (.28, 0, .766, .766, slate), (.354, 0, .766, .766, steel)], haze)
    for s in sides:
        shield(s)
    # Bridge the two sheets behind and below the canvas slot.
    skin((([(x, y, z) for y, z in [(-.82, .34), (-.47, .34),
                                    (-.47, 1.46), (-.74, 1.46)]], mist)
          for x in (-.178, .178)), mist)
    box(0, -.02, .34, .356, .89, .27, mist, top=steel)
    box(0, -.04, .61, .356, .77, .025, carbon)
    box(0, -.445, .61, .356, .05, .754, gunmetal)
    box(0, -.38, 1.357, .356, .18, .103, mist, top=mist)
    box(0, -.211, 1.44, .356, .158, .02, mist)
    # Thin overhanging rim around the bottom of the shroud.
    lip = [(-.774, -.831), (.774, -.831), (.774, .296),
           (.606, .438), (-.606, .438), (-.774, .296)]
    skin((([(x, y, z) for x, y in lip], steel) for z in (.317, .369)), haze)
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
        (.354, .118, carbon), (.417, .118, gunmetal),
        (.432, .109, steel), (.443, .082, haze),
        (.581, .082, steel), (.592, .078, haze), (.592, .055, slate),
        (.63, .055, carbon), (1.477, .035, gunmetal),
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
