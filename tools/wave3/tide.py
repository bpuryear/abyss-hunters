"""Improved Tide, A75. Approximate 1980s exterior, dimensions in metres."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from service import *

def shell():
    begin('tide',177.7)
    previous=None
    for y,w,m,h,d in [
        (-88.85,2,.4,6.4,1),(-88,5,2,6.4,2),(-85,7,4,6.4,4),
        (-80,8.6,6.8,6.4,7),(-70,10,9,6.4,9),(-57,10.7,10.5,6.4,9.6),
        (-41,10.8,10.8,6.4,9.6),(-10,10.8,10.8,6.4,9.6),(20,10.8,10.8,6.4,9.6),
        (39,10.8,10.75,6.4,9.6),(53,10.4,9.9,6.64,9.6),(64,9.3,8,7.1,9.6),
        (74,7,4.94,8,9.3),(81,4.27,2.51,8.9,8.8),(86,1.76,.83,9.72,7.6),
        (88.85,.08,.06,10.3,6.3)]:
        a=max(y/88.85,0)**7*5
        b=max(-y/88.85,0)**9
        p=[(w,y,h),(w,y,h-.31),(m,y-a,.48),(m*.99,y-a,-.54),
           (m*.94,y-a+4*b,-d*.74),(m*.8,y-a+5*b,-d*.96),(m*.59,y-a+6*b,-d)]
        ring=p+[(-x,Y,Z) for x,Y,Z in reversed(p)]
        if previous:
            colors=[ash,'9aaab0',tar,'a24f41','8c4034','74382f']
            join(previous,ring,[green]+colors+[red]+colors[::-1])
            for s in sides:
                rail((s*previous[0][0],*previous[0][1:]),(s*w,y,h))
                def mark(u,v,width,height,c):
                    def point(i,j):
                        x,Y,Z=V(previous[1]).lerp(V(p[1]),i).lerp(V(previous[2]).lerp(V(p[2]),i),j)
                        return (s*(x+.08),Y,Z)
                    add([point(u,v),point(u,v+height),point(u+width,v+height),point(u+width,v)][::s],c)
                for j in range(4):
                    u=random.uniform(.03,.91)
                    mark(u,.04,.031,.046,deck)
                    mark(u,.086,.012,random.uniform(.07,.34),random.choice([rust,'838884','777f80']))
                if y==74:
                    for j,g in enumerate(('010101111101101','111001010010010','111100111001111')):
                        for i,pixel in enumerate(g):
                            if pixel=='1':
                                mark(.49+s*(j*4+i%3-4.5)*.054,.21+i//3*.072,.054,.072,ink)
                if y==86:
                    mark(.17,.21,.36,.18,tar)
                    mark(.3,.4,.043,.38,rust)
        else:add(ring[::-1],steel)
        previous=ring
    add(ring,steel)

def winch(s):
    # The winding drum and cheek plates turn as a single fitting. The
    # asymmetric spokes and painted rim let the rotation read at deck scale.
    x,y,z=s*7.15,-10,7.8
    box(x,y,6.4,3.24,3.24,.28,deck,.33)
    for k in sides:
        box(x+k*1.42,y,6.67,.27,2.2,1.47,steel,t=.61)
        rod((x+k*.72,y,z),(x+k*1.61,y,z),.27,ink,8)
    with moving('Waist winding drum '+('port' if s<0 else 'starboard'),
                (x,y,z),'x',-s*326,6,s*.65):
        rod((x-1,y,z),(x+1,y,z),.81,tar,12)
        for j in range(5):
            a=x-.94+j*.4
            rod((a,y,z),(a+.32,y,z),.855,shade,10)
        for k in sides:
            a=x+k
            rod((a,y,z),(a+.12*k,y,z),1.04,steel,16)
            for i in range(5):
                t=tau*i/5
                rod((a+.14*k,y,z),(a+.14*k,y+cos(t),z+sin(t)),.057,ochre if i==0 else deck)
    for k in sides:
        stripe(x-1.84,y+k*1.8,6.44,x+1.84,y+k*1.8,.11,ochre)

def derricks(name,y,direction,phase):
    # A pair of topped booms carries the suspended bights out over the rail.
    box(0,y,20.4,14,.83,.74,steel)
    rail((-6.7,y,21.14),(6.7,y,21.14))
    for s in sides:
        x=s*6.7
        post(x,y,6.4,.86,17,paint,10,.65)
        post(x,y,23.4,.72,.38,tar)
        for h in [10,14,18,22]:post(x,y,h,.91,.2,shade)
        rod((x,y,16),(x*.45,y,20.7),.21,ash)
        rod((x,y,22),(s*8.6,y-4*direction,6.4),.096,deck)
        box(x,y,6.4,3,3,2.2,shade,.4)
        # Recessed grille, access ladder and outboard pivot collar.
        for j in range(5):
            box(x+s*1.5,y,6.98+j*.21,.08,1.92,.125,deck)
        for dx in (-.32,.32):
            post(x+dx,y-direction*.94,8.55,.05,13,pale,5)
            for h in (12,18,21):
                rod((x+dx,y,h),(x+dx,y-direction*.94,h),.07,shade)
        for j in range(29):
            h=8.95+j*.43
            rod((x-.32,y-direction*.94,h),(x+.32,y-direction*.94,h),.041,pale,4)
        post(x,y,9.69,1,.62,deck,10)
        pivot=(x,y,10)
        with moving(name+(' starboard' if s>0 else ' port'),pivot,'z',-s*direction*64,12,phase+s):
            def arm(t,z=0):
                return (x+s*t*2.4,y+direction*13*t,10+9*t+z)
            rod(pivot,arm(1),.38,ash,8,.68)
            for t in [.07,.3,.6,.91,.962]:
                rod(arm(t),arm(t+.021),.445-.12*t,ochre if t>.9 else shade,8)
            rod((x,y,22.6),arm(1),.091,tar)
            rod((x,y,22.6),arm(.65),.063,tar)
            for j in range(3):
                t=.22+.39*j
                rod(arm(t),arm(t,-1.4),.095,deck)
                rod(arm(t,-1.4),arm(t,-2),.35,ochre)
                if j==2:break
                def loop(i):
                    a=i*pi/10
                    return arm(t+.195*(1-cos(a)),-1.94-3.61*sin(a))
                for k in range(10):
                    rod(loop(k),loop(k+1),.232,tar,6)
            rod(arm(1,-2),arm(1,-3.8),.24,tar)
            rod(arm(1,-3.8),arm(1,-4.43),.42,orange,8)
            rod(arm(1,-4.43),arm(1,-4.58),.31,deck,8)
            rod(arm(1,-4.58),arm(1,-4.62),.225,ink,8)

def tide():
    shell()
    house(12,33,6.4,18.6,5.8)
    house(15,32,12.2,13.4,5.8)
    pilot(29.2,18,17)
    tower(21,18,16)
    for s in sides:
        boat(s*8.35,21,12.2)
        rail((s*9.24,13,12.2),(s*9.24,32,12.2))
        for i in range(7):
            for h in [8.1,10.9,13.8,16.6]:
                box(s*(1+i),33 if h<12 else 32,h,.58,.16,.46,glass)
        for j in range(3):
            post(s*(2+j*1.78),70,7.45,.54,1.91,shade)
            post(s*(2+j*1.78),70,9.36,.66,.26,tar)
        rod((s*2,70,8.5),(s*3.6,81,10.1),.15,deck)
    post(0,80,8.7,.152,9,pale)
    oildeck(-37,12,6.4,9)
    oildeck(33,58,6.4,9)
    derricks('Foredeck hoses',41,1,0)
    derricks('Waist hoses',4,-1,3)
    derricks('After hoses',-30,1,6)
    house(-58,-37,6.4,18,5.8)
    house(-55,-39,12.2,12.8,5.2)
    stack(0,-49,17.4,9.2,6.5)
    tower(-41,17.4,11)
    for s in sides:
        boat(s*8,-43.5,12.2)
        rail((s*8.9,-57,12.2),(s*8.9,-38,12.2))
    platform(-72,12.2,19.8,28,6.4)
    box(0,-55,12.2,12.8,6.1,6.3,steel,0,green)
    box(0,-58.1,12.2,9,.2,5.8,ink)
    for j in range(9):
        box(0,-58.23,12.31+j*.59,8.66,.14,.53,shade)
    for s in sides:
        box(s*4.59,-58.17,12.2,.24,.42,5.95,pale)
        post(s*5.6,-57,18.5,.16,1.5,pale)
        post(s*5.6,-57,20,.23,.35,orange)
        winch(s)
    finish((11,-2,13.5))

if __name__=='__main__':
    tide()
