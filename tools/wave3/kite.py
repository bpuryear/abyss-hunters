"""Kite, a fictional cast-steel deck mount with an independent tilting crest."""
from math import cos, hypot, sin
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).parent))
from arcade import add, base, begin, export, save, shell, sides, skin
from puffin import angles
from slip import box

void, tar, iron, lead = '080e15', '18232e', '2a3949', '3c5062'
blue, steel, haze, mist, ice = '526d83', '637e93', '7995a7', 'a1b9c4', 'c6d4d3'
rust, oxide, wear = '8f392e', 'b85139', 'd88354'


def shield(s):
    # Rolled edge and inset cover follow the crown of the same casting.
    arc = [(-.73, .34), (.62, .34), (.654, .532), (.607, .834),
           (.53, 1.103), (.448, 1.266), (.313, 1.381), (.146, 1.449),
           (-.087, 1.463), (-.284, 1.423), (-.45, 1.328), (-.587, 1.165),
           (-.71, .902), (-.774, .591)]

    def plate(x, points, c):
        add([(s*x, y, z) for y, z in points[::s]], c)

    skin((([(s*x, k*y, .93+k*(z-.93)) for y, z in arc[::s]], c)
          for x, k, c in [(.418, .92, iron), (.477, 1, blue), (.645, 1, haze), (.667, 1, blue),
                        (.763, .953, ice), (.812, .855, mist),
                        (.818, .787, iron), (.836, .759, 'c6d5dc')]), steel)

    # Raised bearing cover, keyed cap, and enamel witness mark.
    skin((([(s*x, r*cos(a), 1.05+r*sin(a)) for a in angles(10)[::s]], c)
          for x, r, c in [(.83, .256, iron), (.876, .256, blue), (.901, .222, mist),
                        (.901, .181, lead), (.929, .165, blue), (.94, .149, ice)]), haze)
    plate(.942, [(-.102, 1.025), (.102, 1.025), (.102, 1.075), (-.102, 1.075)], lead)
    plate(.944, [(-.1, 1.025), (.1, 1.025), (.1, 1.039), (-.1, 1.039)], mist)
    for a in angles(6):
        plate(.904, [(.196*cos(a)+.014*cos(b), 1.05+.196*sin(a)+.014*sin(b))
                     for b in angles(4)], tar)
    for y in (-.064, .021):
        plate(.84, [(y, 1.311), (y+.044, 1.311), (y+.044, 1.353), (y, 1.353)], ice)

    plate(.84, [(-.446, .563), (.193, .563), (.25, .738), (-.416, .738)], blue)
    for i in range(7):
        y = -.404+i*.087
        for z, h, c in [(.588, .104, iron), (.692, .019, haze)]:
            u = y+.31*(z-.588)
            plate(.844, [(u, z), (u+.058, z), (u+.058+.31*h, z+h), (u+.31*h, z+h)], c)
    for y, z, d, c in [(-.42, .853, .13, blue), (-.386, .88, .069, haze),
                    (.319, .803, .074, mist), (.337, .836, .116, blue), (-.288, 1.18, .083, mist)]:
        plate(.841, [(y, z), (y+.023, z+.01), (y+.039, z+d)], c)


def pedestal():
    begin('kite', 2.6)
    shell(16, [(0, 0, .896, .896, tar), (.065, 0, .896, .896, iron),
               (.092, 0, .978, .978, rust), (.179, 0, .978, .978, oxide),
               (.201, 0, .964, .964, wear), (.201, 0, .89, .89, blue),
               (.244, 0, .89, .89, tar), (.27, 0, .951, .951, lead),
               (.338, 0, .951, .951, steel), (.394, 0, .85, .85, haze)], lead)
    for s in sides:
        shield(s)
        for y, d in [(.68, .14), (-.75, .083)]:
            x=s*.139
            add([(x-.024, y, .396), (x+.024, y, .396),
                 (x+.024, y+d, .396), (x-.024, y+d, .396)], mist)
    return export(1.645, 2)


def crest():
    begin('kite_top', 3.2)
    # Rounded back, split clamshell seam and a stepped collar.
    def profile(rows, cap, n=12):
        skin((([(r*cos(a), y, -r*sin(a)) for a in angles(n)], c)
              for y, r, c in rows), cap)

    profile([(-.86, .223, lead), (-.816, .307, blue), (-.693, .374, steel),
             (-.492, .414, haze), (-.433, .414, steel), (-.417, .407, lead),
             (-.397, .414, mist), (.183, .414, 'b3c6cb'), (.344, .389, ice),
             (.452, .323, haze), (.498, .263, steel), (.498, .228, lead),
             (.534, .228, iron), (.565, .202, blue)], iron)
    for s in sides:
        skin((([(s*x, .204*cos(a), .204*sin(a)) for a in angles(8)[::s]], c)
              for x, c in [(.32, tar), (.466, lead)]), iron)

    # Ribbed sleeve tapers to a dark tube. Turn the lip inside the
    # mouth for a narrow strip of reflected light over a deep shadow.
    rows = [(.542, .178, tar), (.613, .178, lead), (.626, .159, steel)]
    for i in range(4):
        y, r = .685+i*.093, .193-i*.006
        rows.extend([(y, r-.022, iron), (y+.008, r, tar),
                     (y+.041, r, steel), (y+.048, r-.022, blue)])
    # A pale top facet and dark underside keep the silhouette distinct
    # against both the red deck and the shaded side of the bridge.
    profile(rows+[(1.082, .15, iron), (1.105, .145, mist), (1.105, .121, tar),
                  (1.41, .121, [iron, tar, tar, iron, blue, mist, ice, steel]),
                  (1.436, .156, tar), (1.499, .156, 'dbded1'), (1.517, .153, mist),
                  (1.601, .153, iron), (1.624, .145, steel), (1.624, .098, ice),
                  (1.601, .095, tar), (1.46, .095, void)], void, 8)
    box(0, -.101, .35, .392, .482, .068, lead, .054, steel, t=.93)
    for i in range(5):
        box(0, -.257+i*.077, .418, .274, .047, .025, blue, top=mist, dy=.013)
    for z in (-.12, -.058, .004, .066):
        add([(-.128, -.863, z), (.128, -.863, z), (.153, -.863, z+.033),
             (-.153, -.863, z+.033)], tar)
    for x, y, d in [(-.072, -.69, .13), (-.041, -.649, .062), (.034, .212, .073)]:
        # Scuffs on the top facet, tucked against the lid.
        z = .399 if y > 0 else .366
        slope = -.15 if y > 0 else .192
        add([(x, y, z), (x+.019, y, z), (x+.013, y+d, z+d*slope)], steel)
    for x, y, z in base.v:
        assert hypot(x, y, z) <= 1.645
        assert abs(z)+abs(y)*sin(.32) < .65
    save()
    return sum(len(face)-2 for face in base.f)


if __name__ == '__main__':
    lower, upper = pedestal(), crest()
    print('Kite triangles', lower, upper, lower+upper)
    assert lower+upper < 2100
