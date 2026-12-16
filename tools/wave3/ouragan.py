"""Ouragan L9021, an artistic approximation of 1987. Dry well and cargo transfer imagined."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import bake

mist='aec0c6'
tar='25333c'
pine='445c61'
rope='ceaf7d'
lemon='eeb454'
smooth=[]
lettering=[]

def shell():
    old=None
    for y,w,m,h in [
        *[(j,10.75,10.75,7) for j in (-74,-65,-55,-45,-35,-25,-15,-5,5,15,25,35)],
        (44,10.75,10.53,7.23),(51,10.51,9.56,7.6),(60,8.93,6.89,8.25),
        (66,6.54,4.34,8.9),(71,3,1.92,9.54),(74.5,.09,.06,10)]:
        a=max(0,-y/74)**8
        b=max(0,y/74.5)**7
        d=5.4-3*a-2*b
        u=y-5*b
        half=[(w,y,h),(w,y,h-.21),(m,u,.87),(m*.998,u,.32),
              (m*.99,u,-.48),(m*.93,u+a,-d*.73),(m*.83,u+2*a,-d*.93),
              (m*.59,u+2*a,-d)]
        q=half+[(-x,j,z) for x,j,z in half[::-1]]
        if old:
            cs=[pale,'92a6b0',shade,tar,'9c463a',red,'753731']
            smooth.extend(len(base.f)+i for i in (2,5,6,7,9,10,11,14))
            join(old,q,[pine]+cs+['633131']+cs[::-1])
            for s in sides:
                if y>44:rail((s*old[0][0],*old[0][1:]),(s*w,y,h))
                def mark(i,j,l,t,c,o=.03):
                    def p(f,g):
                        x,r,z=V(old[1]).lerp(V(q[1]),f).lerp(V(old[2]).lerp(V(q[2]),f),g)
                        return s*(x+o),r,z
                    add([p(i,j),p(i,j+t),p(i+l,j+t),p(i+l,j)][::s],c)
                for i in (.09,.39,.77):
                    mark(i,.02,.045,.055,deck)
                    mark(i+.01,.075,.02,random.uniform(.1,.58),'868884')
                    mark(i+.015,.075,.006,random.uniform(.06,.22),rust,.044)
                    mark(i,.91,.047,.09,'7e8b88')
                if y==60:
                    for i,g in enumerate(('100100100100111','111101111001111','111101101101111','111001111100111','010110010010111')):
                        for j,v in enumerate(g):
                            if v=='1':
                                k=.48+s*(i*4+j%3-9)*.04
                                mark(k-s*.01,.24+j//3*.063,.04,.063,tar,.07)
                                mark(k,.226+j//3*.063,.04,.063,white,.101)
                                lettering.append((len(base.colors)-16,base.colors[-16:]))
                if y==71:
                    mark(.23,.21,.36,.17,shade)
                    mark(.28,.24,.26,.11,ink,.066)
                    for i in range(3):mark(.29+i*.06,.38,.03,.35-i*.06,rust)
        else:add(q[::-1],steel)
        old=q
    add(q,mist)
    # Raised well coamings and stern gate.
    for s in sides:
        x=s*9.09
        box(x,-34.5,7,3.31,79,3.7,steel,0,pine)
        for y in range(-72,5,4):
            box(s*7.38,y,7,.22,.29,3.7,ash)
            box(s*7.25,y,7.25,.24,.44,2.85,tar)
            box(s*7.25,y,9.79,.26,.46,.17,rope)
            box(s*10.75,y,9.57,.055,.68,.41,deck)
        for z in (7.1,10.52):box(s*10.74,-34.5,z,.13,79,.17,mist)
        rail((s*10.61,-35.8,10.7),(s*10.61,5,10.7))
        for u in (8.1,9.8):
            box(s*u,-15,10.7,.17,39,.16,black)
        for y in range(-68,4,6):
            stripe(s*4,y,7.03,s*4,y+3,.18,rope)
        for u in (1.95,2.28):box(s*u,-35,7,.13,72,.12,shade)
    box(0,-74.1,.52,15.8,.36,10.18,shade)
    for x in range(-7,8):box(x,-74.38,.68,.21,.24,9.64,steel)
    for z in (1,5.5,10):box(0,-74.38,z,15.8,.24,.25,ash)

def flight():
    box(0,-54.9,10.7,21.48,38,.48,mist,0,'394f59')
    for s in sides:
        for j in range(9):
            y=-73+j*4.5
            box(s*8.4,y,10.42,2,.33,.28,shade)
            for i in range(5):stripe(s*(1+i*2),y,11.2,s*(1.28+i*2),y,.12,shade)
        stripe(s*9.46,-73,11.23,s*9.46,-37,.21,white)
        stripe(-9.5,-55+s*17.9,11.22,9.5,-55+s*17.9,.23,white)
        stripe(s*1.45,-57,11.23,s*1.45,-53,.46,white)
        stripe(s*7.5,-55,11.24,s*9.4,-55,.22,lemon)
        stripe(0,-55+s*7.5,11.25,0,-55+s*17.9,.24,lemon)
        for i in range(13):
            y=-73+i*3
            box(s*10.44,y,11.18,.33,.44,.13,lemon if i%3 else orange)
    stripe(-1.5,-55,11.22,1.5,-55,.47,white)
    circle(0,-55,11.24,7.25,.28,white)
    circle(0,-55,11.24,5.81,.16,lemon)

def island():
    box(0,24.5,7,21.47,39,4,mist,.33,pine)
    house(18,43,11,15.8,6)
    house(26,42,17,13.2,3)
    y=38
    box(0,y,20,15.2,6.4,1.28,mist,.84)
    box(0,y,21.28,15.3,6.45,1.27,glass,.88,dy=.33)
    box(0,y+.24,22.55,15.92,7.12,.3,pale,.94,pine)
    for i in range(-6,7):
        rod((i*1.11,41.23,21.28),(i*1.11,41.56,22.55),.086,pale,4)
    for s in sides:
        for j in range(-2,3):box(s*7.66,38+j,21.28,.14,.14,1.28,mist,dy=.33)
        box(s*8.51,38,20,2.2,5.3,.27,mist,0,pine)
        box(s*8.51,40.54,20.27,2.2,.22,1.14,steel)
        rail((s*9.54,35.44,20.27),(s*9.54,40.45,20.27))
        for x,z,a,b in [(10.5,11,5,44),(7.8,17,19,42),(6.54,20,26,34)]:
            rail((s*x,a,z),(s*x,b,z))
        boat(s*9.32,24,11)
        boat(s*9.32,33,11)
        for j in range(12):
            box(s*10.75,7+j*3.1,9,.11,.58,.48,glass)
        for j in range(5):
            rod((s*8,37.3+j*1.22,11.61),(s*10.22,37.3+j*1.22,11.61),.51,white,8)
        x=s*7.64
        box(x,12.3,11,4.57,8,10.72,mist,.75,dy=-1.12,t=.85)
        box(x,11.18,21.72,3.89,6.8,1.49,tar,.64,dy=-.26)
        for j in sides:post(x,10.92+j*1.44,23.21,1.27,.53,black,12)
        for j in range(7):box(x+s*2.13,12,12.4+j*.31,.17,5,.18,deck)
        for j in range(4):
            box(s*3.36,7.3+j*2.74,11,3.6,2.42,1.14,steel,.19,shade)
        for j in (5.4,6.04):post(s*j,4.88,7,.068,5,mist,4)
        for j in range(12):box(s*5.72,4.88,7.3+j*.39,.74,.11,.11,pale)
        for x,y,z in [(8,49,7.33),(6,58,7.99),(3,65,8.65)]:
            box(s*x,y,z,1.53,2.4,.38,shade)
            for j in sides:
                post(s*x,y+j*.56,z+.38,.34,.77,tar)
                post(s*x,y+j*.56,z+1.15,.45,.14,steel)
        x=s*2.76
        post(x,54,7.61,1.08,1.18,shade)
        for i in range(4):circle(x,54,8.83,.25+i*.2,.17,rope)
        rod((x,55,8.4),(x,67,9.55),.15,black)
    box(0,47.5,7.25,9,5.4,2.35,ash,.56,pine)
    post(0,71,9.49,.12,4.35,mist)
    # Open lattice and signal halyards
    def leg(s,t,i):return (s*(2.4-.35*i),30+t*(1.9-.28*i)-i*.25,20+i*2.76)
    for s in sides:
        for t in sides:
            rod(leg(s,t,0),leg(s,t,6),.23,shade,6,.53)
            for i in range(6):
                rod(leg(s,t,i),leg(t,-s,i+1),.094,steel,4)
                rod(leg(s,t,i),leg(t,-s,i),.1,ash,4)
        for i,w in ((2,8),(4,6.2),(6,3)):
            _,y,z=leg(0,0,i)
            if s==1:box(0,y,z,2*w,1.4,.28,mist,.35,pine)
            rod(leg(s,0,i-1),(s*w,y,z),.11,shade)
            rod((s*w,y,z),(0,28.5,39),.045,deck,3)
            post(s*w,y,z,.083,1.45,pale)
        rod((s*7,19,17),(0,28.5,39),.051,tar,3)
    post(0,28.5,36.56,.14,5.22,pale)
    with moving('Tricolore',(0,28.5,41.37),'z',31,3):
        def point(i,j):return (.24*sin(i*.84),28.5-i*.34,41.37-j*2.28-i*.047)
        for i in range(12):
            face=[point(i,0),point(i+1,0),point(i+1,1),point(i,1)]
            for s in sides:add(face[::s],('263f74',white,'cf4639')[i//4])

def gantry():
    y=-16
    for s in sides:
        x=s*8.97
        box(x,y,10.86,2.21,8,.86,shade,.19)
        for j in sides:
            for i in (-.54,.54):
                a=y+j*3+i
                rod((x-.99,a,11.24),(x+.99,a,11.24),.51,tar,10)
                rod((x-1.14,a,11.24),(x+1.14,a,11.24),.29,lemon,8)
            box(x,y+j*3,11.72,1.43,1.51,10.48,mist,.13,dy=-j*1.44,t=.8)
            rod((x,y+j*2.91,12),(x,y-j*1.73,21.3),.23,shade)
            rod((x,y+j*2.14,17),(s*5,y+j*1.56,22.3),.29,steel)
        box(x,y,19.3,1.91,4.54,.43,steel)
        for j in sides:post(x+s*.86,y+j*.37,11.72,.067,8,pale,4)
        for i in range(20):box(x+s*.86,y,11.94+i*.39,.12,.84,.09,mist)
        a=y+1.56*s
        box(0,a,22.2,20.8,1.31,1.56,steel)
        for z in (22.17,23.71):box(0,a,z,21,1.55,.14,pale)
        for j in range(17):
            u=-9.6+j*1.2
            box(u,a+s*.69,22.28,.16,.15,1.44,mist)
            add([(u+.14,a+s*.665,22.51),(u+.75,a+s*.665,22.51),
                 (u+1.13,a+s*.665,23.52),(u+.52,a+s*.665,23.52)][::-s],lemon)
        rail((-10,a+s*.68,23.85),(10,a+s*.68,23.85))
        box(x,y,23.85,2.41,4.52,.25,ash)
    box(-8.96,y,24.1,2.26,3.15,1,steel,.19)
    box(-8.96,y,25.1,2.26,3.15,1.13,glass,.19)
    box(-8.96,y,26.23,2.48,3.4,.19,pale,.21)
    for j in sides:
        for k in (-1,0,1):post(-8.96+j*1.12,y+k*1.32,25.1,.07,1.14,mist,4)
    x=-4.4
    with moving('Cross travel and sling',(x,y,24),'tx',8.8,12):
        box(x,y,23.85,3.66,3.7,.47,shade)
        box(x,y,24.32,2.43,2.65,1.33,lemon,.2)
        for j in sides:
            rod((x-1.47,y+j*.55,24.98),(x+1.47,y+j*.55,24.98),.47,deck,10)
            for k in sides:
                rod((x+j*1.28,y+k*.47,24.2),(x+j*.49,y+k*.27,18.2),.068,tar)
                rod((x+j*.52,y+k*.28,17.9),(x+j*1.21,y+k*1.83,15.41),.059,deck)
        box(x,y,17.64,1.54,.97,1.16,orange,.18)
        box(x,y,13.21,3.34,4.31,2.18,'ae8158',0,rope)
        for j in sides:
            box(x+j*1.21,y,13.05,.25,4.43,2.45,tar)
            for i in range(7):
                z=13.31+i*.29
                box(x+j*1.68,y,z,.08,4.22,.23,'c09869' if i%2 else 'b98f61')
            box(x+j*1.74,y,14,.06,.91,.69,white)
            for k in range(4):box(x+j*1.78,y,14.09+k*.14,.04,.53+.06*k,.05,ink)
            for k in sides:
                box(x+j*1.72,y+k*1.84,13.23,.16,.18,2.17,deck)
                box(x,y+j*2.17,14.23+k*.86,3.38,.12,.17,rope)

def lighter():
    y=-21
    with moving('Well cradle and landing craft',(0,y,7.12),'ty',10,12,2):
        box(0,y,7.64,3.52,13,.31,tar)
        box(0,y,7.95,5.22,15.46,.93,'536665',.46,pine,t=1.15)
        for s in sides:
            box(s*2.65,y,8.88,.66,17.21,1.48,'647b77')
            box(s*2.65,y,10.36,.76,17.32,.12,mist)
            box(s*3,y,9,.17,17.2,.23,tar)
            for j in range(10):
                box(s*2.27,y-8+j*1.74,8.88,.19,.19,1.43,steel)
                box(s*3,y-8+j*1.74,9.78,.12,.51,.29,rope)
            for j in range(4):
                rod((s*3.21,y-6+4*j,9.63),(s*3,y-6+4*j,10.46),.085,rope)
                rod((s*3,y-6+4*j,9.51),(s*3.34,y-6+4*j,9.51),.46,tar,10)
            stripe(s*1.5,y-8,8.91,s*1.5,y+3,.13,lemon)
            for j in range(6):box(s*2.69,y-8,8.91+j*.25,.68,.23,.23,lemon if j%2 else tar)
        box(0,y-8.39,8.84,4.7,.44,1.67,shade)
        for j in range(-5,6):box(j*.39,y-8.65,8.89,.15,.14,1.56,steel)
        box(0,y+5.91,8.88,4.7,5.41,1.62,steel,0,pine)
        box(1,y+5.91,10.5,2.32,3.49,.96,mist,.21)
        box(1,y+5.91,11.46,2.32,3.49,.77,glass,.21)
        box(1,y+5.91,12.23,2.56,3.69,.14,white,.22)
        for j in sides:
            for k in (-1,0,1):box(1+j*1.16,y+5.91+k*1.51,11.46,.11,.12,.77,pale)
        post(-1.45,y+6.4,10.5,.54,1.19,shade)
        post(-1.45,y+6.4,11.69,.58,.42,tar)
        for j in range(8):
            box(0,y-7+j*1.31,8.89,2.31,.17,.05,shade)

    # Each axle follows the same journey. Offset hub marks show reversal.
    for j in (-5,-2,2,5):
        with moving(f'Cradle axle {j}',(0,y+j,7.51),'ty',10,12,2,radius=.39):
            rod((-1.87,y+j,7.51),(1.87,y+j,7.51),.117,shade,8)
            for s in sides:
                rod((s*1.79,y+j,7.51),(s*2.45,y+j,7.51),.39,black,20)
                rod((s*2.45,y+j,7.51),(s*2.52,y+j,7.51),.22,lemon,10)
                rod((s*2.52,y+j+.13,7.51),(s*2.55,y+j+.13,7.51),.055,tar,6)

if __name__=='__main__':
    begin('ouragan',149)
    shell()
    flight()
    island()
    gantry()
    lighter()
    print('Static corners',len(base.v),flush=True)
    bake(base)
    # Preserve the contrast of painted identification over the offset shadow.
    for start,paint in lettering:base.colors[start:start+16]=paint
    finish((0,-16,16),smooth)
