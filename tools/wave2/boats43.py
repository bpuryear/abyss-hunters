"""Surfaced submarine crossings, 1943–44. Bow +Y, waterline Z=0."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from slip import *
from batteries.rig import place
from frigate_pair import bake_recesses
import subguns

# Patrol-clock inspection poses. Pause between looks and close each loop
# exactly at rest. Neither AA position shares the deck gun's timing.
poses={
    'gato':[
        [(0,0,0),(2.8,-12,8),(4.5,-12,8),(8.4,10,6),(10,10,6),(12,0,0)],
        [(0,0,0),(1.9,18,23),(4.4,18,23),(7.7,-14,14),(9.2,-14,14),(12,0,0)],
        [(0,0,0),(3.6,-16,16),(5.6,-16,16),(8.8,16,28),(10.3,16,28),(12,0,0)]],
    'b1':[
        [(0,0,0),(3.5,10,6),(5.1,10,6),(8.7,-12,10),(9.8,-12,10),(12,0,0)],
        [(0,0,0),(2.2,-16,26),(3.9,-16,26),(7.4,18,11),(9.5,18,11),(12,0,0)]],
    'viic':[
        [(0,0,0),(2.4,9,7),(4.2,9,7),(8.5,-11,12),(10,-11,12),(12,0,0)],
        [(0,0,0),(1.7,-19,25),(4.6,-19,25),(7.5,14,11),(9.3,14,11),(12,0,0)],
        [(0,0,0),(3.7,17,14),(5.9,17,14),(9.2,-18,28),(10.1,-18,28),(12,0,0)]],
    'tclass':[
        [(0,0,0),(3.2,-11,6),(6.1,-11,6),(8.9,7,11),(10.2,7,11),(12,0,0)]]}


def screw(x,y,h,side,beam):
    # Short bronze hubs, opposite hands. Swept, rounded tips and an
    # increasingly shallow pitch on the outer sections. Static on these patrol models.
    dark,bronze,edge='615541','8b7859','a6936f'
    radius=.278*beam
    def hub(v,r):
        return [(x+r*cos(a*tau/16),y-v,h+r*sin(a*tau/16)) for a in range(16)]
    loft([hub(v,r*radius) for v,r in [(-.29,.215),(-.24,.258),
          (.14,.244),(.27,.182),(.35,.086),(.36,.04)]],dark,edge)
    rod((x,y+.205,h),(x,y+.172,h),.267*radius,edge,16)
    n=3 if base.name=='viic' else 4
    for j in range(n):
        a=j*tau/n+.27*side
        last=None
        for t,w in [(.18,.129),(.37,.223),(.62,.285),(.8,.248),(.938,.152),(.985,.079),(1,.018)]:
            row=[]
            for k in range(10):
                u=k*tau/10
                chord=w*cos(u)
                along=radius*(t+.026*chord)
                sweep=side*radius*(.22*t*t+chord)
                axial=radius*(chord*(1-.68*t)+(.052-.04*t)*sin(u)-.089*t*t)
                row.append((x+along*cos(a)-sweep*sin(a),y+axial,h+along*sin(a)+sweep*cos(a)))
            if side<0:row.reverse()
            if last:join(last,row,dark if t<.4 else bronze if t<.94 else edge)
            else:add(row[::-1],dark)
            last=row
        add(last,edge)


def build(key):
    import vintage
    begin(key,vintage.boats[key][0])
    guns=subguns
    if key in ('gato','b1'):
        import pacguns as guns
        if key=='gato':
            from pargo import draw
        else:
            from i36 import draw
    elif key=='viic':
        from u569 import draw
    else:
        from tallyho import draw
    pin,stations=draw(screw)
    base.limits,base.mounts,base.pivots=[],[],[]
    base.smooth=set()
    def train():
        base.limits.append(len(base.v))
    def elevate(pivot):
        train()
        base.pivots.append(pivot)
    base.train,base.elevate=train,elevate
    for (kind,x,y,z,dx,dy),keys in zip(stations,poses[key],strict=True):
        place(base,getattr(guns,kind),x,y,z,dx,dy,keys)
    smooth.extend(sorted(base.smooth))
    bake_recesses(strength=.66,reach=1.13,deck_height=vintage.Z,freeboard=True)
    finish(*pin,(base.limits,base.mounts),size=1.55 if key in ('gato','b1') else 1.3)


if __name__=='__main__':
    selection=sys.argv[sys.argv.index('--')+2:]
    for name in selection or poses:
        build(name)
