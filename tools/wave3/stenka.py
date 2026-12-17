"""Project 205P, late Soviet border patrol. Imagined rescue drill."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import bake
from leygues import sheer_rail

grey='9baeb2'
floor='885144'
canvas='576662'
sun='ff6921'
navy='20344e'
rope='d2b685'


def hullform():
    last=None
    for y,w,m,h in [
        (-19.85,2.92,2.79,1.76),(-17,3.25,3.11,1.76),(-13,3.55,3.42,1.76),
        (-9,3.74,3.62,1.76),(-5,3.82,3.71,1.76),(0,3.82,3.74,1.84),
        (4,3.8,3.69,2.04),(6,3.73,3.53,2.18),(12,3.05,2.57,2.78),
        (14,2.57,2.13,3.02),(16,1.9,1.42,3.3),(18,1.02,.72,3.61),
        (19.85,.04,.017,3.93)]:
        u=y-2.42*max(y/19.85,0)**4
        d=1.82-.9*(abs(y)/19.85)**5
        side=[(w,y,h),(w,y,h-.13),(m,u,.38),(m*.997,u,.22),(m*.99,u,-.14),
              (m*.91,u,-.39*d),(m*.53,u,-.79*d),(m*.15,u,-d)]
        row=side+[(-x,l,z) for x,l,z in side[::-1]]
        if last:
            cols=[pale,deck if y<=0 else grey,white,black,'a04e39',red,'7a3431']
            join(last,row,[floor]+cols+['652d2d']+cols[::-1])
            for s in sides:
                x,l,z=last[0]
                sheer_rail((s*x,l,z),(s*w,y,h),.78)
                rod((s*x,l,z-.16),(s*w,y,h-.16),.065,shade,4)
                def point(i,j,e=.034):
                    a=V(last[1]).lerp(V(row[1]),i)
                    b=V(last[2]).lerp(V(row[2]),i)
                    x1,y1,z1=a.lerp(b,j)
                    return (s*(x1+e),y1,z1)
                if y==12:
                    for a,b,c in [(0,.074,white),(.074,.563,'e23324'),(.563,.637,white)]:
                        add([point(.02+i+.32*(1-j),j,.078)
                             for i,j in [(a,0),(a,1),(b,1),(b,0)]][::s],c)
                elif y==18:
                    for r,c,e in [(.18,shade,.062),(.128,ink,.091)]:
                        add([point(.43+r*cos(i*pi/5),.36-r*.59*sin(i*pi/5),e)
                             for i in range(10)][::s],c)
                elif y<16:
                    for a in (.21,.68):
                        add([point(i,j) for i,j in [(a,.07),(a,.14),(a+.084,.14),(a+.084,.07)]][::s],deck)
                        add([point(a,.14),point(a+.027,random.uniform(.22,.5)),point(a+.07,.14)][::s],'957a68')
        else:
            add(row[::-1],deck)
            rail((-w,y,h),(w,y,h),.78)
        last=row
    add(row,grey)


def cabin():
    box(0,-1.49,1.76,5.02,19.56,2.4,'d4dad4',.65)
    box(0,-1.49,4.16,5.29,19.87,.14,white,.73,floor)
    box(0,2.58,4.3,4.44,5.86,1.11,ash,.68)
    box(0,2.58,5.41,4.44,5.86,.91,glass,.68,dy=.18)
    box(0,2.76,6.32,4.92,6.28,.17,pale,.84,deck)
    for i in range(-3,4):
        x=i*.51
        box(x,5.52,5.41,.076,.108,.91,pale,dy=.18)
        if i<3:
            box(x+.255,5.677,6.062,.44,.042,.228,'426b77',dy=.045)
            rod((x+.085,5.59,5.48),(x+.35,5.75,6.21),.018,black,4)
    for s in sides:
        for j in range(7):
            box(s*2.22,.33+j*.75,5.41,.102,.096,.91,pale,dy=.18)
        box(s*2.22,-.35,5.41,.104,1.39,.91,grey,dy=.18)
        # Raised seams on the long cabin sides, carried over the upper bridge.
        for j in range(-2,28):
            y=-9.37+.62*j
            if min(abs(y-a) for a in (-6.1,3.23))<.61 or -4<y<-1.7:
                continue
            box(s*2.54,y,2.07,.079,.06,1.1,steel)
            box(s*2.54,y,3.75,.079,.06,.41,pale)
        for j in range(8):
            box(s*2.245,.41+j*.62,4.3,.066,.061,1.11,steel)
        for y in (-10.02,-8.85,-7.7,-4.52,-.98,.32,1.62,4.91,6,7.17):
            rod((s*2.49,y,3.47),(s*2.574,y,3.47),.214,pale,10)
            rod((s*2.574,y,3.47),(s*2.59,y,3.47),.156,ink,10)
        for y in (-6.1,3.23):
            box(s*2.53,y,2.23,.134,1,1.83,shade)
            box(s*2.61,y,2.29,.094,.87,1.71,pale)
            box(s*2.69,y+.19,3.18,.1,.32,.065,black)
            box(s*2.67,y,3.48,.062,.43,.33,glass)
            for j in sides:
                box(s*2.677,y-.39,3.13+j*.46,.094,.14,.092,steel)
        box(s*2.52,-2.85,2.53,.094,1.99,1.21,deck)
        for j in range(7):
            box(s*2.6,-2.85,2.63+.162*j,.14,1.92,.071,ash)
        rail((s*2.59,-10.68,4.3),(s*2.59,-.44,4.3),.74)
        for y in (-8.65,-6.48):
            rod((s*1.73,y-.87,4.93),(s*1.73,y+.87,4.93),.46,white,10)
            for j in sides:
                box(s*1.73,y+j*.51,4.3,1,.108,.26,shade)
                rod((s*1.73,y+j*.51,4.93),(s*1.73,y+j*.61,4.93),.482,steel,10)
        for y,x,z in [(1.77,2.32,4.86),(-6.42,2.69,4.77)]:
            def rim(i):
                return (s*x,y+.332*cos(i*pi/8),z+.332*sin(i*pi/8))
            for i in range(16):
                rod(rim(i),rim(i+1),.084,white if i%4==0 else sun,4)
    box(0,-3.86,4.3,3.26,2.76,1.18,ash,.49,deck,-.28,.81)
    for s in sides:
        for j in range(5):
            box(s*(1.62-.047*j),-4,4.54+.163*j,.132,1.63,.084,deck)
        rod((s*.38,-12.02,1.76),(s*.38,-11.43,4.53),.049,pale)
    for j in range(9):
        box(0,-11.96+j*.061,1.99+j*.28,.76,.18,.07,steel)


def shelter():
    # Removable canvas over the after watch station. Crown each rib for runoff.
    ys=(-10.45,-8.89,-7.33,-5.77)
    for y in ys:
        for s in sides:
            post(s*2.39,y,4.3,.06,2.06,ash)
            rod((s*2.39,y,5.78),(s*1.76,y,6.42),.046,pale)
            rod((s*2.39,y,6.33),(0,y,6.68),.065,steel)
    for s in sides:
        rod((s*2.39,ys[0],6.32),(s*2.39,ys[-1],6.32),.078,shade)
        for a,b in zip(ys,ys[1:]):
            def section(y,dip):
                return [(0,y,6.76-dip),(s*2.56,y,6.39-dip),
                        (s*2.56,y,6.1-dip),(s*2.51,y,6.1-dip),
                        (s*2.51,y,6.32-dip),(0,y,6.69-dip)][::s]
            loft([section(a,0),section((a+b)/2,.09),section(b,0)],'e9dfc2')
        rod((s*2.39,ys[-1],6.11),(s*2.39,ys[-1],5.46),.043,rope)
        box(s*1.53,ys[-1],5.52,1.82,.064,.78,canvas)
    box(0,-9.16,4.3,1.64,.48,.49,steel,.067)
    box(0,-9.16,4.79,1.76,.56,.094,rust,.072)


def skyline():
    for s in sides:
        rod((s*.94,-2.19,4.3),(0,-.56,11.33),.103,shade,6,.58)
        rod((s*.11,.92,6.49),(0,-.56,11.33),.095,pale,6,.69)
        for j in range(5):
            def p(i):
                return (s*.94*(1-i),-2.19+1.63*i,4.3+7.03*i)
            rod(p(.2*j),(-s*.94*(.8-.2*j),*p(.2*j+.2)[1:]),.042,steel,4)
        for z,w in [(7.73,2.52),(9.33,1.98),(11.23,1.51)]:
            rod((0,-.56,z),(s*w,-.56,z),.073,pale)
            rod((0,-.56,z-.68),(s*w*.81,-.56,z),.043,steel)
            post(s*w,-.56,z,.044,.59,shade,5)
            post(s*w,-.56,z+.59,.081,.15,white,6)
        rod((s*2.52,-.56,7.73),(s*2.51,-5.51,4.35),.021,rope,3)
        rod((s*2.26,-3.52,4.3),(s*2.54,-5.68,11.44),.054,shade,5,.23)
    post(0,-.56,4.3,.159,6.91,steel,8,.81)
    post(0,-.56,11.21,.088,3.47,shade,6,.65)
    post(0,-.56,14.68,.145,.19,white)
    rod((0,-.56,13.65),(1.24,-.56,13.65),.051,pale)
    rod((0,-.56,12.99),(1.05,-.56,13.65),.036,ash)
    post(1.24,-.56,13.65,.036,.76,shade)
    post(1.24,-.56,14.41,.076,.11,white)
    for j in range(7):
        y=.42-.133*j
        z=7.08+j*.51
        rod((-.47,y,z),(.47,y,z),.04,pale,4)
        for s in sides:
            rod((s*.47,y,z),(-s*.47,y-.133,z+.51),.026,steel,4)
    for s in sides:
        rod((s*.47,.58,6.49),(s*.47,-.51,10.73),.044,ash)
        rod((s*.47,-.51,10.73),(0,-.56,10.73),.062,steel)
    box(0,-.52,8.57,2.64,1.56,.105,steel,.33)
    rail((-1.24,-1.04,8.675),(-1.24,.01,8.675),.59)
    rail((1.24,-1.04,8.675),(1.24,.01,8.675),.59)
    box(0,.22,10.25,1.31,2.12,.131,ash,.26)
    post(0,.95,10.38,.263,.42,white)
    with moving('Harbour sweep',(0,.95,10.76),'z',360,4):
        post(0,.95,10.73,.17,.31,shade)
        box(0,.95,11.04,2.31,.28,.217,white,.108)
    post(0,-19.43,1.76,.047,3.22,pale)
    with moving('Border colours',(0,-19.43,4.3),'z',-25,3):
        def flag(a,b):
            return (.76*a+.117*sin(9*a),-19.43-1.49*a,3.85+b-.27*a)
        for i in range(10):
            for j,k,c in [(0,.53,'177653'),(.53,.64,'2465a0'),(.64,1,white)]:
                for s in sides:
                    add([flag((i+t)/10,z) for t,z in [(0,j),(1,j),(1,k),(0,k)]][::s],
                        c if i<5 else '177653')


def fittings():
    for s in sides:
        for x,y,z in [(2.15,-18,1.76),(3,-7,1.76),(1.55,14.4,3.07)]:
            box(s*x,y,z-.118,.55,1.09,.236,steel)
            for j in sides:
                post(s*x,y+j*.27,z+.118,.117,.32,black)
                post(s*x,y+j*.27,z+.438,.158,.071,shade)
    for y,z in [(-16.54,1.76),(10.43,2.43)]:
        box(0,y,z,2.74,3.37,.59,shade,.67)
        box(0,y,z+.59,2.86,3.48,.82,canvas,.7,t=.76)
        for j in sides:
            a=y+j*.74
            box(0,a,z+1.41,2.19,.069,.026,rope)
            for s in sides:
                rod((s*1.44,a,z+.59),(s*1.08,a,z+1.436),.038,rope)
    for j in range(4):
        circle(-1.64,-12.43,1.77,.28+.066*j,.064,rope)
    post(0,16.51,3.23,.46,.4,shade,10)
    post(0,16.51,3.63,.32,.29,black,10)
    post(0,16.51,3.92,.4,.078,pale,10)
    post(0,19.38,3.78,.04,1.48,pale)


def drill():
    for y in (-13.67,-11.33):
        post(3.08,y,1.76,.24,.88,shade)
        rod((3.08,y,2.53),(3.37,y,4.98),.135,pale)
        rod((3.34,y,4.89),(4.82,y,5.26),.13,pale)
        rod((3.23,y,3.83),(4.44,y,5.16),.083,steel)
        rod((4.76,y-.16,5.24),(4.76,y+.16,5.24),.177,shade,9)
        post(4.76,y,3.81,.049,1.43,black)
    with moving('Tending the dinghy',(4.76,-12.5,1.5),'tz',1.23,12):
        x=4.76
        y=-12.5
        box(x,y,1.31,1.04,3.27,.43,sun,.43,t=1.31)
        box(x,y,1.74,1.45,4.37,.106,black,.66)
        box(x,y,1.846,1.29,4.16,.036,'81442c',.59)
        for i in (-1,0,1):
            box(x,y+i,1.882,1.26,.324,.071,'dfa365')
        for j in sides:
            a=y+j*1.17
            for s in sides:
                rod((x+s*.67,a,1.78),(x,a,2.5),.035,rope)
            post(x,a,2.47,.089,.19,steel)
            post(x,a,2.62,.033,1.38,rope)
    # A signal from the after deck, facing outboard.
    def p(a,b,h):
        return (2.88+a,-12.5+b,1.76+h)
    for s in sides:
        box(*p(.055,s*.19,0),.34,.161,.14,black,.04)
        rod(p(0,s*.19,.11),p(.06,s*.16,.49),.087,navy,7,1.22)
        rod(p(.06,s*.16,.47),p(0,s*.111,.87),.111,navy,7,1.17)
    post(*p(0,0,.792),.205,.189,navy)
    post(*p(0,0,.912),.193,.481,sun,9,1.31)
    post(*p(0,0,1.17),.231,.058,white)
    oval(*p(.04,0,1.558),.131,.141,.181,'bd835d',8)
    post(*p(.04,0,1.63),.167,.109,gold)
    rod(p(.149,0,1.65),p(.278,0,1.64),.043,navy)
    rod(p(0,.19,1.32),p(.19,.33,1.01),.102,navy)
    rod(p(.19,.33,1.01),p(.5,.37,.79),.086,navy)
    oval(*p(.55,.37,.78),.09,.07,.08,white,6)
    with moving('Hoisting signal',p(0,-.207,1.32),'y',-95,6):
        rod(p(0,-.207,1.32),p(.35,-.32,1.21),.097,navy)
        rod(p(.33,-.32,1.21),p(.69,-.334,1.34),.084,navy)
        rod(p(.56,-.33,1.29),p(.62,-.33,1.312),.09,gold)
        oval(*p(.744,-.334,1.36),.106,.062,.078,white,7)


begin('stenka',39.7)
for build in (hullform,cabin,shelter,skyline,fittings,drill):
    build()
    print(build.__name__,sum(len(f)-2 for f in base.f),sum(len(f)-2 for part in parts for f in part[-2]))
bake(base,1.47)
finish((3.6,-12,3.15))
