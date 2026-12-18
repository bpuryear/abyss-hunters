"""Knox Mk 25 BPDMS. Level in local +Y. Roof layout from USN 6349373."""
from slip import *


def _train(axis):
    post(0,0,.278,1.283,.128,steel,20)
    box(0,0,.401,3.18,2.22,.149,steel,.18,deck)
    # Narrow the drive case to clear the lower edges as the cells elevate.
    box(0,0,.55,2.77,1.21,.076,shade,.114,ash,t=.84)
    for s in sides:
        box(0,s*.825,.55,1.294,.312,.158,steel)
        box(0,s*.978,.565,.946,.063,.117,ash)
        box(0,s*1.014,.602,.288,.041,.04,deck)
        # The two trunnion standards occupy the long slots in the roof plan.
        x=s*1.017
        outline=[(-1.079,.52),(1.079,.52),(.429,axis+.108)]
        outline.extend((.412*cos(i*pi/8),axis+.412*sin(i*pi/8)) for i in range(1,8))
        outline.append((-.429,axis+.108))
        loft([[(x+u,a,h) for a,h in outline] for u in (-.054,.054)],steel)
        for end in sides:
            rod((x,end*1.024,.545),(x,end*.43,axis+.077),.043,ash,6)
            box(x,end*.853,.483,.351,.396,.184,ash,.036,pale)
            box(x,end*1.047,.504,.276,.043,.094,deck)


def _door(x,end,h):
    # Raised rectangular seals and a round inspection plug on each cover.
    def rim(y,w):
        return [(a,end*y,b) for a,b,_ in ring(x,h,0,w,w)[::-end]]
    a,b,c=rim(1.975,.902),rim(2.026,.855),rim(2.026,.768)
    join(a,b,steel)
    join(b,c,pale if end>0 else ash)
    d=rim(2.012,.734)
    join(c,d,shade)
    add(d,'c3cac7' if end>0 else steel)
    rod((x,end*2.009,h+.117),(x,end*2.038,h+.117),.086,
        white if end>0 else deck,8)
    box(x,end*2.035,h-.383,.26,.051,.058,steel)


def _cells(axis):
    # Four doublets with the inner pair close together. The bridges and
    # centre shaft break the two outer channels into short dark openings.
    for s in sides:
        # Rotate the axle with the doublets. Only this sleeve meets the fixed web.
        x=s*1.017
        rod((x-.105,0,axis),(x+.105,0,axis),.376,deck,12)
        for x in (s*.478,s*1.556):
            box(x,0,axis-.927,.922,3.912,1.854,'aab6b8',top='d7dcd5')
            for end in sides:
                box(x,end*1.96,axis-.924,.92,.034,1.848,deck)
                for h in (axis-.461,axis+.461):
                    _door(x,end,h)
                box(x,end*1.824,axis+.926,.91,.073,.022,pale)
        for a in (-1.691,0,1.691):
            box(s*1.017,a,axis+.752,.236,.284,.161,ash,top=pale)
        # Flush side joint and end clamps on the exposed outer shell.
        box(s*2.018,0,axis-.021,.023,3.908,.042,shade)
        for a in (-1.819,1.819):
            box(s*2.032,a,axis-.922,.036,.067,1.844,ash)
        for a,b,r,col in [(2.012,2.062,.301,steel),(2.062,2.089,.224,ash),
                          (2.089,2.107,.119,shade)]:
            rod((s*a,0,axis),(s*b,0,axis),r,col,10)


def launcher(y,z,sign,limits):
    start=len(base.v)
    axis=2.87
    post(0,0,-.03,1.33,.204,steel,20,.94)
    post(0,0,.174,1.168,.112,black,20)
    limits.append(len(base.v))
    _train(axis)
    limits.append(len(base.v))
    _cells(axis)
    for i in range(start,len(base.v)):
        x,a,h=base.v[i]
        base.v[i]=(sign*x,y+sign*a,z+h)
    return 0,y,z+axis
