"""Nanuchka, 1987 impression. An imagined stores drill under a small davit."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from leygues import sheer_rail
from deck_paint import bake, soft_patch

plating='93a7b7'
brick='a4533d'
canvas='52677b'
seal='21293b'
signal='ff5623'
aqua='41778a'
ochre='e7aa43'
rope='ceb68b'


def hullform():
    last=None
    for y,w,b,h in [(-29.65,3.88,3.28,2.8),(-27,4.51,4.02,2.8),
                    (-23,4.98,4.64,2.8),(-18,5.47,5.19,2.8),
                    (-13,5.78,5.51,2.8),(-7,5.9,5.69,2.8),
                    (0,5.9,5.68,3.04),(7,5.86,5.49,3.32),
                    (11,5.65,5.07,3.48),(16,5.1,4.29,3.7),
                    (20,4.16,3.21,3.94),(24,2.96,2.02,4.32),
                    (27,1.61,.98,4.72),(29.65,.041,.031,5.24)]:
        a=max(-y/29.65,0)**8
        f=max(y/29.65,0)**5
        u=y-3.22*f+.27*a
        d=2.66-1.64*a-1.73*f
        row=[(w,y,h),(w,y,h-.19),(b,u,.58),(b*.995,u,.39),
             (b*.968,u,-.29),(.89*b,u+.52*a-.23*f,-d*.63),
             (.61*b,u+1.18*a-.64*f,-d*.91),(.24*b,u+1.68*a-.92*f,-d)]
        row+=[(-x,j,z) for x,j,z in row[::-1]]
        if last:
            cols=[pale,plating,white,seal,'a74132',red,'7c352b']
            join(last,row,[brick]+cols+['632c27']+cols[::-1])
            for s in sides:
                x,j,z=last[0]
                sheer_rail((s*x,j,z),(s*w,y,h),.87)
                rod((s*x,j,z-.17),(s*w,y,h-.17),.069,shade,4)
                def p(t,v,o=.038):
                    x,j,z=V(last[1]).lerp(V(row[1]),t).lerp(V(last[2]).lerp(V(row[2]),t),v)
                    return (s*(x+o),j,z)
                if y==27:
                    for r,c,o in [(.23,shade,.055),(.17,ink,.09)]:
                        add([p(.46+r*cos(i*pi/6),.4-.65*r*sin(i*pi/6),o) for i in range(12)][::s],c)
                elif y<24:
                    for t in (.18,.69):
                        add([p(t+i*.06,j) for i,j in [(0,.06),(0,.12),(1,.12),(1,.06)]][::s],deck)
                        add([p(t+i*.042,j) for i,j in [(0,.12),(.46,random.uniform(.19,.41)),(1,.12)]][::s],'907f76')
        else:
            add(row[::-1],steel)
            rail((-w,y,h),(w,y,h))
        last=row
    add(row,ash)


def ringbuoy(x,y,z):
    def p(i):
        return (x,y+.34*cos(i*pi/6),z+.34*sin(i*pi/6))
    for i in range(12):
        rod(p(i),p(i+1),.092,white if i%3==0 else signal,5)


def housework():
    for y,z,w,l,h in [(-4,2.77,7.42,30,3.05),(-1.72,5.82,5.33,22.4,2.49)]:
        box(0,y,z,w,l,h-.18,plating,.79)
        box(0,y,z+h-.18,w+.45,l+.46,.18,pale,.82,brick)
    for s in sides:
        for y in [-16.61,-13.77,9.01]:
            box(s*3.731,y,3.48,.119,1.04,2.02,shade)
            box(s*3.82,y,3.57,.074,.9,1.84,pale)
            box(s*3.87,y,4.88,.06,.37,.34,glass)
            box(s*3.9,y-.2,4.31,.082,.27,.071,seal)
        ringbuoy(s*3.82,-15.28,4.42)
        for y in [-11.13,-9.65,-7.22,-5.84,-4.46,2.13,3.52,4.91,6.31,7.7]:
            rod((s*2.64,y,7.38),(s*2.77,y,7.38),.207,pale,8)
            rod((s*2.77,y,7.38),(s*2.81,y,7.38),.157,glass,8)
        for y in [-1.3,-11.22]:
            x=2.69 if y==-1.3 else 3.74
            z=6.34 if x<3 else 3.78
            box(s*x,y,z,.12,3.74,1.37,deck)
            for i in range(6):
                box(s*(x+.09),y,z+.08+.224*i,.175,3.78,.088,steel)
        # Large tied canvas masses along either side of the house.
        x=4.23*s
        box(x,-2.27,2.8,2.11,11.88,1.38,shade,.31,dy=.3)
        box(x,-1.97,4.18,2.58,12.43,2.51,canvas,.61,t=.83)
        for y in [-6.67,-3.58,-.36,2.73]:
            k=-1.97+(y+1.97)*.83
            for j in sides:
                rod((x+1.29*j,y,4.18),(x+1.08*j,k,6.7),.054,ash,4)
            box(x,k,6.69,2.16,.093,.043,ash)
        rail((s*3.86,-18,5.82),(s*3.86,-8.76,5.82))
        ringbuoy(s*3.9,-17.28,6.33)
        # Ladder against the aft bulkhead.
        for i in sides:
            rod((s*2.19+i*.31,-20.32,2.8),(s*2.19+i*.31,-19.1,6.56),.048,pale)
        for i in range(10):
            box(s*2.19,-20.25+.098*i,3+i*.3,.69,.16,.076,steel)
    # Faceted pilothouse and bridge wings.
    box(0,5.82,8.31,6.66,6.94,1.21,ash,.98)
    box(0,5.82,9.52,6.72,7,1.04,glass,1,dy=.23)
    box(0,6,10.56,7.29,7.61,.23,pale,1.09,ash)
    for j in range(-3,4):
        x=j*.755
        rod((x,9.33,9.51),(x,9.56,10.56),.069,pale,4)
        if j<3:
            box(x+.378,9.506,10.29,.67,.084,.2,aqua,dy=.044)
    for j in range(-3,4):
        box(.785*j,11.024,4.72,.48,.092,.5,glass)
    for s in sides:
        for i in range(6):
            box(s*3.37,3.32+i,9.52,.13,.117,1.04,pale,dy=.23)
        for y in (4.5,5.84,7.18):
            box(s*3.368,y,9.14,.12,.86,.17,white)
        box(s*3.65,5.95,8.21,2.63,4.86,.21,pale,.33,brick)
        box(s*4.89,5.94,8.42,.14,4.25,1.02,plating)
        box(s*4.08,8.14,8.42,1.67,.19,1.02,plating)
        rail((s*3.4,3.69,8.42),(s*4.82,3.69,8.42))
        for y in (4,7.73):
            rod((s*2.59,y,6.81),(s*4.71,y,8.22),.11,steel,4)
        post(s*4.62,8.12,9.44,.183,.23,signal if s<0 else '27cb96')
        ringbuoy(s*5,6.16,8.96)
    for y in [-16.56,11.88]:
        post(0,y,5.82 if y<0 else 3.44,1.64,.58,steel,12)
        post(0,y,6.4 if y<0 else 4.02,1.64,1.34,canvas,12,.74)
    box(0,16,3.53,4.56,4.71,.37,ash,.46,brick)


def skyline():
    box(0,-5.88,8.31,4.76,5.26,4.47,pale,.72,dy=-.84,t=.79)
    box(0,-6.72,12.78,3.82,4.23,.87,black,.58,dy=-.18)
    for s in sides:
        post(s*.85,-6.9,13.65,.692,.24,ink,10)
        for i in range(5):
            box(s*(2.25-i*.036),-6.07,9.51+.26*i,.24,2.48,.131,shade)
        for y in [-11.39,-9.56]:
            rod((s*1.79,y-.74,8.92),(s*1.79,y+.74,8.92),.433,white,10)
            for j in sides:
                box(s*1.79,y+j*.48,8.31,.91,.107,.29,deck)
                rod((s*1.79,y+j*.48,8.92),(s*1.79,y+j*.56,8.92),.454,steel,10)
        rod((s*2.29,-12,8.31),(s*2.47,-14.32,15.3),.067,deck,5,.39)
    # Pale, round-shouldered canopy and open, dark lattice behind it.
    post(0,4.84,10.79,2.45,.27,steel,18)
    post(0,4.84,11.06,2.16,2.16,pale,18)
    loft([[(r*cos(i*pi/9),4.84+r*sin(i*pi/9),z) for i in range(18)]
          for z,r in [(13.22,2.16),(14,2.02),(14.69,1.59),(15.16,.93),(15.34,.33)]],pale)
    post(0,4.84,13.12,2.182,.084,ash,18)
    for i in range(14):
        post(2.32*cos(i*pi/7),4.84+2.32*sin(i*pi/7),11.06,.069,.22,deck,5)
    def leg(i,j,z):
        w=2.17-.142*(z-8.31)
        return (i*w,-.54+j*w,z)
    levels=[8.31,11.2,14.05,16.79,19.18,20.56]
    for z in (11.2,14.05,16.79):
        w=leg(1,1,z)[0]*2+.84
        box(0,-.54,z-.18,w,w,.18,shade,.31,deck)
    for s in sides:
        for k in sides:
            rod(leg(s,k,8.31),leg(s,k,20.56),.152,deck,6,.48)
            for z,h in zip(levels,levels[1:]):
                rod(leg(s,k,z),leg(-s,k,h),.057,deck,4)
                rod(leg(s,k,z),leg(s,-k,h),.057,deck,4)
        post(s*3.76,-.54,14.48,.23,.66,shade)
        oval(s*3.76,-.54,15.55,.63,.63,.74,ash,10)
        for z,w in [(14.48,4.38),(19.18,3.21),(20.56,2.09),(22.14,1.74)]:
            rod((0,-.54,z),(s*w,-.54,z),.087,steel)
            rod((0,-.54,z-.92),(s*w*.87,-.54,z),.054,shade,4)
            post(s*w,-.54,z,.054,.63,ash)
            post(s*w,-.54,z+.63,.123,.18,white)
        rod((s*4.38,-.54,14.48),(s*2.32,-11.8,8.34),.022,rope,3)
        rod((s*3.21,-.54,19.18),(s*4.38,-.54,14.48),.021,rope,3)
        rod((s*1.22,-.54,18.98),(0,-.54,18.98),.094,deck)
    post(0,-.54,16.79,.227,7.46,shade,8,.31)
    post(0,-.54,24.25,.109,.21,white)
    for s in sides:
        for x,y,z in [(3.29,-20.87,2.8),(2.74,-27.99,2.8),(2.57,20,3.94),(1.57,24,4.32)]:
            box(s*x,y,z-.117,.69,1.18,.24,steel,.082)
            for k in sides:
                post(s*x,y+k*.294,z+.123,.132,.36,seal)
                post(s*x,y+k*.294,z+.483,.176,.07,shade)
        for i in range(4):
            circle(s*1.62,-27.73,2.812,.22+i*.058,.048,rope)
    post(0,22.5,4.02,.62,.39,shade,10)
    post(0,22.5,4.41,.4,.46,seal,10)
    post(0,22.5,4.87,.48,.11,pale,10)
    post(0,29.03,5.01,.054,2.28,steel)
    post(0,-27.33,2.8,.063,4.44,pale)
    # White and blue stern colours.
    def flag(t,v,e=0):
        return (.68*t+.082*sin(10*t)+e,-27.33-2.41*t,5.56+1.5*v-.38*t)
    for s in sides:
        for i in range(12):
            for a,b,c in [(0,.22,'1271ad'),(.22,1,white)]:
                add([flag((i+j)/12,v) for j,v in [(0,a),(1,a),(1,b),(0,b)]][::-s],c)
        center=flag(.24,.62,s*.061)
        for j in range(5):
            def pt(k):
                a=k*pi/5
                r=.468 if k%2==0 else .199
                return flag(.24+r*sin(a)/2.41,.62+r*cos(a)/1.5,s*.061)
            add([center,pt(2*j-1),pt(2*j),pt(2*j+1)][::s],'c12431')


def stores():
    y=-23.8
    box(.86,y,2.8,.87,.87,.22,steel,.12)
    post(.86,y,3.02,.22,3.82,shade,8,.78)
    box(1.76,y,6.69,2.33,.34,.29,ochre,.08)
    rod((.86,y,5.42),(2.11,y,6.72),.093,steel)
    post(2.55,y,5.5,.113,1.19,shade)
    post(2.55,y,5.45,.147,.14,ochre)
    with moving('Lifting fresh stores',(2.55,y,3.22),'tz',1.08,6):
        post(2.55,y,4.36,.042,1.23,seal)
        oval(2.55,y,4.36,.11,.11,.14,ochre,7)
        box(2.55,y,2.94,.93,1.05,.64,signal,.061)
        box(2.55,y,3.58,.98,1.09,.083,ochre,.057)
        for s in sides:
            box(2.55,y+.34*s,2.91,.967,.074,.77,seal)
            for j in sides:
                rod((2.55+j*.463,y+.34*s,3.68),(2.55,y,4.37),.029,rope,4)
            box(2.55+.473*s,y,3.18,.032,.38,.24,white)
            for i in range(3):
                box(2.55+.496*s,y,3.22+i*.061,.024,.23,.019,ink)
    for s in sides:
        def p(x,j,z):
            return (2.55+x,y+s*(1.52-j),2.8+z)
        coat='244779' if s==1 else '167776'
        skin='ba7754' if s==1 else 'e2a376'
        for k in sides:
            soft_patch(base,*p(k*.18,0,.01),.157,.24,'532f2b',brick)
            box(*p(k*.18,.05,-.018),.169,.353,.167,seal,.042)
            rod(p(k*.18,0,.129),p(k*.153,.054,.52),.094,seal,7,1.14)
            rod(p(k*.153,.054,.48),p(k*.111,0,.89),.116,coat,7,1.12)
        post(*p(0,0,.81),.218,.58,coat,8,1.18)
        post(*p(0,0,.94),.239,.42,signal,8,1.13)
        post(*p(0,0,1.117),.263,.069,white)
        post(*p(0,0,1.36),.265,.076,ochre,8,.57)
        oval(*p(0,.036,1.581),.14,.149,.19,skin,8)
        post(*p(0,.031,1.663),.164,.116,white,9,.8)
        rod(p(0,.144,1.68),p(0,.239,1.653),.065,seal)
        rod(p(-.204,0,1.33),p(-.33,.024,1),.101,coat,7)
        rod(p(-.33,.024,1),p(-.27,.29,1.16),.083,coat,7)
        oval(*p(-.27,.29,1.16),.081,.086,.092,ochre,6)
        with moving('Raise' if s==1 else 'Guide',p(.22,0,1.317),'x',-s*(68 if s==1 else 44),3 if s==1 else 4):
            rod(p(.2,0,1.317),p(.337,.257,1.12),.112,coat,7,.87)
            rod(p(.337,.257,1.12),p(.351,.531,1.28),.094,coat,7,.89)
            rod(p(.351,.48,1.25),p(.351,.539,1.284),.092,white,7)
            oval(*p(.351,.59,1.324),.067,.087,.123,ochre,7)
            oval(*p(.307,.562,1.37),.047,.043,.06,ochre,5)


begin('nanuchka',59.3)
hullform()
housework()
skyline()
stores()
bake(base,1.84)
finish((2.55,-23.8,4.2))
