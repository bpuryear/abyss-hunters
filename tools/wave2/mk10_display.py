"""Optional pier-side colour studies. No change of stores in the game."""
from slip import *


def display(x):
    start=len(base.v)
    z=-1.458
    # The two 1987 port photographs show different colour breaks.
    # Leahy takes a generic blue gallery study, not a dated CG-16 fit.
    if base.name=='belknap':
        paint,trim,nose,fins='d7d9cd','a9b0a8','25292b',white
    elif base.name=='longbeach':
        paint,trim,nose,fins='222e38','141b23','172029','39414a'
    else:
        paint,trim,nose,fins='254669','193651','254669',white
    metal='b9a073'
    # Ring colours belong to the strip ending at that station.
    rows=[
        (-3.65,.157,ink),(-3.635,.211,steel),(-3.566,.211,shade),
        (-3.545,.217,trim),(-2.924,.217,paint),(-2.896,.217,trim),
        (-.227,.217,paint),(-.204,.218,trim),(-.170,.224,metal),
        (-.041,.209,'8c7657'),(-.016,.205,metal),(.017,.176,trim),
        (.351,.176,paint),(.397,.176,metal if base.name=='longbeach' else trim),(2.309,.176,paint),
        (2.650,.164,nose),(3.074,.125,nose),(3.452,.057,nose),
        (3.697,.006,nose)]
    n=16
    def face(indices,c,curved=False):
        if curved:
            smooth.append(len(base.f))
        base.f.append(tuple(indices))
        base.colors.extend(([b/255 for b in bytes.fromhex(c)]+[1.])*len(indices))
    for j,(y,r,c) in enumerate(rows):
        k=len(base.v)
        for i in range(n):
            a=i*tau/n
            base.v.append((x+r*cos(a),y,z-r*sin(a)))
        if not j:
            face(range(k+n-1,k-1,-1),c)
        else:
            for i in range(n):
                p=k+i
                q=k+(i+1)%n
                face((p-n,q-n,q,p),c,True)
    face(range(k,k+n),nose)

    # Diagonal swept vanes with patches on the blue study only.
    for i in range(4):
        a=pi/4+i*pi/2
        def vane(y,r,t):
            return (x+r*cos(a)-t*sin(a),y,z+r*sin(a)+t*cos(a))
        for section in (
            [(-3.49,.201),(-2.813,.201),(-3.115,.744),(-3.339,.744)],
            [(.023,.164),(.347,.164),(.219,.484),(.033,.484)],
            [(.372,.165),(2.379,.165),(2.231,.274),(.588,.274)]):
            loft([[vane(y,r,t) for y,r in section[::-1]] for t in (-.012,.012)],fins)
        if base.name!='leahy':
            continue
        for s in sides:
            add([vane(y,r,s*.014) for y,r in
                 [(.059,.346),(.232,.346),(.202,.443),(.062,.443)][::-s]],'b63d32')

    # Small stencil groups on the outboard cheek and dark collar recesses.
    s=1 if x>0 else -1
    def stencil(y,w,h,d,r,c):
        add([(x+s*r,y+u,z+h+v) for u,v in
             [(0,0),(w,0),(w,d),(0,d)][::s]],c)
    for y in (-2.59,-.736):
        for j,w in enumerate((.173,.134,.156)):
            stencil(y,w,.019-j*.022,.012,.219,fins)
    stencil(-2.458,.754,-.073,.05,.218,trim)
    stencil(1.928,.085,-.021,.041,.178,fins)
    for i in range(8):
        a=tau*i/8
        add([(x+r*cos(a)-t*sin(a),y,z+r*sin(a)+t*cos(a))
             for y,r,t in [(-.148,.225,-.035),(-.064,.216,-.035),
                           (-.064,.216,.035),(-.148,.225,.035)]],black)
    for y in (-3.144,-.353,1.732):
        box(x,y,z+.158,.117,.137,.155,deck)
    # Keep fine bevels stable when Blender recentres the parts far from
    # the model origin. This grid is below a millimetre in arm space.
    for i in range(start,len(base.v)):
        base.v[i]=tuple(round(v*2048)/2048 for v in base.v[i])
