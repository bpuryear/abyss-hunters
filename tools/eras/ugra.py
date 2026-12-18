"""Project 1886, Northern Fleet. Metres, Z up, bow +Y. See docs/UGRA.md."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from yard import *
from tenders import shell
from batteries import ak725

# The forward sheer, tall continuous sides and almost vertical stern carry
# through the smaller index range. Stations run from transom to stem.
frames=[(-1,.22,.12),(-.994,.54,.32),(-.975,.76,.54),(-.94,.86,.75),
        (-.81,.94,.88),(-.67,.99,.98),(-.60,1,1),(-.59,1,1),(-.39,1,1),(-.38,1,1),(.26,1,1),(.45,.97,.94),
        (.55,.91,.84),(.65,.82,.73),(.76,.67,.54),(.85,.48,.35),
        (.94,.244,.16),(.98,.101,.059),(1,.008,.006)]
walk='874d41'
wall='97a3a6'
roof='576469'
base_z=7.2


def profile(u):
    return (base_z+4.4*(max(0,u-.34)/.66)**1.57,5.46*max(0,u)**4)


def ladder(x,y,z,top):
    for s in sides:
        rod((x+s*.38,y,z),(x+s*.38,y,top+.55),.054,pale,4)
    for i in range(int((top-z)/.31)):
        h=z+.23+i*.31
        rod((x-.38,y,h),(x+.38,y,h),.052,steel,4)


def shell_fittings():
    # Anchor pockets follow the local flare rather than the centre plane.
    for s in sides:
        def side(y,z,depth):
            # Piecewise linear intersection with the upper starboard bow.
            for (a,w,m),(b,v,n) in zip(frames,frames[1:]):
                top,ra=profile(a)
                end,rb=profile(b)
                def edge(u,width,lower,h,r):
                    t=min(1,max(0,(h-z)/(h-.54)))
                    return (u*72.4-r*t,9.05*(width+t*(lower-width)))
                y1,x1=edge(a,w,m,top,ra)
                y2,x2=edge(b,v,n,end,rb)
                if y1<=y<=y2:
                    return (s*(x1+(x2-x1)*(y-y1)/(y2-y1)+depth),y,z)
            raise ValueError((y,z))
        def pocket(scale,depth):
            return [side(64+scale*y,7.44+scale*z,depth)
                    for y,z in [(2.2,.3),(.45,1.98),(-2.24,.67),(-.51,-1.79)]]
        outer,lip,hole=pocket(1,.11),pocket(.93,.24),pocket(.78,.14)
        join(outer,lip,steel)
        join(lip,hole,shade)
        add(hole[::s],ink)
        for sign in sides:
            rod(side(63.74,6.76,.38),side(63.8+sign*.85,7.34,.39),.237,black,6,.38)
        rod(side(63.74,6.76,.34),side(64.4,8.45,.34),.172,deck,7)
        for i in range(-10,20):
            y=i*2.68
            if 1<=i<=3:continue
            z=4.58 if i%3==0 else 4.32
            rod(side(y,z,0),side(y,z,.091),.202,shade,7)
            rod(side(y,z,.09),side(y,z,.13),.144,ink,7)
        # Recess under the after deckhouse. The open bays have a continuous
        # upper lip and a lower catwalk on brackets.
        box(s*7.84,-35.73,7.07,2.61,14.94,.19,steel,top=walk)
        box(s*8.55,-35.73,4.92,1.1,14.91,.16,steel,top=roof)
        for k in range(8):
            y=-42.81+2.03*k
            post(s*8.99,y,4.94,.113,2.18,steel,5)
            rod((s*8.13,y,4.96),(s*8.91,y,7.14),.128,shade,4)
        rail((s*9.01,-42.7,5.08),(s*9.01,-28.83,5.08),.79)
        x=s*1.78
        post(x,54.6,8.9,.82,1.03,steel,10)
        post(x,54.6,9.93,.93,.16,deck,12)
        for i in range(4):
            y=54.6+2.25*i
            rod((x,y,profile(y/72.4)[0]+.14),
                (x,y+2.25,profile((y+2.25)/72.4)[0]+.14),.127,black,6)
    post(0,71.61,11.47,.082,4.77,shade,6,.54)


def number():
    # 914 on the parallel midbody. Fine diagonal stroke on the 4.
    strokes=[
        [(-.47,.09),(-.47,1.04),(.47,1.04),(.47,-.97),(-.4,-.97)],
        [(-.48,.61),(.16,1.04),(.16,-1.06)],
        [(.31,-1.06),(.31,1.04),(-.55,-.35),(.58,-.35)]]
    for s in sides:
        for i,line in enumerate(strokes):
            for (a,b),(c,d) in zip(line,line[1:]):
                def paint(a,b):
                    return (s*9.086,5+s*((i-1)*1.54+a),4+b)
                rod(paint(a,b),paint(c,d),.134,white,5)
            if i==0:rod(paint(-.47,.09),paint(.47,.09),.134,white,5)


def casing(y,z,w,l,h):
    box(0,y,z,w,l,h-.18,wall,.4)
    box(0,y,z+h-.18,w+.32,l+.35,.18,pale,.5,walk)
    for s in sides:
        for i in range(-int(l/4)+1,int(l/4)):
            v=y+2*i
            if i%6==2:
                box(s*w/2,v,z+.19,.14,.94,1.87,shade)
                box(s*(w/2+.05),v,z+.26,.09,.8,1.73,ash)
            else:
                rod((s*w/2,v,z+1.68),(s*(w/2+.09),v,z+1.68),.23,deck,7)
        rail((s*w/2,y-l/2+.4,z+h),(s*w/2,y+l/2-.4,z+h))


def forward_house():
    casing(9,7.2,13.5,26,2.56)
    casing(9,9.76,12.6,25,2.56)
    casing(13.7,12.32,11.7,15.6,2.46)
    for z,y in [(8.97,22),(11.41,21.5),(14.03,21.5)]:
        for i in range(-4,5):
            box(1.19*i,y,z-.26,.71,.17,.53,shade,.04)
            box(1.19*i,y+.09,z-.2,.61,.04,.39,ink)
        box(0,y+.12,z+.36,11.4,.38,.09,pale)
    for s in sides:
        for y in (16.53,19.45):
            rod((s*5.35,y,12.47),(s*8.07,y,14.49),.215,shade,4)
        box(s*6.82,18,14.42,2.72,5.59,.17,deck)
        box(s*8.16,18,15.37,.08,2.14,.22,ink)
        post(s*4.93,19.13,16.98,.085,2.13,deck)
        rod((s*4.93,19.13,18.7),(s*4.93,19.7,18.7),.23,pale,8)
        rail((s*5.36,14.33,16.99),(s*5.36,19.67,16.99))
    box(0,13.08,14.78,4.58,2.25,1.53,steel,.22,roof)
    for i in range(5):
        box(0,12.18,15+i*.24,4.2,.59,.093,shade)

    # A narrow, high pilothouse with projecting bridge wings.
    box(0,17,14.78,10.8,7.26,1.01,wall,.86)
    box(0,17,15.79,10.8,7.26,1.03,'10212c',.86,dy=.22)
    box(0,17.22,16.82,11.4,7.78,.17,pale,.94,roof)
    for i in range(-5,6):
        rod((i*.89,20.65,15.79),(i*.89,20.87,16.82),.081,ash,4)
    for s in sides:
        for j in range(-2,3):
            rod((s*5.4,17+j,15.79),(s*5.4,17.22+j,16.82),.08,pale,4)
        box(s*6.55,18,14.56,3.22,5.6,.22,steel,.38,walk)
        box(s*6.55,20.66,14.78,3.22,.22,1.1,wall)
        box(s*8.04,18,14.78,.22,5.54,1.1,wall)
        rod((s*5.7,17,12.49),(s*7.91,17,14.56),.16,shade,4)
        post(s*7.26,18.8,14.78,.21,1.65,deck)
        rod((s*7.26,18.52,16.51),(s*7.26,19.01,16.51),.38,steel,10)
        rod((s*7.26,19.01,16.51),(s*7.26,19.05,16.51),.31,'b8c7c3',10)
        post(s*4.87,15.1,16.99,.063,4.64,ink,5,.53)
    box(0,20.92,16.75,9.4,.51,.13,deck)
    post(0,17,16.99,.91,1.35,shade,12)
    oval(0,17,18.52,1.05,1.05,.86,white)
    rail((-4.42,20.8,16.99),(4.42,20.8,16.99))


def tower(y,z,w,h,n):
    # Opposing stays and splayed legs. Two open platforms break up the silhouette.
    def node(a,b,k):
        t=k/n
        r=w*(1-.64*t)
        return (a*r,y+.77*b*r-t*1.21,z+h*t)
    for a in sides:
        for b in sides:
            rod(node(a,b,0),node(a,b,n),.172,shade,6,.66)
            for k in range(n):
                rod(node(a,b,k),node(b,-a,k+1),.083,steel,4)
                rod(node(a,b,k),node(b,-a,k),.084,ash,4)
                if k%2==0:
                    rod(node(a,b,k+1),node(b,-a,k),.052,deck,4)
    for t in [.54,1]:
        v=y-t*1.21
        top=z+h*t
        r=w*(1.89-.68*t)
        box(0,v,top-.2,r*2,r*1.44,.2,steel,.39,deck)
        rail((-r+.37,v+r*.7,top),(r-.37,v+r*.7,top),.71)
        for s in sides:
            rod((s*r*.44,v,top-1.42),(s*r*.92,v,top-.15),.095,shade)
    if n>3:
        for s in sides:
            rod((0,y-.88,z+h*.74),(s*6.52,y-.88,z+h*.74),.132,deck,6,.52)
            rod((s*6.52,y-.88,z+h*.74),(0,y-1.12,z+h-.12),.041,ink,4)
            post(s*6.4,y-.88,z+h*.74,.066,1.9,pale,4)
            post(s*2.8,y-.63,z+h*.54,.092,3.63,deck,4)
            rod((s*5.78,y-1,z+h*.74),(s*4,4,12.5),.029,black,3)
            # Offset receiving loops on the two service platforms.
            v=y-.58
            u=s*3.54
            rod((s*2.51,v,z+6.69),(u,v,z+6.69),.137,steel)
            post(u,v,z+6.69,.105,1.43,ash)
            for i in range(12):
                def hoop(t):
                    return (u+.91*cos(t),v,z+8.85+.91*sin(t))
                rod(hoop(i*tau/12),hoop((i+1)*tau/12),.083,deck,4)
            post(s*2.1,y-1,z+h,.068,1.47 if s==1 else 1.06,black,5)
        post(0,y-1.21,z+h,.44,1.25,deck,12)
    else:
        box(0,y-1.21,z+h+.27,2.91,1.01,.86,steel,.17,shade)
        for i in range(-3,4):
            box(i*.36,y-1.75,z+h+.29,.14,.09,.82,deck)
        post(0,y-1.21,z+h,.3,3.17,shade,7,.36)
        rod((-2.17,y-1.21,z+h+1),(2.17,y-1.21,z+h+1),.116,deck,5)


def reflector():
    # Open curved reflector. Its entire lattice turns as a single group.
    post(0,6.99,28.53,.51,.38,black,12)
    box(0,6.99,28.91,1.24,1.12,.91,steel,.11)
    for s in sides:
        rod((0,6.99,29.21),(s*2.87,7.26,29.62),.108,shade)
        rod((0,8.79,30.21),(s*1.34,6.56,29.71),.054,steel,4)
    def point(i,k):
        return (.46*i,6.37+.014*i*i,30.29+k*(.92-.003*i*i))
    for i in range(-8,9):
        rod(point(i,-1),point(i,1),.048,deck,4)
        if i<8:
            for k in [-1,0,1]:
                rod(point(i,k),point(i+1,k),.078 if k else .047,shade,4)
    rod((0,8.7,30.21),(0,8.98,30.21),.18,deck,7)


def funnel():
    # Raked black cap, dark exhaust openings and two separate steam pipes.
    def rim(z,w,l,offset,slope=0):
        return [(x,y,h-slope*(y+10)) for x,y,h in ring(0,-10+offset,z,w,l,1.4)]
    bands=[rim(7.2,6.6,10,0),rim(12.3,6.8,9.57,-.42),rim(12.51,6.92,9.82,-.42),
           rim(14.93,6.23,8.44,-.84,.17),rim(16.34,6.1,8.31,-1.05,.17)]
    for a,b,c in zip(bands,bands[1:],[steel,shade,wall,black]):
        join(a,b,c)
    add(bands[-1],ink)
    for s in sides:
        post(s*2.4,-6,7.2,.18,8.34,steel)
        for k in range(5):
            box(s*3.35,-10.49,10.11+k*.31,.23,5.35,.16,deck)
        for v in (-12,-8):
            post(s*1.33,v,16.34-.17*(v+10),1.09,.44,black,12)


def working_deck():
    # Two pairs of ship's boats with slung davits, plus fore and aft cargo booms.
    for s in sides:
        for y in (-21,-10.7):
            x=s*7.56
            for a in sides:
                pt=y+a*2.6
                post(s*5.6,pt,7.2,.16,3.82,steel)
                rod((s*5.6,pt,11),(x,pt,11.51),.16,ash,6,.73)
                rod((x,pt,11.51),(x,pt,8.62),.056,deck,4)
            for a in sides:
                box(x,y+a*1.99,7.2,1.37,.23,.84,shade,.08)
            loft([ring(x,y,7.96,1.35,6,.52),ring(x,y,8.94,2.24,7.78,.95)],shade,walk)
            box(x,y,8.91,2.36,7.88,.2,ash,1.03,walk)
            box(x,y-.61,9.11,1.79,3.33,.66,ash,.37)
            box(x,y-.61,9.77,1.81,3.33,.39,glass,.32)
            box(x,y-.61,10.16,1.94,3.46,.18,pale,.37)
        for y,length in [(25.4,10.7),(-16.1,-9.9)]:
            x=s*4.38
            tip=(x,y+length,13.73)
            post(x,y,7.2,.97,1.47,shade,10,.71)
            post(x,y,8.67,.52,1.76,steel)
            rod((x,y,10.16),tip,.26,ash,8,.54)
            rod((x,y,9.31),tip,.19,shade,6,.67)
            rod((x-.23,tip[1],tip[2]),(x+.23,tip[1],tip[2]),.29,deck,8)
            for d in sides:
                rod((x+d*.14,tip[1],tip[2]),(x+d*.14,20.66 if y>0 else -8,15.25),.061,black,4)
            box(x,20.66 if y>0 else -8,14.93,.49,.53,.54,steel,.11)
            if y<0:rod((x,-8,15.25),(s*2.9,-8,14.89),.136,steel)

            rod(tip,(x,y+length,10.38),.049,deck,4)
            box(x,y+length,10.1,.31,.38,.5,steel)
    # Boats stand clear of the open landing platform and its exposed struts.
    z=9.33
    for x in (-6.9,-2.7,2.7,6.9):
        for y in (-57,-52,-47):
            post(x,y,7.2,.19,z-7.2,steel,6)
            rod((x,y,7.2),(x+copysign(1.3,x),y,z),.106,ash)
    box(0,-52,z,17.9,16.4,.35,steel,1.6,'4c5453')
    circle(0,-52,z+.38,6.31,.26,white)
    for s in sides:
        stripe(2*s,-55,z+.4,2*s,-49,.57,white)
        for k in range(-3,4):
            rod((s*8.88,-52+2*k,z),(s*9.46,-52+2*k,z+.43),.062,ash,4)
        rod((s*9.46,-58,z+.43),(s*9.46,-46,z+.43),.074,shade,4)
    stripe(-2,-52,z+.4,2,-52,.51,white)
    for s in sides:
        x=2.25*s
        post(x,-64,7.2,.84,1.04,steel,10)
        post(x,-64,8.24,.95,.19,deck,10)
        rod((x,-64,7.8),(x,-68,7.8),.11,black,6)
    post(0,-71,7.2,.11,4.78,shade,6,.41)


def batteries():
    # Shared low deck fore, a stepped second seat and a pair abreast aft.
    # Heights include the local deck rise. The low mount sits on a level plinth.
    post(0,48.4,7.2,2.29,1.87,steel,18)
    box(0,39,7.17,6.64,6.4,3.39,wall,.88,walk)
    box(0,39,10.56,7,6.8,.22,ash,.88,walk)
    for s in sides:
        rail((s*3.23,36,10.78),(s*3.23,42,10.78))
        for i in range(3):
            box(s*3.33,37.21+i*1.88,9.24,.13,.65,.42,shade)
        ladder(s*1.84,35.72,7.53,10.78)
        ladder(s*4.52,-43.83,7.2,9.67)
        post(s*4.13,-37,10.36,2.11,.23,shade,16)
    # Angles are visual poses. The four stations train and settle separately.
    mount(ak725,0,48.4,9.07,0,1,
          [(0,0,0),(3,18,9),(5,18,9),(9,-16,14),(12,0,0)])
    mount(ak725,0,39,10.78,0,1,
          [(0,0,0),(1,0,0),(4,24,16),(7,21,8),(10,-10,4),(12,0,0)])
    mount(ak725,-4.13,-37,10.59,0,-1,
          [(0,0,0),(2,-15,8),(6,-34,18),(8,-34,18),(12,0,0)])
    mount(ak725,4.13,-37,10.59,0,-1,
          [(0,0,0),(3,32,12),(5,32,12),(9,9,6),(12,0,0)])
    scanner(0,6.99,28.53,-1,reflector)


def build():
    begin('ugra',144.8)
    shell(frames,72.4,9.05,5.96,base_z,4.4,'76858b',walk,profile)
    shell_fittings()
    number()
    forward_house()
    tower(8.2,14.78,2.06,12.5,5)
    funnel()
    casing(-33,7.2,13.56,14.1,3.16)
    tower(-29,10.36,1.38,5.62,3)
    post(0,-33.8,10.36,.82,1.23,steel)
    oval(0,-33.8,11.63,1.12,1.12,.9,white)
    working_deck()
    batteries()
    save()


if __name__=='__main__':
    build()
