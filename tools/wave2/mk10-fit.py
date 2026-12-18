"""Check the optional display geometry inside each rigid arm, before rigging."""
import sys
from pathlib import Path
from mathutils.bvhtree import BVHTree

sys.path.insert(0,str(Path(__file__).resolve().parent))
from mk10 import _arm
from mk10_display import display
from slip import base, sides, smooth


def tree(faces):
    return BVHTree.FromPolygons(base.v,faces)


def check(ship,side):
    base.name=ship
    base.v,base.f,base.colors=[],[],[]
    smooth.clear()
    _arm(side)
    split=len(base.f)
    display(side*2.417)
    # The three suspension blocks are the final three boxes in display().
    blocks=len(base.f)-3*6
    rail=tree(base.f[:split])
    round_mesh=tree(base.f[split:blocks])
    assert not rail.overlap(round_mesh),(ship,side,'round or fins touch rail')
    for i in range(blocks,len(base.f),6):
        link=tree(base.f[i:i+6])
        assert link.overlap(rail) and link.overlap(round_mesh),(ship,side,'detached block',i)


assert '--mk10-display' not in sys.argv
for name in ('leahy','belknap','longbeach'):
    for sign in sides:
        check(name,sign)
    print(name,'both rounds clear, six blocks connected')
