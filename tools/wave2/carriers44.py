"""Pacific carriers in 1944. Waterline Z=0, bow +Y, Blender metres."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from slip import *
from batteries.rig import place
from frigate_pair import bake_recesses
from cvbofors import pair,quad
from cvefive import five
from cvtwin import twin
import flight44,cvskin


artists={'five':five,'twin':twin,'pair':pair,'quad':quad}


def watch(i,kind,x,y):
    # Independent inspection sweeps and holds. The two sides return on
    # different beats. The lower after mount on CVE-55 has less headroom.
    light=kind in ('pair','quad')
    direction=-1 if (x<0)^(y<0) else 1
    yaw=direction*((14 if light else 9)+i%4)
    high=(29 if light else 13 if kind=='five' else 16)-i%3
    a=1.85+.29*((3*i+1)%7)
    b=7.32+.28*((5*i+2)%7)
    return [(0,0,0),(a,yaw,high),(a+1.21,yaw,high),
            (b,-.81*yaw,high*.46),(b+1.05,-.81*yaw,high*.46),(12,0,0)]


def build(key):
    big=key=='essex'
    if big:
        from hornet import draw
    else:
        from cve55 import draw
    begin(key,266 if big else 156.1)
    cvskin.hull(big)
    flight44.deck(big)
    pin,stations=draw()
    expected=['twin']*4+['five']*4+['quad']*8 if big else ['five']+['pair']*4
    assert [row[0] for row in stations]==expected
    base.limits,base.mounts,base.pivots=[],[],[]
    base.smooth=set()
    for i,(kind,x,y,z,dx,dy) in enumerate(stations):
        place(base,artists[kind],x,y,z,dx,dy,watch(i,kind,x,y))
    smooth.extend(sorted(base.smooth))
    bake_recesses(strength=.62,reach=1.31,deck_height=17.4 if big else 13.4,freeboard=True)
    finish(*pin,(base.limits,base.mounts),size=3.5 if big else 2.85)


if __name__=='__main__':
    ships=('essex','casablanca')
    for key in sys.argv[sys.argv.index('--')+2:] or ships:
        assert key in ships
        build(key)
