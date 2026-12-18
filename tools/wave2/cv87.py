"""US conventional carriers on passage, 1987. Metres, Blender +Y forward."""
from slip import *
import cv87_deck,cv87_gallery,cv87_islands,cv87_mounts,cv87_wing
from frigate_pair import bake_recesses


def slab(key,H,L,flight,plan):
    # Split at each lift and each break in the outer strake. No solid
    # deck below the elevator, even when the reduced mesh is drawn.
    cuts={u*L for u,*_ in plan}
    for s,y in cv87_gallery.lifts[key]:
        cuts.update([y-11,y+11])
    cuts=sorted(cuts)
    previous=None
    for a,b in zip(cuts,cuts[1:]):
        def edges(y):
            pair=[]
            for s in sides:
                gap=any(k==s and abs((a+b)/2-t)<11 for k,t in cv87_gallery.lifts[key])
                x=s*cv87_gallery.limits(key,s)[0] if gap else flight(y/L,s)
                pair.append((x,y,H))
            return pair
        left,right=edges(a)
        port,starboard=edges(b)
        top=[right,starboard,port,left]
        bottom=[(x,y,H-1.5) for x,y,h in top]
        add(bottom[::-1],deck)
        add(top,'394450')
        for i,s in [(1,1),(3,-1)]:
            add([bottom[i-1],bottom[i],top[i],top[i-1]],ash)
            x,y,_=top[i-1]
            u,v,_=top[i]
            stripe(x-.58*s,y,H+.032,u-.58*s,v,.22,white)
        if previous:
            for old,new in zip(previous,(left,right)):
                if abs(old[0]-new[0])<.01:continue
                x,y,z=old
                add([old,new,(new[0],y,z-1.5),(x,y,z-1.5)],shade)
        else:add([bottom[3],bottom[0],right,left],steel)
        previous=port,starboard
    add([bottom[1],bottom[2],port,starboard],steel)


def bridles(H,L):
    # The paired projections in the CV-59 cruise book, plate 515.
    for x,dx in [(-9.1,.09),(9.7,-.18)]:
        def beam(y,w,z,h):
            u=x+dx*y/7
            return [(u+i*w,L+y,z+j*h) for i,j in ((1,0),(-1,0),(-1,1),(1,1))]
        loft([beam(-.67,1.05,H-1.47,1.43),beam(6.75,.68,H-.69,.65)],steel,deck)
        stripe(x,L-.99,H+.064,x+dx,L+6.72,.63,black)
        for side in sides:
            rod((x+side*.84,L-.22,H-.28),(x+side*.56+dx,L+6.77,H-.23),.092,pale,6)
            rod((x+side*.75,L-1.6,H-1.5),(x+side*.53+dx,L+4.72,H-.55),.12,shade,6)
        box(x+dx,L+6.76,H-.59,1.38,.15,.32,shade)
        for k in (-.45,0,.45):
            box(x+dx+k,L+6.85,H-.55,.16,.048,.17,gold)


def build(key,H,L,B,flight,plan):
    slab(key,H,L,flight,plan)
    if key=='forrestal':bridles(H,L)
    cv87_gallery.draw(key,H,L,B,flight)
    forward,*parked=cv87_gallery.lifts[key]
    for side,y in parked:cv87_gallery.platform(key,H,side,y,flight,L)
    cv87_deck.markings(key,H,L,flight)
    pin=cv87_islands.draw(key,H)
    cv87_wing.draw(key,H,L,flight)
    rig=cv87_mounts.draw(key,H,L,flight)
    side,y=forward
    cv87_gallery.platform(key,H,side,y,flight,L)
    cv87_wing.on_lift(key,H,y)
    # One contiguous moving range includes the wheel contacts. Times are
    # illustrative, snapped to frames of the 12 second inspection loop.
    times=[0,12,116,162,268,288] if key=='forrestal' else [0,30,134,172,278,288]
    lift=dict(keys=[[f/24,h] for f,h in zip(times,[0,0,-8,-8,0,0])])
    bake_recesses(strength=.56,reach=1.45,deck_height=H,freeboard=True)
    finish(*pin,rig,lift=lift)
