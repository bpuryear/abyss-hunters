"""Knox Mk 25 BPDMS. Level in local +Y. Roof layout from USN 6349373."""
from slip import *


def _train(axis):
    post(0,0,.278,1.283,.128,steel,20)
    box(0,0,.401,3.18,2.22,.149,steel,.18,deck)
    # Narrow the drive case to clear the lower edges as the cells elevate.
    box(0,0,.55,2.77,1.21,.076,shade,.114,ash,t=.84)
    # Drive housings below the high, open waist of the mount.
    box(0,-.79,.55,1.294,.38,.247,steel,.048,ash)
    rod((-.78,.844,.812),(.78,.844,.812),.186,shade,10)
    for s in sides:
        box(s*.531,.824,.55,.415,.512,.541,steel,.069,pale)
        rod((s*.531,1.074,.865),(s*.531,1.125,.865),.161,ash,8)
        rod((s*.531,1.121,.865),(s*.531,1.14,.865),.07,deck,8)
        rod((s*.11,.844,.812),(s*.351,.844,.812),.209,ash,10)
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


# SeaForces Mk 25 photos 008 and 009 (Blue Ridge). Knox's own photos
# resolve the slots and plain sides but not the hardware on the end faces.
def _cover(x,h):
    def rim(y,w):
        return [(a,y,b) for a,b,_ in ring(x,h,0,w,w)[::-1]]
    a,b,c=rim(1.975,.905),rim(2.017,.889),rim(2.017,.832)
    join(a,b,shade)
    join(b,c,ash)
    d=rim(2.029,.819)
    join(c,d,pale)
    add(d,'c3cac7')
    for s in sides:
        box(x+s*.43,2.016,h-.074,.045,.043,.148,steel)


def _diaphragm(x,h):
    # Dark, dished exhaust cover with a projecting clip at each top corner.
    def rim(y,r):
        return [(x+r*cos(i*tau/12),-y,h+r*sin(i*tau/12)) for i in range(12)]
    a,b,c=rim(1.975,.45),rim(2.024,.423),rim(2.049,.287)
    join(a,b,black)
    join(b,c,'46525a')
    d=rim(2.011,.121)
    join(c,d,'34404a')
    add(d,black)
    for s in sides:
        box(x+s*.362,-2.039,h+.356,.155,.157,.091,steel,top=pale)


def _roof(axis):
    # Two continuous transverse angles. Three short ties span each slot
    # above its trunnion (Nassau, SeaForces Mk 25 photo 007).
    z=axis+.927
    for s in sides:
        y=s*1.634
        box(0,y,z-.013,4.064,.048,.127,ash,top=white)
        box(0,y+s*.045,z+.114,4.064,.138,.026,pale,top=white)
        for a in (-.315,0,.315):
            box(s*1.017,a,z-.117,.235,.099,.13,steel,top=pale)
        # Paired fastener rows on the pale top sheets.
        for x in (s*.478,s*1.556):
            for a in (-1.815,-.871,.871,1.815):
                for dx in (-.142,0,.142):
                    add(ring(x+dx,a,z+.006,.037,.045),steel)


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
                box(x,end*1.96,axis-.924,.92,.034,1.848,deck if end>0 else ash)
                for h in (axis-.461,axis+.461):
                    if end>0:
                        _cover(x,h)
                    else:
                        _diaphragm(x,h)
        # The trunnions are inboard. Only sheet joints cross the outer skin.
        box(s*2.018,0,axis-.012,.017,3.908,.024,steel)
        box(s*2.018,0,axis+.872,.019,3.91,.054,pale)
    _roof(axis)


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
