"""Volksmarine escort. A wind reading between two ventilators."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import waterline_fade,bake
from leygues import sheer_rail

haze='97a8ad'
floor='76564b'
navy='233652'
sun='ff7029'
rope='d4b886'


def shell():
    last=None
    # The long raised waist ends abruptly at the boat wells.
    for y,w,b,h in [
        (-37.6,3.39,3.13,2.45),(-34,3.76,3.58,2.45),(-29,4.22,4,2.45),
        (-24,4.55,4.36,2.45),(-18,4.76,4.61,2.45),(-12,4.88,4.74,2.45),
        (-7,4.89,4.78,2.45),(0,4.89,4.79,2.45),(8,4.88,4.72,2.45),
        (14,4.82,4.55,2.45),(19,4.63,4.22,2.45),(24,4.21,3.57,2.59),
        (28,3.58,2.81,2.81),(32,2.49,1.76,3.29),(35,1.32,.88,3.94),
        (37.6,.035,.018,4.59)]:
        u=y-4.19*max(0,y/37.6)**5
        d=2.78-1.92*(abs(y)/37.6)**6
        side=[(w,y,h),(w,y,h-.16),(b,u,.45),(b*.996,u,.27),
              (b*.982,u,-.35),(b*.84,u,-.71*d),(b*.49,u,-d*.96),(b*.17,u,-d)]
        row=side+[(-x,a,z) for x,a,z in side[::-1]]
        upper=[(w,y,h),(w-.09,y,5.08),(-w+.09,y,5.08),(-w,y,h)][::-1]
        if last:
            cols=['364550',steel,white,black,'9c4a3b',red,'733232']
            join(last,row,[floor]+cols+['672d29']+cols[::-1])
            waterline_fade(base,0.67)
            raised=-12<y<=19
            if raised:
                join(prev,upper,[shade,haze,floor,haze])
            for s in sides:
                x,a,z=last[0]
                if raised:
                    sheer_rail((s*(x-.09),a,5.08),(s*(w-.09),y,5.08),.85)
                    rod((s*(x-.09),a,5.04),(s*(w-.09),y,5.04),.083,pale,4)
                    for i in range(1,int(y-a)):
                        l=a+i
                        if -9<l<1:
                            box(s*4.81,l,3.32,.09,.62,1.17,shade)
                            for k in range(4):
                                box(s*4.87,l,3.47+k*.24,.07,.62,.09,pale)
                        else:
                            r=x+(w-x)*i/(y-a)-.04
                            rod((s*(r-.07),l,4.21),(s*(r+.045),l,4.21),.173,deck,9)
                            rod((s*(r+.04),l,4.21),(s*(r+.07),l,4.21),.127,ink,8)
                else:
                    sheer_rail((s*x,a,z),(s*w,y,h),.84)
                def panel(i,j,e=.026):
                    p=V(last[1]).lerp(V(row[1]),i)
                    q=V(last[2]).lerp(V(row[2]),i)
                    r,l,t=p.lerp(q,j)
                    return (s*(r+e),l,t)
                if y==35:
                    for r,c,e in [(.2,pale,.048),(.15,deck,.079),(.11,ink,.094)]:
                        add([panel(.48+r*cos(i*pi/6),.35-r*.72*sin(i*pi/6),e)
                             for i in range(12)][::s],c)
                elif y<35:
                    for i in (.23,.72):
                        add([panel(a,b) for a,b in [(i,.06),(i,.14),(i+.082,.14),(i+.082,.06)]][::s],deck)
                        add([panel(i,.14),panel(i+.039,random.uniform(.28,.63)),panel(i+.076,.14)][::s],'857c73')
        else:
            add(row[::-1],steel)
            rail((-w,y,h),(w,y,h),.84)
        if y==-12:add(upper[::-1],steel)
        if y==19:add(upper,haze)
        last,prev=row,upper
    add(row,steel)


def ringbuoy(x,y,z):
    def rim(i):
        return (x,y+.358*cos(i*pi/8),z+.358*sin(i*pi/8))
    for i in range(16):
        rod(rim(i),rim(i+1),.09,white if i%4==0 else sun,4)


def pilot():
    box(0,6,5.08,7.12,10.9,2.39,haze,.95)
    box(0,6,7.47,7.47,11.19,.19,pale,1.04,floor)
    box(0,6.92,7.66,6.31,7.91,1.23,ash,1.3)
    box(0,6.92,8.89,6.31,7.91,1.02,glass,1.3,dy=.23)
    box(0,7.15,9.91,6.93,8.53,.21,pale,1.43,deck)
    for i in range(-3,4):
        x=i*.61
        box(x,10.89,8.89,.09,.134,1.02,pale,dy=.23)
        if i<3:
            box(x+.305,11.12,9.64,.51,.053,.247,'477482',dy=.056)
            rod((x+.46,10.99,8.94),(x+.17,11.17,9.76),.022,black,4)
    for s in sides:
        for j in range(7):
            box(s*3.16,4.26+.887*j,8.89,.11,.099,1.02,pale,dy=.23)
        box(s*2.5,10.237,8.89,.143,.134,1.02,pale,dy=.23)
        box(s*3.61,7.49,7.66,1.96,5.57,.94,haze,.32,floor)
        box(s*3.61,7.49,8.6,2.01,5.61,.097,pale,.36,deck)
        box(s*4.46,9.5,8.697,.37,.59,.29,'49bc85' if s>0 else 'e74333')
        ringbuoy(s*3.68,7.61,6.24)
        for y in (2.63,5.9,9.36):
            box(s*3.56,y,6.42,.13,.74,.56,deck)
            box(s*3.64,y,6.47,.07,.61,.46,glass)
        box(s*3.58,4.21,5.27,.19,1.02,1.97,shade)
        box(s*3.69,4.21,5.34,.09,.89,1.82,pale)
        box(s*3.77,4.39,6.13,.09,.36,.067,deck)
        rod((s*3.71,4.21,6.77),(s*3.8,4.21,6.77),.17,glass,9)
        rail((s*3.68,1.51,7.66),(s*3.68,4.68,7.66))
    for i in range(-3,4):
        box(.71*i,11.47,6.39,.55,.113,.49,glass)
    rail((-1.95,11.31,10.12),(1.95,11.31,10.12),.77)


def skyline():
    # Deep fairing, open braces, white crown and an offset after spar.
    box(0,2.53,7.66,5.6,4.07,2.67,haze,.58,deck,t=.85)
    box(0,2.53,10.33,3.71,3.1,2.75,steel,.57,deck,t=.69)
    for s in sides:
        for d in sides:
            rod((s*1.25,2.53+d*1.05,13.08),(s*.88,2.53+d*.69,15.93),.137,shade)
            rod((s*1.25,2.53+d*1.05,13.08),(-s*.88,2.53+d*.69,15.93),.066,ash,4)
            rod((s*1.25,2.53+d*1.05,13.08),(s*.88,2.53-d*.69,15.93),.062,ash,4)
        rod((0,2.53,14.72),(s*4.66,2.53,15.12),.106,steel)
        rod((s,2.53,13.16),(s*4.36,2.53,15.11),.062,shade)
        for j in range(3):
            x=s*(2.33+1.16*j)
            post(x,2.53,14.88+.1*j,.04,1.09,steel)
            post(x,2.53,15.97+.1*j,.09,.16,white)
        rod((s*4.66,2.53,15.12),(s*3.82,-11,5.08),.022,rope,3)
        rod((s*3.47,.89,7.66),(s*3.63,-1.18,15.7),.069,deck,5,.24)
    post(0,2.53,15.84,1.81,.28,shade,14)
    post(0,2.53,16.12,1.59,1.67,'d0d6ce',16,.94)
    oval(0,2.53,17.71,1.56,1.56,1.57,'d0d6ce',16)
    rod((0,1.94,12.72),(0,-1.36,16.18),.134,deck)
    rod((0,2.53,15.45),(0,-1.36,16.18),.122,shade)
    post(0,-1.36,16.08,.102,6.15,deck,6,.43)
    for z,w in [(17.05,2.65),(19.97,1.69),(21.18,1.05)]:
        rod((-w,-1.36,z),(w,-1.36,z),.072,shade)
        for s in sides:
            rod((0,-1.36,z-.81),(s*w*.95,-1.36,z),.045,steel)
            post(s*w,-1.36,z,.048,.48,ash)
    rod((0,-1.36,16.62),(0,-3.52,21.13),.089,deck,5,.42)
    for i in range(4):
        y=-1.82-i*.48
        rod((-.49,y,17.58+i),( .49,y,17.58+i),.054,steel)
    box(0,4.78,14.42,1.93,3.09,.163,pale,.41)
    post(0,5.55,14.56,.24,.44,shade)
    with moving('Harbour sweep',(0,5.55,14.95),'z',360,4):
        post(0,5.55,14.93,.151,.32,ash)
        box(0,5.55,15.25,3.13,.43,.36,white,.13)


def after():
    box(0,-18.65,2.45,6.44,10.02,2.32,haze,.59)
    box(0,-18.65,4.77,6.73,10.24,.21,pale,.67,floor)
    box(0,-20.86,4.98,3.65,3.76,4.73,ash,.62,deck,t=.61)
    box(0,-20.86,9.71,3.81,3.74,.23,steel,.86,deck)
    post(0,-20.86,9.94,.81,.69,shade,10)
    oval(0,-20.86,11.17,.98,1.06,.96,haze,10)
    for s in sides:
        rail((s*1.81,-21.84,9.94),(s*1.81,-19.88,9.94),.7)
        rail((s*3.29,-23,4.98),(s*3.29,-14.33,4.98),.77)
        ringbuoy(s*3.37,-19.98,3.59)
        for y in (-22.02,-17.84,-15.19):
            box(s*3.22,y,3.02,.16,1.97,1.24,deck)
            for j in range(6):
                box(s*3.32,y,3.14+.18*j,.12,1.92,.078,ash)
        for y in (-7.76,-5.24,-2.72):
            x=s*3.68
            rod((x,y-1.07,5.78),(x,y+1.07,5.78),.51,white,10)
            for d in sides:
                box(x,y+d*.63,5.08,1.08,.141,.35,shade)
                rod((x,y+d*.63,5.78),(x,y+d*.76,5.78),.541,steel,10)
        for x,y,z in [(2.66,-35,2.45),(3.87,-26,2.45),(3.4,23,2.51),(1.74,31,3.13)]:
            box(s*x,y,z-.13,.59,1.38,.26,steel)
            for d in sides:
                post(s*x,y+d*.34,z+.13,.15,.42,black)
                post(s*x,y+d*.34,z+.55,.187,.088,shade)
        rod((s*1.73,29,3.55),(s*.58,33.25,3.84),.104,deck,6)
        post(s*1.73,29,2.84,.41,.76,shade)
        post(s*1.73,29,3.6,.51,.117,black)
    post(0,34.3,3.68,.082,5.46,ash,6,.63)
    rod((-1.02,34.3,7.8),(1.02,34.3,7.8),.061,steel)
    # Wooden cutter with an olive tarpaulin, carried to port.
    x=-2.41
    for y in (-18.41,-14.86):
        rod((-.83,y,4.98),(-.83,y,7.81),.116,steel)
        rod((-.83,y,7.76),(x,y,8.16),.123,pale)
        rod((-.83,y,6.85),(x,y,8.16),.084,shade)
        post(x,y,6.12,.043,2.04,rope)
    box(x,-16.61,5.13,1.3,4.14,.76,'8f5941',.62,t=1.38)
    box(x,-16.61,5.89,1.86,5.82,.14,white,.88)
    box(x,-16.61,6.03,1.77,5.74,.29,'546353',.86,t=.73)
    for y in (-29.16,23.83):
        box(0,y,2.4,3.7,4.78,.72,shade,.74)
        box(0,y,3.12,3.91,4.83,1.6,'636f67',.83,t=.72)
        for d in sides:
            a=y+d*.87
            box(0,a,4.72,2.82,.078,.037,rope)
            for s in sides:
                rod((s*1.97,a,3.12),(s*1.41,a,4.76),.042,rope,4)
    for j in range(4):
        circle(1.37,-33.41,2.46,.34+.087*j,.082,rope)
    for s in sides:
        rod((s*.48,-24.99,2.45),(s*.48,-23.73,5.48),.056,pale)
    for j in range(9):
        box(0,-24.88+.117*j,2.69+.28*j,1.01,.21,.089,steel)
    rail((-2.55,-13.64,4.98),(2.55,-13.64,4.98),.81)


def vent(y,label,delay):
    x=1.97
    post(x,y,4.98,.492,.13,shade,14)
    post(x,y,5.11,.328,.84,ash,14)
    for i in range(8):
        post(x+.412*cos(i*pi/4),y+.412*sin(i*pi/4),5.11,.031,.047,deck,5)
    post(x,y,5.84,.399,.099,deck,14)
    with moving(label,(x,y,5.94),'z',104,12,delay):
        # Flare the rolled rim from a quarter bend.
        def section(a,r,advance=0):
            t=radians(a)
            axis=V((cos(.91),-sin(.91),0))
            right=V((sin(.91),cos(.91),0))
            up=V((0,0,1))
            p=V((x,y,5.91))+axis*(.39*(1-cos(t))+advance)+up*.39*sin(t)
            return [p+r*(right*cos(i*pi/8)+(up*sin(t)-axis*cos(t))*sin(i*pi/8)) for i in range(16)]
        prev=section(0,.355)
        for angle,r,l,c in [(22,.352,0,white),(48,.35,0,white),(72,.356,0,white),
                            (90,.37,0,white),(90,.47,.21,pale),(90,.483,.253,white),
                            (90,.415,.26,white),(90,.312,.04,'c1442f'),(90,.26,-.06,'782c27')]:
            row=section(angle,r,l)
            join(prev,row,c)
            prev=row
        add(prev,ink)


def watch():
    vent(-17.92,'After cowl',0)
    vent(-15.24,'Forward cowl',.68)
    def p(a,b,z):
        return (2.24+a,-16.58+b,4.98+z)
    for s in sides:
        box(*p(.066,s*.166,0),.34,.173,.136,black,.049)
        rod(p(0,s*.166,.1),p(.052,s*.16,.49),.098,navy,7,1.19)
        rod(p(.052,s*.16,.46),p(0,s*.102,.91),.116,navy,7,1.18)
    post(*p(0,0,.844),.218,.32,navy)
    post(*p(0,0,.943),.197,.485,sun,10,1.33)
    post(*p(0,0,1.063),.222,.062,white,10,1.044)
    post(*p(0,0,1.393),.219,.09,navy)
    oval(*p(.048,0,1.59),.137,.149,.187,'bc815d',9)
    post(*p(.04,0,1.687),.176,.109,white,10,.91)
    box(*p(.18,0,1.674),.191,.244,.037,navy,.069)
    box(*p(.17,0,1.564),.067,.064,.081,'c6906d',.022)
    rod(p(0,.198,1.328),p(.16,.298,1.01),.103,navy)
    rod(p(.16,.298,1.01),p(.33,.042,1.24),.091,navy)
    oval(*p(.33,.036,1.24),.089,.083,.089,white,6)
    rod(p(0,-.2,1.329),p(.32,-.344,1.215),.11,navy,7)
    rod(p(.32,-.344,1.215),p(.58,-.334,1.486),.096,navy,7,.9)
    oval(*p(.593,-.334,1.509),.098,.084,.092,white,7)
    post(*p(.615,-.334,1.407),.049,.432,black)
    post(*p(.615,-.334,1.613),.071,.163,gold)
    with moving('Wind cups',p(.615,-.334,1.826),'z',360,2):
        post(*p(.615,-.334,1.804),.044,.118,ash)
        for i in range(3):
            a=tau*i/3
            u=V((cos(a),sin(a),0))
            v=V((-sin(a),cos(a),0))
            hub=V(p(.615,-.334,1.884))
            tip=hub+.205*u
            rod(hub,tip,.017,pale,5)
            rod(tip-.066*v,tip+.038*v,.041,gold,9,1.95)
            rod(tip+.038*v,tip+.044*v,.068,ink,9)


begin('parchim',75.2)
for build in (shell,pilot,skyline,after,watch):
    build()
bake(base,1.8)
finish((2.24,-16.58,6.04))
