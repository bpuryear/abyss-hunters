"""Aft mooring stations and vertical replenishment decks of the tenders."""
from slip import *


def screen(a,b):
    # Raised perimeter nets, hinged in independent bays.
    d=V(b)-V(a)
    up=V((0,0,1))
    lean=d.cross(up).normalized()*.23+up*1.21
    count=ceil(d.length/3)
    for i in range(count):
        p=V(a)+d*((i+.024)/count)
        q=V(a)+d*((i+.976)/count)
        for t in (0,.33,.66,1):
            rod(p+t*lean,q+t*lean,.043 if t in (0,1) else .023,pale,3)
        for j in range(5):
            foot=p.lerp(q,j/4)
            rod(foot,foot+lean,.052 if j in (0,4) else .025,ash,3)
        rod(p,q+lean,.025,shade,3)
        rod(q,p+lean,.025,shade,3)
        if i%2==0:
            rod(p-up*.21,p+lean*.44,.083,steel,4)


def lines(z,land):
    # Fore and aft limits of the transfer box, and comb across the beam.
    y=-87.3 if land else -88.1
    for s in sides:
        stripe(6*s,y-6.6,z,6*s,y+3.4,.37,white)
        stripe(-6,y-1.6+s*5,z,6,y-1.6+s*5,.37,white)
    for i in range(-10,11):
        stripe(i*1.08-.36,y,z+.01,i*1.08+.36,y,.34,white)
    for x in (-9,-6,-3,0,3,6,9):
        for j in range(6):
            post(x,-78-j*3,z-.044,.108,.049,black,5)


def number(s,z,land):
    # Small quarter numbers on the flaring plate between frames .91 and .98.
    def point(u,v):
        y=-92.8+s*u
        t=(-y/98.15-.91)/.07
        w=.9-.12*t
        wl=.75-.20*t
        h=z-7.28+v
        return (s*(12.95*(w+(wl-w)*(z-5.23-h)/(z-5.77))+.056),y,h)
    segments=[(-.39,1.48,.39,1.48),(-.39,.74,.39,.74),(-.39,0,.39,0),
              (-.36,.74,-.36,1.48),(.36,.74,.36,1.48),(.36,0,.36,.74)]
    for offset,parts in zip((-.57,.57),((0,1,2,4,5),(0,1,2,3,4,5)) if land
                            else ((1,3,4,5),(4,5))):
        for i in parts:
            a,b,c,d=segments[i]
            add([point(x+offset,y) for x,y in ((a-.1,b-.1),(c+.1,b-.1),
                                                (c+.1,d+.1),(a-.1,d+.1))],white)


def afterhouse(z,land):
    front=-64 if not land else -66
    end=-70 if land else -74
    width=13 if land else 20
    h=2.65 if land else 5.5
    y=(front+end)*.5
    box(0,y,z,width,front-end,h-.18,steel,.23)
    box(0,y,z+h-.18,width+.4,front-end,.18,ash,.24,deck)
    if not land:
        box(0,-68,z,25.3,8,2.47,ash)
        box(0,-68,z+2.47,25.64,8,.23,pale,top=deck)
    for s in sides:
        x=s*(width/2-.5)
        rail((x,end+.22,z+h),(x,front-.2,z+h))
        rail((x,end+.22,z+h),(0,end+.22,z+h))
        box(x*.69,end,z+.08,1.23,.16,2.11,shade)
        box(x*.69,end-.093,z+.19,.94,.08,1.86,ash,.033)
        box(x*.69,end-.15,z+1.48,.46,.07,.34,glass)
        box(x*.38,end,z+.37,1.77,.19,1.5,black)
        for j in range(6):
            box(x*.38,end-.12,z+.44+j*.245,1.79,.15,.082,shade)
        for j in range(4):
            box(s*(1.32+j*1.26),end,z+h-.98,1.02,.18,.57,glass)
        box(s*4,y,z+h,2.15,2.37,.85,ash,.24,shade)
        post(s*4,y,z+h+.85,.72,.28,steel,10)
        if not land:
            rail((12.67*s,-72,z+2.7),(12.67*s,-64,z+2.7))
            rail((12.67*s,-72,z+2.7),(10*s,-72,z+2.7))
            ladder(s*10.13,-70,z+2.7,2.8)
    box(0,end-.63,z,2.81,.97,1.03,'bd883b',.12,'e0ae55')
    for x in (-.92,.92):
        box(x,end-.65,z,.11,1.02,1.06,shade)


def draw(z,land):
    afterhouse(z,land)
    frames=[(8.16,-98.15),(10.10,-96.19),(11.65,-89.32),(12.69,-76.56),(12.84,-66)]
    edge=frames+[(-x,y) for x,y in frames[::-1]]
    low=z-4.95
    mid=z-2.45
    # Recessed workshops and shadowed doors behind the mooring bays.
    for floor,limit,end in ((low,mid,-86),(mid,z,-74 if land else -72)):
        box(0,(end-66)/2,floor,14.9,-66-end,limit-floor-.26,shade,.4)
        for x in (-5,0,5):
            box(x,end,floor,3.72,.23,1.98,black)
            for j in range(5):
                box(x,end-.13,floor+.24+j*.36,3.61,.08,.28,deck)
        loft([[(x,y,h) for x,y in edge] for h in (limit-.31,limit)],ash,
             '414b55' if limit==z else deck)
        for s in sides:
            # The solid forward bulwark ends at a rounded cutaway.
            def wall(y,t):
                w=12.84+.014*(y+66) if y>=-76.56 else 12.69+.0815*(y+76.56)
                return (s*w,y,floor+t)
            for a,b in zip((end,-76.56) if end<-76.56 else (end,),
                           (-76.56,-66) if end<-76.56 else (-66,)):
                add([wall(a,0),wall(b,0),wall(b,limit-floor-.28),wall(a,limit-floor-.28)][::s],ash)
            r=limit-floor-.31
            for i in range(6):
                add([wall(end,0)]+[wall(end-r+r*sin(j*pi/12),r-r*cos(j*pi/12))
                                   for j in (i,i+1)][::-s],ash)
            for y in (-94,-90,-85,-80,-75):
                if y>end:continue
                w=10.4 if y==-94 else 11.34 if y==-90 else 11.98 if y==-85 else 12.33
                x=s*w
                post(x,y,floor,.15,limit-floor-.28,steel,6)
                rod((x,y,floor+1.34),(x,y-1,limit-.3),.095,shade,4)
                box(x*.51,y,limit-.48,w,.22,.18,shade)
            for x in (2.2,6.8):
                post(s*x,-97.78,floor,.16,limit-floor-.27,steel,6)
            path=[(s*(x-.13),y,floor) for x,y in frames if y<end]
            for a,b in zip(path,path[1:]):rail(a,b)
            rail(path[-1],wall(end,.0))
            rail(path[0],(0,-98.15,floor))
            # Warping capstans and double bitts.
            x=s*5.32
            post(x,-92,floor,.86,.33,shade,10)
            post(x,-92,floor+.3,.55,.81,black,10,.81)
            post(x,-92,floor+1.1,.69,.15,steel,10)
            box(s*8.7,-92,floor,1,2.26,.18,steel)
            for y in (-92.55,-91.45):
                post(s*8.7,y,floor+.18,.27,.58,black,6)
                post(s*8.7,y,floor+.76,.35,.12,shade,6)
    for s in sides:
        number(s,z,land)
        ladder(7.61*s,-84,low,mid-low)
        for y in (-89,-92,-95):
            box(s*8.95,y,mid-.63,1.03,.27,.33,shade)
            rod((s*8.54,y,mid-.64),(s*9.32,y,mid-.64),.118,pale,6)
        path=[(s*x,y,z) for x,y in frames]
        if not land:path[-1]=(s*12.76,-72,z)
        else:rail(path[-1],(s*12.85,-64,z))
        for a,b in zip(path,path[1:]):
            screen(*((a,b) if s==1 else (b,a)))
            stripe(a[0]-.29*s,a[1],z+.028,b[0]-.29*s,b[1],.15,white)
    screen((-8.16,-98.15,z),(8.16,-98.15,z))
    stripe(-8,-97.92,z+.028,8,-97.92,.15,white)
    lines(z+.032,land)
    rod((0,-97.91,z),(0,-98.68,z+4.35),.09,steel,7,.47)
    post(0,-98.68,z+4.35,.092,.1,gold)
