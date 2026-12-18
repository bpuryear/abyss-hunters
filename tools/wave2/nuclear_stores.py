"""Fixed cruiser deck fittings. All origins are at deck level."""
from slip import (V, add, ash, box, circle, cos, deck, join, loft, pale,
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


def harpoon(x,y,z,s,covered=False,crossed=False):
    # Rolled tubes and darker collars seen on Valley Forge (CG-50).
    body='333e46' if covered else 'acbabb' if crossed else '7d8c90'
    collar='222e37' if covered else steel
    cap='eae8d8' if covered or crossed else '76868b'
    box(x,y,z,4.54,2.36,.14,deck,.13)
    # Open steel trestles underneath the rack, with a rail supporting
    # each pair of collars. The narrow uprights tie the top tubes down.
    # The two inward-facing Virginia frames have visibly taller inner
    # trestles. Keep the collars, cradles and tubes on the same rake.
    levels=((-1.29,.78),(1.38,2.58)) if crossed else ((-1.29,.64),(1.38,1.65))
    spacing=1.12 if crossed else .96
    for a,h in levels:
        u=x+s*a
        # Seat both feet and the V on a common sill. A raised centre
        # gusset makes the junction visible from the outboard gallery.
        box(u,y,z+.135,.34,1.96,.106,shade)
        box(u,y,z+.24,.22,.32,.13,steel,.035)
        box(u,y,z+h-.14,.33,2.07,.14,pale if covered else steel)
        for j in sides:
            box(u,y+j*.79,z+.14,.2,.14,h-.24,shade)
            rod((u-s*.65,y+j*.87,z+.14),(u,y+j*.79,z+h-.08),.086,steel,4)
            rod((u,y,z+.28),(u,y+j*.81,z+h-.08),.068,shade,4)
            box(u,y+j*.94,z+h-.06,.17,.1,.97+spacing,steel)
        box(u,y,z+h+.91+spacing,.17,2,.08,shade)
    axis=V((s*.829,0,.559)) if crossed else V((s*.936,0,.352))
    across=V((0,1,0))
    normal=axis.cross(across)
    offsets=[across*cos(i*tau/16)+normal*sin(i*tau/16) for i in range(16)]
    for j in sides:
        for k in range(2):
            origin=V((x-s*1.956,y+j*.48,z+.84+k*spacing))
            prev=[origin+v*.432 for v in offsets]
            add(prev[::-1],deck)
            for d,r,c in ((.1,.394,shade),
                          (.59,.394,body),(.62,.442,shade),(.82,.442,collar),
                          (.85,.394,deck),(3.44,.394,body),
                          (3.47,.442,shade),(3.67,.442,collar),
                          (3.7,.394,deck),(4.01,.394,body),(4.04,.434,steel),
                          (4.18,.434,shade),(4.18,.367,'939f9f'),
                          (4.153,.367,deck)):
                row=[origin+axis*d+v*r for v in offsets]
                join(prev,row,c)
                prev=row
            add(prev,cap)


def california_rack(s,z):
    # The inboard edge lands on the waist bulkhead. Clip the two
    # outboard corners and meet the chamfer of the forward deck lip.
    edge=[(4.04,-13.8),(8.69,-13.8),(9.16,-13.33),(9.16,-9.55),
          (8.73,-9.12),(5.965,-9.12),(5.93,-9.155),(4.04,-9.155)]
    loft([[(s*x,y,z+h) for x,y in edge[::s]] for h in (2.74,3)],ash,deck)
    for y in (-13.31,-10.98,-9.56):
        box(s*6.54,y,z+2.61,4.96,.18,.14,shade)
        rod((s*4.07,y,z+.51),(s*8.81,y,z+2.69),.16,steel,4)
        rod((s*4.07,y,z+1.62),(s*6.38,y,z+2.69),.12,shade,4)
    h=z+3
    harpoon(s*6.52,-10.65,h,s,covered=True)
    # Ribbed blast screen with a lower inboard step. Leave a service
    # passage between the diagonal stays and the back of the rack.
    for x,w,height in ((4.88,1.56,1.94),(7.25,3.18,3.28)):
        box(s*x,-13.48,h,w,.14,height,steel)
        box(s*x,-13.48,h+height,w,.26,.09,pale)
        for i in range(int(height/.44)):
            box(s*x,-13.48,h+.28+i*.44,w,.28,.074,ash)
    for x in (4.18,5.66,7.2,8.78):
        top=1.94 if x<5 else 3.28
        box(s*x,-13.58,h,.1,.16,top,shade)
        rod((s*x,-13.45,h+top*.59),(s*x,-12.51,h),.069,shade,4)
    # Stop the forward rail short of the access from the 03 deck.
    path=[(8.78,-13.42),(9.06,-13.15),(9.06,-11.3),(9.06,-9.61),
          (8.65,-9.2),(7.23,-9.2)]
    for x,y in path:
        rod((s*x,y,h),(s*x,y,h+.87),.04,steel,5)
    for (x,y),(u,v) in zip(path,path[1:]):
        for a in (.29,.58,.87):
            rod((s*x,y,h+a),(s*u,v,h+a),.033 if a>.8 else .024,pale,4)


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
