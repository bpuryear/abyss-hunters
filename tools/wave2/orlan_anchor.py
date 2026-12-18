"""Kirov's stockless bower, hove tight into the side pocket."""
from slip import *


def draw(s, point):
    iron, cheek, worn = '343b40', '454947', '64615a'

    def seat(y, z, offset):
        return point((117.8+y, 9.45+z)) + V((s*offset, 0, 0))

    def casting(rows, face):
        # Horizontal sections follow the flare. Leave a flat across the nose
        # between chamfers, narrowing it to a ridge at the palm tips.
        last = None
        for z, y, width, back, front, flat in rows:
            shoulder = back+(front-back)*.64
            section = [(front,-flat), (front,flat), (shoulder,1),
                       (back,.84), (back,-.84), (shoulder,-1)]
            row = [seat(y+s*width*u,z,d) for d,u in section]
            if last is None:
                add(row[::-1], iron)
            else:
                join(last, row, [cheek,face,cheek,iron,black,iron])
            last = row
        add(last, worn)

    # Shank disappears into the hawse behind the two folded flukes.
    casting([(-.68,0,.19,-.38,.03,.69),
             (-.12,0,.15,-.53,-.19,.69),
             ( .64,0,.13,-.70,-.47,.69)], iron)

    # Broad crown with clipped heels and a projecting central bill.
    casting([(-1.06,0,.42,-.04,.12,.74),
             ( -.89,0,.83,-.19,.18,.80),
             ( -.66,0,.90,-.28,.15,.80),
             ( -.49,0,.64,-.31,.05,.73)], iron)
    casting([(-1.08,0,.15,.07,.16,.62),
             ( -.83,0,.36,.03,.25,.65),
             ( -.56,0,.27,-.05,.18,.67),
             ( -.40,0,.20,-.16,.05,.65)], cheek)

    for a in sides:
        casting([(-.80,a*.62,.17,-.20,.10,.58),
                 (-.51,a*.72,.22,-.27,.12,.55),
                 (-.25,a*.71,.35,-.31,.08,.35),
                 ( .24,a*.69,.25,-.34,-.10,.22),
                 ( .59,a*.65,.06,-.32,-.22,.18)], iron)
