"""Canadian escort 257. HMCS Restigouche, after the elevated starboard view of 257.
Fictional service launch, exposed working deck and signal rig. Bow +Y.
"""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import bake

fog='c4cdca'
grey='aab9ba'
blue='526b72'
canvas='bb9058'
verm='d94932'


def plating():
    prev=None
    for y,w,m,z in [
        (-56.4,3.08,2.6,4),(-55,3.88,3.23,4),(-51,4.65,4.16,4),
        (-43,5.28,4.96,4),(-35,5.77,5.63,4),(-26,6.11,6.04,4),
        (-15,6.34,6.32,4),(-6,6.4,6.4,4),(5,6.4,6.38,4.1),
        (11,6.36,6.24,4.32),(19,6.22,5.96,4.65),(26,6,5.47,4.96),
        (32,5.66,4.91,5.22),(39,4.88,3.86,5.63),(45,3.83,2.74,6.04),
        (50,2.43,1.49,6.49),(54,1.02,.54,6.89),(56.4,.042,.023,7.21)]:
        stern=max(-y/56.4,0)**8
        bow=max(y/56.4,0)**4
        keel=4.27-2.84*stern-2.42*bow
        u=y+stern-3.41*bow
        half=[(w-.02,y,z),(w,y,z-.22),(m,u,.64),(m*.99,u,.28),
              (m*.98,u,-.48),(m*.91,u+.4*stern,-keel*.65),
              (m*.72,u+2*stern,-keel*.88),(m*.37,u+3*stern,-keel)]
        frame=half+[(-x,b,h) for x,b,h in half[::-1]]
        if not prev:
            add(frame[::-1],grey)
        else:
            swatches=[fog,grey,steel,black,'a14d3b',red,'773d35']
            join(prev,frame,[blue]+swatches+['623834']+swatches[::-1])
            for s in sides:
                rail((s*prev[0][0],*prev[0][1:]),(s*(w-.02),y,z))
                def patch(coords,color,lift=.037):
                    points=[]
                    for a,b in coords:
                        p=V(prev[1]).lerp(V(prev[2]),b)
                        q=V(frame[1]).lerp(V(frame[2]),b)
                        x,l,h=p.lerp(q,a)
                        points.append((s*(x+lift),l,h))
                    add(points[::s],color)
                for j in range(3):
                    a=(j+random.uniform(.13,.72))/3
                    patch([(a,0),(a,.045),(a+.05,.045),(a+.05,0)],blue)
                    patch([(a,.045),(a+.016,random.uniform(.15,.61)),(a+.031,.045)],'938e82')
                if y==19:
                    # Narrow, raked black numerals.
                    for digit,paths in enumerate([
                        [(0,0,3,0),(3,0,3,2.5),(3,2.5,0,2.5),(0,2.5,0,5),(0,5,3,5)],
                        [(3,0,0,0),(0,0,0,2.5),(0,2.5,3,2.5),(3,2.5,3,5),(3,5,0,5)],
                        [(0,0,3,0),(3,0,.86,5)]]):
                        for i,j,k,l in paths:
                            d=V((k-i,l-j,0)).normalized()*.26
                            normal=V((-d.y,d.x,0))
                            p=V((i,j,0))-d
                            q=V((k,l,0))+d
                            patch([(.5+s*(a+4.22*(digit-1)-1.5)*.057,.18+b*.107)
                                   for a,b,_ in [p-normal,p+normal,q+normal,q-normal]][::s],ink,.084)
                elif y in (-51,-43,-35,26,32,50):
                    for a in (.22,.51,.78):
                        patch([(a+.029*cos(t*pi/5),.24-.052*sin(t*pi/5)) for t in range(10)],deck)
        prev=frame
    add(frame,fog)
    rail((-3,-56.4,4),(3,-56.4,4))


def island():
    for a,b,w,z,h in [(-36,-24,6.8,4,2.24),(-23,-9,4.35,4,2.48),
                       (-9,20,9.52,4,3.23),(-9,16,9,7.23,2.81),
                       (7.8,17.7,7.86,10.04,1.64)]:
        mid=(a+b)/2
        box(0,mid,z,w,b-a,h-.17,grey,.66)
        box(0,mid,z+h-.17,w+.27,b-a+.21,.17,fog,.65,blue)
        for s in sides:
            x=s*w/2
            if w>6:rail((x,a+.66,z+h),(x,b-.66,z+h))
            for i in range(int((b-a)/4)):
                y=a+2+i*4
                if i%3==0 and h>2:
                    box(x,y,z+.2,.14,1.08,1.94,shade)
                    box(x+.09*s,y,z+.28,.08,.92,1.76,fog)
                    rod((x,y,z+1.54),(x+.15*s,y,z+1.54),.19,glass)
                    box(x+.15*s,y,z+1.04,.06,.34,.076,deck)
                elif i%3==1:
                    box(x,y,z+.63,.18,2.42,.89,deck)
                    for j in range(4):
                        box(x+s*.12,y,z+.67+.21*j,.09,2.42,.08,ash)
                else:
                    for j in (-1,0,1):
                        rod((x,y+j,z+h-.79),(x+s*.15,y+j,z+h-.79),.245,glass,8)
    # Round-fronted wheelhouse
    for z,h,w,l,c in [(11.68,1.04,4,5.22,glass),(12.72,.27,4.3,5.47,fog)]:
        loft([[(w*cos(i*pi/14),12.57+l*sin(i*pi/14),u) for i in range(28)]
              for u in (z,z+h)],c,blue)
    for i in range(28):
        post(4*cos(i*pi/14),12.57+5.22*sin(i*pi/14),11.65,.097,1.1,fog,4)
    for s in sides:
        for i in range(2):
            post(3*s,11.2+3.5*i,12.99,.054,6.91+i*1.12,steel,5,.45)
    # Slim oval funnel with a sooty rim
    for z,h,w,l,c in [(10.04,3.64,1.66,1.98,grey),(13.68,.68,1.71,2.04,black)]:
        loft([[(w*cos(i*pi/10),-5+l*sin(i*pi/10),u) for i in range(20)]
              for u in (z,z+h)],c,ink)
    for s in sides:
        post(.76*s,-5.21,14.36,.66,.09,black,10)
        post(1.82*s,-5,10,.14,3.64,steel)
        box(1.86*s,-5,12.48,.18,.73,.43,verm)
        box(4.54*s,10.22,9.37,.19,1.93,.45,ink)
        box(4.63*s,10.22,9.82,.14,1.93,.15,verm)
    for y,w,z in [(25,7.46,5),(35,6.39,5.37),(-43,5.38,4)]:
        box(0,y,z-.43,w,7.35,1.78,grey,.89,t=.89)
        box(0,y,z+1.35,w*.93,6.76,.17,fog,.78,blue)


def spars():
    # A tall open lattice and short yards over the box-sided island.
    def course(i):
        width=4.15-.48*i
        return ring(0,4.9,10.04+i*2.12,width,width*.93)
    for i in range(7):
        lower=course(i)
        upper=course(i+1)
        for j in range(4):
            rod(lower[j],upper[j],.126,fog,5)
            rod(upper[j-1],upper[j],.069,ash,4)
            rod(lower[j-1],upper[j],.064,fog,4)
            rod(lower[j],upper[j-1],.064,grey,4)
    post(0,4.9,21.8,.29,10.31,fog,8,.38)
    for i,(z,w) in enumerate([(14.28,2.14),(18.52,2.77),(22.76,3.27),(24.88,1.52)]):
        box(0,4.9,z,w*2,1.49,.19,steel,.32,blue)
        for side in sides:
            rod((side*.94,4.9,z-2.12),(side*w,4.9,z),.074,fog)
            if i<3:
                post(side*w*.86,4.9,z+.19,.063,1.07,fog,5)
                rail((0,5.6,z+.19),(side*(w-.34),5.6,z+.19))
    for i in range(6):
        box(0,4.9,26.38+i*.85,1.66-.24*i,.14,.11,white)
    for side in sides:
        post(side*4,-26.3,4,.065,11.21,ash,5,.38)
        rod((side*.43,4.9,24.88),(side*3,-33,6.24),.023,shade,3)
        rod((side*3.14,4.9,22.76),(side*4.08,-.8,10.04),.028,deck,3)
    # Colours on the after end of the high yard.
    rod((0,4.9,22.85),(0,1,22.85),.08,pale)
    rod((0,1,22.85),(0,3.66,18.52),.055,grey)
    post(0,1,22.85,.052,1.73,pale)
    with moving('Masthead colours',(0,1,23.7),'z',19,3):
        for i in range(8):
            a=.99-.35*i
            p=.16*sin(i*1.14)
            q=.16*sin((i+1)*1.14)
            face=[(p,a,23),(q,a-.35,23),(q,a-.35,24.4),(p,a,24.4)]
            for side in sides:add(face[::side],verm if i<2 or i>=6 else white)
        for side in sides:
            for i in (-1,0,1):
                rod((-.16+side*.07,-.41,23.35),(-.16+side*.07,-.41+i*.31,24.14-.19*abs(i)),.09,verm,4)
    # Light canvas and slatted stores line the low after deck.
    for side in sides:
        for y in (-46,-43,-40):
            x=side*3.48
            box(x,y,4,1.2,2.39,.54,deck,.09)
            box(x,y,4.54,1.12,2.36,.95,canvas,.12,t=.9)
            for d in sides:
                box(x,y+.69*d,4.54,1.16,.09,.98,shade,t=.91)
        for j in range(5):
            box(side*3.42,-32,5.28+.16*j,.11,3.48,.084,pale)
    box(0,-32,6.24,4.47,4.94,1.17,fog,.47,t=.88)


def launches():
    for side in sides:
        x=side*4.67
        for y in (-19,-13):
            box(side*2.74,y,4,.88,1.03,.43,deck)
            rod((side*2.74,y,4.43),(side*2.74,y,9.27),.28,grey,6,.68)
            rod((side*2.74,y,9.27),(x,y,9.84),.21,fog,6,.71)
            rod((side*2.74,y,7.39),(side*4.01,y,9.61),.11,steel)
            rod((x,y-.2,9.77),(x,y+.2,9.77),.26,deck,8)
            rod((x,y-.21,9.77),(x,y+.21,9.77),.12,gold,8)
            post(x,y,9.16,.043,.61,black,5)
        with moving('Launch '+('starboard' if side>0 else 'port'),(x,-16,9.16),'y',6*side,4,side*.64):
            for y in (-19,-13):
                post(x,y,7.77,.04,1.39,deck,5)
                post(x,y,7.72,.117,.36,canvas,6)
                for s in sides:
                    rod((x,y,7.78),(x+s*.71,y,6.53),.034,black)
            # Flared clinker profile, open well and wear strip.
            last=None
            for u,w,rise in [(-4,.61,.09),(-3,.94,.03),(-1,1.11,0),
                             (1,1.08,.03),(3,.78,.19),(4,.36,.36),(4.43,.043,.52)]:
                z=6.45+rise
                section=[(x+w*i,-16+u,z+h) for i,h in [
                    (-.86,-.47),(.86,-.47),(.87,.08),(1,.08),(1.04,-.05),
                    (1,-.17),(.89,-.67),(.57,-1.02),(-.57,-1.02),
                    (-.89,-.67),(-1,-.17),(-1.04,-.05),(-1,.08),(-.87,.08)]]
                if last:
                    join(last,section,[ash,blue,ash,white,deck,canvas,fog,blue,blue,blue,fog,canvas,deck,white])
                else:add(section[::-1],grey)
                last=section
            add(section,grey)
            for i in range(-2,3):
                box(x,-16+i*1.18,6.19,1.54,.36,.14,canvas)
            box(x,-17.36,6.33,1.49,1.76,.61,blue,.17,t=.87)
            box(x,-17.36,6.94,1.41,1.71,.12,'e9d7a9',.18)
            for s in sides:
                box(x+s*.48,-17.36,6.32,.079,1.82,.78,deck)
                for j in (-1,0,1):
                    a=x+s*(1.14-.064*j*j)
                    b=-16+1.72*j
                    rod((a,b,6.65),(a+s*.12,b,5.91),.14,verm if j==0 else white,8)
                    post(a,b,6.65,.041,.13,black)
            for j in range(3):
                box(x,-14.02+j*.24,6.04,.89,.23,.28,orange,.06)
        post(side*4,-10.84,4,.16,3.5,ash)
        with moving('Survey lamp '+str(side),(side*4,-10.84,7.5),'z',78*side,6,side*.75):
            box(side*4,-10.84,7.5,.83,.81,.29,deck,.11)
            rod((side*4,-10.48,8.03),(side*4,-11.26,8.03),.35,fog,10,1.37)
            rod((side*4,-11.26,8.03),(side*4,-11.31,8.03),.39,gold,10)


def mooring():
    for s in sides:
        for y,x,z in [(47,2.08,6.15),(41,3.44,5.69),(-51,3.36,4),(-38,4.58,4)]:
            box(x*s,y,z-.11,.94,1.79,.32,shade)
            for j in sides:
                post(x*s,y+j*.43,z+.21,.24,.62,black)
                post(x*s,y+j*.43,z+.83,.29,.12,steel)
        for y,z in [(-52,4),(46,6.08)]:
            post(s,y,z,.63,.94,deck,10)
            post(s,y,z+.94,.72,.18,grey,10)
            for i in range(4):
                circle(s,y,z+1.13,.21+.11*i,.093,canvas)
        for y in (-30,-6,8):
            x=4.03 if y==-30 else 5.21
            box(s*(x+.36),y,4,.88,2.74,.56,steel,.09)
            for j in (-1,0,1):
                rod((s*x,y+j*.88,4.94),(s*(x+.73),y+j*.88,4.94),.4,fog,8)
                rod((s*(x+.29),y+j*.88,4.94),(s*(x+.4),y+j*.88,4.94),.42,shade,8)


if __name__=='__main__':
    begin('restigouche',112.8)
    plating()
    island()
    spars()
    launches()
    mooring()
    print('vertices',len(base.v),'moving tris',sum(len(f)-2 for p in parts for f in p[-2]))
    bake(base)
    finish((4.67,-16,6.62))
