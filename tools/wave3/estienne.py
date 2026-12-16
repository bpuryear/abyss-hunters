"""F781 D'Estienne d'Orves, 1987 exterior impression. Bow +Y, metres.
Deck furniture, hose station, colours and crew action imagined."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import bake,soft_patch
from kortenaer import access,grille,rescue
from leygues import sheer_rail

mist='b7c3c7'
slate='475d63'
navy='1c3046'
signal='f45529'
lemon='ffb52c'
hemp='c5a16b'


def lettering(paint,s=1):
    for i,glyph in enumerate(['48 08 00/04 34','08 48 10',
              '14 05 07 18 38 47 45 34 14 03 01 10 30 41 43 34','16 38 30']):
        for stroke in glyph.split('/'):
            path=[V(((i-1.5)*6+int(x)-2,8-int(z))) for x,z in stroke.split()]
            for k,(p,q) in enumerate(zip(path,path[1:])):
                r=(q-p).normalized()*.45
                n=V((-r.y,r.x))
                paint([(.5+s*x*.037,.19+z*.058) for x,z in
                       (p-r+n,q+r+n,q+r-n,p-r-n)],ink,.078+.002*k)

def plates():
    last=None
    for y,w,m,h in [
            (-40.25,2.93,2.31,3.35),(-39,3.32,2.85,3.35),(-36,3.84,3.43,3.35),
            (-31,4.39,4.03,3.35),(-25,4.79,4.51,3.35),(-19,5,4.92,3.35),
            (-12,5.13,5.11,3.35),(-6,5.15,5.15,3.35),(-2,5.15,5.15,4.28),
            (6,5.15,5.13,4.28),(13,5.09,4.93,4.28),(18,4.98,4.61,4.28),
            (22,4.74,4.13,4.39),(28,4.04,3.29,4.74),(32,3.23,2.42,5.12),
            (35,2.31,1.59,5.54),(38,1.12,.68,5.99),(40.25,.04,.02,6.43)]:
        a=max(-y/40.25,0)**10
        b=max(y/40.25,0)**5
        u=y+a-3.82*b
        d=3.28-2.42*a-1.14*b
        half=[(w,y,h),(w,y,h-.155),(m,u,.64),(.995*m,u,.39),(.982*m,u,-.39),
              (.94*m,u+a,-d*.56),(.78*m,u+2*a,-d*.83),(.48*m,u+3*a,-d)]
        row=half+[(-x,l,z) for x,l,z in half[::-1]]
        if last:
            tones=[mist,'99aab1',shade,black,'a54c3b',red,'77372e']
            join(last,row,[slate]+tones+['622f2b']+tones[::-1])
            for s in sides:
                sheer_rail((s*last[0][0],*last[0][1:]),(s*w,y,h),.86)
                def paint(poly,c,offset=.04):
                    def pt(t,v):
                        x,l,z=V(last[1]).lerp(V(last[2]),v).lerp(V(row[1]).lerp(V(row[2]),v),t)
                        return s*(x+offset),l,z
                    add([pt(*p) for p in poly][::s],c)
                for j in (.14,.62):
                    paint([(j,0),(j,.066),(j+.047,.066),(j+.047,0)],deck)
                    paint([(j,.066),(j+.01,random.uniform(.19,.41)),(j+.028,.066)],'867f75')
                if y==38:
                    for r,c in [(.162,steel),(.13,ink)]:
                        paint([(.32+r*cos(i*pi/6),.34-r*.61*sin(i*pi/6)) for i in range(12)],c,.14-.48*r)
                if y==28:
                    # F781 in dark narrow block lettering following the flare.
                    lettering(paint,s)
        else:add(row[::-1],steel)
        last=row
    add(row,ash)
    # Map the same pennant to the raked upper transom.
    def stern(poly,c,offset):
        add([(5.36*(t-.5),-40.25+v-offset,3.195-2.555*v) for t,v in poly],c)
    lettering(stern)
    rail((-2.93,-40.25,3.35),(2.93,-40.25,3.35))


def hose():
    # Rocking ratchet. The axle is carried in a fixed bronze bearing
    # between the arm and drum. Both shafts disappear into that bearing.
    X,Y,Z=2.17,-29,3.35
    def p(x,y,z):return X+x,Y+y,Z+z
    soft_patch(base,X-.53,Y+.18,Z+.011,1.26,1.05,ink,slate)
    box(*p(-.8,.32,0),1.16,1.23,.09,shade,.09)
    for x in (-1.27,-.33):
        box(*p(x,.32,.09),.14,.88,1.01,ash,0,dy=0,t=.29)
        rod(p(x-.09,.32,1.08),p(x+.09,.32,1.08),.15,rust,10)
    with moving('Hose take-up',p(-.8,.32,1.08),'x',360,6):
        rod(p(-1.25,.32,1.08),p(-.36,.32,1.08),.081,black,8)
        for x in (-1.14,-.46):
            rod(p(x-.024,.32,1.08),p(x+.024,.32,1.08),.542,navy,18)
        for j in range(9):
            x=-1.113+j*.07
            rod(p(x,.32,1.08),p(x+.068,.32,1.08),.433,signal if j%4 else lemon,18)
        for i in range(6):
            def pt(r):return p(-.422,.32+r*cos(i*pi/3),1.08+r*sin(i*pi/3))
            rod(pt(.09),pt(.51),.04,white if i else lemon,5)
            a=i*pi/3
            rod(p(-1.11,.32+.431*cos(a),1.08+.431*sin(a)),
                p(-.49,.32+.431*cos(a),1.08+.431*sin(a)),.022,white,4)
    # Deckhand faces forward. Left palm braced against the frame.
    for x in (-1.46,.68):
        stripe(X+x,Y-.61,Z+.015,X+x,Y+1.21,.059,lemon)
    for y in (-.61,1.21):
        stripe(X-1.49,Y+y,Z+.016,X+.71,Y+y,.059,lemon)
    for s in sides:
        x=s*.17
        y=s*.16
        box(*p(x,y,.012),.17,.34,.129,black,.04)
        rod(p(x,y-.04,.09),p(x,y,.39),.091,black,7,1.17)
        rod(p(x,y,.34),p(x,y,.4),.114,lemon,7)
        rod(p(x,y,.39),p(.1*s,0,.91),.105,navy,7,1.19)
    box(*p(0,0,.76),.4,.31,.24,navy,.07)
    rod(p(0,0,.92),p(0,.12,1.4),.194,lemon,9,1.26)
    rod(p(0,.066,1.17),p(0,.115,1.42),.246,signal,9,1.06)
    rod(p(0,.078,1.255),p(0,.094,1.316),.264,white,9)
    post(*p(0,.14,1.405),.174,.076,navy,9)
    oval(*p(0,.174,1.57),.114,.127,.157,'b5795a',9)
    box(*p(0,.281,1.593),.195,.063,.057,ink,.015)
    post(*p(0,.176,1.646),.158,.037,lemon,10)
    post(*p(0,.162,1.683),.134,.095,lemon,10,.69)
    rod(p(-.21,.12,1.37),p(-.21,.44,1.34),.091,lemon,8)
    rod(p(-.21,.44,1.34),p(-.28,.46,1.09),.077,lemon,8)
    oval(*p(-.28,.46,1.09),.084,.072,.086,navy,7)
    pivot=p(.244,.32,1.08)
    rod(p(.21,.115,1.37),pivot,.103,lemon,8,.88)
    with moving('Ratchet and sleeve',pivot,'x',72,2):
        rod(p(-.305,.32,1.08),p(-.16,.32,1.08),.062,black,8)
        rod(p(-.16,.32,1.08),p(-.16,.616,.865),.048,steel,6)
        rod(p(-.16,.616,.865),p(.335,.616,.865),.039,navy,8)
        rod(pivot,p(.244,.599,.877),.091,lemon,8,.8)
        rod(p(.244,.47,.971),p(.244,.516,.938),.089,white,8)
        oval(*p(.244,.616,.865),.093,.083,.083,navy,8)
    return p(-.34,.28,1)


def housework():
    for y,z,w,l,h in [(5.6,3.35,8.21,21.6,3.45),(-19,3.35,8.25,8,2.45),
                       (6.2,6.8,6.2,17,2.43),(10.4,9.23,7.78,7.9,1.01)]:
        box(0,y,z,w,l,h-.15,ash,.58)
        if z==9.23:continue
        box(0,y,z+h-.15,w+.37,l+.36,.15,mist,.65,slate)
    # Glazed wheelhouse with slanted brow.
    box(0,10.4,10.19,7.82,7.94,1.25,ink,.58,t=1.047)
    box(0,10.4,11.46,8.54,8.59,.15,mist,.61,slate)
    for i in range(-5,6):
        rod((.59*i,14.36,10.17),(.616*i,14.58,11.44),.068,ash,4)
    for s in sides:
        for i in range(-4,5):
            rod((3.91*s,10.4+i*.79,10.17),(4.09*s,10.4+.82*i,11.44),.069,ash,4)
        for y in (-20,-2,8,14):access(s,4.1,y,3.35 if y<0 else 4.28)
        for y in (1,4,12):grille(s,4.1,y,4.93,1.72)
        for y in (0,5,10,13):access(s,3.1,y,6.8)
        for i in range(6):
            rod((3.09*s,6.3+i*.57,8.29),(3.18*s,6.3+i*.57,8.29),.174,ink,9)
        rescue(s,3.34,2,8)
        rail((4.23*s,-4,6.8),(4.23*s,15.71,6.8))
        rail((4.21*s,-22.31,5.8),(4.21*s,-15.67,5.8))
        # Break in the starboard rail for the separate signal lamp.
        rail((4.19*s,6.84,11.61),(4.19*s,8.77 if s>0 else 13.94,11.61))
        if s>0:rail((4.19,12.19,11.61),(4.19,13.94,11.61))
        for i in range(4):
            y=-2+i*1.52
            rod((s*3.01,y,9.64),(s*3.98,y,9.64),.328,mist,9)
            for x in (3.29,3.78):
                rod((s*x,y,9.64),(s*(x+.06),y,9.64),.353,shade,9)
            box(3.53*s,y,9.2,1.09,.56,.17,steel)
    rail((-3.52,14.64,11.61),(3.52,14.64,11.61))
    # Shared funnel and open raked lattice above its dark crown.
    box(0,1,9.23,4.5,5.36,4.38,ash,.71,dy=-.79,t=.74)
    box(0,.21,13.61,3.33,3.97,1.41,black,.525,dy=-.23,t=.91)
    for s in sides:
        post(.68*s,0,15.02,.56,.24,ink,10)
        grille(s,2.04,.58,9.55,2.29)
    def corner(s,t,i):
        return (s*(1.45-.214*i),-.24*i+t*(1.16-.161*i),15+1.79*i)
    for i in range(5):
        for s in sides:
            for t in sides:
                a=corner(s,t,i)
                rod(a,corner(s,t,i+1),.095,steel,5)
                rod(a,corner(-t,s,i),.075,pale,4)
                rod(a,corner(-t,s,i+1),.064,ash,4)
        if i%2==0:
            z=15.61+1.79*i
            w=3.78-.48*i
            box(0,-.24*i,z,2*w,.74,.19,steel)
            for s in sides:
                rod((w*s,-.24*i,z),(s,-.24*i,z-1.13),.064,ash)
                post(w*s,-.24*i,z,.057,1.13,pale)
                rod((w*s,-.24*i,z),(s*3.76,5.2,9.23),.019,hemp,3)
    box(0,-1.2,23.94,1.6,1.85,.182,ash,.32)
    post(0,-1.2,24.12,.109,2.55,black)
    post(0,-1.2,26.67,.13,.26,white)


def deckwork():
    for s in sides:
        x=s*3.13
        for y in (-12,-8):
            box(x,y,3.35,2.02,.24,.76,steel)
            rod((s*2.01,y,3.35),(s*2.21,y,6.89),.122,ash)
            rod((s*2.21,y,6.89),(x,y,7.53),.109,mist)
            rod((x,y,7.53),(x,y,5.23),.036,hemp)
        box(x,-10,3.87,1.3,5.09,.81,mist,.58,t=1.31)
        box(x,-10,4.68,1.8,6.79,.19,navy,.79)
        box(x,-10,4.87,1.78,6.76,.43,'b79367',.75,t=.72)
        for y in (-12,-8):box(x,y,5.28,1.31,.128,.04,white)
        for x,y,z in [(2.58,-35,3.35),(3.52,21,4.38),(1.41,34,5.45)]:
            box(s*x,y,z-.16,.71,1.34,.28,steel,.07)
            for t in sides:
                post(s*x,y+t*.31,z+.12,.145,.41,black)
                post(s*x,y+t*.31,z+.53,.194,.068,ash)
        for i in range(9):
            box(s*2.63,-25+.206*i,3.55+i*.266,.69,.23,.061,ash)
        for x in (2.29,2.97):
            rod((s*x,-25.14,3.35),(s*x,-23.04,5.8),.071,steel)
            rod((s*x,-25.14,4.24),(s*x,-23.04,6.69),.039,pale)
            post(s*x,-25.14,3.35,.041,.89)
            post(s*x,-23.04,5.8,.041,.89)
        post(s*1.3,30.1,4.78,.51,.67,steel,10)
        post(s*1.3,30.1,5.45,.33,.48,black,10)
        rod((s*1.3,30.1,5.79),(s*.85,36.36,6.11),.124,black)
    box(0,22,4.19,4.62,5.28,1.83,ash,.84,slate,dy=-.39,t=.76)
    for i in range(-3,4):box(i*.41,21.61,6.02,.099,3.22,.086,pale)
    # Flared canvas shelter with a roll-up awning and vertical lashings.
    box(0,-19,5.8,4.21,4.87,1.25,steel,.59,slate)
    box(0,-19,7.05,4.41,5.08,.46,'b5ad93',.47,t=.81)
    for s in sides:
        for y in (-20.68,-19,-17.32):
            rod((s*2.18,y,5.8),(s*2.24,y,7.09),.034,hemp)
            rod((s*2.24,y,7.09),(s*1.77,y,7.54),.034,white)
        rod((s*1.77,-20.68,7.54),(s*1.77,-17.32,7.54),.038,white)
        for i in range(6):
            y=-21.1+i*.84
            rod((s*3.18,y,5.8),(s*3.18,y,5.94),.282,shade,8)
            post(s*3.18,y,5.94,.261,.64,white,8)
            for z in (6.02,6.4):post(s*3.18,y,z,.271,.065,steel,8)
        rescue(s,4.26,-16.64,4.72)
        for y in (-26.34,-32.33):
            x=3.49 if y>-30 else 3.18
            box(x*s,y,3.35,.74,1.33,.136,steel,.08)
            for t in sides:
                post(x*s,y+t*.34,3.486,.135,.39,black)
                post(x*s,y+t*.34,3.876,.189,.075,steel)
        # Slender stays spaced along the after shelter.
        post(s*3.47,-15.95,5.8,.079,6.56,ash,6,.28)
        rod((s*3.47,-15.95,11.28),(s*3.82,-20.89,5.8),.023,hemp,3)
        rod((s*3.47,-15.95,11.28),(s*2.76,-.48,19.36),.022,hemp,3)
        rod((s*3.47,-15.95,10.89),(s*1.92,-.48,19.36),.022,hemp,3)
        # Twin bronze screws and rudders.
        rod((s*1.48,-22,-1.99),(s*1.48,-34,-2.34),.164,red,8)
        rod((s*1.48,-33.67,-2.34),(s*1.48,-34.36,-2.34),.258,rust,9,.62)
        for i in range(4):
            a=i*pi/2+.32*s
            def blade(r,u,b):
                return s*1.48+r*cos(a+b),-34+u,-2.34+r*sin(a+b)
            rod(blade(.13,0,0),blade(.98,.056,.27*s),.137,'b28a50',7,1.53)
        box(s*1.42,-36.31,-3.67,.21,1.79,2.59,red,.081,dy=.49)
    # Locker and capstan behind the line station.
    box(-1.9,-26.19,3.35,1.64,1.34,.89,ash,.06)
    box(-1.9,-26.19,4.24,1.73,1.45,.107,shade,.08,pale)
    for x in (-2.38,-1.42):box(x,-26.9,4.04,.096,.11,.21,black)
    for z,r,h,c in [(3.35,.62,.19,steel),(3.54,.42,.45,ash),(3.99,.56,.14,black),
                    (4.13,.34,.42,shade),(4.55,.46,.12,steel)]:
        post(0,-32.08,z,r,h,c,12)
    for s in sides:
        stripe(s*.65,-33.2,3.376,s*.65,-37.2,.092,white)
    stripe(-.65,-35.2,3.378,.65,-35.2,.092,white)
    for i in range(3):
        circle(-1.49,-30,3.37,.46+.08*i,.07,hemp)
    circle(0,-35.2,3.37,2,.093,white)
    post(0,-38.1,3.35,.054,3.9,ash)
    with moving('Tricolore',(0,-38.1,6.57),'z',21,3):
        def flag(i,z):return (-.154*i,-38.1-.119*i+.074*sin(i*1.8),6.06+z-.033*i)
        for i in range(9):
            for s in sides:
                add([flag(i,0),flag(i+1,0),flag(i+1,1.13),flag(i,1.13)][::s],
                    ('193d7d',white,'c1263d')[i//3])


begin('estienne',80.5)
plates()
housework()
deckwork()
focus=hose()
print('TRIS',sum(len(f)-2 for f in base.f)+sum(len(f)-2 for part in parts for f in part[-2]))
bake(base)
finish(focus)
