"""Kondor II, 1987 East German coastal study. Imagined buoy handling scene."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import bake
from leygues import sheer_rail

floor='59675f'
oxide='954438'
fog='b9c6c2'
rope='c8ac7c'
sun='ff5621'
lemon='ffbd36'
navy='1c354a'
D=2.15


def plating():
    last=None
    for y,w,m,z in [
        (-28.35,2.46,1.93,D),(-27,3.04,2.67,D),(-24,3.45,3.16,D),
        (-20,3.66,3.5,D),(-14,3.82,3.75,D),(-8,3.89,3.86,D),(-2,3.89,3.87,D),
        (0,3.89,3.87,3.55),(6,3.87,3.79,3.55),(12,3.71,3.47,3.55),
        (16,3.46,3.13,3.65),(20,2.95,2.44,3.94),(23,2.23,1.71,4.29),
        (26,1.18,.82,4.78),(28.35,.042,.026,5.21)]:
        a=max(0,-y/28.35)**6
        b=max(0,y/28.35)**4
        u=y-2.92*b+.68*a
        d=2.42-1.38*a-.93*b
        half=[(w,y,z),(w,y,z-.15),(m,u,.47),(.995*m,u,.24),(.986*m,u,-.18),
              (.94*m,u+.41*a,-.51*d),(.68*m,u+a,-.83*d),(.32*m,u+1.61*a,-d)]
        row=half+[(-x,l,h) for x,l,h in reversed(half)]
        if last:
            cols=[pale,'8fa3a6',shade,black,oxide,red,'702f2a']
            join(last,row,[floor]+cols+['692e2d']+cols[::-1])
            for s in sides:
                p=(s*last[0][0],*last[0][1:])
                sheer_rail(p,(s*w,y,z),.39 if y<=-14 else .92)
                rod((p[0],p[1],p[2]-.17),(s*w,y,z-.17),.074,deck,5)

                def point(i,j,e=.033):
                    left=V(last[1]).lerp(V(last[2]),j)
                    right=V(row[1]).lerp(V(row[2]),j)
                    x,l,h=left.lerp(right,i)
                    return (s*(x+e),l,h)

                if y==26:
                    for radius,c,e in ((.19,ash,.077),(.145,ink,.102)):
                        add([point(.49+radius*cos(i*pi/6),.33-.63*radius*sin(i*pi/6),e)
                             for i in range(12)][::s],c)
                elif y<26 and y!=0:
                    for t in (.18,.54,.79):
                        end=random.uniform(.27,.69)
                        add([point(t,.13),point(t+.015,end),point(t+.054,.13)][::s],
                            random.choice(('877566','818c88','8c8274')))
                        if y<=-2:
                            add([point(i,j,.05) for i,j in
                                 [(t,.066),(t,.14),(t+.077,.14),(t+.077,.066)]][::s],deck)
                        elif y<=16:
                            for radius,c,e in ((.045,pale,.054),(.03,glass,.073)):
                                add([point(t+radius*cos(i*pi/5),.29-1.62*radius*sin(i*pi/5),e)
                                     for i in range(10)][::s],c)
        else:
            add(row[::-1],steel)
            rail((-w,y,z),(w,y,z),.39)
        last=row
    add(row,steel)


def housework():
    box(0,-5.6,D,4.68,11.2,1.4,steel,.46,floor)
    box(0,1.84,3.55,4.94,22.52,2.32,fog,.78)
    box(0,1.84,5.87,5.18,22.74,.16,pale,.8,floor)
    box(0,7.91,6.03,4.55,5.56,1.19,ash,.68)
    box(0,7.91,7.22,4.55,5.56,.99,glass,.68,dy=.24)
    box(0,8.22,8.21,5.06,5.98,.19,pale,.79,floor)
    for j in range(-3,4):
        x=.532*j
        box(x,10.69,7.22,.076,.105,.99,fog,dy=.24)
        if j<3:
            box(x+.266,10.917,7.98,.45,.047,.2,'467188',dy=.049)
            rod((x+.13,10.76,7.33),(x+.37,10.97,8.14),.018,black)
    for s in sides:
        for j in range(7):
            box(s*2.28,5.82+j*.69,7.22,.114,.088,.99,pale,dy=.24)
        box(s*2.75,7.82,5.86,1.46,5.28,.17,pale,.3,floor)
        box(s*2.83,10.23,6.03,1.28,.24,1.16,fog)
        box(s*3.37,9.51,6.03,.18,1.32,1.16,fog)
        box(s*3.47,9.52,6.76,.097,.6,.33,red if s<0 else '2a8168')
        rail((s*3.38,5.54,6.03),(s*3.38,8.88,6.03))
        rail((s*2.53,-8.63,6.03),(s*2.53,5.54,6.03))
        for y in (-7.93,-6.82,-4.02,-.91,.34,1.59,2.84,5.82,7.11,8.4,9.69,10.98,12.1):
            rod((s*2.46,y,5.09),(s*2.558,y,5.09),.221,steel,10)
            rod((s*2.558,y,5.09),(s*2.578,y,5.09),.164,ink,10)
        for y in (-5.46,4.32):
            box(s*2.51,y,3.73,.136,.98,1.96,shade)
            box(s*2.59,y,3.8,.085,.84,1.82,pale)
            box(s*2.64,y,5.02,.055,.42,.37,glass)
            box(s*2.67,y+.2,4.64,.1,.26,.07,black)
            for j in sides:
                box(s*2.65,y-.37,4.66+j*.48,.09,.13,.086,steel)
        box(s*2.5,-2.46,4.04,.102,1.59,1.52,deck)
        for i in range(8):
            box(s*2.59,-2.46,4.19+.179*i,.161,1.53,.069,ash)
        for y in (-7.19,-4.98):
            rod((s*1.68,y-.9,6.62),(s*1.68,y+.9,6.62),.452,white,10)
            for j in sides:
                box(s*1.68,y+j*.5,6.03,.99,.132,.29,shade)
                rod((s*1.68,y+j*.5,6.62),(s*1.68,y+j*.59,6.62),.48,steel,10)
        for x,y,z in [(3.52,9.58,6.42),(2.63,-5.43,6.56)]:
            def rim(i):
                return (s*x,y+.31*cos(i*pi/8),z+.31*sin(i*pi/8))
            for i in range(16):
                rod(rim(i),rim(i+1),.084,white if i%4==0 else sun,5)
        rod((s*.43,-12.59,D),(s*.43,-11.18,4.32),.052,pale)
    for j in range(5):
        box(0,-12.39+j*.253,2.35+.28*j,.84,.25,.08,steel)
    rail((-2.31,11.07,8.4),(2.31,11.07,8.4),.52)


def skyline():
    # Swept casing, soot streaks at the cap and offset steam pipe.
    box(0,-1.73,6.03,2.43,3.68,3.1,steel,.76,dy=-.87,t=.84)
    box(0,-2.6,9.13,2.07,3.13,.22,fog,.65,dy=-.05)
    box(0,-2.65,9.35,2.13,3.17,.83,black,.68,deck,dy=-.17,t=.94)
    for s in sides:
        post(s*.49,-2.87,10.18,.413,.25,ink,10)
        for j in range(5):
            box(1.164*s,-1.98,6.42+.167*j,.15,1.84,.083,deck,dy=-.026)
        rod((1.9*s,-3.17,6.03),(2.68*s,-6.59,13.27),.058,shade,5,.24)
    rod((0,-3.54,6.03),(0,-4.57,10.85),.106,pale)

    rod((0,3.57,6.03),(0,2.11,15.4),.113,steel)
    def leg(s,j,i):
        return (s*(1.23-.95*i),3.57-1.46*i+j*(1.29-1.02*i),6.03+9.42*i)

    for s in sides:
        for j in sides:
            rod(leg(s,j,0),leg(s,j,1),.123,steel,6,.65)
            for k in range(5):
                a=k/5
                b=(k+1)/5
                rod(leg(s,j,a),leg(s,-j,b),.049,shade,4)
                rod(leg(s,j,a),leg(-s,j,b),.048,ash,4)
                rod(leg(s,j,b),leg(-s,j,b),.055,pale,4)
        for y,z,w in [(3,10.32,3.33),(2.51,13.13,2.68),(2.11,15.33,1.87)]:
            rod(leg(s,-1,(z-6.03)/9.42),leg(s,1,(z-6.03)/9.42),.081,steel)
            rod((0,y,z),(w*s,y,z),.081,pale)
            rod((0,y,z-1.09),(w*s*.83,y,z),.054,steel)
            post(w*s,y,z,.041,.66,shade)
            post(w*s,y,z+.66,.083,.19,white)
        rod((3.33*s,3,10.32),(2.49*s,-3.27,6.07),.02,rope,3)
        rod((1.87*s,2.11,15.33),(2.52*s,5.5,8.4),.019,rope,3)
    box(0,2.11,15.27,.84,.81,.18,pale,.11)
    post(0,2.11,15.36,.125,3.37,steel,8,.58)
    post(0,2.11,18.73,.126,.18,white)
    box(0,3.74,11.59,1.88,3.12,.16,steel,.39)
    post(0,4.67,11.75,.268,.58,white)
    with moving('Harbour scan',(0,4.67,12.31),'z',360,4):
        post(0,4.67,12.26,.19,.23,shade)
        box(0,4.67,12.49,3.27,.31,.27,white,.11)


def fittings():
    for s in sides:
        for x,y,z in [(2.38,-25.94,D),(3,-14,D),(3,1,3.55),(2.63,14.4,3.61),(1.11,23,4.29)]:
            box(s*x,y,z-.14,.56,1.13,.28,steel)
            for j in sides:
                post(s*x,y+.28*j,z+.14,.134,.34,black)
                post(s*x,y+.28*j,z+.48,.17,.07,shade)
        for j in sides:
            rod((s*2.53,-24.23+1.43*j,D),(s*1.89,-25.51,6.69),.134,ash,6)
            box(s*2.53,-24.23+1.43*j,D,.61,.87,.49,shade,.078)
        rod((s*2.14,-25.57,4.91),(s*.85,-25.52,6.68),.097,steel)
        rod((s*2,-25.54,5.92),(s*2,-25.06,5.92),.078,ash)
        post(s*1.88,-25.51,6.84,.091,.34,lemon)
        rod((s*.54,-25.51,6.73),(s*.54,-26.13,5.31),.032,rope)
    box(0,-25.51,6.51,4.7,.32,.39,fog,.074)
    rod((-.78,-26.13,5.31),(.78,-26.13,5.31),.162,lemon,10)
    for i in range(5):
        box(-.59+i*.26,-25.68,6.55,.154,.04,.29,black)
    # Low covered lockers forward.
    box(0,17.12,3.49,3.17,4.38,.82,steel,.78,deck)
    box(0,17.12,4.31,3.32,4.58,1.22,'697362',.81,dy=.25,t=.69)
    for j in sides:
        box(0,17.37+j*.81,5.53,2.31,.067,.036,rope)
        for s in sides:
            rod((s*1.66,17.12+j*.81,4.31),(s*1.15,17.37+j*.81,5.56),.038,rope)
    post(0,21.29,3.95,.58,.41,shade,10)
    post(0,21.29,4.36,.39,.41,black,10)
    post(0,21.29,4.77,.47,.08,ash,10)
    post(0,27.71,4.98,.044,1.89,fog)
    for i in range(4):
        circle(.14,14,3.616,.28+.067*i,.064,rope)
    # Aft rope reels on triangular stools.
    for y in (-15.39,-18.4,-21.41):
        for s in sides:
            x=-1.87+s*.85
            box(x,y,D,.19,1.76,1.14,ash,t=.37)
            rod((x,y,3.19),(x-s*.117,y,3.19),.96,shade,14)
            rod((x,y,3.19),(x+s*.153,y,3.19),.191,ink,8)
            for j in range(6):
                a=j*pi/3
                rod((x,y,3.19),(x,y+.87*cos(a),3.19+.87*sin(a)),.047,pale,4)
        rod((-2.65,y,3.19),(-1.09,y,3.19),.716,rope,14)
        for j in range(10):
            x=-2.52+j*.14
            rod((x,y,3.19),(x+.065,y,3.19),.742,'ac855a',12)


def trolley():
    x,y=1.25,-20.4
    travel=1.9
    # Roller treads run on raised rails. The carriage shoe follows a third
    # centre runner and clears both independent axles.
    box(x,-19.45,D,.17,5.45,.178,deck)
    for s in sides:
        u=x+s*.539
        box(u,-19.45,D,.224,5.45,.069,deck)
        box(u,-19.45,D+.069,.19,5.45,.048,steel)
        for j in sides:
            box(u,-19.45+j*2.62,D+.117,.24,.21,.22,lemon,.035)
        for i in range(13):
            a=-21.77+.38*i
            stripe(x+s*.83,a,D+.012,x+s*.998,a+.167,.095,'ebb449')
        for i in range(37):
            a=random.uniform(-21.81,-17.13)
            u=x+s*random.uniform(.15,.98)
            stripe(u,a,D+.008,u+.02,a+.18,.023,random.choice(('414f49','887953')))
    with moving('Buoy carriage',(x,y,D),'ty',travel,12):
        box(x,y,D+.15,.25,.41,.386,black)
        box(x,y,D+.51,1.47,1.81,.159,'27615b',.12)
        for i in range(7):
            box(x+(i-3)*.192,y,D+.669,.184,1.69,.046,'b48259')
        for s in sides:
            for j in range(6):
                box(x+s*.738,y-.63+.227*j,D+.543,.027,.113,.097,lemon,dy=.073)
            box(x+s*.59,y,D+.715,.119,1.07,.21,steel,.039)
        # Bell-shaped harbour marker with a white belt and open top cage.
        def band(z,r,h,t,c):
            post(x,y,D+z,r,h,c,16,t/r)
        band(.715,.464,.242,.63,sun)
        band(.957,.65,.074,.65,navy)
        band(1.031,.63,.244,.56,sun)
        band(1.275,.56,.269,.39,white)
        band(1.544,.39,.319,.158,sun)
        band(1.863,.219,.068,.219,navy)
        for j in range(4):
            a=j*pi/2
            post(x+.146*cos(a),y+.146*sin(a),D+1.931,.026,.36,sun)
        band(1.931,.096,.31,.096,lemon)
        band(2.291,.208,.062,.208,sun)
        band(2.353,.17,.129,.035,sun)
    for j in sides:
        l=y+j*.586
        h=D+.307
        with moving('Aft rollers' if j<0 else 'Forward rollers',(x,l,h),'ty',travel,12,radius=.19):
            rod((x-.53,l,h),(x+.53,l,h),.065,steel,8)
            for s in sides:
                u=x+s*.539
                rod((u-s*.084,l,h),(u+s*.084,l,h),.19,black,16)
                rod((u+s*.084,l,h),(u+s*.109,l,h),.126,lemon,12)
                rod((u+s*.109,l,h),(u+s*.125,l+.087,h),.029,deck)


def signaler():
    def p(x,y,h):
        return (2.08+x,-16.55+y,D+h)
    for s in sides:
        box(*p(s*.183,.094*s-.049,0),.164,.337,.149,black,.041)
        rod(p(s*.183,.094*s,.111),p(s*.161,.087*s-.057,.47),.089,navy,8,1.22)
        rod(p(s*.161,.087*s-.057,.46),p(s*.106,.029*s,.86),.113,navy,8,1.13)
    post(*p(0,0,.79),.205,.19,navy)
    post(*p(0,0,.92),.197,.48,lemon,10,1.31)
    post(*p(0,0,1.08),.228,.061,white)
    post(*p(0,0,1.31),.255,.107,navy,10,.76)
    oval(*p(0,-.049,1.554),.142,.149,.181,'cd926a',9)
    post(*p(0,-.048,1.622),.176,.11,sun,10,.92)
    oval(*p(0,-.048,1.719),.157,.157,.08,sun,8)
    box(*p(0,-.222,1.635),.259,.193,.041,sun,.054)
    rod(p(-.19,0,1.31),p(-.319,.044,1),.101,navy,8)
    rod(p(-.319,.044,1),p(-.26,-.25,.92),.089,navy,8)
    oval(*p(-.25,-.277,.91),.076,.111,.084,white,7)
    with moving('Stop paddle',p(.205,0,1.31),'x',-83,6):
        rod(p(.185,0,1.31),p(.315,-.31,1.19),.098,navy,8)
        rod(p(.312,-.29,1.19),p(.345,-.617,1.15),.09,navy,8)
        rod(p(.334,-.49,1.163),p(.341,-.57,1.156),.092,lemon,8)
        oval(*p(.345,-.648,1.15),.083,.108,.084,white,8)
        rod(p(.345,-.584,1.151),p(.345,-1.06,1.15),.034,rope)
        rod(p(.321,-1.12,1.15),p(.369,-1.12,1.15),.234,white,16)
        for s in sides:
            rod(p(.345+s*.024,-1.12,1.15),p(.345+s*.032,-1.12,1.15),.184,'ec311f',16)


begin('kondor',56.7)
for build in (plating,housework,skyline,fittings,trolley,signaler):
    build()
    print(build.__name__,sum(len(f)-2 for f in base.f),sum(len(f)-2 for part in parts for f in part[-2]))
bake(base,1.57)
finish((1.32,-18.3,3.36))
