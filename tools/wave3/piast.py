"""Piast-class rescue auxiliary. Impression with an invented bell recovery scene."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import bake,soft_patch
from leygues import sheer_rail

grey='91a3ac'
floor='615353'
sun='fc6626'
navy='263c58'
lemon='ffc139'
ochre='d79236'
rope='d5b988'
smooth=[]


def hull():
    last=None
    for y,w,m,h in [
        (-36.7,2.9,1.94,2.6),(-35.9,4,2.76,2.6),(-34,4.89,3.95,2.6),
        (-30,5.49,4.97,2.6),(-24,5.92,5.66,2.6),(-17,6,5.93,2.6),
        (-11,6,6,2.6),(-11,6,6,5.1),(-5,6,6,5.1),(2,6,6,5.1),
        (10,6,5.96,5.1),(17,5.93,5.72,5.1),(22,5.65,5.11,5.32),
        (27,4.84,3.91,5.81),(31,3.48,2.37,6.32),(34,1.96,1,6.78),
        (36.7,.043,.021,7.28)]:
        stern=max(0,-y/36.7)**10
        bow=max(0,y/36.7)**6
        u=y+1.77*stern-3.2*bow
        d=4.08-1.83*stern-1.5*bow
        half=[(w,y,h),(w,y,h-.18),(m,u,.64),(.998*m,u,.36),(.987*m,u,-.41),
              (.954*m,u+stern,-.61*d),(.81*m,u+2*stern,-.88*d),(.52*m,u+3*stern,-d)]
        row=half+[(-x,l,z) for x,l,z in reversed(half)]
        if last is None:
            add(row[::-1],grey)
        elif last[0][1]==y:
            add([last[0],row[0],row[-1],last[-1]],steel)
        else:
            tones=[pale,grey,white,black,'9f4536',red,'793731']
            smooth.extend(len(base.f)+i for i in (2,5,6,7,9,10,11,14))
            join(last,row,[floor]+tones+['61332d']+tones[::-1])
            for s in sides:
                x,l,z=last[0]
                sheer_rail((s*x,l,z),(s*w,y,h),.89)
                rod((s*x,l,z-.24),(s*w,y,h-.24),.077,shade,4)
                def pt(a,b,e=.047):
                    x,l,z=V(last[1]).lerp(V(last[2]),b).lerp(V(row[1]).lerp(V(row[2]),b),a)
                    return s*(x+e),l,z
                def mark(a,b,c,d,col,e=.047):
                    add([pt(i,j,e) for i,j in [(a,b),(a,b+d),(a+c,b+d),(a+c,b)]][::s],col)
                for a in (.17,.46,.79):
                    mark(a,0,.051,.067,deck)
                    add([pt(a,.067),pt(a+.019,random.uniform(.17,.58)),
                         pt(a+.04,.067)][::s],random.choice(['80746b','77858a','85898a']))
                    if -11<y<=22:
                        for r,c,e in [(.19,pale,.059),(.144,ink,.075)]:
                            add([pt(a+r*cos(i*pi/4)/(y-l),.204-r*sin(i*pi/4)/4.3,e)
                                 for i in range(8)][::s],c)
                if y==34:
                    mark(.16,.13,.32,.17,shade,.1)
                    mark(.193,.15,.25,.13,ink,.13)
                    mark(.29,.3,.039,.32,rust,.12)
                    rod(pt(.31,.22,.19),pt(.31,.46,.21),.122,black)
                    rod(pt(.1,.43,.21),pt(.52,.43,.21),.13,deck)
        last=row
    add(last,grey)
    for s in sides:
        x=1.95*s
        rod((x,-24,-2.45),(x,-31,-2.76),.234,red)
        box(x,-33,-4,.32,1.97,3,red,.11,dy=.67)
        for j in range(4):
            t=j*pi/2+.4
            rod((x,-31,-2.76),(x+1.28*sin(t),-31.24,-2.76+1.28*cos(t)),.31,'ba9258',6,.55)


def house(a,b,z,w):
    y=(a+b)*.5
    box(0,y,z,w,b-a,2.44,ash,.49)
    box(0,y,z+2.44,w+.44,b-a+.4,.23,pale,.55,deck)
    for s in sides:
        x=s*w*.5
        for i in range(int((b-a)/1.72)):
            l=a+1.32+i*1.72
            if i%6==2:
                box(x,l,z+.12,.16,1.01,2.08,shade)
                box(x+s*.09,l,z+.18,.081,.87,1.95,pale)
                box(x+s*.15,l+.19,z+1.02,.1,.3,.06,ink)
            if i%6==4:
                box(x,l,z+.51,.12,1.3,1.48,deck)
                for j in range(5):
                    box(x+s*.09,l,z+.66+j*.27,.1,1.27,.081,grey)
            else:
                box(x+s*.13,l,z+1.48,.101,.5,.42,glass)
        sheer_rail((x+s*.2,a+.5,z+2.67),(x+s*.2,b-.5,z+2.67),.88)


def bridge():
    house(-10.84,17,5.1,9.55)
    house(1.53,16.36,7.77,7.72)
    box(0,12.1,10.44,8.53,7.2,1.26,ash,.88)
    box(0,12.1,11.7,8.53,7.2,1.14,glass,.88,dy=.36)
    box(0,12.46,12.84,9.28,7.85,.24,pale,1,deck)
    for i in range(-4,5):
        x=i*.84
        box(x,15.72,11.7,.1,.14,1.14,pale,dy=.36)
        if i<4:
            box(x+.42,16.012,12.57,.73,.036,.241,'517986',dy=.076)
            rod((x+.16,15.8,11.82),(x+.63,16.06,12.59),.024,ink,4)
    for s in sides:
        for i in range(7):
            box(4.26*s,9.4+.9*i,11.7,.155,.12,1.14,pale,dy=.36)
        box(5*s,12.94,10.19,2.12,5.35,.25,ash,.23,deck)
        box(5*s,15.45,10.44,2.12,.31,1.26,ash)
        box(5.93*s,12.94,10.44,.26,5.35,1.06,ash)
        rod((s*4.62,13.42,7.77),(s*5.82,13.42,10.26),.12,steel)
        for j in range(5):
            post(5.41*s,2+j*3.22,5.1,.078,2.41,pale,4)
        box(5.22*s,9,7.51,1.32,15.5,.26,ash,0,deck)
        sheer_rail((5.84*s,1.26,7.77),(5.84*s,16.75,7.77),.9)
        for j in range(2):
            x=s*4.85
            y=4.01+2.41*j
            box(x,y,7.77,.82,1.56,.31,steel)
            rod((x,y-.97,8.48),(x,y+.97,8.48),.47,white,9)
            for d in sides:
                rod((x,y+d*.48,8.48),(x,y+d*.58,8.48),.49,shade,9)
        # Orange cutters in a pair of angled davits.
        x=s*4.4
        for y in (-7.09,-2.52):
            rod((s*3.21,y,7.77),(s*3.62,y,11.25),.164,steel)
            rod((s*3.62,y,11.25),(x,y,11.69),.143,pale)
            post(x,y,9.23,.044,2.46,black)
        box(x,-4.8,8.37,1.44,5.29,.73,'b83d19',.65,t=1.36)
        box(x,-4.8,9.1,2.08,7.36,.19,white,.89)
        box(x,-4.8,9.29,1.95,7.19,.43,sun,.87,t=.8)
        box(x,-3.81,9.72,1.45,1.88,.62,glass,.23)
        box(x,-3.81,10.34,1.57,1.96,.12,sun,.23)


def skyline():
    # Broad swept funnel with a narrow national flash beneath the cap.
    for z,h,c in [(7.77,5.13,grey),(12.9,.43,'d13534'),(13.33,.43,white),(13.76,1.48,black)]:
        box(0,-3.69-.203*(z-7.77),z,4.53,5.94,h,c,1.14,dy=-.203*h)
    for s in sides:
        post(.93*s,-5.61,15.24,.65,.46,ink,9)
        for i in range(6):
            box(s*2.26,-4.23,9.11+i*.38,.18,3,.21,shade)
        foot=(s*1.96,6.33,10.44)
        head=(s*.48,4.86,20.72)
        rod(foot,head,.196,steel,6,.57)
        for j in range(6):
            p=V(foot).lerp(V(head),j/6)
            q=V(foot).lerp(V(head),(j+1)/6)
            rod(p,(-q.x,q.y,q.z),.078,shade)
        rod((s*3.67,3,10.44),head,.038,black,4)
        rod((s*3.87,9.22,13.08),head,.039,deck,4)
        rod((s*3.65,3.73,10.44),(s*4,2.81,18.92),.071,black,4,.46)
    rod((0,3.09,10.44),(0,4.86,20.72),.33,ash,8,.62)
    post(0,4.86,20.72,.166,5.02,ink,6,.48)
    for z,y,w in [(16.2,5.5,9.54),(18.43,5.12,7.51),(20.6,4.86,4.18)]:
        box(0,y,z,w,.65,.19,pale)
        for s in sides:
            rod((0,y,z-1.25),(s*.47*w,y,z),.082,steel)
            post(s*.46*w,y,z+.19,.054,1.08,black,5)
    box(0,6,20.51,1.15,3.12,.28,grey)
    post(0,7.03,20.79,.21,.55,steel)
    with moving('Horizon sweep',(0,7.03,21.27),'z',360,3):
        post(0,7.03,21.27,.33,.25,black)
        box(0,7.03,21.52,3.67,.39,.32,white,.13)


def deckwork():
    for s in sides:
        for x,y,z in [(4.23,-31,2.6),(5.08,-16,2.6),(4.4,20.5,5.21)]:
            box(s*x,y,z-.12,.86,1.83,.32,shade)
            for i in sides:
                post(s*x,y+i*.43,z+.2,.18,.49,black)
                post(s*x,y+i*.43,z+.69,.23,.095,steel)
        x=s*1.62
        post(x,24.87,5.39,.68,1.24,shade)
        post(x,24.87,6.63,.76,.18,black)
        rod((x,25,6.39),(s*2.44,30.65,6.62),.134,ink)
        for i in range(8):
            box(s*4.2,-14.31+.39*i,2.82+.31*i,1.31,.42,.11,steel)
        for k in sides:
            x=s*4.2+.64*k
            rod((x,-14.47,2.6),(x,-11,5.11),.07,pale)
            rod((x,-14.47,3.5),(x,-11,6.01),.054,pale)
            post(x,-14.47,2.6,.064,.94,pale)
        stripe(s*2.13,-34,2.618,s*2.13,-12,.091,gold)
        # High open stern gantry over the towing drum.
        x=s*3.4
        for y in (-33.7,-26.3):
            box(x,y,2.6,1.24,1.27,.69,shade,.16)
            rod((x,y,3.2),(x,-32,11.72),.28,ash,7)
            rod((x,y,3.2),(x,y+.17*(-32-y),4.65),.32,steel,7)
        rod((x,-32,9.41),(s*1.4,-32,11.65),.22,steel)
        box(s*1.72,-29,2.6,.38,2.58,1.66,grey,.17)
        rod((s*1.36,-29,4.19),(s*1.59,-29,4.19),1.28,ochre,12)
        for i in range(3):
            circle(s*3.81,-24.82,2.629,.45+.118*i,.106,rope)
    rod((-1.86,-29,4.19),(1.86,-29,4.19),.85,black,12)
    box(0,-32,11.25,7.55,1.08,.89,ash,.18,deck)
    for i in (-2,0,2):
        rod((i-.19,-32,11.53),(i+.19,-32,11.53),.75,shade,10)
    post(0,35.76,7.02,.066,2.4,pale)
    box(0,20.47,5.06,4.53,3.92,.73,shade,.32,deck)
    box(0,20.47,5.79,4.11,3.63,.32,steel,.38)
    # Long chamber along the port rail.
    for y in (-23,-16):
        box(-3.34,y,2.6,2.4,.42,.91,shade)
    rod((-3.34,-24,4.24),(-3.34,-15,4.24),1.31,ash,12)
    for y in (-24,-21,-18,-15):
        rod((-3.34,y-.14,4.24),(-3.34,y+.14,4.24),1.41,steel,12)
    for y in (-22.5,-19.5,-16.5):
        rod((-4.59,y,4.24),(-4.75,y,4.24),.35,white,9)
        rod((-4.75,y,4.24),(-4.79,y,4.24),.27,ink,9)


def recovery():
    x,y=3.82,-21
    for s in sides:
        a=y+s*2.07
        box(.47,a,2.6,1.4,1,.52,shade,.16)
        rod((.47,a,3),(.47,y+.8*s,10.6),.21,steel,7)
        rod((.47,a,3),(2.92,y+.42*s,9.92),.156,ash,7)
        rod((.47,y+.8*s,10.6),(x,y,10.13),.163,pale)
    rod((x,y-.32,10.13),(x,y+.32,10.13),.45,ochre,10)
    post(x,y,7.49,.067,2.64,black)
    circle(x,y,2.63,1.49,.105,lemon)
    # Sliding inner fall always overlaps the fixed upper length.
    with moving('Diving bell',(x,y,4.15),'tz',1.94,12):
        post(x,y,5.31,.045,2.39,rope)
        post(x,y,5.28,.142,.34,black)
        post(x,y,3.14,.71,.36,'c5411d',12,1.26)
        post(x,y,3.5,.895,.75,sun,12)
        post(x,y,4.25,.895,.23,white,12)
        post(x,y,4.48,.895,.54,sun,12,.56)
        post(x,y,5.02,.51,.17,ink,12)
        for z in (3.11,4.62):
            post(x,y,z,1.06,.089,ochre,12)
        for i in range(4):
            t=pi/4+i*pi/2
            a=x+cos(t)
            b=y+sin(t)
            post(a,b,3.07,.067,1.58,lemon)
            rod((a,b,4.65),(x,y,5.41),.055,deck)
            def p(r):
                return x+r*cos(t-pi/4),y+r*sin(t-pi/4),3.91
            rod(p(.78),p(.952),.326,white,12)
            rod(p(.952),p(.986),.25,ink,12)
            rod(p(.986),p(1),.194,'2e6072',10)
    tender(4.15,-18.57)


def tender(x,y):
    def p(a,b,z):
        return x+a,y+b,2.6+z
    soft_patch(base,x,y,2.612,.55,.49,'251e23',floor)
    for s in sides:
        box(*p(s*.17,-.046,0),.174,.34,.137,black,.046)
        rod(p(s*.17,0,.11),p(s*.16,-.083,.49),.104,navy,6)
        rod(p(s*.16,-.083,.48),p(s*.114,.013,.88),.111,navy,6,1.14)
    post(*p(0,0,.82),.208,.18,navy)
    box(*p(0,0,.93),.399,.323,.49,lemon,.072,t=1.19)
    box(*p(0,0,1.17),.45,.372,.062,white,.076)
    oval(*p(0,-.052,1.576),.138,.152,.174,'c58b68',8)
    post(*p(0,-.052,1.64),.176,.108,sun,8)
    post(*p(0,-.052,1.634),.195,.036,'d24d23')
    rod(p(-.203,0,1.34),p(-.31,-.16,1.02),.098,navy)
    rod(p(-.31,-.16,1.02),p(-.13,-.34,1.19),.087,navy)
    oval(*p(-.104,-.35,1.21),.084,.077,.073,white,6)
    # Gloved hand raises a hand set as the bell nears the top.
    with moving('Deck radio',p(.24,0,1.34),'x',-54,12,-.43):
        rod(p(.211,0,1.34),p(.34,-.18,1.067),.101,navy,7)
        rod(p(.34,-.18,1.067),p(.32,-.49,1.17),.088,navy,7)
        oval(*p(.32,-.54,1.19),.093,.095,.089,white,7)
        box(*p(.295,-.589,1.113),.12,.112,.29,ink,.024,dy=-.074)
        rod(p(.31,-.66,1.39),p(.31,-.706,1.57),.023,black)


begin('piast',73.4)
for build in (hull,bridge,skyline,deckwork,recovery):
    build()
    print(build.__name__,sum(len(f)-2 for f in base.f),sum(len(f)-2 for part in parts for f in part[-2]))
bake(base,1.88)
finish((3.87,-19.94,4.5),smooth)
