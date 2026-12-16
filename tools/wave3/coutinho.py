"""Portuguese F475, imagined 1987 exterior. Dimensions in metres, bow +Y.
Raised after platform, raked funnel and sheer based on the supplied photo.
Deck fittings, signals and crew choreography are artistic choices.
"""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import bake,soft_patch
from kortenaer import grille,access,rescue
from leygues import sheer_rail

fog='b4c2ca'
sea='495967'
saffron='ffca34'
vermilion='e83429'
indigo='1a344b'
green='09745a'


def pennant(surface,colour):
    for j,glyph in enumerate(('00 08 48/04 34','38 03 43/30 36','08 48 10','48 08 04 34 43 41 30 00')):
        for path in glyph.split('/'):
            points=[V((j*6+int(a)-11,int(b)-4)) for a,b in path.split()]
            for i,(p,q) in enumerate(zip(points,points[1:])):
                d=(q-p).normalized()*.46
                n=V((-d.y,d.x))
                add([surface(x,y,.003*i) for x,y in (p-d-n,q+d-n,q+d+n,p-d+n)],colour)


def shell():
    last=None
    for y,w,m,h in [
        (-40.5,3.18,2.59,3.15),(-39,3.62,3,3.15),(-36,4.03,3.52,3.15),
        (-31,4.48,4.14,3.15),(-25,4.82,4.61,3.15),(-19,5,4.94,3.15),
        (-12,5.11,5.08,3.15),(-6,5.15,5.15,3.15),(0,5.15,5.15,3.15),
        (5,5.15,5.15,3.15),(6,5.15,5.14,5.59),(11,5.14,5.02,5.59),
        (16,5.06,4.8,5.59),(24,4.58,3.94,5.59),(29,3.95,3.01,5.77),
        (33,3.06,2.08,6.07),(36,2.09,1.26,6.44),(38,1.27,.71,6.78),(40.5,.035,.02,7.3)]:
        aft=max(-y/40.5,0)**9
        bow=max(y/40.5,0)**5
        u=y+.68*aft-3.92*bow
        depth=3.26-2.31*aft-1.16*bow
        side=[(w,y,h),(w,y,h-.14),(m,u,.54),(m*.99,u,-.32),
              (m*.93,u+aft,-depth*.61),(m*.72,u+2*aft,-depth*.88),(m*.37,u+3*aft,-depth)]
        frame=side+[(-x,j,k) for x,j,k in side[::-1]]
        if last:
            bands=[fog,'99abb7',black,'a24a3e',red,'77352f']
            join(last,frame,[sea]+bands+['653236']+bands[::-1])
            for s in sides:
                sheer_rail((s*last[0][0],*last[0][1:]),(s*w,y,h),.91)
                def surface(a,b,e=.04):
                    x,j,k=V(last[1]).lerp(V(last[2]),b).lerp(V(frame[1]).lerp(V(frame[2]),b),a)
                    return (s*(x+e),j,k)
                for t in (.19,.69):
                    add([surface(a,b) for a,b in [(t,0),(t,.059),(t+.058,.059),(t+.058,0)]][::s],deck)
                    if y!=24:
                        add([surface(a,b) for a,b in [(t,.059),(t+.017,random.uniform(.18,.43)),(t+.03,.059)]][::s],'898883')
                if y==24:
                    pennant(lambda a,b,e:surface(.5+s*.036*a,.37-b*.057,.086+e),ink)
                if y==38:
                    for r,c in [(.23,steel),(.18,ink)]:
                        add([surface(.5+r*cos(i*pi/6),.29-r*.45*sin(i*pi/6),.19-.57*r) for i in range(12)][::s],c)
        else:add(frame[::-1],ash)
        last=frame
    add(frame,steel)
    rail((-3.18,-40.5,3.15),(3.18,-40.5,3.15))
    pennant(lambda a,b,e:(a*.203,-40.24-.045*b-e,1.86+.164*b),deck)
    for s in sides:
        for x,y,z in [(2.64,-38,3.15),(3.59,-30,3.15),(4.18,19,5.59),(2.92,29,5.77),(1.57,35,6.32)]:
            box(s*x,y,z-.16,.75,1.39,.29,shade)
            for dy in (-.31,.31):
                post(s*x,y+dy,z+.13,.14,.45,black)
                post(s*x,y+dy,z+.58,.19,.075,steel)
        stripe(s*1.11,-39,3.165,s*1.11,-26,.13,black)
        rod((s*.79,33,6.5),(s*.78,38,6.92),.091,black)
        for y,z in [(-36,3.15),(33,6.07)]:
            post(s*.79,y,z-.12,.48,.49,steel)
            post(s*.79,y,z+.37,.29,.43,black)
            post(s*.79,y,z+.8,.39,.1,fog)
        rod((s*.28,-28,3.97),(s*1.94,-28,3.97),.58,'c1ae90',10)
        for x in (.38,1.81):
            rod((s*x,-28,3.97),(s*(x+.11),-28,3.97),.72,pale,10)
            box(s*x,-28,3.15,.16,.94,.74,steel)
    box(0,-30,3.15,1.27,1.24,.51,steel,.1)
    box(0,-30,3.66,1.09,1.09,.91,vermilion,.12)
    post(0,25.9,5.59,2.06,.47,shade,16)
    box(0,25.9,6.06,3.61,3.67,2.07,fog,.74,ash,t=.72)
    for y in (25.24,26.56):
        rod((-1.49,y,7.47),(-1.29,y,8.18),.041,steel)
        rod((-1.29,y,8.18),(1.29,y,8.18),.041,steel)
        rod((1.29,y,8.18),(1.49,y,7.47),.041,steel)


def platform():
    box(0,-14.1,3.15,6.43,19.8,2.47,ash,.38)
    box(0,-14.1,5.62,7.09,20.17,.25,fog,.47,sea)
    box(0,-19.92,5.87,8.67,10.44,.2,steel,.48,sea)
    for s in sides:
        stripe(s*3.94,-24.64,6.091,s*3.94,-15.2,.18,white)
        stripe(-4,s*4.72-19.92,6.091,4,s*4.72-19.92,.18,white)
        for i in range(5):
            y=-24.3+2.16*i
            rod((s*3.19,y+.35,4.81),(s*4.23,y+.35,5.95),.085,steel,4)
            rod((s*4.29,y,6.01),(s*4.92,y,6.35),.047,pale)
            if i<4:rod((s*4.92,y,6.35),(s*4.92,y+2.16,6.35),.046,pale)
        for y in (-21.94,-16,-8):access(s,3.21,y,3.15)
        for y in (-19,-11.4):grille(s,3.21,y,3.8,2.9)
        rescue(s,3.38,-14.67,4.68)
        rail((s*3.47,-14.67,5.87),(s*3.47,-4.59,5.87))
        for y in (-12.89,-6.63):
            rod((s*2.12,y,6.42),(s*3.41,y,6.42),.445,white,8)
            for x in (2.36,3.06):
                rod((s*x,y,6.42),(s*(x+.09),y,6.42),.47,shade,8)
                box(s*x,y,5.87,.12,.67,.33,steel)
    for i in range(-4,5):stripe(i*.83-.28,-20.54,6.094,i*.83+.28,-20.54,.33,white)
    pennant(lambda a,b,e:(a*.25,-23.33+b*.193,6.095+e),white)
    for x in (-2.95,-2.15):
        rod((x,-26.73,3.15),(x,-25.15,6.13),.073,steel)
        rod((x,-26.73,4.08),(x,-25.15,7.06),.042,fog)
        for y,z in [(-26.73,3.15),(-25.15,6.13)]:post(x,y,z,.044,.93,fog)
    for i in range(10):box(-2.55,-26.65+i*.158,3.37+i*.29,.81,.32,.09,pale)
    box(0,-24,3.26,3.09,.16,2.22,shade)
    for i in range(7):box(0,-24.13,3.39+.29*i,2.88,.12,.19,steel)
    for x in (.58,1.22):post(x,-24.39,3.15,.072,1.69,saffron)
    box(.9,-24.39,4.84,1.63,.23,.29,saffron)
    post(0,-10,5.87,1.98,.51,steel,14)
    post(0,-10,6.38,1.65,.28,deck,14)
    post(0,-10,6.66,1.33,1.36,ash,12,.71)
    oval(0,-10,8.03,.94,.94,.44,pale)


def bridgework():
    box(0,1,3.15,4.21,10.48,2.44,steel,.31,sea)
    box(0,9.02,5.59,6.62,15.4,2.39,ash,.48)
    box(0,9.02,7.98,9.59,15.68,.23,fog,.88,sea)
    box(0,11.71,8.21,6.87,9.57,1.25,fog,1.03)
    box(0,11.71,9.46,6.87,9.57,1.04,glass,1.03,dy=.33,t=1.045)
    box(0,12.04,10.5,7.77,10.52,.26,pale,1.2,sea)
    for i in range(-4,5):
        rod((i*.59,16.51,9.46),(i*.62,17.06,10.51),.066,fog,4)
    for s in sides:
        for y in range(8,16):
            rod((s*3.45,y,9.46),(s*3.61,y+.35,10.51),.074,fog,4)
            if y>9:box(s*3.32,y,6.94,.12,.57,.51,glass)
        rod((s*2.92,16,9.46),(s*3.05,16.52,10.51),.072,fog,4)
        box(s*4.62,11.86,8.21,.32,8.14,1.04,ash)
        box(s*3.81,15.83,8.21,1.61,.28,1.04,ash)
        post(s*4.55,15.66,9.25,.14,.29,green if s>0 else vermilion)
        rail((s*4.72,2.18,8.21),(s*4.72,7.91,8.21))
        for y in range(3,16,3):
            rod((s*3.22,y,6.71),(s*4.64,y,8.04),.112,steel,4)
        access(s,3.31,8.39,5.59)
        rescue(s,3.51,7.24,7)
        grille(s,3.31,4.76,6.07,2.1)
        # Small open launches slung either side of the waist.
        for y in (-2.44,1.01):
            rod((s*2.18,y,3.15),(s*2.3,y,7.11),.13,steel)
            rod((s*2.3,y,7.11),(s*3.64,y,7.48),.12,fog)
            rod((s*3.64,y,7.48),(s*3.64,y,5.12),.044,black)
        box(s*3.64,-.71,4.27,1.09,4.63,.79,orange,.4,deck,t=1.29)
        box(s*3.64,-.71,5.06,1.53,6.11,.18,white,.55,sea)
        for y in (-2.44,-.71,1.01):box(s*3.64,y,5.24,1.36,.38,.088,'c59965')
    # Oval section uptake with cut back cap.
    def band(y,z,w,d,slope):
        return [(w*cos(i*pi/8),y+d*sin(i*pi/8),z+slope*sin(i*pi/8)) for i in range(16)]
    loft([band(-4.93,5.55,1.94,2.99,0),band(-5.89,12.01,1.44,2.37,.54)],fog)
    loft([band(-5.89,12.01,1.46,2.39,.54),band(-6.12,13.27,1.42,2.32,.54)],black,ink)
    for s in sides:
        post(s*2.89,-8,5.87,.091,11.48,steel,5,.29)
        post(s*4.12,6.01,8.21,.093,9.26,steel,5,.33)


def mast():
    def node(a,b,i):
        r=1.62-.224*i
        return (a*r,4.05+b*r-.12*i,8.21+2.09*i)
    for a in sides:
        for b in sides:
            rod(node(a,b,0),node(a,b,6),.143,ash,5,.49)
            for i in range(6):
                c=steel if i<3 else black
                rod(node(a,b,i),node(b,-a,i),.065,c,4)
                rod(node(a,b,i),node(b,-a,i+1),.058,c,4)
        rod(node(a,-1,5),(a*4.11,2.41,8.21),.031,ink,3)
        rod(node(a,-1,5),(a*2.89,-8,17.32),.026,black,3)
    for i,w in [(2,4.09),(4,3.71),(6,1.22)]:
        x,y,z=node(0,0,i)
        box(0,y,z,2*w,.64,.16,black)
        box(0,y,z+.16,w*.87,1.65,.17,steel,.19,deck)
        for s in sides:
            rod((0,y,z-1.67),(s*w,y,z),.073,black)
            post(s*w,y,z+.16,.05,1.38,shade)
    post(0,3.33,21.08,.127,2.91,black)
    post(0,3.33,23.99,.155,.24,white)
    with moving('Bandeira',(0,3.33,23.54),'z',18,3):
        def fly(i,h):
            return (.14*sin(i*1.26),3.33-.29*i,23.54-.048*i-h+.07*sin(i*1.2))
        for i in range(10):
            for s in sides:
                add([fly(i,0),fly(i+1,0),fly(i+1,1.56),fly(i,1.56)][::s],green if i<4 else vermilion)
        rod((-.23,2.17,22.49),(-.05,2.17,22.49),.38,saffron,12)
        rod((-.25,2.17,22.49),(-.03,2.17,22.49),.23,white,8)


def semaphore():
    x,y,z=1.6,-18.74,6.07
    def p(a,b,c):return (x+a,y+b,z+c)
    for s in sides:
        box(*p(.055,s*.26,0),.37,.22,.16,black,.055)
        rod(p(0,s*.26,.11),p(.052,s*.2,.53),.103,indigo)
        rod(p(.052,s*.2,.53),p(0,s*.12,.94),.125,indigo)
        with moving('Sinal '+('A' if s>0 else 'B'),p(0,s*.252,1.44),'x',s*77,4 if s>0 else 6,0 if s>0 else 1):
            rod(p(0,s*.218,1.44),p(.056,s*.59,1.27),.117,indigo,7,.83)
            rod(p(.056,s*.59,1.27),p(.12,s*.93,1.19),.091,fog)
            oval(*p(.12,s*.94,1.19),.099,.115,.105,'dc995f',8)
            rod(p(.12,s*.82,1.24),p(.12,s*2.13,.72),.034,'dbb272')
            # Two triangular fields, rippled along the free edge.
            def cloth(a,b):
                return p(.12+.115*b*sin(5*a+2*b),s*(1.33+.79*a+.34*b),1.036-.315*a+.79*b)
            for i in range(4):
                a,b=i/4,(i+1)/4
                for t in sides:
                    for pts,c in [([(a,0),(b,0),(b,b),(a,a)],vermilion),
                                  ([(a,a),(b,b),(b,1),(a,1)],saffron)]:
                        add([cloth(*q) for q in dict.fromkeys(pts)][::t],c)
    box(*p(0,0,.87),.39,.48,.63,indigo,.076,t=1.09)
    box(*p(0,0,1),.456,.54,.48,'fa6127',.071,t=1.06)
    box(*p(0,0,1.19),.486,.57,.083,white,.072)
    box(*p(.238,0,1),.035,.055,.48,black)
    oval(*p(0,0,1.701),.173,.177,.221,'c1835c',10)
    oval(*p(.167,0,1.657),.052,.044,.057,"da9364",6)
    oval(*p(.035,0,1.807),.181,.191,.093,indigo)
    box(*p(.14,0,1.811),.314,.327,.046,white,.063)
    post(*p(0,0,1.85),.207,.112,white,10,.88)
    for s in sides:box(*p(.159,s*.073,1.723),.053,.134,.066,black)
    return p(.12,0,1.66)


if __name__=='__main__':
    begin('coutinho',81)
    shell()
    platform()
    bridgework()
    mast()
    focus=semaphore()
    print('TRIS',sum(len(f)-2 for f in base.f)+sum(len(f)-2 for part in parts for f in part[-2]))
    bake(base)
    soft_patch(base,1.6,-18.74,6.085,.69,.91,ink,sea)
    finish(focus)
