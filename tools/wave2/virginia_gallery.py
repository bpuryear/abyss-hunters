"""Virginia's open bridge wings after the mid-eighties refit, bow +Y."""
from slip import *
from kidd import companionway
from cg47 import lifering


def fence(s,points,h):
    # Thin three-course rails above a dark toe board. Stop at the stair.
    run=[V((s*x,y,h)) for x,y in points]
    for p in run:
        post(*p,.038,.92,ash,5)
    up=V((0,0,1))
    for a,b in zip(run,run[1:]):
        for height,r,c in ((.065,.07,shade),(.33,.021,steel),
                           (.60,.021,steel),(.91,.036,pale)):
            rod(a+up*height,b+up*height,r,c,4)


def platform(s,z):
    h=z+8.2
    # The 1985 overhead shows the inboard passage and a narrow aft
    # landing. Only the outboard corners are clipped in plan.
    rim=[(5.02,-10.57),(9.03,-10.57),(10.35,-9.25),
         (10.35,-5.75),(9.03,-4.43),(5.02,-4.43)]
    loft([[(s*x,y,h+v) for x,y in rim[::s]] for v in (-.24,0)],ash,deck)
    fence(s,[(5.42,-10.46),(7.21,-10.46),(8.98,-10.46),(10.24,-9.2),
             (10.24,-7.5),(10.24,-5.8),(8.98,-4.54),(8.30,-4.54)],h)
    fence(s,[(6.99,-4.54),(5.42,-4.54)],h)
    circle(s*7.65,-7.5,h+.021,1.98,.062,'95855e')
    # Turn the ladder so that it descends toward the forward walkway.
    start=len(base.v)
    companionway(0,0,z+5.52,2.42,2.68)
    for i in range(start,len(base.v)):
        x,y,v=base.v[i]
        base.v[i]=(s*7.65-x,-2.01-y,v)

    # The deck rests on a narrow inboard trunk and outboard columns.
    # Leave daylight visible across the intermediate landing.
    box(s*5.57,-7.5,z+5.52,.78,3.81,2.44,shade,.16)
    shelf=[(8.97,-10.45),(9.33,-10.45),(10.28,-9.5),
           (10.28,-5.5),(9.33,-4.55),(8.97,-4.55)]
    loft([[(s*x,y,z+v) for x,y in shelf[::s]] for v in (5.31,5.52)],ash,deck)
    for y in (-9.37,-5.63):
        box(s*7.78,y,h-.42,4.12,.18,.18,shade)
        u=s*9.36
        post(u,y,z+5.52,.108,2.26,steel,8)
        for v in (5.52,7.62):
            post(u,y,z+v,.15,.16,ash,8)
        rod((s*9.36,y,z+7.18),(s*8.59,y,z+7.84),.064,ash,4)
        rod((s*7.26,y,z+3.7),(s*9.56,y,z+5.33),.14,shade,4)
    # Pale, separated equipment cases sit back from the edge.
    for y,w,t in ((-8.47,1.18,1.16),(-6.38,.83,.87)):
        box(s*8.61,y,z+5.52,1.01,w+.08,.26,shade)
        box(s*8.61,y,z+5.78,.93,w,t,ash,.08)
        box(s*9.09,y,z+5.87,.049,w-.17,t-.19,pale)
        box(s*8.61,y,z+5.78+t,1.04,w+.09,.086,pale,.05)
        box(s*9.13,y,z+5.86+t*.48,.05,.21,.051,shade)
        for j in sides:
            box(s*9.13,y+j*(w/2-.15),z+5.93,.043,.058,t-.31,steel)
    # Turn up the cable trunk on the recessed inner face of the landing.
    for y in (-7.69,-7.36):
        post(s*6.04,y,z+5.52,.078,2.46,ash,6)
        for v in (6.08,7.44):
            box(s*6.02,y,z+v,.23,.22,.077,steel)
    fence(s,[(8.86,-10.32),(9.34,-10.32),(10.18,-9.48),
             (10.18,-7.5),(10.18,-5.52),(9.34,-4.68),(8.86,-4.68)],z+5.52)

    # Smaller service landing beneath the overhang, with a clear route aft.
    box(s*9.39,-8.21,z+2.49,.88,3.58,.21,ash,.33,deck)
    for y in (-9.51,-7.03):
        rod((s*8.86,y,z+1.56),(s*9.7,y,z+2.52),.092,steel,4)
    fence(s,[(7.57,-9.89),(9.39,-9.89),(9.73,-9.65),
             (9.73,-8.26),(9.73,-6.81),(9.39,-6.47),(8.87,-6.47)],z+2.7)
    lifering(s*7.26,-4.02,z+3.71,s)
