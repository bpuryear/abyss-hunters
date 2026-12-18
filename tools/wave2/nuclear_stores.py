"""Fixed cruiser deck fittings. All origins are at deck level."""
from slip import (V, add, ash, black, box, circle, cos, deck, join, pale,
                  rod, shade, sides, sin, steel, stripe, tau, white)


def abl(x,y,z,s):
    # Virginia off Cape Henry, starboard quarter. Open transverse stools
    # below the armour, a narrow ladder inboard and short rails up top.
    box(x,y,z,2.45,7.38,.12,deck,.14)
    for i in range(6):
        a=y-3.08+i*1.23
        box(x,a,z+.1,2.44,.16,.48,shade)
        for j in sides:
            rod((x+j*1.22,a-.24,z+.12),(x+j*1.18,a,z+.55),.075,steel,4)
    box(x,y,z+.52,2.54,7.36,.19,steel,.05)
    box(x,y,z+.71,2.42,7.26,1.96,ash,.07)
    box(x,y,z+2.67,2.46,7.31,.12,pale,.08,'8b9292')
    # Paired roof panels, lifting eyes and transverse battens.
    for j in sides:
        u=x+j*1.22
        box(x+j*.56,y,z+2.79,1.03,6.86,.036,'a8aaa6')
        for a in (-2.76,-.94,.94,2.76):
            box(x+j*.56,y+a,z+2.826,.87,.079,.06,pale)
        for a in (-2.65,2.65):
            box(x+j*1.07,y+a,z+2.79,.1,.19,.15,steel)
        for i in range(12):
            box(u,y-3.28+i*.59,z+.67,.09,.22,.13,deck)
        box(u,y-1.62,z+1.86,.04,.62,.12,'a45748')
        box(u,y+2.97,z+1.16,.07,.52,.89,steel)
        for h in (1.22,1.93):
            box(u,y+2.93,z+h,.19,.67,.11,pale)
        # Shallow end rebates remain visible in the stowed position.
        box(x,y+j*3.64,z+.84,2.16,.06,1.65,shade)
        box(x,y+j*3.68,z+.91,2.04,.07,1.52,ash)
    u=x-s*1.29
    for j in sides:
        box(u,y+1.2+j*.27,z+.66,.06,.062,2.27,shade)
    for i in range(8):
        box(u,y+1.2,z+.79+i*.29,.07,.58,.054,pale)


def harpoon(x,y,z,s):
    # Leahy's faceted twin stacks on a common inclined carriage.
    box(x,y,z,4.54,2.36,.14,deck,.13)
    for a,h in ((-1.42,.53),(1.35,1.57)):
        u=x+s*a
        box(u,y,z+.14,.18,2.19,h,shade)
        box(u,y,z+.14+h,.3,2.29,.13,steel)
        for j in sides:
            rod((u-s*.69,y+j,z+.14),(u,y+j,z+h+.16),.084,steel,4)
    axis=V((s*.936,0,.352))
    across=V((0,1,0))
    normal=axis.cross(across)
    offsets=[across*cos(i*tau/8)+normal*sin(i*tau/8) for i in range(8)]
    for j in sides:
        for k in range(2):
            origin=V((x-s*1.956,y+j*.48,z+.84+k*.94))
            prev=[origin+v*.432 for v in offsets]
            add(prev[::-1],black)
            for d,r,c in ((.17,.432,shade),(.21,.396,steel),
                          (.59,.396,ash),(.63,.444,shade),(.82,.444,steel),
                          (.86,.396,shade),(3.43,.396,'abb6b5'),
                          (3.47,.444,shade),(3.66,.444,steel),
                          (3.7,.396,shade),(4.0,.396,ash),(4.04,.435,pale),
                          (4.18,.435,steel),(4.18,.347,pale),(4.14,.347,deck)):
                row=[origin+axis*d+v*r for v in offsets]
                join(prev,row,c)
                prev=row
            add(prev,shade)


def landing(y,z,r):
    # Oblique approach to California's port-offset landing circle
    # (overhead photograph, 14 November 1987).
    w=.029*r
    a=r-w/2
    for j in sides:
        stripe(-a,y+j*a,z+.032,a,y+j*a,w,white)
        stripe(j*a,y-a,z+.032,j*a,y+a,w,white)
    circle(-.26*r,y+.115*r,z+.037,.50*r,w,white)
    stripe(-a,y+.60*r,z+.042,a,y-.73*r,w,white)
    stripe(-.26*r,y+.115*r,z+.044,a,y+.115*r,w,white)
    for i in range(7):
        u=(.1+i*.132)*r
        stripe(u,y+.068*r,z+.046,u,y+.162*r,w,white)
    for j in sides:
        stripe(-.26*r,y+(.115+j*.071)*r,z+.05,-.26*r,y+(.115+j*.18)*r,w,white)
