"""Two Pacific support vessels on passage, summer 1944. Bow +Y, metres."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from slip import *
from batteries.rig import place
from frigate_pair import bake_recesses
from cvbofors import pair
from cvefive import five
from pacguns import mk4
from aoguns import three,twentyTwin
import ao59,lst340,lstload

# Longer bevel on this open sight to keep split normals consistent when
# Blender moves the pivot from the hull origin to the after gun platform.
class after_five(five):
    eyecup=-.394

artists=dict(pair=pair,five=after_five,twenty=mk4,three=three,twentyTwin=twentyTwin)


def watch(i,kind,x,y):
    # Shorter holds on the open 20 mm stations. Keep the two bow
    # shields clear of the adjacent gallery even at maximum elevation.
    light=kind in ('twenty','twentyTwin')
    high=(29 if light else 19)+i%4
    yaw=(1 if x>=0 else -1)*((14 if light else 9)+i%5)
    a=1.74+.19*((i*3+2)%8)
    b=7.02+.26*((i*5+1)%9)
    return [(0,0,0),(a,yaw,high),(a+(.82 if light else 1.7),yaw,high),
            (b,-.75*yaw,.6*high),(b+1.04,-.75*yaw,.6*high),(12,0,0)]


def load():
    # A mixed deck load for identification. The Tinian photograph
    # does not establish the precise cargo or order of vehicles.
    z=lst340.Z
    for s in (-1,1):
        x=3.02*s
        covers=('faded','open','green','faded') if s<0 else ('green','faded','faded','open')
        for y,loadout in zip((-11.55,-4.17,3.23,10.61),covers):
            lstload.truck(x,y,z,loadout)
        lstload.jeep(x,16.61,z)
    for y in (-12.1,-9.3,12.93,15.74,18.31):
        lstload.cargo(0,y,z)
    for y in (-5.62,-1.47,2.75,6.89):
        lstload.jeep(0,y,z)


def build(key):
    tanker=key=='cimarron'
    begin(key,169 if tanker else 100)
    pin,stations=(ao59 if tanker else lst340).draw()
    if not tanker:load()
    base.limits,base.mounts,base.pivots=[],[],[]
    base.smooth=set()
    for i,(kind,x,y,z,dx,dy) in enumerate(stations):
        assert abs(dx)+abs(dy)==1 and dx*dy==0
        place(base,artists[kind],x,y,z,dx,dy,watch(i,kind,x,y))
    smooth.extend(sorted(base.smooth))
    bake_recesses(strength=.61,reach=1.19,deck_height=4.52 if tanker else lst340.Z,freeboard=True)
    finish(*pin,(base.limits,base.mounts),size=2.95 if tanker else 2.18)


if __name__=='__main__':
    for key in sys.argv[sys.argv.index('--')+2:] or ['cimarron','lst']:
        assert key in ('cimarron','lst')
        build(key)
