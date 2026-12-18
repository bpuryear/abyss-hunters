"""Period US cruisers. Blender bow +Y and waterline Z=0, metres."""
from slip import *
from royal_names import _beam, _glyphs, _stroke
from frigate_pair import bake_recesses
from cvn68_mounts import _phalanx


# The US block 3 has two square bowls and a short central bar.
_numerals={**_glyphs,'3': [[(0,9),(1,10),(4,10),(5,9),(5,6),(4,5),(2.5,5)],
                            [(4,5),(5,4),(5,1),(4,0),(1,0),(0,1)]]}


def paint(rows, number, z):
    # White shadowed digits and draught scales projected on flared plating.
    l=base.L
    for s in sides:
        for c,offset,dy,dz in [(ink,.07,-.136,-.14),('e2e3d9',.10,0,0)]:
            for i,digit in enumerate(number):
                def project(p):
                    y=l*.798+s*(dy+((i-(len(number)-1)*.5)*8.7+p.x-(0 if digit=='1' else 2.5))*.227)
                    h=z-.5+dz+(p.y-5)*.262
                    return (s*(_beam(rows,y,h)+offset),y,h)
                for path in _numerals[digit]:
                    _stroke(path,1.00,project,c)
        if number in ('9','36','38'):
            # Smaller white quarter numbers visible below the flight deck nets.
            for i,digit in enumerate(number):
                def quarter(p):
                    y=-l*.924+s*((i-(len(number)-1)*.5)*9+p.x-2.5)*.073
                    h=z-1.77+(p.y-5)*.081
                    return (s*(_beam(rows,y,h)+.057),y,h)
                for path in _numerals[digit]:
                    _stroke(path,1,quarter,'e2e3d9')
        for u in (-.828,-.16,.761):
            for tick in range(9):
                h=.43+tick*.305
                y=l*u
                w=.23 if tick%5==0 else .116
                add([(s*(_beam(rows,y+dy,h+dz)+.055),y+dy,h+dz)
                     for dy,dz in [(0,0),(w,0),(w,.049),(0,.049)]][::s],white)


def ends(rows,number,z,sheer,paint_faces=None):
    first=len(base.f)
    paint(rows,number,z)
    if paint_faces is not None:paint_faces.update(range(first,len(base.f)))
    l=base.L
    # Recessed transom anchor and two open chocks. Keep Leahy's landing grid clear.
    if number=='26':
        box(-.91,-l-.13,z-2.86,1.54,.42,1.12,shade,.16,deck)
        rod((-.91,-l-.34,z-1.94),(-.91,-l-.4,z-2.64),.115,ink)
        for s in sides:
            rod((-.91,-l-.4,z-2.6),(-.91+s*.54,-l-.42,z-2.31),.16,ash,5,.4)
    for s in sides:
        x=s*3.58
        box(x,-l+.38,z,.98,.53,.19,deck,.12)
        for a in sides:
            post(x+a*.28,-l+.36,z+.16,.12,.29,ash)
        rod((x-.28,-l+.36,z+.43),(x+.28,-l+.36,z+.43),.085,pale)
        # Two chain runs, each dark over the anchor bed with lighter links.
        for i in range(17):
            u=.844+i*.0065
            x=s*(1.45-i*.049)
            h=sheer(u)+.104
            p=(x,u*l,h)
            if i:rod(prev,p,.12,black,5)
            if i%2:rod((x-.16,u*l,h),(x+.16,u*l,h),.059,shade,5)
            prev=p
        y=l*.844
        box(s*1.45,y,sheer(.844)-.08,1.23,1.89,.29,deck,.17)
        post(s*1.45,y,sheer(.844)+.18,.47,.66,shade,12)
        post(s*1.45,y,sheer(.844)+.8,.54,.14,steel,12)
        y=l*.901
        h=sheer(.901)-.93
        x=s*(_beam(rows,y,h)+.07)
        rod((x-.37*s,y,h),(x+.22*s,y,h),.53,shade,12,.8)
        rod((x+.19*s,y,h),(x+.24*s,y,h),.36,ink,12)
        rod((x+.24*s,y,h),(x+.12*s,y-.27,h-.61),.136,black)
        for a in sides:
            rod((x+.12*s,y-.27,h-.61),(x+.07*s-a*s*.24,y-.27+a*.53,h-.44),.17,black,5,.48)
    post(0,l*.978,sheer(.978)-.08,.057,3.38,steel,6,.48)
    for s in sides:
        rod((0,l*.978,sheer(.978)+2.36),(s*.83,l*.937,sheer(.937)),.022,shade,3)


def finish_ship(draw,z):
    from mk10 import launcher
    from mk42 import gun
    pin,stations=draw(z)
    limits,mounts=[],[]
    back=base.name=='belknap'
    # Different dwell times keep the two ends from sweeping in lockstep.
    paths=[
        [(0,0,0),(3,23,14),(4,23,14),(8,-14,19),(9,-14,19),(12,0,0)] if back else
        [(0,0,0),(3,23,14),(5,23,14),(9,-18,7),(12,0,0)],
        [(0,0,0),(1,0,0),(4,-19,11),(7,-19,11),(10,17,5),(12,0,0)] if back else
        [(0,0,0),(2,-12,6),(4,-12,6),(8,24,21),(9,24,21),(12,0,0)],
        [(0,0,0),(3,-24,12),(5,-24,12),(9,21,5),(12,0,0)],
        [(0,0,0),(1,0,0),(4,21,8),(7,-23,15),(9,-23,15),(12,0,0)]]
    assert len(stations)==len(paths)
    for (kind,x,y,h,s),path in zip(stations,paths):
        if kind=='phalanx':
            start=len(base.v)
            forward,height,_=_phalanx(limits)
            for i in range(start,len(base.v)):
                u,v,w=base.v[i]
                base.v[i]=(x+s*v,y-s*u,h+w)
            hinge=dict(joint=[s*forward,height,0],side=s)
        else:
            part={'mk10':launcher,'mk42':gun}[kind]
            a,b,c=part(y,h,s,limits)
            hinge=dict(joint=[a,c-h,y-b])
        limits.append(len(base.v))
        mounts.append(dict(base=[x,h,-y],keys=[[t,yaw,s*e] for t,yaw,e in path],**hinge))
    bake_recesses(.76,2.85,z,True)
    finish(*pin,(limits,mounts))
