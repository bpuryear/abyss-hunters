"""Orca, a two-piece painted deck miniature for the fleet viewer."""
from math import cos, sin
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).parent))
from puffin import add, angles, base, begin, layers, save, sides

blue, pale, frost = '7b97ab', 'adc4d0', 'd5e1df'
night, denim, scuff = '122338', '354e67', '597283'
cream, white, black, yellow = 'e6e6d7', 'fffdee', '090f1a', 'ffcb35'


def badge(s):
    def paint(x, points, color):
        add([(x*s, y, z) for y, z in points[::s]], color)

    # Breaching whale, with white chin, saddle and eye patch.
    paint(1.014, [(-.44, .78), (-.2, .84), (.01, .85), (.23, .91),
                  (.39, 1.02), (.42, 1.1), (.36, 1.16), (.24, 1.195),
                  (.07, 1.19), (-.13, 1.13), (-.27, .998)], black)
    paint(1.014, [(-.16, 1.09), (.045, 1.16), (-.13, 1.306),
                  (-.239, 1.328), (-.18, 1.21)], black)
    paint(1.014, [(-.46, .63), (-.37, .719), (-.35, .828),
                  (-.5, .91), (-.618, .884), (-.457, .78)], black)
    paint(1.017, [(-.21, .879), (.04, .874), (.204, .925), (.364, 1.019),
                  (.138, .97), (-.038, .973)], white)
    paint(1.017, [(.091, 1.061), (.17, 1.045), (.272, 1.094),
                  (.222, 1.137), (.122, 1.112)], white)
    paint(1.021, [(-.04, .97), (-.173, .728), (-.025, .81), (.095, .961)], black)

    # Yellow 07 on a dark stripe. Reverse placement to read from both sides.
    paint(1.014, [(-.54, .437), (.456, .437), (.493, .678), (-.599, .678)], night)
    for y, z, w, h in [(-.18, .47, .14, .038), (-.18, .601, .14, .038),
                       (-.18, .508, .04, .093), (-.08, .508, .04, .093),
                       (.013, .601, .153, .038)]:
        paint(1.018, [(s*u, v) for u, v in [(y, z), (y+w, z),
              (y+w, z+h), (y, z+h)][::s]], yellow)
    paint(1.018, [(s*u, v) for u, v in [(.024, .47), (.078, .47),
          (.166, .601), (.108, .601)][::s]], yellow)
    for y, z, length in [(-.45, .985, .086), (-.392, 1.028, .052),
                          (.453, .883, .133), (.412, .78, .048),
                          (.086, 1.25, .064), (-.34, .428, .054)]:
        paint(1.014, [(y-.014, z-length), (y+.019, z), (y-.019, z-.017)], scuff)


def skirt():
    begin('orca', 2.4)
    layers((([(r*cos(a), .93*r*sin(a), z) for a in angles(20)], color)
            for z, r, color in [(0, .93, night), (.074, .93, denim),
                                (.12, 1.056, blue), (.197, 1.056, denim),
                                (.229, 1.021, frost), (.315, 1.021, pale),
                                (.374, .93, blue), (.395, .84, night)]), night)
    outline = [(-.77, .268), (.618, .268), (.675, .576), (.636, .95),
               (.48, 1.26), (.29, 1.423), (.023, 1.493), (-.247, 1.463),
               (-.478, 1.31), (-.686, 1.042), (-.805, .71)]
    for s in sides:
        layers((([(s*x, k*y, .851+k*(z-.851)) for y, z in outline[::s]], color)
                for x, k, color in [(.674, .915, night), (.754, 1, blue),
                                    (.922, 1, pale), (1.01, .895, frost)]), pale)
        badge(s)
    save()
    return sum(len(f)-2 for f in base.f)


def crown():
    begin('orca_top', 3.2)
    layers((([(r*cos(a), y+1.11*r*sin(a), z) for a in angles(20)], color)
            for z, r, y, color in [
                (-.42, .455, -.064, night), (-.31, .633, -.05, denim),
                (-.2, .68, -.05, blue), (.245, .68, -.05, night),
                (.29, .7, -.05, denim), (.345, .7, -.05, pale),
                (.368, .678, -.05, frost), (.406, .678, -.05, blue),
                (.44, .704, -.05, cream), (.56, .657, -.07, cream),
                (.664, .558, -.093, cream), (.754, .412, -.124, cream),
                (.809, .237, -.138, cream)]), white)
    for s in sides:
        layers((([(s*x, r*cos(a), r*sin(a)) for a in angles(12)[::s]], color)
                for x, r, color in [(.61, .22, night), (.742, .22, denim)]), night)
    # Three blunt, enamel-tipped lobes in a triangular cluster.
    for x, z, end in [(-.204, -.118, 1.46), (.204, -.118, 1.46), (0, .179, 1.55)]:
        layers((([(x+r*cos(a), y, z-r*sin(a)) for a in angles(9)], color)
                for y, r, color in [(.452, .174, night), (.772, .174, blue),
                                    (.815, .153, pale), (.856, .153, yellow),
                                    (.899, .124, denim), (end-.23, .105, night),
                                    (end-.19, .136, scuff), (end-.05, .136, denim),
                                    (end, .116, night), (end, .081, scuff)]), black)
    save()
    return sum(len(f)-2 for f in base.f)


if __name__ == '__main__':
    triangles = skirt() + crown()
    print('Orca triangles', triangles)
    assert triangles < 1850
