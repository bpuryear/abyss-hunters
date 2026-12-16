"""NRP Cacine P1140, 1987 impression. Bow +Y. Imagined lookout watch."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import bake
from leygues import sheer_rail

fog='b0bec5'
sea='486265'
canvas='49556a'
night='162535'
sun='ff662c'
rope='cbb386'


def lettering(point):
    glyphs={'P':'00 08 38 47 45 34 04','1':'16 28 20/00 40',
            '4':'38 03 43/38 30','0':'10 01 07 18 38 47 41 30 10'}
    for j,ch in enumerate('P1140'):
        for stroke in glyphs[ch].split('/'):
            line=[V(((j-2)*6.6+int(x)-2,int(z)-4)) for x,z in stroke.split()]
            for a,b in zip(line,line[1:]):
                d=(b-a).normalized()*.59
                n=V((-d.y,d.x))
                add([point(*p) for p in (a-d-n,b+d-n,b+d+n,a-d+n)],night)


def hullform():
    previous=None
    for y,w,m,h in [(-22,2.45,1.93,2.2),(-21.2,2.94,2.38,2.2),(-18,3.42,3,2.2),
                    (-14,3.73,3.56,2.2),(-10,3.85,3.78,2.2),(-5,3.85,3.85,2.2),
                    (0,3.85,3.85,2.45),(5,3.85,3.78,2.78),(8,3.78,3.59,2.97),
                    (11,3.57,3.19,3.2),(13,3.34,2.88,3.4),(18.8,1.65,1.24,4.05),
                    (20.6,.84,.57,4.32),(22,.04,.02,4.54)]:
        a=max(0,-y/22)**7
        b=max(0,y/22)**5
        u=y-1.91*b+.46*a
        d=2.28-1.72*a-1.27*b
        edge=[(w,y,h),(w,y,h-.16),(m,u,.48),(.995*m,u,.28),
              (.98*m,u,-.22),(.9*m,u+.7*a,-.62*d),(.66*m,u+1.43*a,-.87*d),
              (.31*m,u+2*a,-d)]
        row=edge+[(-x,l,z) for x,l,z in edge[::-1]]
        if previous:
            cols=[pale,fog,shade,night,'aa5139',red,'763532']
            join(previous,row,[sea]+cols+['692e2c']+cols[::-1])
            for s in sides:
                x,l,z=previous[0]
                sheer_rail((s*x,l,z),(s*w,y,h),.88)
                rod((s*x,l,z-.12),(s*w,y,h-.12),.067,pale,4)
                def point(t,v,off=.032):
                    a=V(previous[1]).lerp(V(row[1]),t)
                    b=V(previous[2]).lerp(V(row[2]),t)
                    i,j,k=a.lerp(b,v)
                    return (s*(i+off),j,k)
                if y==18.8:
                    lettering(lambda i,k:point(.5+s*i*.028,.43-k*.043,.094))
                elif y==20.6:
                    for r,c,e in [(.29,shade,.05),(.22,night,.078)]:
                        add([point(.44+r*cos(t*tau/10),.4-r*.55*sin(t*tau/10),e)
                             for t in range(10)][::s],c)
                elif y<16:
                    t=random.uniform(.26,.63)
                    add([point(t+i*.08,j) for i,j in [(0,.06),(0,.115),(1,.115),(1,.06)]][::s],deck)
                    add([point(t+i*.04,j) for i,j in [(0,.115),(.35,random.uniform(.19,.46)),(1,.115)]][::s],'968f84')
        else:
            add(row[::-1],ash)
            rail((-w,y,h),(w,y,h))
        previous=row
    add(row,ash)


def life_ring(x,y,z):
    def p(i):
        return (x,y+.335*cos(i*pi/8),z+.335*sin(i*pi/8))
    for i in range(16):
        rod(p(i),p(i+1),.086,white if i%4==0 else sun,5)


def house():
    box(0,-3.85,2.2,5.24,18.6,2.9,fog,.38)
    box(0,-3.85,5.1,5.63,18.97,.17,pale,.45,sea)
    box(0,1.72,5.27,5.11,6.56,1.22,pale,.57)
    box(0,1.72,6.49,5.11,6.56,1.15,pale,.57)
    box(0,1.72,7.64,5.51,6.97,.18,white,.59,sea)
    # Canvas bridge screen. The forward roof corners are left clear.
    box(0,1.72,7.82,5.28,6.75,1,canvas,.53)
    box(0,1.72,8.82,5.36,6.84,.105,ash,.52,sea)
    for i in range(-2,3):
        x=i*.788
        box(x,5.02,6.68,.696,.08,.781,shade)
        box(x,5.07,6.744,.596,.036,.653,glass)
        box(x,5.094,7.233,.596,.013,.164,'537480')
        rod((x-.21,5.12,6.615),(x+.164,5.12,7.262),.024,night,4)
        box(x,5.467,4.17,.47,.096,.491,glass,.036)
    for s in sides:
        for y in [-11.88,-10.51,-7.41,-6.19,-3.06,-1.93,-.55,.71,1.96,3.27,4.5]:
            rod((s*2.6,y,4.45),(s*2.68,y,4.45),.195,steel,9)
            rod((s*2.68,y,4.45),(s*2.715,y,4.45),.143,ink,9)
        for y in [-8.97,-4.58]:
            box(s*2.655,y,2.44,.108,1,2.28,shade)
            box(s*2.72,y,2.52,.07,.84,2.1,pale)
            box(s*2.77,y,3.98,.04,.46,.42,glass)
            box(s*2.79,y+.17,3.47,.072,.28,.078,night)
        for y in [-.55,.63,1.81,2.99,4]:
            box(s*2.567,y,6.67,.094,.757,.8,steel)
            box(s*2.62,y,6.73,.04,.64,.68,glass)
            box(s*2.65,y,7.24,.025,.64,.17,'537480')
            post(s*2.664,y-.36,7.82,.024,1,steel,4)
        for z in (6.69,7.37):
            rod((s*2.546,4.49,z),(s*2.069,4.969,z),.04,steel,4)
        add([(s*x,y,z) for x,y,z in [(2.55,4.5,6.7),(2.08,4.97,6.7),
                                         (2.08,4.97,7.37),(2.55,4.5,7.37)]][::s],glass)
        rail((s*2.76,-12.88,5.27),(s*2.76,-1.59,5.27))
        life_ring(s*2.62,1.04,5.985)
        life_ring(s*2.81,-11.85,5.78)
        for j in range(7):
            box(s*2.69,-2.45,3.53+.098*j,.135,1.51,.05,shade)
        for y in (-8.9,-6.68):
            rod((s*1.91,y-.88,5.86),(s*1.91,y+.88,5.86),.44,white,10)
            for k in sides:
                box(s*1.91,y+k*.533,5.27,.93,.096,.26,steel)
                rod((s*1.91,y+k*.533,5.86),(s*1.91,y+k*.617,5.86),.46,shade,10)
    for x in (-1.44,-.82):
        rod((x,-14.28,2.22),(x,-13.24,6.06),.048,pale)
    for i in range(10):
        box(-1.13,-14.214+i*.084,2.42+i*.301,.69,.18,.069,ash)
    box(0,-3.62,5.27,2.75,2.85,2.39,ash,.58,dy=-.49,t=.75)
    box(0,-4.11,7.66,2.07,2.14,.63,night,.43,dy=-.125,t=.91)
    for s in sides:
        post(s*.48,-4.21,8.29,.32,.14,black,10)
        for j in range(4):
            box(s*(1.26-.033*j),-4,6.31+.203*j,.123,1.13,.106,deck)


def mast():
    post(0,.58,8.925,.216,5.28,shade,8,.58)
    for s in sides:
        rod((s*.84,-.93,8.925),(0,.58,13.92),.079,steel)
        for z,w in [(10.45,2.28),(11.48,1.89),(13.88,1.67),(16.24,1.21)]:
            rod((0,.58,z),(s*w,.58,z),.064,ash)
            rod((0,.58,z-.55),(s*w*.75,.58,z),.036,shade,4)
            post(s*w,.58,z,.037,.56,pale,5)
            oval(s*w,.58,z+.58,.091,.091,.128,white,6)
        rod((s*2.28,.58,10.45),(s*2.61,-3.32,5.33),.018,rope,3)
        rod((s*2.48,-6.24,5.28),(s*2.52,-8.61,13.43),.047,shade,4,.26)
    for s in sides:
        rod((s*.32,-.18,8.925),(s*.32,.27,12.88),.034,pale)
        rod((s*.32,.27,12.88),(0,.58,12.88),.034,steel)
    for i in range(10):
        box(0,-.143+.044*i,9.2+.39*i,.68,.066,.061,pale)
    post(0,.58,14.2,.084,5.39,shade,6,.62)
    post(0,.58,19.59,.129,.18,white)
    box(0,1.23,13.85,1.45,2.03,.126,shade,.26)
    post(0,1.86,13.976,.237,.42,white)
    with moving('White sweep',(0,1.86,14.35),'z',360,4):
        post(0,1.86,14.33,.183,.36,steel)
        box(0,1.86,14.66,2.27,.23,.178,white,.09)


def deckwork():
    for s in sides:
        for x,y,z in [(2.22,-19,2.2),(2.97,-14.9,2.2),(1.51,16.55,3.82)]:
            box(s*x,y,z-.096,.56,1.09,.203,steel,.076)
            for k in sides:
                post(s*x,y+.27*k,z+.107,.119,.37,night,6)
                post(s*x,y+.27*k,z+.477,.165,.063,shade,6)
        for i in range(3):
            circle(s*1.72,-20.14,2.213,.163+.058*i,.05,rope)
    # Low tarpaulin covers and a stern launch in its chocks.
    box(0,9.36,2.88,2.34,3.36,.75,steel,.32)
    box(0,9.36,3.63,2.5,3.47,.59,canvas,.45,t=.78)
    for y in (8.42,10.3):
        box(0,y,4.22,1.97,.055,.024,rope)
        for s in sides:
            rod((s*1.27,y,3.63),(s*.98,y,4.23),.034,rope)
    post(0,18.94,3.98,.45,.38,steel,10)
    post(0,18.94,4.36,.33,.36,night,10)
    post(0,18.94,4.72,.411,.071,pale,10)
    post(0,21.68,4.45,.046,1.69,ash)
    for y in (-18.96,-16.29):
        box(0,y,2.2,2.54,.21,.4,rust)
    box(0,-17.6,2.51,1.44,3.94,.62,pale,.54,t=1.38)
    box(0,-17.6,3.13,2.04,5.54,.16,black,.77)
    box(0,-17.6,3.29,1.88,5.45,.29,'a66842',.72,t=.84)
    for y in (-18.96,-16.29):
        rod((-.79,y,3.61),(.79,y,3.61),.041,rope)
        for s in sides:
            rod((s*1.22,y,2.56),(s*.79,y,3.61),.041,rope)


def ensign():
    post(0,-21.23,2.2,.048,3.51,pale,6)
    with moving('Portuguese colours',(0,-21.23,5),'z',-21,3):
        def flag(t,v,e=0):
            return (.54*t+.084*sin(t*9)+e,-21.23-1.86*t,4.34+1.26*v-.32*t)
        for i in range(10):
            for s in sides:
                add([flag((i+t)/10,v) for t,v in [(0,0),(1,0),(1,1),(0,1)]][::s],
                    '00653b' if i<4 else 'd82135')
        # Armillary disk and the white field of the shield in miniature.
        for s in sides:
            for r,c,e in [(.308,'ffca27',.049),(.209,'cc1834',.069),(.146,white,.086),(.066,glass,.097)]:
                add([flag(.4+r*cos(i*pi/6)/1.86,.5+r*sin(i*pi/6)/1.26,s*e)
                     for i in range(12)][::-s],c)


def watch():
    def p(x,y,z):
        return (2.57+x,11.57+y,3.244+z)
    # Lay both contact marks along the rising sheer.
    for s in sides:
        patch=[]
        for i in range(16):
            y=s*.2+.113*sin(i*pi/8)
            patch.append(p(.05+.22*cos(i*pi/8),y,.02+.1*y))
        add(patch,'2f484d')
    for s in sides:
        box(*p(.057,s*.2,-.046),.34,.155,.179,night,.04)
        rod(p(0,s*.2,.104),p(.051,s*.162,.506),.088,night,7,1.18)
        rod(p(.051,s*.162,.49),p(0,s*.101,.896),.111,'2a405c',7,1.12)
    post(*p(0,0,.798),.211,.178,night)
    with moving('Lookout scans the horizon',p(0,0,.92),'z',89,6):
        def q(x,y,z):
            return p(.72*x+.694*y,-.694*x+.72*y,z)
        post(*q(0,0,.925),.19,.426,sun,8,1.31)
        post(*q(0,0,1.17),.228,.053,white)
        post(*q(0,0,1.335),.257,.096,gold,8,.67)
        oval(*q(.029,0,1.564),.138,.134,.187,'b57e5c',8)
        post(*q(.028,0,1.649),.151,.099,white,9,.78)
        rod(q(.106,0,1.655),q(.214,0,1.652),.052,night)
        for s in sides:
            elbow=q(.196,s*.29,1.078)
            rod(q(0,s*.186,1.335),elbow,.101,'354d66',7,.88)
            rod(elbow,q(.277,s*.163,1.498),.084,'354d66',7,.82)
            rod(q(.261,s*.183,1.412),q(.27,s*.173,1.466),.078,white,7)
            oval(*q(.277,s*.145,1.533),.079,.055,.081,'b57e5c',6)
            rod(q(.15,s*.075,1.578),q(.418,s*.081,1.578),.053,night,8,1.41)
            rod(q(.418,s*.081,1.578),q(.423,s*.081,1.578),.056,'468796',8)
        rod(q(.25,-.073,1.578),q(.25,.073,1.578),.043,black)


begin('cacine',44)
hullform()
house()
mast()
deckwork()
ensign()
watch()
bake(base,1.55)
finish((2.57,11.57,4.45))
