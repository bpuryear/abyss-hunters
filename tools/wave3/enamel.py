"""Folded ivory canopy with a worn sunrise motif."""
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).parent))
from arcade import add, begin, deck, export, fin, ink, sides, skin, steel

ivory, chalk, worn = 'cfd5ce', 'eae9dc', '9da39e'
slate, mist, amber = '42596b', '80949b', 'eca432'


def outline(z, w, back, front, cut):
    return [(x, y, z) for x, y in [
        (cut-w, back), (w-cut, back), (w, back+cut), (w, front-cut),
        (w-cut, front), (cut-w, front), (-w, front-cut), (-w, back+cut)]]


def canopy():
    skin(((outline(z, w, back, front, cut), color)
          for z, w, back, front, cut, color in [
              (0, .68, -.77, .69, .24, ink),
              (.13, .8, -.92, .78, .29, deck),
              (.25, .8, -.92, .78, .29, steel),
              (.49, .68, -1.05, .63, .24, worn),
              (.56, .66, -1.04, .59, .23, ivory),
              (.61, .55, -.97, .48, .19, slate),
              (.81, .415, -1, .39, .125, ivory),
              (1.24, .415, -1, .39, .125, ivory),
              (1.31, .43, -1.025, .415, .135, worn),
              (1.35, .43, -1.025, .415, .135, chalk),
              (1.53, .28, -.83, .12, .1, ivory)]), chalk)

    # Repeated inset colours on the three flat faces, from rim to centre.
    for s in sides:
        for depth, pad, color in [(.002, 0, worn), (.005, .024, ink),
                                  (.008, .044, slate)]:
            add([((.415+depth)*s, y, z) for y, z in [
                (-.825+pad, .86+pad), (.205-pad, .86+pad),
                (.205-pad, 1.2-pad), (-.825+pad, 1.2-pad)][::s]], color)
        for y in (-.73, -.645, -.56):
            add([(.426*s, y+u, z) for u, z in [
                (0, .94), (.05, .94), (.12, 1.12), (.07, 1.12)][::s]], amber)

    for depth, w, h, color in [(.002, .25, .18, worn), (.005, .227, .16, ink),
                               (.008, .21, .14, slate)]:
        add([(x, -1-depth, 1.025+z) for x, z in
             [(-w, -h), (w, -h), (w, h), (-w, h)]], color)
    add([(x, -1.012, z) for x, z in [
        (-.118, 1), (.118, 1), (.084, 1.084), (0, 1.118), (-.084, 1.084)]], amber)
    for w, z in [(.174, .959), (.089, .914)]:
        add([(-w, -1.012, z), (w, -1.012, z),
             (w, -1.012, z+.02), (-w, -1.012, z+.02)], mist)

    # Broken streaks of old paint along the flat crown.
    for x, y, length, color in [(-.164, -.76, .23, worn), (-.14, -.61, .19, ivory),
                                 (.16, -.47, .51, worn), (.122, -.24, .23, ivory),
                                 (.19, -.64, .08, mist)]:
        add([(x, y, 1.533), (x+.025, y+.035, 1.533),
             (x+.013, y+length, 1.533)], color)


def enamel():
    begin('enamel', 2.32)
    canopy()
    for s in sides:
        fin(s)
    return export(1.48, 1.9)


if __name__ == '__main__':
    count = enamel()
    print('enamel triangles', count)
    assert count < 1200
