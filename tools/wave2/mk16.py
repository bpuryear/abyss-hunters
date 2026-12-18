"""Mk 16 ASROC system, Mk 112 launcher trained forward at zero elevation.

Proportions estimated from USS Brooke (USN 6639999 and 6640000,
17 Jan 1988) and the 1985 Mediterranean port-bow view of USS Garcia.
"""
from slip import *


def _carriage():
    # Fixed coaming, dark bearing gap and flared rotating table.
    previous = None
    for r,h,c in [(1.48,-.025,None),(1.48,.16,steel),(1.34,.21,pale),
                  (1.32,.35,black),(1.49,.49,shade),(1.49,.58,steel)]:
        row = [(r*cos(i*tau/16),r*sin(i*tau/16),h) for i in range(16)]
        if previous:
            join(previous,row,c)
        else:
            add(row[::-1],shade)
        previous = row
    add(previous,deck)
    box(0,0,.54,3.76,2.51,.25,steel,.23,ash)
    box(0,0,.78,2.98,2.30,1.28,shade,.21,deck,t=.83)
    for s in sides:
        # Outboard machinery cases, inspection covers and lifting ribs.
        x = s*1.55
        box(x,.08,.79,.59,2.30,1.06,steel,0,ash,dy=-.14,t=.89)
        for a in (-.57,.41):
            box(s*1.82,a,.91,.09,.85,.76,deck)
            box(s*1.87,a,.96,.052,.75,.66,ash)
            box(s*1.90,a,1.44,.058,.21,.045,shade)
        for a in (-1.10,1.05):
            rod((s*1.74,a,.80),(s*1.52,a*.54,1.96),.106,shade,4)
        # Trunnion standards rise in the slots between adjacent doublets.
        box(s*1.055,0,1.66,.116,1.65,1.52,steel,dy=-.05,t=.62)
        box(s*.75,1.12,.87,.77,.30,.77,steel,0,ash)
    rod((-2.13,0,3.08),(2.13,0,3.08),.298,shade,8)


def _door(x,s,h):
    # Draw in XZ, winding the rings outward at either end of the cell.
    def rim(y,w,k):
        return [(u,s*y,v) for u,v,_ in ring(x,h,0,w,w,k)[::-s]]

    # Door seal, raised bevel and slightly inset centre panel.
    a = rim(2.54,.865,.064)
    b = rim(2.603,.807,.056)
    d = rim(2.603,.711,.052)
    e = rim(2.578,.662,.048)
    join(a,b,steel)
    join(b,d,pale)
    join(d,e,shade)
    add(e,ash if s>0 else steel)
    box(x,s*2.62,h+.30,.38,.071,.075,steel)
    box(x,s*2.61,h-.399,.17,.10,.12,shade)


def asroc(y,z):
    start = len(base.v)
    _carriage()
    for x in (-1.5825,-.5275,.5275,1.5825):
        # Each pair elevates as one. Narrow channels separate the four roofs.
        box(x,0,2.105,.956,5.08,1.95,steel,0,pale)
        for s in sides:
            box(x,s*2.54,2.125,.94,.034,1.91,deck)
            for h in (2.607,3.553):
                _door(x,s,h)
            box(x,s*2.465,4.05,.964,.085,.049,ash)

    for s in sides:
        # End bearings with concentric covers and the long side plate joint.
        for a,b,r,c in [(2.06,2.146,.356,shade),(2.138,2.19,.298,steel),
                        (2.18,2.227,.127,pale)]:
            rod((s*a,0,3.08),(s*b,0,3.08),r,c,8)
        for a in sides:
            box(s*2.068,a*1.412,3.058,.038,2.16,.044,shade)
            box(s*2.072,a*2.412,2.13,.051,.068,1.90,ash)

    for i in range(start,len(base.v)):
        x,a,h = base.v[i]
        base.v[i] = (x,y+a,z+h)
