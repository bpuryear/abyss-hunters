"""Turya, 1987. Bow +Y. Unnumbered, with an imagined deck signal."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import bake
from leygues import sheer_rail

grey='94a9b8'
fog='b1c2cc'
oxide='934e3c'
tarp='536271'
sun='ff6327'
rope='d4b688'


def hullform():
    last=None
    for y,w,m,h,d in [
        (-19.9,3.04,2.66,1.66,.61),(-18,3.28,2.94,1.68,.83),
        (-14,3.6,3.33,1.73,1.14),(-10,3.75,3.51,1.78,1.33),
        (-6,3.8,3.62,1.9,1.51),(-2,3.8,3.65,2.06,1.58),
        (2,3.8,3.59,2.22,1.56),(6,3.68,3.26,2.46,1.45),
        (9,3.38,2.83,2.7,1.31),(11,3.06,2.46,2.86,1.13),
        (14,2.33,1.81,3.19,.99),(16.5,1.47,1.03,3.54,.82),
        (18.4,.73,.45,3.85,.55),(19.9,.025,.018,4.14,.19)]:
        u=y-2.43*max(0,y/19.9)**4+.93*max(0,-y/19.9)**11
        a=max(0,-y/19.9)**6
        edge=[(w,y,h),(w,y,h-.14),(m,u,.43),(.99*m,u,.25),
              (.98*m,u,-.19),(.92*m,u+.35*a,-.32*d),
              (.47*m,u+.73*a,-.8*d),(.096*m,u+.85*a,-d)]
        row=edge+[(-x,l,z) for x,l,z in edge[::-1]]
        if last:
            cols=[pale,deck if y<=-14 else grey,white,black,'a55345',red,'783532']
            join(last,row,[oxide]+cols+['652e2c']+cols[::-1])
            for s in sides:
                x,l,z=last[0]
                sheer_rail((s*x,l,z),(s*w,y,h),.74 if y<14 else .45)
                for i,r,c in [(1,.08,fog),(2,.061,shade)]:
                    rod((s*last[i][0],*last[i][1:]),(s*row[i][0],*row[i][1:]),r,c,4)
                def mark(t,v,e=.046):
                    a=V(last[1]).lerp(V(row[1]),t)
                    b=V(last[2]).lerp(V(row[2]),t)
                    x,j,k=a.lerp(b,v)
                    return (s*(x+e),j,k)
                if y==16.5:
                    for r,c,e in [(.17,shade,.05),(.115,ink,.078)]:
                        add([mark(.53+r*cos(t*pi/6),.47-r*sin(t*pi/6),e)
                             for t in range(12)][::s],c)
                elif y<14:
                    for t in (.2,.74):
                        add([mark(t+i,v) for i,v in [(0,.055),(0,.13),(.085,.13),(.085,.055)]][::s],deck)
                        add([mark(t+i,v) for i,v in [(.015,.13),(.04,random.uniform(.25,.61)),(.06,.13)]][::s],'928b84')
        else:
            add(row[::-1],black)
            rail((-w,y,h),(w,y,h),.74)
        last=row
    add(row,grey)


def foil():
    # Swept V under the forefoot. Tapered outboard stays rise above the boot stripe.
    for s in sides:
        last=None
        for x,y,z,w in [(0,9.5,-2.29,1.27),(2.8,8.74,-1.55,1.1),
                        (4.47,8.08,-.57,.96),(4.77,7.89,-.26,.78)]:
            row=[(s*x,y+k*w,z+h) for k,h in [(-.57,0),(.12,-.104),(.4,-.065),(.43,.032),(.21,.109)]][::s]
            if last:
                join(last,row,[shade,ink,deck,white,steel])
            last=row
        add(row,steel)
        loft([ring(s*x,y,z,w,l,.085) for x,y,z,w,l in [
            (4.45,8.07,-.62,.23,1.05),(4.29,8.34,.46,.32,1.29),
            (3.32,8.67,1.98,.48,1.75)]],fog)
        box(s*3.29,8.67,1.88,.73,1.88,.23,shade,.09,pale)
        for y in (8.15,8.68,9.19):
            post(s*3.52,y,2.11,.07,.053,ink,6)
        rod((s*3,8.07,.84),(s*4.32,8.13,.15),.128,shade,6)
        rod((s*1.55,9.13,-.74),(s*1.55,9.13,-1.92),.119,deck,6)
        box(s*1.96,-18.31,-1.54,.19,1.43,1.23,red,.08,dy=.38)
        rod((s*1.43,-14,-.8),(s*1.43,-18.15,-1.28),.144,shade,8)
        for i in range(4):
            a=tau*i/4+.25
            rod((s*1.43,-18.15,-1.28),(s*1.43+.61*cos(a),-18.26,-1.28+.61*sin(a)),.145,'ad8858',6,.49)


def lifebuoy(x,y,z):
    def p(i):
        return (x,y+.327*cos(i*pi/8),z+.327*sin(i*pi/8))
    for i in range(16):
        rod(p(i),p(i+1),.089,white if i%4==0 else sun,5)


def bridge():
    box(0,-.24,1.83,4.57,13.14,2.2,grey,.63)
    box(0,-.24,4.03,4.85,13.4,.17,pale,.71,oxide)
    box(0,-3.83,4.2,3.92,5.55,.85,steel,.33,dy=.39,t=.89)
    box(0,-3.44,5.05,3.61,5.02,.13,fog,.38,oxide)
    box(0,2.48,4.2,4.32,6.99,1.88,fog,.73)
    box(0,2.48,6.08,4.76,7.39,.18,pale,.8,oxide)
    box(0,1.26,6.26,4.12,3.65,.72,tarp,.63)
    box(0,1.26,6.98,4.21,3.74,.096,fog,.66,deck)
    for i in range(-2,3):
        x=i*.56
        box(x,6,5.04,.501,.076,.838,shade)
        box(x,6.045,5.098,.418,.032,.723,glass)
        box(x,6.064,5.66,.418,.019,.161,'598397')
        rod((x-.16,6.08,5.08),(x+.154,6.08,5.71),.022,ink,4)
    for s in sides:
        for i in range(5):
            y=.29+i*1.1
            box(s*2.17,y,5.04,.084,.87,.838,shade)
            box(s*2.23,y,5.098,.053,.752,.723,glass)
            box(s*2.26,y,5.66,.023,.752,.161,'598397')
        add([(s*x,y,z) for x,y,z in [(2.13,5.33,5.1),(1.54,5.92,5.1),
                                      (1.54,5.92,5.81),(2.13,5.33,5.81)]][::s],glass)
        for z in (5.08,5.83):
            rod((s*2.19,5.25,z),(s*1.43,6.01,z),.05,shade)
        for y in [-2.59,-1.39,1.81,2.87,3.93,5]:
            rod((s*2.27,y,3.54),(s*2.341,y,3.54),.184,pale,9)
            rod((s*2.34,y,3.54),(s*2.371,y,3.54),.13,glass,9)
        for y,z in [(-5.63,2.11),(.24,2.33)]:
            box(s*2.32,y,z,.095,.99,1.67,shade)
            box(s*2.39,y,z+.08,.061,.841,1.51,fog)
            box(s*2.44,y,z+.68,.073,.44,.069,deck)
            for k in sides:
                box(s*2.44,y-.38,z+.79+k*.48,.073,.144,.145,steel)
        for i in range(8):
            box(s*2.347,-3.99,2.58+i*.149,.168,1.83,.08,deck)
        lifebuoy(s*2.32,2.51,4.67)
        lifebuoy(s*1.935,-2.14,4.64)
        rail((s*2.394,-6.21,4.2),(s*2.394,-1.1,4.2),.77)
        for i in range(5):
            box(s*(1.95-.036*i),-4.76,4.31+i*.147,.14,1.75,.076,deck)
        # Paired raft canisters on low saddles on the exposed quarterdeck.
        for y in (-11.8,-9.23):
            rod((s*1.94,y-1.03,2.36),(s*1.94,y+1.03,2.36),.435,white,10)
            for k in sides:
                box(s*1.94,y+.59*k,1.74,.954,.12,.42,shade)
                rod((s*1.94,y+.59*k,2.36),(s*1.94,y+.701*k,2.36),.453,steel,10)
        for y in (-4.1,4.25):
            box(s*2.98,y,1.75+(y+8)*.045,.83,2,.71,steel,.12,deck)
            box(s*2.98,y,2.46+(y+8)*.045,.86,2.04,.15,fog,.13,tarp)
    box(0,-4.41,5.18,2.34,2.44,1.23,grey,.44,dy=-.85,t=.81)
    box(0,-5.26,6.41,1.91,2,.56,black,.36,dy=-.35)
    for s in sides:
        post(s*.47,-5.61,6.97,.384,.134,ink,10)
        rod((s*.4,-8.08,1.82),(s*.4,-6.87,4.22),.05,pale)
    for j in range(8):
        box(0,-8+.15*j,2.02+.304*j,.82,.211,.076,steel)
    for y in (-10,-12.37):
        box(0,y,1.72,1.79,1.66,.22,shade,.19)
        box(0,y,1.94,1.88,1.72,.073,fog,.19,steel)
        for x in (-.59,.59):
            box(x,y,2.013,.067,1.36,.052,pale)


def mast():
    # Swept blade with an open climbing frame on the after face.
    def rake(z):
        return 1.37-.51*(z-7.076)
    box(0,1.37,7.076,1.04,1.31,4.57,shade,.18,dy=-2.33,t=.41)
    for s in sides:
        rod((s*1.32,-1.38,5.18),(s*.19,rake(11.09),11.09),.089,steel)
        for z,w in [(8.12,2.57),(9.19,2.14),(10.61,1.48)]:
            y=rake(z)
            rod((0,y,z),(s*w,y,z),.063,fog)
            rod((0,rake(z-.63),z-.63),(s*.83*w,y,z),.042,steel)
            post(s*w,y,z,.04,.52,steel)
            post(s*w,y,z+.48,.094,.182,white)
        rod((s*2.57,rake(8.12),8.12),(s*2.27,-3.02,4.2),.017,rope,3)
        rod((s*.32,rake(7.076)-.81,7.076),(s*.32,rake(10.8)-.81,10.8),.031,fog)
        for z in [7.33,8.87,10.76]:
            rod((s*.32,rake(z)-.81,z),(0,rake(z),z),.052,steel)
    for i in range(10):
        z=7.25+i*.37
        box(0,rake(z)-.81,z,.66,.068,.066,fog)
    rod((0,rake(11.54),11.54),(0,rake(15.21),15.21),.123,deck,7,.44)
    post(0,rake(15.21),15.21,.103,.23,white)
    box(0,.18,11.09,1.66,2.74,.139,steel,.28)
    rod((0,rake(9.9),9.9),(0,1.12,11.09),.091,pale)
    post(0,1.12,11.22,.38,.41,fog)
    with moving('White scanner',(0,1.12,11.61),'z',360,4):
        post(0,1.12,11.55,.228,.39,shade)
        box(0,1.12,11.94,2.88,.293,.27,white,.086)


def deckwork():
    for y,z,w,l in [(-15.17,1.68,3.57,4.19),(13.19,2.87,2.41,2.83)]:
        box(0,y,z,w,l,.69,steel,.49)
        box(0,y,z+.69,w+.12,l+.12,.93,tarp,.56,t=.71)
        for k in sides:
            a=y+k*.211*l
            rod((-.36*w,a,z+1.64),(.36*w,a,z+1.64),.038,rope)
            for s in sides:
                rod((s*.36*w,a,z+1.64),(s*(.5*w+.07),a,z+.69),.038,rope)
    for s in sides:
        for x,y,z in [(2.41,-18.35,1.67),(2.83,-13.62,1.74),(1.17,16.08,3.49)]:
            box(s*x,y,z-.098,.54,1.11,.164,shade,.074)
            for k in sides:
                post(s*x,y+.249*k,z+.066,.118,.32,ink,7)
                post(s*x,y+.249*k,z+.386,.156,.069,shade,7)
        for i in range(4):
            circle(s*1.39,-18.56,1.704,.146+.06*i,.048,rope)
    post(0,17.59,3.58,.409,.41,shade)
    post(0,17.59,3.99,.322,.36,ink)
    post(0,17.59,4.35,.396,.089,fog)
    post(0,-19.53,1.66,.057,3.63,pale)
    with moving('Stern colours',(0,-19.53,5.13),'z',22,3):
        def flag(u,v):
            return (.22*u+.076*sin(10*u),-19.53-1.96*u,4.07+1.11*v-.46*u)
        for i in range(10):
            for a,b,c in [(0,.21,'2874b4'),(.21,1,white)]:
                for s in sides:
                    add([flag((i+k)/10,h) for k,h in [(0,a),(1,a),(1,b),(0,b)]][::s],c)
        # The hoist star and fly emblem follow the wrinkles in the cloth.
        for s in sides:
            def symbol(x,y):
                a,b,c=flag(x,.61+1.77*y)
                return (a+s*.034,b,c)
            star=[]
            for i in range(10):
                a=tau*i/10+pi/2
                r=.14 if i%2==0 else .061
                star.append(symbol(.25+r*cos(a),r*sin(a)))
            add(star[::s],'cf2736')
            def stroke(a,b,w):
                v=V(b)-V(a)
                n=V((-v.y,v.x)).normalized()*w
                for sign in sides:
                    add([symbol(*q) for q in (V(a)-n,V(b)-n,V(b)+n,V(a)+n)][::sign],'cf2736')
            stroke((.686,.058),(.82,-.095),.016)
            stroke((.655,.024),(.732,.092),.024)
            stroke((.636,-.108),(.715,-.035),.015)
            for i in range(11):
                def arc(k):
                    a=-2.39+k*.353
                    return (.748+.101*cos(a),.003+.105*sin(a))
                stroke(arc(i),arc(i+1),.021-.0015*i)


def signal():
    def p(x,y,z):
        return (2.1+x,9.55+y,2.744+z)
    for s in sides:
        y=s*.195
        add([p(.042+.214*cos(i*pi/8),y+.114*sin(i*pi/8),
               .026+.08*y) for i in range(16)],'582f2b')
        box(*p(.052,y,-.037),.336,.165,.178,ink,.052)
        rod(p(0,y,.115),p(.055,y,.49),.088,ink,7,1.14)
        rod(p(.055,y,.48),p(0,s*.107,.891),.105,'304561',7,1.17)
    post(*p(0,0,.8),.214,.172,ink)
    post(*p(0,0,.94),.196,.423,sun,8,1.3)
    for z in (1.09,1.23):
        post(*p(0,0,z),.23+(z-1.09)*.14,.043,white,8)
    post(*p(0,0,1.35),.258,.092,gold,8,.63)
    oval(*p(.033,0,1.55),.139,.134,.187,'c48d67',9)
    post(*p(.033,0,1.641),.156,.106,white,10,1.14)
    rod(p(.128,0,1.646),p(.234,0,1.633),.058,ink)
    elbow=p(.172,-.33,1.101)
    rod(p(0,-.19,1.32),elbow,.106,ink,7,.86)
    rod(elbow,p(.223,-.112,1.455),.092,ink,7,.76)
    oval(*p(.218,-.078,1.454),.076,.066,.089,'c48d67',7)
    rod(p(.147,-.024,1.506),p(.282,-.065,1.506),.035,gold)
    shoulder=p(0,.192,1.32)
    with moving('Raise the striped pennant',shoulder,'x',68,6):
        elbow=p(.094,.489,1.206)
        rod(shoulder,elbow,.112,ink,7,.81)
        rod(elbow,p(.168,.769,1.337),.091,ink,7,.8)
        rod(p(.153,.701,1.306),p(.168,.769,1.337),.078,white,7)
        oval(*p(.169,.807,1.363),.079,.089,.088,'c48d67',7)
        rod(p(.169,.651,1.29),p(.169,1.681,1.77),.032,rope,7)
        oval(*p(.169,1.681,1.77),.049,.049,.049,gold,6)
        def cloth(t,v):
            return p(.169+.089*sin(t*8),1.048+.6*v*(1-.84*t)+.51*t,1.475+.28*v*(1-.84*t)-.76*t)
        for i in range(9):
            for s in sides:
                add([cloth((i+a)/9,b) for a,b in [(0,0),(1,0),(1,1),(0,1)]][::s],
                    'ffda27' if 3<=i<6 else 'ff3521')


begin('turya',39.8)
hullform()
foil()
bridge()
mast()
deckwork()
signal()
bake(base,1.44)
finish((2.1,9.55,3.95))
