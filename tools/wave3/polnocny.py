"""Unnumbered Polish Północny. Imagined stores hatch drill, 1987."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import bake
from leygues import sheer_rail

sea='879ca3'
bilge='39464e'
teak='915248'
cream='e6d6ad'
sun='ffac36'
dungarees='24415c'
olive='54665c'
rope='c6ab79'


def shell():
    last=None
    for y,w,m,h in [
        (-36.5,3.76,3.56,3.3),(-33,4.27,4.08,3.3),(-28,4.62,4.5,3.3),
        (-21,4.75,4.71,3.3),(-14,4.75,4.71,3.3),(-7,4.75,4.71,3.3),
        (0,4.75,4.71,3.3),(6,4.75,4.71,3.3),(13,4.75,4.71,3.3),
        (18,4.75,4.71,3.3),(23,4.73,4.59,3.68),(28,4.62,4.33,4.06),
        (32,4.18,3.7,4.36),(34,3.66,3.13,4.51),(35.6,2.39,2,4.63),
        (36.5,.55,.42,4.7)]:
        d=2.45-1.33*(abs(y)/36.5)**5
        rake=1.48*max(y/36.5,0)**5
        u=y-rake
        half=[(w,y,h),(w,y,h-.16),(m,u,.53),(m*.998,u,.32),(m*.99,u,-.18),
              (m*.95,u-.11,-d*.65),(m*.78,u-.22,-d*.91),(m*.51,u-.25,-d)]
        row=half+[(-x,a,z) for x,a,z in half[::-1]]
        if not last:
            add(row[::-1],sea)
            rail((-w,y,h),(w,y,h))
            last=row
            continue
        cs=[pale,sea,shade,black,'aa5341',red,'7c3e34']
        join(last,row,[teak]+cs+['632f30']+cs[::-1])
        for s in sides:
            x,b,z=last[0]
            sheer_rail((s*x,b,z),(s*w,y,h),.84)
            def p(i,j,e=.035):
                a=V(last[1]).lerp(V(row[1]),i)
                b=V(last[2]).lerp(V(row[2]),i)
                X,Y,Z=a.lerp(b,j)
                return (s*(X+e),Y,Z)
            def patch(i,j,l,t,c,e=.035):
                add([p(i,j,e),p(i,j+t,e),p(i+l,j+t,e),p(i+l,j,e)][::s],c)
            if y<=28:
                rod(p(0,.53),p(1,.53),.105,bilge,6)
                rod(p(0,.50),p(1,.50),.053,steel,4)
                for i in (.11,.48,.83):
                    patch(i,.06,.055,.073,bilge)
                    patch(i,.133,.04,random.uniform(.08,.31),'827e73')
                    patch(i+.008,.133,.009,random.uniform(.05,.19),'a26444',.061)
                    patch(i,.91,.082,.09,'778281')
                if y<0:
                    for i in (.27,.59):
                        rod(p(i,.28,-.08),p(i,.28,.046),.163,pale,10)
                        rod(p(i,.28,.047),p(i,.28,.072),.122,ink,9)
            if y==32:
                for r,c,e in [(.22,bilge,.085),(.155,ink,.13)]:
                    add([p(.41+r*cos(i*pi/6),.46-r*.68*sin(i*pi/6),e)
                         for i in range(12)][::s],c)
                for i in range(4):patch(.27+.06*i,.605,.035,.16+.05*i,rust,.07)
            if y>=34:
                # Closed petals follow the rake all the way to the stem.
                rod(p(0,.02),p(1,.02),.065,shade)
                rod(p(0,.97),p(1,.97),.073,bilge)
                if y==34:
                    rod(p(.39,.01),p(.39,.98),.061,black)
                    for j in (.07,.36,.78):
                        rod(p(.39,j),p(.39,j+.14),.129,ash,7)
        last=row
    add(row,sea)
    rod((0,36.5,4.68),(0,35.02,.42),.063,black)
    post(0,35.59,4.61,.049,2.13,ash)


def shelter():
    # Long, nearly full-beam after casing with a jog down to the stern.
    box(0,-13,3.3,8.98,32,2.41,sea,.35)
    box(0,-13,5.71,9.24,32.22,.17,pale,.44,teak)
    box(0,-10.8,5.88,6.23,14.56,2.46,ash,.52)
    box(0,-10.8,8.34,6.52,14.76,.19,pale,.57,bilge)
    for s in sides:
        rail((s*4.51,-28.6,5.88),(s*4.51,2.56,5.88))
        for j in range(17):
            y=-27.25+j*1.78
            x=s*4.49
            if j in (2,11):
                box(x,y,3.43,.109,1.01,1.98,shade)
                box(x+s*.067,y,3.49,.08,.86,1.84,ash)
                box(x+s*.127,y-.26,4.31,.075,.24,.057,black)
            else:
                rod((x,y,4.97),(x+s*.07,y,4.97),.194,pale,9)
                rod((x+s*.07,y,4.97),(x+s*.098,y,4.97),.146,ink,9)
            box(x,y+.66,3.3,.072,.078,2.4,steel)
        for j in range(7):
            box(s*3.116,-16.65+1.96*j,7.28,.075,.68,.48,glass)
        for j in range(4):
            y=-15.32+j*2.21
            x=s*3.84
            rod((x,y-.92,6.53),(x,y+.92,6.53),.48,white,10)
            for t in sides:
                box(x,y+t*.61,5.88,1,.095,.32,shade)
                rod((x,y+t*.55,6.53),(x,y+t*.65,6.53),.497,steel,9)
        # Raked vent cowls with soot-black lips.
        x=s*2.48
        box(x,-20.73,5.88,2.17,4.15,3.84,ash,.48,dy=-.65,t=.86)
        box(x,-21.38,9.72,1.87,3.57,.89,black,.413,dy=-.16)
        for j in range(6):
            box(x+s*(1.05-.009*j),-20.96,6.53+.214*j,.128,2.83,.107,bilge)
        for t in sides:post(x,-21.54+t*.67,10.61,.54,.37,ink,10)
        for j in range(9):box(s*2.86,3.24,3.49+.28*j,.66,.15,.078,ash)
        for t in sides:post(s*2.86+.32*t,3.24,3.3,.044,2.89,steel)
    rail((-4.22,-29,5.88),(4.22,-29,5.88))
    box(0,-6.59,8.53,6.05,5.03,1.22,ash,.86)
    box(0,-6.59,9.75,6.05,5.03,.96,glass,.86,dy=.23)
    box(0,-6.36,10.71,6.55,5.41,.19,pale,.95,bilge)
    for j in range(-3,4):
        x=j*.702
        box(x,-4.064,9.75,.097,.128,.96,pale,dy=.23)
        if j!=3:
            rod((x+.094,-3.997,9.81),(x+.52,-3.79,10.58),.024,black,4)
    for s in sides:
        for j in range(5):
            box(s*3.02,-8.24+.827*j,9.75,.118,.109,.96,pale,dy=.23)
        box(s*3.68,-6.77,8.36,1.67,4.47,.17,pale,.19,bilge)
        box(s*3.59,-4.72,8.53,1.75,.19,1.1,steel)
        rail((s*4.46,-8.77,8.53),(s*4.46,-4.72,8.53))
        rod((s*3.16,-6.77,7.35),(s*4.39,-6.77,8.37),.113,steel)
        box(s*4.44,-5,9.53,.22,.53,.19,'47986a' if s>0 else 'b33427')


def mast():
    def leg(s,t,i):
        return s*(1.32-.166*i),-11.43+t*(1.21-.146*i)-.147*i,8.53+i*1.69
    for s in sides:
        for t in sides:
            rod(leg(s,t,0),leg(s,t,7),.112,shade,6,.51)
            for i in range(7):
                rod(leg(s,t,i),leg(t,-s,i+1),.049,steel,4)
                rod(leg(s,t,i),leg(t,-s,i),.054,steel,4)
        for i,w in [(3,4.72),(5,3.39),(7,1.67)]:
            _,y,z=leg(0,0,i)
            rod((0,y,z),(s*w,y,z),.086,pale,6)
            rod(leg(s,0,i-1),(s*w*.87,y,z),.057,steel,4)
            post(s*w,y,z,.049,.88,shade)
            post(s*w,y,z+.88,.106,.19,white)
            if i==3:rod((s*w,y,z),(s*4.4,-15.36,5.88),.02,rope,3)
        rod((s*2.54,-16.63,8.53),(s*3.29,-18.9,17.04),.075,deck,5,.24)
    box(0,-11.26,13.41,3.15,3.82,.19,pale,.37,bilge)
    post(0,-10,13.6,.43,.54,steel)
    oval(0,-10,14.76,.91,.91,.94,pale,12)
    box(0,-11.93,17,2.1,4.16,.18,pale,.4,bilge)
    post(0,-10.42,17.18,.31,.53,ash)
    with moving('White scanner',(0,-10.42,17.64),'z',360,4):
        post(0,-10.42,17.62,.18,.33,shade)
        box(0,-10.42,17.95,2.72,.37,.31,white,.11)
    post(0,-12.46,20.28,.109,2.67,shade,6,.64)
    post(0,-12.46,22.95,.122,.19,white)
    post(0,-35.97,3.3,.071,4.38,ash)
    with moving('Polish colours',(0,-35.97,7.56),'z',-27,3):
        def point(i,j):
            return .52*i+.146*sin(10*i),-35.97-2.49*i,7.56-1.52*j-.26*i
        for i in range(12):
            for j,c in enumerate([white,'ce2141']):
                for s in sides:
                    add([point((i+a)/12,(j+b)/2) for a,b in [(0,0),(1,0),(1,1),(0,1)]][::s],c)


def fittings():
    for s in sides:
        for y,x,z in [(-34,3,3.3),(-31,3.52,3.3),(5,3.97,3.3),(17,3.94,3.3),
                      (24,3.81,3.76),(30,3.41,4.21)]:
            box(s*x,y,z-.081,.72,1.46,.204,steel,.104)
            for j in sides:
                post(s*x,y+j*.36,z+.123,.142,.41,black)
                post(s*x,y+j*.36,z+.533,.194,.072,shade)
        for y,z in [(-25.6,5.88),(-31.44,3.3),(5.66,3.3),(16.02,3.3)]:
            x=s*1.48
            box(x,y,z,2.56,3.36,.47,shade,.26)
            box(x,y,z+.47,2.68,3.48,.72,olive,.28,t=.86)
            for j in sides:
                a=y+j*.94
                box(x,a,z+1.19,2.36,.07,.032,rope)
                for t in sides:
                    rod((x+t*1.37,a,z+.43),(x+t*1.16,a,z+1.2),.032,rope,4)
        x=s*1.42
        box(x,27.52,3.92,1.61,2.54,.28,shade,.24)
        post(x,27.52,4.2,.69,.44,black,12)
        post(x,27.52,4.64,.52,.49,steel,12)
        post(x,27.52,5.13,.63,.12,pale,12)
        rod((x,28,4.5),(s*2.32,32.32,4.61),.09,bilge)
        # Match the circular line coils to the rising deck.
        start=len(base.v)
        for j in range(6):circle(x,25.41,3.319,.207+.064*j,.062,rope)
        for i in range(start,len(base.v)):
            a,b,z=base.v[i]
            base.v[i]=(a,b,z+.076*(b-18))
        rod((s*2.81,18,3.32),(s*2.81,26,3.93),.054,cream,4)
        for x,y,z in [(4.76,16,3.76),(4.6,-7.97,6.36),(4.29,29,4.57)]:
            def rim(i):
                return (s*x,y+.39*cos(i*pi/8),z+.39*sin(i*pi/8))
            for i in range(16):
                rod(rim(i),rim(i+1),.089,orange if i%4 else white,4)
    box(0,21.67,3.34,4.32,5.76,.72,steel,.38,olive)
    for i in range(6):
        box(0,19.56+i*.85,4.06,3.97,.094,.066,ash)


def hatches():
    # Two leaves over a raised well. Machinery-yellow ribs inside each door.
    box(0,11,3.301,4.52,5.11,.047,ink)
    for s in sides:
        x=s*2.18
        box(x,11,3.3,.16,5.13,.68,shade)
        box(0,11+s*2.48,3.3,4.23,.17,.68,steel)
        for i in range(9):
            y=8.74+i*.56
            box(s*2.29,y,3.3,.14,.127,.67,ash)
            stripe(s*2.38,y-.14,3.32,s*2.68,y+.12,.153,gold)
        for j in sides:
            y=11+s*2.48
            box(j*1.49,y,3.94,.47,.34,.17,deck)
            # Strapped stores seen in the hatch as the covers part.
            box(s*.98,11+j,3.35,1.74,1.87,.425,'b18354',.064,rope)
            for t in sides:
                box(s*.98+t*.52,11+j,3.775,.082,1.84,.022,bilge)
        a=11+s*2.48
        with moving('Forward cover' if s>0 else 'After cover',(0,a,4.11),'x',-s*69,12):
            rod((-2.34,a,4.11),(2.34,a,4.11),.127,steel,10)
            box(0,a-s*1.26,4.06,4.44,2.36,.137,'c88334',.043,'586f72')
            for x in (-1.88,-.94,0,.94,1.88):
                box(x,a-s*1.27,3.955,.108,2.04,.106,sun)
                box(x,a-s*1.27,4.197,.091,2.01,.041,steel)
            for u in (.31,2.24):
                box(0,a-s*u,3.955,4.05,.108,.106,sun)
                box(0,a-s*u,4.197,4.18,.083,.04,cream)
            for j in range(13):
                box(-1.99+j*.33,a-s*2.396,4.057,.16,.098,.15,gold)
            for t in sides:
                x=t*1.44
                box(x,a-s*1.91,4.25,.51,.083,.062,bilge)
                for j in sides:post(x+j*.21,a-s*1.91,4.19,.049,.067,bilge)
    # Lever pivot and the worker's shoulder share a transverse axis.
    box(2.61,10.62,3.3,.42,.46,1.18,steel,.069)
    rod((2.39,10.62,4.48),(2.88,10.62,4.48),.155,deck,10)
    def p(x,y,z):
        return 3.26+x,10.62+y,3.3+z
    for s in sides:
        box(*p(s*.186,s*.11+.057,0),.174,.373,.135,black,.049)
        rod(p(s*.186,s*.11,.11),p(s*.16,.069,.48),.098,dungarees,7,1.19)
        rod(p(s*.16,.069,.46),p(s*.116,0,.86),.118,dungarees,7,1.13)
    post(*p(0,0,.784),.219,.18,dungarees)
    post(*p(0,0,.91),.208,.49,orange,9,1.34)
    post(*p(0,0,1.04),.232,.069,cream)
    post(*p(0,0,1.29),.271,.049,sun)
    oval(*p(0,.065,1.579),.146,.155,.201,'b97854',8)
    post(*p(0,.045,1.641),.179,.104,sun,10,.81)
    box(*p(0,.167,1.63),.329,.29,.034,gold,.073)
    rod(p(.205,.004,1.33),p(.33,.19,1.023),.109,dungarees)
    rod(p(.33,.19,1.023),p(.219,.365,1.24),.092,dungarees)
    oval(*p(.197,.398,1.27),.088,.088,.103,cream,6)
    with moving('Working the hatch lever',p(0,0,1.18),'x',46,12):
        rod(p(-.53,0,1.18),p(-.53,.64,.91),.053,sun,8)
        rod(p(-.58,.64,.91),p(-.22,.64,.91),.068,black,7)
        rod(p(-.196,0,1.303),p(-.314,.256,.991),.113,dungarees,7)
        rod(p(-.314,.256,.991),p(-.337,.573,.922),.098,dungarees,7)
        rod(p(-.337,.477,.941),p(-.337,.55,.926),.101,gold,7)
        oval(*p(-.337,.634,.91),.097,.113,.104,cream,7)


begin('polnocny',73)
for build in (shell,shelter,mast,fittings,hatches):
    build()
    print(build.__name__,sum(len(f)-2 for f in base.f),sum(len(f)-2 for part in parts for f in part[-2]))
bake(base,1.91)
finish((.85,11,4.55))
