"""Fixed cruiser deck fittings. All origins are at deck level."""
from slip import (V, add, ash, box, circle, cos, deck, join, pale,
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
    # Rolled tubes and darker collars seen on Valley Forge (CG-50).
    box(x,y,z,4.54,2.36,.14,deck,.13)
    # Open steel trestles underneath the rack, with a rail supporting
    # each pair of collars. The narrow uprights tie the top tubes down.
    for a,h in ((-1.29,.64),(1.38,1.65)):
        u=x+s*a
        # Seat both feet and the V on a common sill. A raised centre
        # gusset makes the junction visible from the outboard gallery.
        box(u,y,z+.135,.34,1.96,.106,shade)
        box(u,y,z+.24,.22,.32,.13,steel,.035)
        box(u,y,z+h-.14,.33,2.07,.14,steel)
        for j in sides:
            box(u,y+j*.79,z+.14,.2,.14,h-.24,shade)
            rod((u-s*.65,y+j*.87,z+.14),(u,y+j*.79,z+h-.08),.086,steel,4)
            rod((u,y,z+.28),(u,y+j*.81,z+h-.08),.068,shade,4)
            box(u,y+j*.94,z+h-.06,.17,.1,1.93,steel)
        box(u,y,z+h+1.87,.17,2,.08,shade)
    axis=V((s*.936,0,.352))
    across=V((0,1,0))
    normal=axis.cross(across)
    offsets=[across*cos(i*tau/16)+normal*sin(i*tau/16) for i in range(16)]
    for j in sides:
        for k in range(2):
            origin=V((x-s*1.956,y+j*.48,z+.84+k*.96))
            prev=[origin+v*.432 for v in offsets]
            add(prev[::-1],deck)
            for d,r,c in ((.1,.394,shade),
                          (.59,.394,'7d8c90'),(.62,.442,shade),(.82,.442,steel),
                          (.85,.394,deck),(3.44,.394,'7d8c90'),
                          (3.47,.442,shade),(3.67,.442,steel),
                          (3.7,.394,deck),(4.01,.394,'7d8c90'),(4.04,.434,steel),
                          (4.18,.434,shade),(4.18,.367,'939f9f'),
                          (4.153,.367,deck)):
                row=[origin+axis*d+v*r for v in offsets]
                join(prev,row,c)
                prev=row
            add(prev,'76868b')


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


def caution(y,z,r,cut=0):
    # Break the aft arc at landings and deckhouses. Start at the stern.
    n=64
    for i in range(cut,n-cut):
        add([(a*sin(t*tau/n),y-a*cos(t*tau/n),z)
             for t,a in ((i,r),(i,r+.094),(i+1,r+.094),(i+1,r))],
            '9d594e' if i%17<12 else '94574e')


def gallery(s,x,y,z,span,chamfer):
    # Narrow, three-course rails return around both clipped gallery corners.
    pts=[(s*(x-chamfer),y-span-chamfer,z),(s*x,y-span,z),
         (s*x,y,z),(s*x,y+span,z),(s*(x-chamfer),y+span+chamfer,z)]
    for u,v,h in pts:
        rod((u,v,h),(u,v,h+.82),.036,steel,5)
    for (a,b,_),(c,d,_) in zip(pts,pts[1:]):
        for h in (.28,.55,.82):
            rod((a,b,z+h),(c,d,z+h),.025 if h<.8 else .035,pale,4)
