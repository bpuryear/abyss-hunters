"""Ambient deck motion for Long Beach, California and Virginia."""
from slip import base, finish
from frigate_pair import bake_recesses
from cvn68_mounts import _phalanx
from functools import partial
import cg47_mounts
import mk10
import mk13
import mk30


# Time, train and additional elevation. The Mk 13 and Mk 26 are already
# raised 43 degrees at rest. Stagger the dwell at either end of each sweep.
_sweeps = {
    'mk10': ([(3,21,13),(5,21,13),(9,-16,7)],
             [(2,-14,6),(4,-14,6),(8,23,20),(9,23,20)]),
    'mk30': ([(1,0,0),(4,-17,9),(6,-17,9),(10,16,4)],
             [(3,19,7),(7,-18,12),(9,-18,12)]),
    'mk13': ([(2,24,-11),(4,24,-11),(9,-22,13)],
             [(1,0,0),(5,-27,11),(7,-27,11),(10,17,-12)]),
    'mk26': ([(3,-22,9),(5,-22,9),(9,20,-12)],
             [(2,15,-9),(6,-25,12),(8,-25,12)]),
    ('mk45','california'): ([(3,-17,10),(6,-17,10),(10,21,4)],
                            [(2,16,7),(4,16,7),(8,-18,16)]),
    ('mk45','virginia'): ([(1,0,0),(4,20,8),(7,-21,14),(9,-21,14)],
                          [(3,-23,13),(5,-23,13),(9,16,6)]),
    ('phalanx','longbeach'): ([(2,24,10),(6,-21,17),(8,-21,17)],
                              [(3,-22,14),(5,-22,14),(9,26,7)]),
    ('phalanx','california'): ([(1,0,0),(4,-25,14),(8,20,9),(10,20,9)],
                               [(2,22,8),(5,22,8),(9,-27,16)]),
    ('phalanx','virginia'): ([(3,25,11),(5,25,11),(9,-19,7)],
                             [(2,-21,6),(4,-21,6),(8,23,15),(9,23,15)]),
}


def finish_ship(draw,z,sheer,paint_faces):
    pin,stations=draw(z,sheer)
    assert len(stations)==6
    limits,mounts=[],[]
    parts={'mk26':partial(cg47_mounts.launcher,light_rounds=True),'mk45':cg47_mounts.gun,
           'mk10':mk10.launcher,'mk13':mk13.launcher}
    seen=set()
    for kind,x,y,h,s in stations:
        # Long Beach's two Mk 10s both face forward.
        key=kind if kind in _sweeps else (kind,base.name)
        sweep=_sweeps[key][int(kind in seen)]
        seen.add(kind)
        if kind in ('phalanx','mk30'):
            start=len(base.v)
            if kind=='phalanx':
                forward,height,_=_phalanx(limits,weathered=base.name=='longbeach')
            else:
                _,forward,height=mk30.gun(0,0,1,limits)
            # Long Beach's tandem pair faces aft. Rotate local +Y to -Y
            # and pitch about Blender X, as for an aft centreline gun.
            if s:
                for i in range(start,len(base.v)):
                    u,v,w=base.v[i]
                    base.v[i]=(x+s*v,y-s*u,h+w)
                hinge=dict(joint=[s*forward,height,0],side=s)
            else:
                assert key==('phalanx','longbeach')
                for i in range(start,len(base.v)):
                    u,v,w=base.v[i]
                    base.v[i]=(x-u,y-v,h+w)
                hinge=dict(joint=[0,height,forward])
                s=-1
        else:
            assert x==0
            a,b,c=parts[kind](y,h,s,limits)
            hinge=dict(joint=[a,c-h,y-b])
        limits.append(len(base.v))
        keys=[[0,0,0]]+[[t,yaw,s*e] for t,yaw,e in sweep]+[[12,0,0]]
        mounts.append(dict(base=[x,h,-y],keys=keys,**hinge))
    # A scupper stain must not cast a shadow across a whole panel.
    bake_recesses(.76,2.85,z,True,paint_faces)
    finish(*pin,(limits,mounts))
