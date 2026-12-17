"""Unnumbered Project 205 impression. Imagined stern line-handling vignette."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import bake, soft_patch
from leygues import sheer_rail

oxide='96543e'
mist='98a7ad'
ash='849398'
steel='727f87'
canvas='576875'
night='1a2c40'
rope='d4b68a'
amber='ffae24'
scarlet='fe5625'


def hullform():
    last=None
    for y,w,m,h in [(-19.3,3.15,2.89,1.9),(-17,3.45,3.21,1.9),
                    (-14,3.61,3.43,1.9),(-10,3.74,3.6,1.9),(-5,3.82,3.72,1.9),
                    (0,3.82,3.75,1.9),(5,3.82,3.59,2.17),(8,3.69,3.31,2.34),
                    (11,3.39,2.79,2.57),(14,2.67,1.89,2.91),(16,1.92,1.18,3.22),
                    (18,.88,.44,3.59),(19.3,.031,.019,3.89)]:
        u=max(y/19.3,0)**4
        v=max(-y/19.3,0)**6
        l=y-2.35*u+.19*v
        d=1.69-.79*u-.68*v
        half=[(w,y,h),(w,y,h-.15),(m,l,.47),(m-.007,l,.29),
              (.986*m,l,-.19),(.87*m,l+.18*v,-.55*d),(.61*m,l+.42*v,-.77*d),
              (.16*m,l+.75*v,-d)]
        row=half+[(-x,j,z) for x,j,z in half[::-1]]
        if last:
            colors=[pale,'717e86',white,black,'ac4a37',red,'6f302e']
            join(last,row,[oxide]+colors+['5c2a23']+colors[::-1])
            for s in sides:
                x,j,z=last[0]
                sheer_rail((s*x,j,z),(s*w,y,h),.46 if y<=-14 else .78)
                rod((s*x,j,z-.18),(s*w,y,h-.18),.067,shade,4)
                def paint(points,c,e=.027):
                    def pt(t,b):
                        a=V(last[1]).lerp(V(last[2]),b)
                        i,j,k=a.lerp(V(row[1]).lerp(V(row[2]),b),t)
                        return s*(i+e),j,k
                    add([pt(t,b) for t,b in points][::s],c)
                if y==18:
                    for r,c,e in [(.215,steel,.059),(.147,ink,.077)]:
                        paint([(.52+r*cos(i*pi/6),.35-.76*r*sin(i*pi/6)) for i in range(12)],c,e)
                elif y<14:
                    for t in (.18,.61):
                        paint([(t,.075),(t,.147),(t+.069,.147),(t+.069,.075)],deck)
                        paint([(t,.15),(t+.012,random.uniform(.26,.56)),(t+.04,.15)],'897e75')
        else:
            add(row[::-1],steel)
            rail((-w,y,h),(w,y,h),.52)
        last=row
    add(row,steel)


def bridge():
    box(0,3.55,1.9,5.23,7.8,1.78,ash,.83,deck,-.24,.94)
    box(0,3.31,3.68,5.22,7.65,.16,mist,.87,deck)
    box(0,3.4,3.84,4.88,6.32,1.02,mist,1.02)
    box(0,3.4,4.86,4.91,6.35,.89,glass,1.04,dy=.22)
    box(0,3.62,5.75,5.3,6.71,.17,white,1.07,deck)
    box(0,3.46,5.92,4.72,6,.24,steel,.98,oxide)
    for i in range(-2,3):
        x=.565*i
        box(x,6.59,5.49,.49,.33,.24,'507889',dy=.067)
        box(x,7.24,2.81,.389,.205,.415,ink)
    for s in sides:
        for x in (.2825,.8475,1.4125):
            rod((s*x,6.575,4.86),(s*x,6.795,5.75),.065,pale,5)
        for i in range(6):
            y=1.265+.854*i
            rod((s*2.46,y,4.86),(s*2.46,y+.22,5.75),.066,pale,5)
            if i<5:
                box(s*2.465,y+.584,5.49,.037,.74,.222,'507889',dy=.055)
        rod((s*1.934,6.055,4.86),(s*1.934,6.275,5.75),.059,mist)
        for y in (.73,1.67,4.12,5.05,5.98):
            rod((s*2.45,y,3.16),(s*2.585,y,3.16),.205,shade,10)
            rod((s*2.585,y,3.16),(s*2.61,y,3.16),.157,ink,10)
        box(s*2.558,2.88,2.08,.133,.92,1.55,shade)
        box(s*2.635,2.88,2.14,.067,.8,1.43,pale)
        box(s*2.68,2.88,3.03,.045,.42,.39,glass)
        box(s*2.71,3.07,2.77,.078,.24,.063,black)
        box(s*2.536,4.88,4.17,.37,1.21,.13,shade)
        post(s*2.53,4.88,4.3,.153,.26,scarlet if s<0 else '43bb85')
        def buoy(i):
            return s*2.55,2.3+.319*cos(i*pi/8),4.36+.319*sin(i*pi/8)
        for i in range(16):
            rod(buoy(i),buoy(i+1),.078,scarlet if i%4 else white,5)


def skyline():
    # Open lattice and a small turning sweep on its own pedestal.
    def foot(s,t,f):
        return s*(.56-.36*f),1.85+t*(.51-.31*f)-.84*f,6.16+4.73*f
    for s in sides:
        for t in sides:
            rod(foot(s,t,0),foot(s,t,1),.085,shade,6,.7)
            for i in range(4):
                rod(foot(s,t,i/4),foot(t,-s,(i+1)/4),.042,steel,4)
                rod(foot(s,t,i/4),foot(t,-s,i/4),.038,ash,4)
        rod((s*2.32,1.38,8.64),(0,1.38,8.64),.071,ash)
        rod((s*1.96,1.38,8.64),(0,1.38,7.83),.047,steel)
        post(s*2.28,1.38,8.64,.036,1.36,mist,4)
        rod((s*2.28,1.38,8.64),(s*2.21,2.18,6.16),.016,rope,3)
        rod((s*2.22,.85,5.91),(s*2.29,-1.74,11.72),.054,shade,5,.35)
    box(0,1,10.83,1.64,1.48,.17,steel,.31)
    post(0,1,11,.278,.62,shade)
    with moving('Masthead sweep',(0,1,11.59),'z',360,4):
        post(0,1,11.48,.174,.41,pale)
        box(0,1,11.87,2.6,.415,.32,white,.13)
        box(0,.78,11.91,2.12,.052,.195,shade)
    post(0,2.58,6.16,.079,7.38,deck,6,.39)
    for z in (12.61,13.27):
        rod((-.43,2.58,z),(.43,2.58,z),.031,black,4)
    for x in (-.21,.21):
        rod((x,1.26,6.16),(x,.624,10.87),.029,pale,4)
    for i in range(13):
        box(0,1.224-i*.046,6.41+i*.339,.47,.061,.05,ash)
    post(0,4.35,6.16,.71,.3,shade,12)
    oval(0,4.35,6.76,.68,.68,.61,white,12)


def fittings():
    box(0,-6.56,1.9,2.28,12.71,1.44,steel,.34)
    box(0,-6.56,3.34,2.43,12.86,.13,ash,.31,oxide)
    for y in (-3.3,-9.5):
        box(0,y,3.47,1.5,2.07,.54,ash,.19)
        for j in range(6):
            box(0,y-.76+.303*j,4.01,1.29,.156,.058,deck)
    for s in sides:
        # Lashed canvas over the side volumes.
        for y in (-3.62,-10.05):
            x=s*2.29
            box(x,y,1.9,1.92,5.39,.44,shade,.18)
            box(x,y,2.34,2.16,6.09,1.81,canvas,.34,t=.91)
            box(x,y,4.15,1.97,5.55,.34,'748890',.32,t=.72)
            for k in sides:
                box(x,y+1.42*k,4.49,1.46,.08,.032,rope)
                for a in sides:
                    rod((x+a*.71,y+k*1.42,4.51),(x+a*1.025,y+k*1.42,4.15),.04,rope,4)
                    rod((x+a*1.025,y+k*1.42,4.15),(x+a*1.132,y+k*1.42,2.34),.04,rope,4)
        for x,y,z in [(2.65,-18.16,1.9),(3.21,7.87,2.34),(1.62,15.26,3.11)]:
            box(s*x,y,z-.103,.44,.92,.207,shade,.054)
            for k in sides:
                post(s*x,y+.22*k,z+.104,.102,.323,black,6)
                post(s*x,y+.22*k,z+.427,.139,.065,ash,6)
    for s in sides:
        # White raft packs in deck cradles.
        x=s*.62
        rod((x,-7.27,3.95),(x,-5.57,3.95),.356,white,12)
        for y in (-6.94,-5.9):
            rod((x,y-.052,3.95),(x,y+.052,3.95),.38,shade,12)
            box(x,y,3.47,.81,.123,.285,steel)
        for x in (.51,1.08):
            post(s*x,8.06,2.28,.115,.81,steel)
            post(s*x,8.06,3.09,.172,.099,pale)
        rod((s*.28,16.46,3.36),(s*.72,13.15,2.86),.067,black,6)
        post(s*.72,13.15,2.75,.238,.168,shade)
        post(s*.72,13.15,2.918,.158,.034,ink)
        for i in range(6):
            box(s*.76,-.247,2.24+i*.163,1.21,.143,.09,shade)
    for y,z in [(10.65,2.39),(-14.7,1.9)]:
        post(0,y,z,1.46,.43,ash,12)
        box(0,y,z+.43,2.59,2.79,1.32,steel,.65,canvas,t=.66)
    post(0,16.44,3.21,.46,.36,ash)
    post(0,16.44,3.57,.29,.38,black)
    post(0,16.44,3.95,.38,.086,pale)
    post(0,18.86,3.76,.045,1.71,pale)
    for i in range(4):
        circle(-1.85,-17.28,1.916,.17+.07*i,.061,rope)
    box(0,-17.83,1.9,1.5,1.89,.22,shade,.21,ash)
    for x in sides:
        box(.39*x,-17.83,2.12,.69,1.64,.072,pale,.085)


def crank():
    # A line reel with the crank outboard. Its throw follows the bent elbow.
    for x in (1.47,2.26):
        box(x,-16.85,1.9,.18,.97,.89,steel,.061,t=.69)
        rod((x-.051,-16.85,2.77),(x+.051,-16.85,2.77),.396,shade,12)
    for x in (1.42,2.31):
        for r,c in ((.295,steel),(.148,black),(.093,amber)):
            rod((x,-16.85,2.77),(x+copysign(.04,x-1.8),-16.85,2.77),r,c,12)
            x+=copysign(.034,x-1.8)
    for i in range(8):
        x=1.51+.088*i
        rod((x,-16.85,2.77),(x+.085,-16.85,2.77),.333,rope,12)
    box(2.26,-16.43,2.68,.165,1.12,.391,shade,.071)
    rod((2.26,-16,2.95),(2.46,-16,2.95),.108,black,10)
    soft_patch(base,1.83,-15.73,1.914,.5,.52,'512e26',oxide)
    blue='30476a'
    for s in sides:
        x,y=1.83+s*.166,-15.7+s*.147
        box(x,y-.049,1.9,.167,.349,.168,ink,.053)
        knee=(x,y-.105,2.385)
        rod((x,y,2.01),knee,.084,night,8,1.2)
        rod(knee,(1.83+s*.1,-15.69,2.78),.11,blue,8,1.19)
    post(1.83,-15.69,2.67,.214,.206,night)
    rod((1.83,-15.69,2.84),(1.83,-15.793,3.29),.192,scarlet,9,1.31)
    post(1.83,-15.76,3.109,.24,.069,white,9)
    post(1.83,-15.8,3.273,.243,.091,amber,9,.61)
    oval(1.83,-15.857,3.486,.139,.145,.185,'c68761',8)
    post(1.83,-15.856,3.54,.164,.115,night,10,.86)
    post(1.83,-15.856,3.585,.165,.035,white,10)
    box(1.83,-16.015,3.533,.235,.18,.042,ink,.044)
    rod((1.64,-15.79,3.21),(1.56,-15.985,2.96),.102,blue,7,.87)
    rod((1.56,-15.985,2.96),(1.57,-16.357,2.876),.091,blue,7,.81)
    oval(1.57,-16.383,2.862,.078,.115,.084,amber,7)
    post(1.57,-16.383,1.9,.044,.968,ash,6)
    rod((1.57,-16.33,2.862),(1.57,-16.85,2.862),.036,pale,6)
    elbow=(2.123,-16,2.95)
    rod((2.01,-15.79,3.21),elbow,.107,blue,8,.87)
    with moving('Haul on the reel crank',elbow,'x',-89,2):
        def rim(i):
            return 2.428,-16-.354*cos(i*pi/10),2.95-.354*sin(i*pi/10)
        for i in range(20):
            rod(rim(i),rim(i+1),.038,amber,6)
            if i%5==0:
                rod((2.428,-16,2.95),rim(i),.033,scarlet,5)
        rod((2.39,-16,2.95),(2.501,-16,2.95),.089,pale,8)
        rod(rim(2),(2.045,*rim(2)[1:]),.046,night,7)
        glove=(2.123,*rim(2)[1:])
        rod(elbow,glove,.092,blue,8,.77)
        rod(V(elbow).lerp(V(glove),.59),V(elbow).lerp(V(glove),.74),.09,white,8)
        oval(*glove,.102,.086,.092,amber,8)


begin('osa',38.6)
hullform()
bridge()
skyline()
fittings()
crank()
bake(base,1.44)
finish((2.03,-16,3.1))
