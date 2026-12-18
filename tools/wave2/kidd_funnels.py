"""Kidd's staggered gas turbine uptakes, metres, bow +Y."""
from slip import *


def _outlet(x,y,z,scale=1):
    # Open tubes. Return the lip down into a dark well so even a high
    # overhead view reads as a bank of exhausts.
    def rim(r,h):
        return [(x+scale*r*cos(i*tau/8),y+scale*r*sin(i*tau/8),z+h) for i in range(8)]
    bottom=rim(.83,0)
    edge=rim(.88,2.04)
    throat=rim(.72,2.04)
    well=rim(.68,.1)
    join(bottom,edge,'1d232c')
    join(edge,throat,'454e56')
    join(throat,well,'11161d')
    add(well,'080e14')


def funnel(x,y,z,forward):
    # The lower trunk passes through the deckhouse. The exposed casing
    # above the gallery is nearly vertical in the Norfolk photographs.
    d=1 if forward else -1
    box(x,y,z,5.18,7.45,3.59,shade,.42)
    box(x,y,z+3.54,5.59,7.79,.18,pale,.53,deck)
    box(x,y,z+3.71,5.32,7.54,3.93,ash,.48)
    box(x,y,z+7.61,5.33,7.55,.71,'202631',.48)
    box(x,y,z+8.31,5.54,7.76,.15,black,.56,'384049')
    # Two rows of large openings and a smaller centre outlet at the aft end
    # of each group in the June 1988 Chandler overhead.
    for s in sides:
        for a in (-1.55,.59,2.73):
            _outlet(x+s*1.11,y+a,z+8.46,1.14)
    _outlet(x,y-3.04,z+8.46,.74)

    for s in sides:
        # Five low, rounded ventilation screens beneath the smoke band.
        # Model the overlapping blades as folded sheet, open at the sides.
        def panel(u,v,h):
            return (x+s*(2.66+u),y+v,z+h)
        for i in range(-2,3):
            a=i*.93-d*.28
            outline=[(-.39,0),(.39,0),(.39,1.68),(.28,1.79),(-.28,1.79),(-.39,1.68)]
            add([panel(.026,a+b,h+4.01) for b,h in outline][::s],deck)
            for j in range(9):
                h=4.1+.18*j
                add([panel(u,a+b,h+k) for u,b,k in
                     [(.112,-.355,0),(.112,.355,0),(.028,.355,.11),(.028,-.355,.11)]][::s],steel)
        # External drains and stand-off clips at the aft edge of each bank.
        u=x+s*2.73
        v=y-d*2.92
        post(u,v,z+3.7,.076,3.32,steel,5)
        rod((u,v,z+7),(x+s*2.54,v,z+7.24),.076,steel,5)
        for h in (4.16,6.34):
            box(u,v,z+h,.23,.24,.086,pale)
        # Short safety rail and light-coloured dogs around the black coaming.
        a=x+s*2.65
        for j in range(-2,3):
            post(a,y+j*1.56,z+8.44,.036,.52,black,4)
            box(a,y+j*1.56,z+8.45,.17,.17,.12,steel)
        rod((a,y-3.12,z+8.95),(a,y+3.12,z+8.95),.032,black,4)

    # Two tiers of tall intake separators facing the adjacent machinery
    # house. Reverse the whole arrangement for the after engine room.
    for i in range(6):
        u=x+(i-2.5)*.68
        box(u,y+d*3.78,z+4,.49,.08,3.26,deck)
    for j in range(11):
        box(x,y+d*3.83,z+4.08+.30*j,4.03,.12,.14 if j==5 else .075,ash)
    for s in sides:
        box(x+s*2.02,y+d*3.82,z+3.98,.1,.13,3.33,pale)
    # Access ladder up the opposite end.
    for s in sides:
        post(x+s*.28,y-d*3.87,z+3.71,.042,5.27,shade,4)
    for j in range(15):
        box(x,y-d*3.87,z+3.99+j*.33,.58,.051,.05,steel if j<11 else black)
