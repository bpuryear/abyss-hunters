"""Unnumbered Zhuk, 1987 border service impression. Bow +Y, metres."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import bake, soft_patch
from leygues import sheer_rail

grey='8698a7'
floor='575f68'
cloth='515f59'
sun='fc5920'
navy='243248'
line='c4ab83'


def hullform():
    last=None
    for y,w,m,h in [(-11.9,1.95,1.81,1.23),(-10,2.1,1.97,1.23),
                    (-8,2.24,2.13,1.23),(-6,2.35,2.23,1.23),
                    (-4,2.43,2.31,1.23),(-2,2.46,2.32,1.23),(0,2.46,2.31,1.29),
                    (2,2.46,2.25,1.39),(4,2.39,2.1,1.49),(6,2.2,1.83,1.66),
                    (8,1.81,1.38,1.86),(9.5,1.3,.92,2.05),(10.8,.68,.42,2.24),
                    (11.9,.022,.012,2.46)]:
        rake=max(y/11.9,0)**4
        u=y-1.39*rake
        d=1.06-.46*max(-y/11.9,0)**3-.78*rake
        half=[(w,y,h),(w,y,h-.105),(m,u,.31),(m,u,.21),
              (m*.98,u,-.14),(m*.95,u,-.27),(.54*m,u-.29*rake,-.78*d),
              (.094*m,u-.48*rake,-d)]
        row=half+[(-x,l,z) for x,l,z in reversed(half)]
        if last:
            c=[pale,grey,white,black,'a15341',red,'743632']
            join(last,row,[floor]+c+['683030']+c[::-1])
            for s in sides:
                x,l,z=last[0]
                sheer_rail((s*x,l,z),(s*w,y,h),.73)
                rod((s*x,l,z-.11),(s*w,y,h-.11),.047,black,5)
                x,l,z=last[2]
                rod((s*x,l,z),(s*m,u,.31),.042,ash,4)
                def side(a,b,offset=.021):
                    p=V(last[1]).lerp(V(row[1]),a)
                    q=V(last[2]).lerp(V(row[2]),a)
                    i,j,k=p.lerp(q,b)
                    return (s*(i+offset),j,k)
                if y==10.8:
                    for r,col,e in [(.167,shade,.049),(.122,ink,.068)]:
                        add([side(.48+r*cos(i*pi/5),.33-r*.73*sin(i*pi/5),e)
                             for i in range(10)][::s],col)
                elif y<9:
                    add([side(i,j) for i,j in [(.24,.08),(.24,.16),(.38,.16),(.38,.08)]][::s],deck)
                    add([side(i,j) for i,j in [(.28,.16),(.31,random.uniform(.24,.52)),(.34,.16)]][::s],'887e76')
        else:
            add(row[::-1],grey)
            rail((-w,y,h),(w,y,h),.73)
        last=row
    add(row,grey)
    post(0,11.87,2.4,.03,1.23,pale,5)


def glazing():
    for i in (-1,0,1):
        x=i*.78
        box(x,3.615,3.16,.737,.068,.834,shade)
        box(x,3.655,3.21,.65,.03,.736,glass)
        box(x,3.675,3.75,.65,.015,.196,'477486')
        add([(x+a,3.688,z) for a,z in [(-.31,3.38),(.1,3.946),(.234,3.946),(-.31,3.23)]],'5d8896')
        # Hubs run through the lower windscreen sill.
        rod((x,3.57,3.13),(x,3.75,3.13),.061,steel,8)
        with moving(['Centre wiper','Starboard wiper','Port wiper'][i],(x,3.75,3.13),'y',46,2):
            rod((x,3.716,3.13),(x,3.794,3.13),.043,black,7)
            rod((x,3.771,3.13),(x-.205,3.72,3.615),.017,black,5)
            rod((x-.108,3.714,3.385),(x-.304,3.714,3.85),.022,ink,4)
            rod((x-.125,3.735,3.43),(x-.286,3.735,3.807),.01,pale,4)
    for s in sides:
        for y in (1.48,2.19,2.9):
            box(1.432*s,y,3.16,.049,.654,.834,shade)
            box(1.46*s,y,3.21,.026,.565,.736,glass)
            box(1.48*s,y,3.75,.014,.565,.196,'477486')
        add([(x*s,y,z) for x,y,z in [(1.415,3.32,3.21),(1.15,3.585,3.21),
                                      (1.15,3.585,3.95),(1.415,3.32,3.95)]][::s],glass)


def house():
    box(0,-.92,1.21,3.29,10.6,.69,grey,.45)
    box(0,-.92,1.9,3.39,10.74,.12,pale,.48,floor)
    box(0,1.8,2.02,2.86,3.6,2.2,ash,.32)
    box(0,1.8,4.22,3.13,3.92,.15,pale,.37,floor)
    box(0,1.8,3.02,2.93,3.68,.062,white,.35)
    glazing()
    for s in sides:
        for y in [-5.37,-4.44,-3.51,-2.58,-1.65,-.72,.21,1.14]:
            rod((s*1.636,y,1.626),(s*1.7,y,1.626),.142,pale,9)
            rod((s*1.7,y,1.626),(s*1.72,y,1.626),.103,ink,9)
        box(s*1.438,.74,2.08,.063,.75,1.995,shade)
        box(s*1.47,.74,2.142,.055,.651,1.88,pale)
        box(s*1.505,.74,3.36,.04,.366,.442,glass)
        box(s*1.53,.91,2.963,.073,.191,.053,black)
        for z in [2.31,3.67]:
            box(s*1.51,.398,z,.063,.112,.11,steel)
        box(s*1.94,2,1.884,.935,3.65,.136,steel,.095,floor)
        rail((s*2.385,.31,2.02),(s*2.385,3.69,2.02),.86)
        rail((s*2.385,3.69,2.02),(s*1.38,3.69,2.02),.86)
        for i in range(3):
            box(s*1.991,-.391+i*.222,1.39+i*.214,.731,.239,.09,steel)
        for x in (1.69,2.31):
            rod((s*x,-.53,1.23),(s*x,.23,1.968),.043,shade)
        # Orange cork rings hung from bridge rails.
        def p(i):
            return (s*2.419,.95+.296*cos(i*pi/8),2.539+.296*sin(i*pi/8))
        for i in range(16):
            rod(p(i),p(i+1),.074,white if i%4==0 else sun,5)
        for y in (-4.26,-2.49):
            box(s*.791,y,2.02,1.18,1.56,.148,steel,.08)
            box(s*.791,y,2.168,1.025,1.41,.038,deck)
            for i in range(8):
                box(s*.791,y-.579+i*.163,2.206,.951,.07,.057,grey)
        rod((s*1.09,-1.43,2.394),(s*1.09,-.13,2.394),.305,white,10)
        for y in (-1.232,-.451):
            box(s*1.09,y,2.02,.67,.071,.23,shade)
            rod((s*1.09,y,2.394),(s*1.09,y+.079,2.394),.324,steel,10)


def skyline():
    post(0,.68,4.37,.134,3.89,steel,8,.51)
    for s in sides:
        rod((s*.786,.176,4.37),(0,.68,7.49),.052,ash)
        for z,w in [(5.69,1.64),(6.74,1.29),(8.21,.88)]:
            rod((0,.68,z),(s*w,.68,z),.042,pale)
            rod((0,.68,z-.43),(s*w*.78,.68,z),.024,shade,4)
            post(s*w,.68,z,.026,.38,steel,5)
            post(s*w,.68,z+.38,.068,.131,white,6)
        rod((s*1.64,.68,5.69),(s*1.58,-2.74,2.02),.012,line,4)
        rod((s*1.57,-5.12,2.02),(s*1.63,-6.39,6.59),.033,steel,5,.22)
        post(s*1.57,-5.12,2.02,.072,.36,pale)
    post(0,.68,8.26,.037,1.77,steel,6)
    post(0,.68,10.03,.085,.122,white,7)
    box(0,.176,7.19,.874,1.41,.108,shade,.121)
    post(0,-.272,7.298,.231,.297,ash,8)
    with moving('Aerial sweep',(0,-.272,7.595),'z',360,4):
        post(0,-.272,7.54,.142,.159,black,8)
        box(0,-.272,7.699,1.551,.236,.143,white,.068)


def decks():
    for y,z,w in [(-8.38,1.23,2.32),(6.13,1.54,2.02)]:
        box(0,y,z,w,2.19,.353,steel,.32)
        box(0,y,z+.353,w+.08,2.31,.71,cloth,.39,t=.76)
        for j in sides:
            a=y+j*.602
            rod((-.383*w,a,z+1.071),(.383*w,a,z+1.071),.025,line)
            for s in sides:
                rod((s*.383*w,a,z+1.071),(s*(w/2+.042),a,z+.351),.026,line)
    for s in sides:
        for x,y,z in [(1.563,-10.56,1.23),(1.913,-6.89,1.23),(.954,8.56,1.936)]:
            box(s*x,y,z-.055,.44,.72,.125,steel,.055)
            for t in sides:
                post(s*x,y+t*.17,z+.07,.083,.245,black,6)
                post(s*x,y+t*.17,z+.315,.111,.042,shade,6)
        for j in range(4):
            circle(s*.792,-10.53,1.241,.14+j*.043,.036,line)
    post(0,9.99,2,.281,.382,shade,10)
    post(0,9.99,2.382,.182,.241,ink,10)
    post(0,9.99,2.623,.254,.058,pale,10)
    box(0,-11.17,1.23,.967,.806,.144,ash,.084,floor)
    box(0,-11.17,1.374,.832,.703,.044,steel,.074)


def watch():
    # Deck watch turning to shelter a mug from the spray.
    def p(x,y,z):
        return (1.927+x,2.849+y,2.02+z)
    soft_patch(base,1.927,2.849,2.027,.41,.417,ink,floor)
    for s in sides:
        box(*p(.157*s,.05*s+.04,0),.157,.321,.137,ink,.035)
        rod(p(.157*s,.05*s,.091),p(.149*s,.068,.481),.089,navy,7,1.19)
        rod(p(.149*s,.068,.471),p(.103*s,0,.872),.107,navy,7,1.08)
    post(*p(0,0,.796),.214,.186,ink)
    with moving('Bridge watch with tea',p(0,0,.914),'z',-62,6):
        post(*p(0,0,.923),.199,.442,sun,8,1.26)
        post(*p(0,0,1.072),.224,.056,white,8)
        post(*p(0,0,1.365),.247,.084,orange,8,.71)
        oval(*p(0,.018,1.572),.136,.139,.183,'bb8567',8)
        oval(*p(0,.15,1.56),.035,.03,.041,'bb8567',5)
        post(*p(0,.018,1.648),.146,.056,ink,9)
        post(*p(0,.018,1.704),.152,.086,white,9,1.15)
        box(*p(0,.136,1.638),.222,.153,.026,black,.036)
        for s in sides:
            elbow=p(s*.282,.121,1.035)
            rod(p(s*.194,0,1.331),elbow,.099,navy,7,.83)
            rod(elbow,p(s*.094,.335,1.229),.088,navy,7,.72)
            rod(p(s*.138,.285,1.183),p(s*.111,.314,1.209),.077,white,7)
            oval(*p(s*.086,.339,1.236),.061,.073,.066,'bb8567',6)
        post(*p(0,.356,1.182),.085,.167,white,9)
        post(*p(0,.356,1.349),.089,.016,'3976a1',9)
        post(*p(0,.356,1.365),.077,.005,'613726',9)


if __name__=='__main__':
    begin('zhuk',23.8)
    hullform()
    house()
    skyline()
    decks()
    watch()
    print('tris',sum(len(f)-2 for t in parts for f in t[-2])+sum(len(f)-2 for f in base.f))
    bake(base,1.02)
    finish((1.12,3.46,3.45))
