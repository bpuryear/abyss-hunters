"""Finnish Helsinki class, 1987 exterior impression. Imagined window wash."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import bake
from leygues import sheer_rail

D=2.05
pine='435954'
reed='798876'
mist='a3b2ab'
stone='546668'
orange='ff6127'
rope='c8ae83'
navy='233a50'
floor='465653'


def plating():
    last=None
    for n,(y,w,m,z) in enumerate([
            (-22.5,3.55,3.33,D),(-20,3.79,3.56,D),(-16,4.03,3.79,D),
            (-13,4.19,3.89,D),(-10,4.31,4.01,D),(-6,4.41,4.11,D),
            (-2,4.45,4.15,D),(2,4.45,4.13,D),(6,4.36,3.99,D),
            (9,4.12,3.69,2.23),(12,3.65,3.08,2.51),(15,2.96,2.26,2.88),
            (18,2.01,1.36,3.29),(20,1.18,.71,3.58),(22.5,.035,.018,3.99)]):
        a=max(-y/22.5,0)**7
        b=max(y/22.5,0)**4
        u=y-2.85*b
        d=1.98-.88*a-.88*b
        r=[(w,y,z),(w,y,z-.14),(m,u,.32),(m+.034,u,.21),(.986*m,u,-.19),
           (.89*m,u+.39*a,-.43*d),(.47*m,u+.73*a,-.81*d),(.12*m,u+a,-d)]
        row=r+[(-x,l,h) for x,l,h in reversed(r)]
        if last:
            c=[mist,stone,shade,black,'98493d',red,'76362d']
            join(last,row,[floor]+c+['622e2a']+c[::-1])
            for s in sides:
                p=(s*last[0][0],*last[0][1:])
                sheer_rail(p,(s*w,y,z),.71 if y<15 else .38)
                rod((p[0],p[1],p[2]-.12),(s*w,y,z-.12),.053,black)
                def side(i,j,offset=.016):
                    x,l,h=V(last[1]).lerp(V(last[2]),j).lerp(V(row[1]).lerp(V(row[2]),j),i)
                    return (s*(x+offset),l,h)
                # Faceted fields run from the gunwale to the chine.
                for j in range(3):
                    lo=j/3
                    hi=lo+1/3
                    a,b,c,d=[side(i,k) for i,k in [(0,lo),(0,hi),(1,hi),(1,lo)]]
                    colors=(mist,pine,reed,stone)
                    add([a,b,c][::s],colors[(n+j//2)%4])
                    add([a,c,d][::s],colors[(n+1+j//2)%4])
                if y<=12:
                    for i in (.16,.73):
                        add([side(i,.09,.047),side(i+.01,.49,.047),side(i+.04,.09,.047)][::s],'756f60')
                        add([side(i-.045,.04,.06),side(i-.045,.12,.06),
                             side(i+.046,.12,.06),side(i+.046,.04,.06)][::s],black)
                elif y==20:
                    for radius,c,e in [(.145,pale,.067),(.109,ink,.089)]:
                        add([side(.51+radius*cos(i*pi/6),.33-.65*radius*sin(i*pi/6),e)
                             for i in range(12)][::s],c)
        else:
            add(row[::-1],pine)
            rail((-w,y,z),(w,y,z),.71)
        last=row
    add(row,stone)


def cabin():
    box(0,.94,D,5.12,15.32,2.33,reed,.88)
    box(0,.94,4.38,5.55,15.66,.16,mist,.93,floor)
    box(0,4.93,4.54,4.74,5.68,1.06,stone,.74)
    box(0,4.93,5.6,4.74,5.68,.97,glass,.74,dy=.29)
    box(0,5.22,6.57,5.24,6.05,.19,mist,.87,floor)
    for i in range(-3,4):
        x=i*.54
        box(x,7.78,5.6,.084,.096,.97,pale,dy=.29)
        if i<3:
            box(x+.27,8.035,6.36,.46,.062,.16,'518395',dy=.05)
            rod((x+.09,7.87,5.7),(x+.41,8.11,6.49),.019,black)
    for s in sides:
        for i in range(7):
            box(s*2.37,2.83+i*.7,5.6,.102,.094,.97,mist,dy=.29)
        box(s*2.98,4.92,4.37,1.39,5.17,.17,mist,.32,floor)
        box(s*3,7.29,4.54,1.28,.25,1.02,reed)
        box(s*3.55,6.63,4.54,.18,1.35,1.02,pine)
        box(s*3.66,6.67,5.16,.13,.53,.29,'338774' if s>0 else red)
        rail((s*3.56,2.65,4.54),(s*3.56,5.95,4.54))
        rail((s*2.65,-5.73,4.54),(s*2.65,2.66,4.54))
        for y in (-2.74,4.77):
            box(s*2.59,y,D+.16,.11,1,1.98,pine)
            box(s*2.66,y,D+.24,.08,.85,1.82,mist)
            box(s*2.71,y,D+1.4,.05,.46,.42,glass)
            box(s*2.74,y+.24,D+1,.086,.25,.068,black)
            for j in sides:
                box(s*2.72,y-.41,D+1+j*.5,.077,.11,.085,steel)
        for y in (-.42,2.25,6.54):
            box(s*2.59,y,D+.95,.09,1.82,1.24,pine)
            box(s*2.64,y,D+1.02,.052,1.68,1.09,glass)
            box(s*2.69,y,D+.97,.14,1.84,.072,mist)
            for j in range(3):
                box(s*2.67,y-.64+.18*j,D+1.08,.012,.049,.95,'396075',dy=.38)
        box(s*2.58,-4.6,D+.45,.11,1.81,1.42,black)
        for j in range(8):
            box(s*2.66,-4.6,D+.49+.171*j,.14,1.78,.071,stone)
        for y in (-4.53,-2.41):
            x=s*1.79
            rod((x,y-.86,5.11),(x,y+.86,5.11),.44,white,12)
            for j in sides:
                box(x,y+.51*j,4.54,.98,.142,.38,stone)
                rod((x,y+.51*j,5.11),(x,y+.61*j,5.11),.469,shade,12)
        def rim(i):
            return (s*3.71,6.52+.33*cos(i*pi/8),4.95+.33*sin(i*pi/8))
        for i in range(16):
            rod(rim(i),rim(i+1),.081,white if i%4==0 else orange,5)


def skyline():
    # Swept tripod with a forward shelf and a stepped cap.
    cap=(0,-1.44,12.59)
    for s in sides:
        foot=(s*1.47,1.64,4.54)
        rod(foot,cap,.214,stone,8,.47)
        rod((s*2.39,2.21,4.54),(s*3.35,.38,11.52),.056,black,6,.21)
        rod((s*1.94,4.81,6.76),(s*2.84,3.17,9.77),.062,shade,5,.32)
        for z,w in [(8.71,3.44),(11.82,2.49)]:
            x,y,h=V(foot).lerp(V(cap),(z-4.54)/8.05)
            rod((0,y,z),(s*w,y,z),.103,mist)
            rod((x,y,z),(0,-1.77,z),.081,steel)
            rod((0,-1.77,z-.85),(s*w*.89,y,z),.073,stone)
            post(s*w,y,z,.051,.58,steel)
            post(s*w,y,z+.58,.087,.17,white)
        rod((s*2.49,-1.15,11.82),(s*2.44,-5.6,4.54),.017,rope,3)
    rod((0,-1.92,4.54),cap,.43,reed,10,.66)
    box(0,-1.44,12.5,1.42,1.34,.17,mist,.29)
    post(0,-1.44,12.67,.54,.67,pine)
    oval(0,-1.44,13.57,.83,.83,.79,mist,12)
    post(0,-1.44,14.25,.095,2.43,steel,8,.61)
    post(0,-1.44,16.68,.115,.22,white)
    box(0,.52,9.63,1.49,3.03,.18,stone,.29)
    post(0,1.39,9.81,.29,.51,white)
    with moving('Harbour sweep',(0,1.39,10.3),'z',360,4):
        post(0,1.39,10.27,.18,.21,stone)
        box(0,1.39,10.48,2.86,.31,.26,white,.09)
    post(0,6.13,6.76,.81,.63,pine,12)
    oval(0,6.13,7.61,.97,.97,.89,'c8d0c6',12)


def fittings():
    # Strapped canvas covers on the after working deck.
    for s in sides:
        for j in sides:
            x=s*1.65
            y=-11.63+j*2.35
            box(x,y,D,2.7,4.28,.49,stone,.26)
            box(x,y,D+.49,2.8,4.41,1.76,pine if j>0 else reed,.34,stone,dy=-.43,t=.79)
            for k in sides:
                a=y+k*1.15
                b=y-.43+k*.91
                box(x,b,D+2.25,2.26,.118,.045,rope)
                for side in sides:
                    rod((x+side*1.41,a,D+.49),(x+side*1.11,b,D+2.27),.049,rope,4)
        for x,y,z in [(2.79,-21,D),(3.61,-8,D),(3.78,4,D),(2.87,11,2.42),(1.69,17,3.16)]:
            box(s*x,y,z-.13,.49,.92,.26,stone)
            for j in sides:
                post(s*x,y+.24*j,z+.13,.108,.27,black)
                post(s*x,y+.24*j,z+.4,.14,.067,shade)
        rod((s*2.71,-16.86,D),(s*3.81,-19.41,8.1),.062,black,5,.32)
        box(s*2.71,-16.86,D,.41,.52,.66,mist,.08)
        for j in sides:
            x=s*1.94+j*.62
            box(x,-19.46,D,.127,1.22,.88,mist,t=.42)
            rod((x,-19.46,D+.81),(x+j*.083,-19.46,D+.81),.71,stone,14)
            rod((x,-19.46,D+.81),(x+j*.16,-19.46,D+.81),.136,black)
        rod((s*1.94-.62,-19.46,D+.81),(s*1.94+.62,-19.46,D+.81),.55,rope,14)
        for j in range(9):
            x=s*1.94-.55+.12*j
            rod((x,-19.46,D+.81),(x+.038,-19.46,D+.81),.566,'a7875c',12)
    box(0,-18.14,D,1.83,2.87,.67,reed,.28)
    box(0,-18.14,D+.67,1.96,2.98,.094,mist,.31,floor)
    rod((0,-21.9,D),(0,-22.38,4.69),.045,pale)
    # Finnish cross at the stern.
    for i,(a,b) in enumerate([(0,.39),(.39,.63),(.63,1.49)]):
        for j,(l,h) in enumerate([(0,.33),(.33,.55),(.55,.88)]):
            def flag(u,v):
                return (-u,-22.37+.19*(.88-v)+.13*sin(4*u),3.77+v-.18*u)
            quad=[flag(a,l),flag(b,l),flag(b,h),flag(a,h)]
            for s in sides:
                add(quad[::s],'245897' if i==1 or j==1 else white)
    post(0,12.66,2.24,1.78,.86,stone,16)
    box(0,12.66,3.1,3.44,3.9,1.51,reed,.96,pine,dy=.34,t=.64)
    for j in sides:
        box(0,13+j*.62,4.61,2.22,.083,.041,rope)
        for s in sides:
            rod((1.73*s,12.66+j*.96,3.1),(1.1*s,13+j*.62,4.65),.044,rope)
    post(0,17.64,3.12,.54,.36,stone,10)
    post(0,17.64,3.48,.34,.39,black,10)
    post(0,17.64,3.87,.47,.08,mist,10)
    post(0,21.94,3.84,.041,1.56,mist)


def wash(y,s,coat,delay):
    # Each sailor faces inboard and sweeps a short rubber blade across a pane.
    def p(x,l,z):
        return (3.28+x,y+s*(l-.75),D+z)
    for j in sides:
        box(*p(.09*j-.06,.18*j,0),.31,.17,.138,black,.036)
        rod(p(.09*j,.18*j,.11),p(.09*j-.075,.17*j,.47),.09,navy,8,1.2)
        rod(p(.09*j-.075,.17*j,.47),p(.02,.11*j,.87),.11,navy,8,1.17)
    post(*p(.02,0,.8),.204,.17,navy)
    post(*p(0,0,.94),.21,.45,coat,10,1.23)
    post(*p(0,0,1.06),.232,.063,white,10)
    post(*p(0,0,1.34),.245,.086,navy,10,.76)
    oval(*p(-.044,.039,1.563),.15,.143,.19,'ce946e',9)
    post(*p(-.05,.04,1.62),.171,.105,navy,10)
    oval(*p(-.05,.04,1.718),.17,.17,.077,navy,9)
    box(*p(-.22,.04,1.629),.18,.24,.037,black,.048)
    rod(p(0,-.18,1.31),p(.057,-.31,.98),.103,navy,8)
    rod(p(.057,-.31,.98),p(-.22,-.33,.87),.088,navy,8)
    oval(*p(-.254,-.33,.87),.11,.084,.087,gold,8)
    # Pail and wire bail.
    post(*p(-.17,-.49,0),.134,.31,'41869a',12,1.3)
    post(*p(-.17,-.49,.31),.184,.03,pale,12)
    post(*p(-.17,-.49,.34),.155,.007,'316073',12)
    for j in sides:
        rod(p(-.17,-.49+j*.17,.29),p(-.17,-.49,.46),.012,ash)
    with moving('Forward wash' if s<0 else 'After wash',p(-.04,.19,1.32),'x',s*67,3,delay):
        rod(p(-.04,.19,1.32),p(-.26,.43,1.18),.101,navy,8)
        rod(p(-.26,.43,1.18),p(-.47,.66,1.19),.087,navy,8)
        rod(p(-.383,.56,1.19),p(-.47,.66,1.19),.094,gold,8)
        oval(*p(-.476,.683,1.19),.077,.098,.08,gold,8)
        rod(p(-.47,.68,1.19),p(-.56,.94,1.19),.036,orange)
        box(*p(-.566,.94,1.024),.057,.056,.33,mist)
        box(*p(-.601,.94,1.024),.028,.061,.33,black)


begin('helsinki',45)
plating()
cabin()
skyline()
fittings()
wash(-.42,1,orange,0)
wash(2.25,-1,gold,.8)
bake(base,1.34)
finish((3.1,.94,3.39))
