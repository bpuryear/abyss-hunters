"""Merlin, a late Cold War US deck mount miniature. Blender +Y points forward."""
from math import cos, hypot, sin, tau
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).parent))
from arcade import add, base, begin, export, save, shell, sides, skin
from puffin import angles
from slip import box, rod

void, soot, iron = '0e1115', '23292d', '394045'
slate, steel, ash, worn = '515c64', '758089', '949fa6', 'abb2b5'
mist, bone, chalk = 'c8cac6', 'deded5', 'e9e9df'


def cabinet(s, x, y, z, length, height, vent=False):
    # A folded lip around each door catches light above the recessed seal.
    box(s*(x-.145), y, z, .29, length, height, steel, .022, worn)
    def plate(d, center, bottom, w, h, paint):
        add([(s*(x+d), center+a*w, bottom+b*h)
             for a,b in [(-.5,0),(.5,0),(.5,1),(-.5,1)][::s]], paint)
    plate(.002, y, z+.032, length-.076, height-.064, iron)
    plate(.006, y, z+.043, length-.101, height-.086, ash)
    if vent:
        for i in range(5):
            bottom = z+height-.117-i*.047
            plate(.009, y, bottom, length-.21, .033, iron)
            plate(.012, y, bottom+.021, length-.21, .014, worn)
    # Painted identification plate, faded warning header and two catches.
    if length > .48:
        plate(.01, y, z+.099, .18, .087, soot)
        plate(.014, y, z+.155, .154, .023, 'd7ad59')
        plate(.014, y, z+.122, .134, .012, worn)
        for u in (-.103, .103):
            plate(.01, y+u, z+.044, .014, .072, '746358')
    for dz in (.114, height-.114):
        box(s*x, y-length/2+.055, z+dz-.033, .038, .038, .066, worn)
        plate(.009, y+length/2-.075, z+dz-.019, .047, .038, slate)
    box(s*x, y, z+height-.031, .055, length-.02, .031, ash, top=worn)


def pedestal():
    begin('merlin', 2.6)
    shell(14, [(0, 0, .82, .82, iron), (.092, 0, .82, .82, steel),
               (.092, 0, .696, .696, ash), (.173, 0, .696, .696, slate),
               (.173, 0, .766, .766, iron), (.295, 0, .766, .766, ash)], steel)
    box(0, -.085, .271, 1.12, 1.024, .177, steel, .075, ash)
    box(0, -.189, .438, .817, .857, .949, ash, .051, worn)
    # Mismatched lockers and a ribbed cylindrical housing behind the rack.
    # The broad port locker ends below the circular drive housing.
    cabinet(-1, .667, -.136, .365, .83, .491, True)
    skin((([(-x, r*cos(a), 1.05-r*sin(a)) for a in angles(8)], c)
          for x, r, c in [(.404, .184, slate), (.607, .184, slate),
                          (.652, .185, worn), (.652, .143, steel),
                          (.666, .143, iron), (.666, .113, iron),
                          (.699, .113, steel)]), ash)
    # Wrapped loom doubles back under the aft edge of the radar shelf.
    cable = [(-.49, -.16, 1.095), (-.51, -.321, 1.224),
             (-.503, -.504, 1.212), (-.5, -.615, 1.078),
             (-.519, -.616, .913), (-.52, -.493, .774)]
    for a, b in zip(cable, cable[1:]):
        rod(a, b, .037, soot, 4)
    box(-.508, -.393, 1.174, .096, .047, .092, steel, top=worn)
    cabinet(1, .648, -.331, .387, .52, .873, True)
    cabinet(1, .591, .132, .416, .363, .54)
    rod((.348, 0, 1.05), (.526, 0, 1.05), .148, steel, 8)
    for s in sides:
        box(s*.343, -.634, .46, .068, .127, .809, slate, top=ash)
        for z in (.55, .973):
            rod((s*.365, -.689, z), (s*.535, -.622, z-.142), .03, iron, 4)
    rod((0, -.617, .362), (0, -.617, 1.196), .238, steel, 8)
    for z in (.453, .963, 1.157):
        rod((0, -.617, z), (0, -.617, z+.043), .253, ash, 8)
    box(0, -.156, 1.372, .89, .897, .05, steel, .052, worn)
    # The radome turns with the pedestal and stays upright during elevation.
    shell(16, [(z, -.129, r, r, c) for z,r,c in [
        (1.413,.398,slate), (1.448,.398,ash), (1.448,.368,soot),
        (1.472,.368,iron), (1.477,.385,mist), (1.513,.385,bone),
        (1.513,.376,ash), (2.164,.376,bone), (2.28,.358,bone),
        (2.385,.304,bone), (2.468,.221,chalk), (2.522,.116,chalk)]], chalk)
    return export(1.645, 2.54)


def crest():
    begin('merlin_top', 3.2)
    def circle(y, r, n=10, x=0, z=0):
        return [(x+r*cos(a), y, z-r*sin(a)) for a in angles(n)]

    skin(((circle(y,r),c) for y,r,c in [
        (.097,.194,slate), (.36,.194,steel), (.404,.167,ash),
        (.44,.167,slate), (.44,.124,iron), (.557,.124,soot)]), iron)
    for y, w in [(.736,.054), (1.324,.077)]:
        skin(((circle(y+d,r,8),c) for d,r,c in [
            (0,.102,soot), (.01,.113,iron), (w,.113,soot),
            (w+.008,.102,slate)]), soot)
    for i in range(6):
        t = i*tau/6
        skin(((circle(y,r,6,.065*sin(t),.065*cos(t)),c)
              for y,r,c in [(.545,.032,soot),
                            (1.596,.032,iron),
                            (1.596,.022,steel), (1.566,.022,soot)]), void)
    for x,y,z in base.v:
        assert hypot(x,y,z) <= 1.645
        assert abs(z)+abs(y)*sin(.32) <= .97
    save()
    return sum(len(f)-2 for f in base.f)


if __name__ == '__main__':
    lower, upper = pedestal(), crest()
    print('Merlin triangles', lower, upper, lower+upper)
    assert lower+upper <= 1812
