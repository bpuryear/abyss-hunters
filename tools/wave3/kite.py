"""Kite. Original Soviet-style deck miniature with an enclosed cast hood."""
from math import cos, hypot, sin
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).parent))
from arcade import add, base, begin, export, save, shell, sides, skin
from puffin import angles
from slip import box, rod

black, coal, steel, shadow = '101416', '252b2e', '444d50', '596566'
grey, paint, sun, edge = '818e91', 'a1abad', 'b0babc', 'bec6c6'


def pedestal():
    begin('kite', 2.6)
    shell(20, [(0, 0, .83, .83, coal), (.09, 0, .83, .83, shadow),
               (.12, 0, .78, .78, grey), (.18, 0, .77, .77, steel),
               (.21, 0, .73, .73, coal)], shadow)

    # The slot is part of the shell. Keep its walls parallel as the roof
    # rolls over and the brow recedes behind the raised shroud.
    def hood(z, w, front, rear, c):
        half = [(.167, .023), (.167, front), (.45*w, front-.019),
                (.69*w, front-.085), (.86*w, front-.205),
                (.965*w, front-.345), (w, -.13), (w, -.45),
                (.977*w, -.45-.38*(rear-.45)), (.88*w, -.45-.71*(rear-.45)),
                (.71*w, -.45-.93*(rear-.45)), (.49*w, -rear)]
        loop = [(s*x, y, z) for s in (-1, 1) for x, y in half[::(-s)]]
        return loop, [black, steel]+[c]*(len(loop)-3)+[steel]

    rows = [hood(*row) for row in [
        (.17, .735, .49, .832, shadow), (.219, .788, .549, .902, grey),
        (.275, .799, .564, .928, paint), (.72, .799, .564, .928, paint),
        (.739, .802, .565, .93, shadow), (.755, .799, .564, .928, edge),
        (.916, .774, .509, .907, paint), (1.094, .72, .43, .87, paint),
        (1.235, .643, .348, .809, paint), (1.342, .551, .261, .735, sun),
        (1.414, .454, .183, .656, sun), (1.451, .39, .12, .58, sun)]]
    rows[0] = rows[0][0], shadow
    skin(rows, sun)
    box(0, .282, .183, .34, .553, .465, paint, top=shadow)
    box(0, .065, 1.436, .34, .11, .015, sun)

    # A narrow joint, dogged cover and short pull on each flat cheek.
    for s in sides:
        for x, k, c in [(.801, 1, shadow), (.804, .928, grey)]:
            add([(s*x, -.29+k*y, .496+k*z) for y, z in
                 [(-.13,-.174), (.13,-.174), (.13,.174), (-.13,.174)][::s]], c)
        for y in (-.392, -.188):
            for z in (.36, .632):
                rod((s*.803, y, z), (s*.817, y, z), .014, sun, 6)
        for z in (.435, .55):
            box(s*.818, -.333, z, .044, .023, .023, shadow)
        box(s*.839, -.333, .435, .016, .023, .138, paint)
        # Grime runs from the bottom dogs onto the skirt.
        for y, length in [(-.392, .043), (-.188, .032)]:
            add([(s*.8, y+dy, .322+dz) for dy, dz in
                 [(-.022, 0), (.004, -length), (.015, 0)][::s]], '868981')

        # Stand-off rails follow the curve of the upper casing.
        for y in (-.536, -.012):
            rod((s*.64, y, .968), (s*.824, y, 1.047), .024, shadow, 6)
        rod((s*.824, -.555, 1.047), (s*.824, .007, 1.047), .02, edge, 6)
    box(0, -.927, .295, .59, .025, .386, shadow)
    box(0, -.942, .309, .566, .016, .358, paint)
    for x in (-.183, .183):
        box(x, -.958, .642, .097, .038, .042, grey)
    box(0, -.265, 1.443, .485, .446, .024, grey, .05, sun)
    for x in (-.147, .147):
        box(x, -.478, 1.46, .087, .044, .032, grey, top=paint)
    for x in (-.084, .084):
        box(x, -.16, 1.462, .022, .032, .059, shadow)
    box(0, -.16, 1.513, .19, .032, .021, grey, top=edge)
    for i in range(4):
        box(0, -.957, .376+i*.056, .406, .043, .025, steel, top=grey)
    return export(1.645, 2)


def crest():
    begin('kite_top', 3.2)
    # Curved shutter stays in the shadow of the narrow slot at both stops.
    arc = [(.386*cos(i/10), .386*sin(i/10)) for i in range(-10, 11)]
    skin((([(x, y, z) for y, z in arc], c)
          for x, c in [(-.159, coal), (-.142, shadow),
                       (.142, grey), (.159, shadow)]), coal)

    def tube(rows, cap):
        skin((([(r*cos(a), y, -r*sin(a)) for a in angles(12)], c)
              for y, r, c in rows), cap)

    tube([(.348, .134, coal), (.414, .134, shadow), (.468, .097, steel),
          (.489, .094, coal), (.588, .094, steel), (.59, .105, grey),
          (.634, .105, shadow), (.644, .091, steel), (.668, .085, coal),
          (1.44, .08, '333b3e'), (1.451, .091, steel),
          (1.51, .091, '51595a'), (1.519, .085, grey),
          (1.519, .069, shadow), (1.489, .068, coal)], black)
    for a in angles(6):
        x, z = .045*cos(a), .045*sin(a)
        skin((([(x+r*cos(b), y, z-r*sin(b)) for b in angles(6)], c)
              for y, r, c in [(1.485, .021, steel), (1.627, .021, coal),
                              (1.627, .013, grey)]), black)
    for x, y, z in base.v:
        assert hypot(x, y, z) <= 1.645
        assert abs(z)+abs(y)*sin(.32) < .65
        assert abs(x) < .167 and y*cos(.32)-abs(z)*sin(.32) > .023
        # In front of the apron, the shroud is free to dip below its lip.
        assert y*cos(.32)-abs(z)*sin(.32) > .559 or hypot(y, z) < .39 or (
            abs(z)+y*sin(.32) < .38)
    save()
    return sum(len(face)-2 for face in base.f)


if __name__ == '__main__':
    lower, upper = pedestal(), crest()
    print('Kite triangles', lower, upper, lower+upper)
    assert lower+upper < 2100
