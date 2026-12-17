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
mist, bone, chalk = 'd8dbd8', 'f5f5ef', 'fffffa'


def step(x, y, z, a, depth, width, paint, edge):
    # Folded steel stirrup. The open center reads against the shaded face.
    def point(d, u, h):
        return (x+d*cos(a)-u*sin(a), y+d*sin(a)+u*cos(a), z+h)
    for start, end, u, v in [(-.02, depth, -width, -.72*width),
                             (-.02, depth, .72*width, width),
                             (depth, depth+.026, -width, width)]:
        floor = [point(d, i, 0) for d,i in [(start,u),(end,u),(end,v),(start,v)]]
        roof = [(x,y,z+.026) for x,y,z in floor]
        add(roof, edge)
        for j in (1, 2, 3):
            add([floor[j-1], floor[j], roof[j], roof[j-1]], paint)


def pedestal():
    begin('merlin', 2.6)
    # Shallow circular race, rectangular service enclosure and drip edge.
    shell(16, [(0, 0, .82, .82, slate), (.065, 0, .82, .82, steel),
               (.065, 0, .757, .757, ash), (.119, 0, .757, .757, iron),
               (.15, 0, .787, .787, steel)], ash)
    box(0, -.036, .147, 1.39, 1.04, .27, steel, .068, ash)
    box(0, -.036, .417, 1.417, 1.06, .041, slate, .083, worn)
    for s in sides:
        for y in (-.256, .184):
            box(s*.697, y, .17, .012, .432, .229, ash)
            for u in (-.14, .14):
                box(s*.708, y+u, .334, .023, .046, .034, slate, top=worn)
        box(s*.319, .491, .164, .617, .017, .241, ash)
        box(s*.136, .513, .321, .097, .034, .026, slate, top=worn)

        # Each cheek tapers back from the square corners to the trunnion.
        def cheek(x, rear, nose, z):
            return [(s*i, y, z) for i,y in [(.232,rear),(x,rear),
                    (x,nose),(.232,nose)][::s]]
        skin([(cheek(.597,-.519,.445,.457), slate),
              (cheek(.597,-.519,.445,.713), ash),
              (cheek(.507,-.416,.286,1.27), ash)], worn)
        # Inset covers follow the cheek rake.
        def plate(d, y, z, w, h, c):
            add([(s*(.597-.09*(k-.713)/.557+d),j,k)
                 for j,k in [(y,z),(y+w,z),(y+w,z+h),(y,z+h)][::s]], c)
        plate(.003, -.361, .759, .626, .484, slate)
        plate(.007, -.348, .772, .6, .458, ash)
        for y in (-.293,.15):
            plate(.01, y, .831, .038, .097, slate)
            plate(.014, y, .852, .028, .071, worn)
        for z in (.533, .746, .959, 1.172):
            rear = -.519+.103*max(0,z-.713)/.557
            step(s*.448, rear, z, -tau/4, .095, .088, steel, worn)
        box(.404*s, .447, .522, .258, .019, .132, steel)
        box(.404*s, .455, .55, .224, .027, .106, ash)
        # Shallow latch plates, flush with the sloped weather cover.
        plate(.011, .082, 1.074, .094, .043, slate)
        plate(.014, .089, 1.083, .072, .023, worn)
    box(0, -.399, .46, .462, .114, .598, iron, top=steel)
    return export(1.645, 1.27)


def radar():
    # Narrow saddle between fixed cheeks. All heights local to the axle.
    box(0, -.025, .112, .45, .5, .262, steel, top=ash)
    # Close off the rear of the saddle under the cap.
    box(0, -.21, .029, .426, .117, .276, slate, top=steel)
    center = -.05
    # White cap with a clipped horizontal joint and three tiers of handholds.
    start = len(base.f)
    first = len(base.v)
    shell(16, [(z, center, r, r, c) for z,r,c in [
        (.369,.362,ash), (.407,.362,mist), (.407,.342,worn),
        (1.113,.342,bone), (1.123,.347,worn), (1.148,.347,mist),
        (1.272,.319,bone), (1.37,.255,bone), (1.44,.177,chalk),
        (1.472,.084,chalk)]], chalk)
    # The yard stores a separate vertex per face corner. Weld only the
    # shell so Blender can interpolate its normals. Paint stays per corner.
    shared = {}
    for index in range(start, len(base.f)):
        base.f[index] = tuple(shared.setdefault(tuple(base.v[j]), first+len(shared))
                              for j in base.f[index])
    base.v[first:] = list(shared)
    smooth = range(start+1+2*16, len(base.f))
    for i,a in enumerate(angles(16)):
        def clip(radius, width, z, height, paint):
            add([(radius*cos(a)-u*sin(a), center+radius*sin(a)+u*cos(a), h)
                 for u,h in [(-width,z),(width,z),(width,z+height),(-width,z+height)]], paint)
        clip(.349,.027,1.079,.076,steel)
        clip(.353,.021,1.094,.059,bone)
        if i%2==0:
            clip(.34,.02,.404,.041,worn)
        add([(r*cos(a)-u*sin(a), center+r*sin(a)+u*cos(a), 1.155)
             for r,u in [(.331,-.027),(.349,-.027),(.349,.027),(.331,.027)]], chalk)
    for a in (tau*9/16, tau*15/16):
        for z in (.5, .723, .946):
            step(.333*cos(a), center+.333*sin(a), z, a, .062, .066, worn, chalk)
    return smooth


def crest():
    begin('merlin_top', 3.2)
    def circle(y, r, n=10, x=0, z=0):
        return [(x+r*cos(a), y, z-r*sin(a)) for a in angles(n)]

    rod((-.231,0,0), (.231,0,0), .237, iron, 12)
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
    smooth = radar()
    for x,y,z in base.v:
        assert hypot(x,y,z) <= 1.645
        for i in range(67):
            lift = -.01 + i*.005
            height = .46 + 1.05 + z*cos(lift) + y*sin(lift)
            assert height <= 3.05
            if height > 2.5:
                assert hypot(x, y*cos(lift)-z*sin(lift)) <= .76
    save(smooth)
    return sum(len(f)-2 for f in base.f)


if __name__ == '__main__':
    lower, upper = pedestal(), crest()
    print('Merlin triangles', lower, upper, lower+upper)
    assert lower+upper <= 1880
