"""Polish 206F. An unnumbered 1987 impression in metres, bow +Y."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import bake, soft_patch
from leygues import sheer_rail

D=1.87
grey='8796a4'
floor='555e66'
rope='c5aa78'
cloth='576560'
navy='263550'
sun='fb5424'


def shell():
    prev=None
    for y,w,m in [(-29.1,2.59,2.12),(-27,2.94,2.59),(-24,3.28,3.07),
                  (-21,3.55,3.38),(-18,3.71,3.57),(-14,3.8,3.74),
                  (-10,3.85,3.81),(-5,3.86,3.84),(0,3.86,3.84),(5,3.86,3.8),
                  (10,3.82,3.68),(13,3.73,3.48),(16,3.56,3.18),(19,3.23,2.8),
                  (22,2.68,2.17),(24,2.12,1.64),(26,1.45,1),(28,.58,.34),
                  (29.1,.023,.014)]:
        r=max(0,y/29.1)**4
        z=D+1.6*max(0,(y-10)/19.1)**1.5
        u=y-2.96*r
        d=2.12-1.52*max(0,-y/29.1)**3-1.24*r
        h=[(w,y,z),(w,y,z-.17),(m,u,.38),(m,u,.26),(.99*m,u,-.18),
           (.91*m,u,-.58*d),(.67*m,u-.41*r,-.87*d),(.29*m,u-.63*r,-d)]
        row=h+[(-x,l,a) for x,l,a in h[::-1]]
        if prev:
            bands=[ash,grey,pale,black,'a74f42',red,'733833']
            join(prev,row,[floor]+bands+['632e2a']+bands[::-1])
            for s in sides:
                x,l,a=prev[0]
                sheer_rail((s*x,l,a),(s*w,y,z),.89)
                rod((s*x,l,a-.176),(s*w,y,z-.176),.084,shade,6)
                def side(i,j,e=.021):
                    p=V(prev[1]).lerp(V(row[1]),i)
                    q=V(prev[2]).lerp(V(row[2]),i)
                    x,l,a=p.lerp(q,j)
                    return (s*(x+e),l,a)
                if y==28:
                    for radius,e,col in [(.19,.045,steel),(.146,.062,ink)]:
                        add([side(.41+radius*cos(i*pi/6),.35-.6*radius*sin(i*pi/6),e)
                             for i in range(12)][::s],col)
                if y<=24:
                    add([side(i,j) for i,j in [(.41,.04),(.41,.12),(.5,.12),(.5,.04)]][::s],deck)
                    add([side(i,j) for i,j in [(.424,.12),(.439,random.uniform(.32,.71)),(.45,.12)]][::s],'85817b')
        else:
            add(row[::-1],grey)
            rail((-w,y,z),(w,y,z),.89)
        prev=row
    add(row,grey)
    post(0,29.06,3.4,.04,1.66,ash)


def housework():
    box(0,2.5,D,5.39,20,2.22,grey,.56)
    box(0,2.5,4.09,5.66,20.24,.16,pale,.64,floor)
    box(0,6.7,4.25,4.38,6.44,2.32,ash,.53)
    box(0,6.7,6.57,4.78,6.84,.16,pale,.61,floor)
    box(0,6.7,5.39,4.42,6.52,.073,pale,.53)
    for i in range(-2,3):
        x=.657*i
        box(x,9.939,5.52,.592,.068,.83,shade)
        box(x,9.98,5.57,.512,.029,.735,glass)
        box(x,10,6.12,.514,.016,.183,'4b7485')
        rod((x-.212,10.022,5.61),(x+.159,10.022,6.27),.018,ink,4)
    for s in sides:
        for y in [-6.2,-3.08,-1.72,-.36,1,2.36,3.72,5.08,6.44,7.8,9.16,11.55]:
            rod((s*2.684,y,3.36),(s*2.75,y,3.36),.191,pale,10)
            rod((s*2.75,y,3.36),(s*2.768,y,3.36),.143,ink,10)
        for x,y,z in [(2.7,-4.58,D),(2.7,10.42,D),(2.2,5.39,4.25)]:
            box(s*x,y,z+.12,.075,.89,1.95,shade)
            box(s*(x+.048),y,z+.191,.066,.776,1.822,pale)
            box(s*(x+.09),y,z+1.31,.035,.414,.432,glass)
            box(s*(x+.118),y+.256,z+.97,.087,.212,.054,black)
            for a in [.45,1.6]:
                box(s*(x+.093),y-.37,z+a,.07,.129,.129,steel)
        for y in (6.38,7.22,8.06,8.9):
            box(s*2.203,y,5.52,.055,.736,.83,shade)
            box(s*2.237,y,5.57,.024,.65,.735,glass)
            box(s*2.251,y,6.12,.012,.65,.183,'4b7485')
        box(s*2.786,7.28,4.09,1.374,5.36,.16,ash,.16,floor)
        box(s*3.41,7.28,4.25,.112,5.05,.88,steel)
        box(s*2.78,9.76,4.25,1.33,.113,.88,steel)
        box(s*3.41,7.28,5.13,.145,5.09,.064,'976a46')
        box(s*3.45,8.67,4.68,.155,.46,.219,'428c68' if s>0 else 'bd4634')
        for y in (5.27,7.55,9.54):
            rod((s*2.67,y,3.27),(s*3.37,y,4.1),.072,shade)
        rail((s*2.76,-7,4.25),(s*2.76,4.6,4.25))
        rail((s*2.76,9.96,4.25),(s*2.76,11.92,4.25))
        for y in (-5.49,-3.68):
            rod((s*1.87,y-.754,4.76),(s*1.87,y+.754,4.76),.379,white,10)
            for a in sides:
                box(s*1.87,y+a*.41,4.25,.76,.084,.27,shade)
                rod((s*1.87,y+a*.41,4.76),(s*1.87,y+a*.49,4.76),.4,steel,10)
    rail((-2.21,12.5,4.25),(2.21,12.5,4.25))
    for s in sides:
        rail((s*2.21,12.5,4.25),(s*2.76,11.92,4.25))
        rail((s*2.76,-7,4.25),(s*.58,-7.48,4.25))
        rod((s*.49,-9.2,D),(s*.49,-7.5,4.25),.055,steel)
        rail((s*.49,-9.2,D),(s*.49,-7.5,4.25))
    for i in range(10):
        box(0,-9.13+i*.173,2.03+i*.237,.97,.234,.075,ash)


def skyline():
    # Narrow raked uptake and black cap behind the open signal platform.
    box(0,-.69,4.25,2.39,3.94,.74,steel,.4)
    box(0,-.69,4.99,1.99,3.08,2.27,grey,.64,dy=-.39,t=.84)
    box(0,-1.08,7.26,1.77,2.69,.57,black,.57,ink,dy=-.1)
    for s in sides:
        post(0,-1.18+.53*s,7.81,.408,.181,deck,10)
        post(0,-1.18+.53*s,7.991,.334,.013,ink,10)
        for i in range(5):
            box(s*1.204,-.69,4.36+i*.119,.084,2.59,.062,deck)
    box(0,2.41,4.25,2.67,2.15,2.32,steel,.28)
    box(0,2.41,6.57,3.11,2.37,.16,ash,.33,floor)
    post(0,2.55,6.73,.272,7.66,steel,10,.43)
    for s in sides:
        rod((s*1.159,1.74,6.73),(0,2.55,12.48),.081,ash,6)
        for z,w in [(8.41,2.91),(11.63,2.49),(13.82,1.32)]:
            rod((0,2.55,z),(s*w,2.55,z+.326),.062,ash)
            rod((0,2.55,z-.72),(s*w*.78,2.55,z+.254),.038,steel)
            post(s*w,2.55,z+.326,.048,.292,shade)
            post(s*w,2.55,z+.618,.093,.187,white)
        for a in (1.63,1.94,2.25):
            rod((s*a,2.55,11.63+a*.131),(s*1.42,1.84,6.73),.014,rope,4)
        rod((s*2.49,2.55,11.956),(s*2.66,-6.68,4.25),.018,black,4)
        rod((s*2.42,-6.82,4.25),(s*2.56,-8.18,10.91),.041,steel,5,.26)
    post(0,2.55,14.39,.075,1.58,steel)
    post(0,2.55,15.97,.12,.216,white)
    box(0,3.26,12.68,1.23,2.05,.145,shade,.179)
    post(0,4.04,12.825,.29,.337,ash)
    with moving('Masthead sweep',(0,4.04,13.16),'z',360,4):
        post(0,4.04,13.1,.187,.24,black)
        box(0,4.04,13.34,2.1,.258,.192,white,.067)


def deckwork():
    # Low canvas shelter on the rising foredeck.
    post(0,17.16,2.13,1.69,.7,shade,16)
    post(0,17.16,2.83,1.72,.163,pale,16)
    box(0,17.16,2.993,2.53,2.58,1.12,cloth,.46,dy=-.203,t=.76)
    for s in sides:
        rod((s*.603,15.87,2.993),(s*.603,15.97,4.135),.032,rope)
        rod((s*.603,15.97,4.135),(s*.603,17.94,4.135),.032,rope)
        rod((s*.603,17.94,4.135),(s*.603,18.46,2.993),.032,rope)
        for x,y,z in [(1.24,23.67,2.85),(2.88,-18.72,D),(2.31,-26.43,D),(2.82,14.73,2.08)]:
            box(s*x,y,z-.093,.523,1.06,.192,steel,.073)
            for a in sides:
                post(s*x,y+a*.263,z+.099,.124,.347,black)
                post(s*x,y+a*.263,z+.446,.157,.056,shade)
        for i in range(4):
            circle(s*1.38,-26.64,D+.013,.199+i*.06,.054,rope)
        # A pair of tall curved boat davits and canvas-covered dinghies.
        for y in (-10.68,-14.1):
            post(s*1.18,y,D,.151,2.3,grey,7,.7)
            rod((s*1.18,y,D+2.3),(s*1.49,y,4.76),.108,grey)
            rod((s*1.49,y,4.76),(s*2.62,y,4.98),.103,grey,6,.73)
            rod((s*2.46,y,4.94),(s*2.46,y,3.43),.028,rope)
            box(s*2.46,y,D,1.47,.147,.622,shade,.053)
        x=s*2.46
        box(x,-12.39,2.41,1.05,4.57,.657,steel,.452,t=1.33)
        box(x,-12.39,3.067,1.514,6.14,.108,pale,.621)
        box(x,-12.39,3.175,1.49,6.05,.31,cloth,.63,t=.81)
        for j in sides:
            y=-12.39+j*1.71
            rod((x-.64,y,3.49),(x+.64,y,3.49),.036,rope)
        # Low cable reels with ribbed cheeks.
        x=s*1.65
        y=-17.57
        box(x,y,D,2.39,1.93,.16,steel,.109)
        rod((x-.95,y,2.98),(x+.95,y,2.98),.724,deck,14)
        for j in range(10):
            a=x-.879+j*.18
            rod((a,y,2.98),(a+.137,y,2.98),.752,'857968',12)
        for j in sides:
            a=x+.906*j
            rod((a,y,2.98),(a+j*.09,y,2.98),.908,grey,16)
            box(a+.11*j,y,2.03,.146,1.46,1.13,shade,.061,t=.35)
            rod((a,y,2.98),(a+j*.264,y,2.98),.202,black,10)
        # Crooked stern fairleads framing the open work area.
        x=s*2.36
        post(x,-24.4,D,.261,1.28,steel)
        rod((x,-24.4,3.15),(x,-25.7,5.22),.158,grey,7,.68)
        rod((x,-25.7,5.22),(x,-26.51,5.48),.12,ash)
        rod((x,-24.4,3.15),(x,-26.51,5.48),.053,shade)
        rod((x,-26.51,5.48),(x,-26.51,4.54),.024,rope)
        oval(x,-26.51,4.51,.117,.132,.213,gold,7)
        stripe(s*.84,-28.91,D+.01,s*.84,-19.34,.061,'ceb279')
    for y,z in [(21.91,2.57),(25.85,2.98)]:
        post(0,y,z,.45,.42,steel,10)
        post(0,y,z+.42,.298,.374,ink,10)
        post(0,y,z+.794,.397,.076,pale,10)
    box(0,-25.07,D,1.33,1.57,.187,shade,.174)
    box(0,-25.07,D+.187,1.19,1.43,.061,ash,.149)


def drill():
    # A deckhand turns the ring outboard while his mate gives a wave.
    def p(x,y,h):
        return (X+x,Y+y,D+h)
    def sleeve(a,b,c):
        rod(p(*a),p(*b),.099,navy,7,.9)
        rod(p(*b),p(*c),.091,navy,7,.79)
        oval(*p(*c),.079,.093,.078,white,7)
    def jacket(c):
        post(*p(0,0,.94),.193,.446,c,9,1.325)
        post(*p(0,0,1.066),.226,.062,white,9)
        post(*p(0,0,1.354),.254,.104,c,9,.69)
        oval(*p(0,-.04,1.572),.132,.148,.181,'c28963',9)
        oval(*p(0,-.18,1.56),.031,.036,.042,'cb926a',6)
        post(*p(0,-.048,1.656),.158,.068,ink,10)
        post(*p(0,-.048,1.724),.156,.071,white,10,1.137)
        box(*p(0,-.194,1.651),.209,.147,.025,black,.042)
    for X,Y in [(2.03,-21.09),(.194,-20.49)]:
        soft_patch(base,X,Y,D+.006,.583,.529,ink,floor)
        for s in sides:
            box(*p(.188*s,.086*s-.066,0),.18,.337,.144,black,.05)
            rod(p(.188*s,.086*s,.121),p(.153*s,.042*s-.072,.493),.092,navy,7,1.15)
            rod(p(.153*s,.042*s-.072,.475),p(.112*s,0,.873),.108,navy,7,1.12)
        post(*p(0,0,.794),.213,.204,ink)
        if X>1:
            with moving('Lifebuoy drill',p(0,0,.937),'z',73,6):
                jacket(gold)
                for s in sides:
                    sleeve((s*.195,0,1.339),(s*.351,-.223,1.096),(s*.319,-.487,1.239))
                def rim(i,r):
                    return p(r*cos(i*pi/12),-.528,1.231+r*sin(i*pi/12))
                for i in range(24):
                    rod(rim(i,.362),rim(i+1,.362),.083,white if i%6 in (2,3) else sun,7)
                    rod(rim(i,.439 if i%6==3 else .49),rim(i+1,.439 if i%6==2 else .49),.016,rope,4)
        else:
            jacket(sun)
            sleeve((-.192,0,1.33),(-.335,-.117,1.019),(-.205,-.279,.954))
            with moving('Wave from the stern',p(.202,0,1.334),'y',-65,3,.45):
                sleeve((.192,0,1.334),(.52,-.086,1.319),(.769,-.183,1.512))
                rod(p(.764,-.183,1.512),p(.84,-.204,1.592),.073,white,7,.91)


if __name__=='__main__':
    begin('p206f',58.2)
    for build in (shell,housework,skyline,deckwork,drill):
        build()
        print(build.__name__,sum(len(f)-2 for f in base.f),sum(len(f)-2 for part in parts for f in part[-2]))
    bake(base,1.52)
    finish((1.51,-21.18,3.14))
