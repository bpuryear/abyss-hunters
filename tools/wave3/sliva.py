"""Project 712 ocean tug. Metres, bow +Y. Illustrative wire transfer on the fantail."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from service import *
from durance import rail,cabins
from deck_paint import bake,soft_patch

rubber='20282b'
railgray='ced4d1'
lead='42515b'
rope='c8a36e'
safety='ee872d'
floor='805347'
smooth=[]


def wire_test():
    # Both takeoffs lie on the common upper tangent. Radius to the
    # wire centreline determines travel of the painted witness bands.
    for y,label in [(-17,'Forward drum'),(-27,'After drum')]:
        soft_patch(base,0,y,2.61,3.6,2.5,'332821',floor)
        box(0,y,2.6,5.74,3.34,.33,lead,.31)
        rod((-3,y,4.6),(3,y,4.6),.28,ink,10)
        for s in sides:
            x=s*2.31
            box(x,y,2.93,.53,3,1.85,steel,t=.48)
            rod((x-.4,y,4.6),(x+.4,y,4.6),.48,shade,10)
            rod((s*2.65,y,4.6),(s*2.78,y,4.6),.39,ochre,10)
            for k in sides:
                box(x,y+k*1.21,2.93,.77,.33,.13,ash)
                post(x,y+k*1.21,3.06,.103,.084,black,6)
        with moving(label,(0,y,4.6),'x',-degrees(4/1.1),6):
            def drum(x,u,r,c):
                rod((x,y,4.6),(u,y,4.6),r,c,20)
            drum(-1.65,1.65,1.005,'63554a')
            for i in range(-8,9):
                drum(i*.186-.083,i*.186+.083,1.04,rope if i%2 else 'b58a59')
            for s in sides:
                drum(1.59*s,1.73*s,1.52,safety)
                drum(1.73*s,1.77*s,1.32,'943e22')
                drum(1.76*s,1.99*s,.57,orange)
                for j in range(8):
                    def spoke(x,r):
                        return (x*s,y+r*cos(j*pi/4),4.6+r*sin(j*pi/4))
                    rod(spoke(1.78,.48),spoke(1.78,1.41),.086,gold,4)
                    rod(spoke(1.49,1.38),spoke(1.79,1.38),.097,white if j==0 else orange,6)
                for j in range(3):
                    a=j*pi*2/3
                    p=(y+1.044*cos(a),4.6+1.044*sin(a))
                    rod((.21*s,*p),(1.59*s,*p),.044,white if j==0 else ink,5)
    rod((0,-27,5.7),(0,-17,5.7),.104,rope,10)
    for y in (-25.1,-18.9):
        for s in sides:
            box(s*.69,y,2.6,.52,.71,3,shade,t=.63)
        rod((-.96,y,5.33),(.96,y,5.33),.272,ink,10)
        rod((-.42,y,5.33),(.42,y,5.33),.287,gold,10)
    with moving('Wire tally',(0,-24,5.7),'ty',4,6):
        for k in range(-2,3):
            t=-24+k*.44
            for j,c in enumerate([orange,white,orange]):
                rod((0,t+j*.104-.15,5.7),(0,t+j*.104-.046,5.7),.122,c,9)


def hull():
    prev=None
    for y,w,m,z in [
        (-40.65,3.65,2.6,2.6),(-40,5.11,4.2,2.6),(-38,6.53,5.3,2.6),
        (-34,7.42,6.7,2.6),(-28,7.94,7.53,2.6),(-21,8.15,8,2.6),
        (-14,8.15,8.15,2.6),(-8,8.15,8.15,2.6),(-8,8.15,8.15,5.4),
        (0,8.15,8.15,5.4),(9,8.15,8.15,5.4),(17,8.11,7.98,5.4),
        (22,8,7.41,5.5),(27,7.44,6.42,5.76),(32,6.22,4.68,6.18),
        (36,4.18,2.31,6.84),(39,1.88,.73,7.41),(40.65,.081,.045,7.8)]:
        y,w,m=y*34.6/40.65,w*7.7/8.15,m*7.7/8.15
        a=max(0,-y/34.6)**10
        b=max(0,y/34.6)**6
        u=y+1.6*a-3.45*b
        d=5.1-3.9*a-1.6*b
        section=[(w,y,z),(w,y,z-.17),(m,u,.61),(m,u,.34),(m*.996,u,-.42),
                 (m*.972,u+1.24*a,-d*.6),(m*.84,u+2.73*a,-d*.9),(m*.58,u+4*a,-d)]
        q=section+[(-x,Y,Z) for x,Y,Z in section[::-1]]
        if not prev:
            add(q[::-1],lead)
        elif prev[0][1]==y:
            add([prev[0],q[0],q[-1],prev[-1]],shade)
        else:
            bands=[railgray,lead,'d8d5bc',rubber,'ad523b',red,'773930']
            smooth.extend(len(base.f)+i for i in (2,5,6,7,9,10,11,14))
            join(prev,q,[floor]+bands+['683637']+bands[::-1])
            for s in sides:
                def pt(i,t,e=0):
                    x,l,h=V(prev[1]).lerp(V(q[1]),i).lerp(V(prev[2]).lerp(V(q[2]),i),t)
                    return s*(x+e),l,h
                def patch(i,t,w,h,c,e=.063):
                    add([pt(k,r,e) for k,r in [(i,t),(i,t+h),(i+w,t+h),(i+w,t)]][::s],c)
                for i in (.14,.49,.81):
                    patch(i,.03,.078,.075,rubber)
                    add([pt(i,.105,.07),pt(i+.02,random.uniform(.25,.72),.07),
                         pt(i+.055,.105,.07)][::s],rust)
                    if z>5 and y<=27:
                        patch(i,.27,.05,.064,ink)
                if z==6.84:
                    patch(.31,.19,.42,.22,shade,.12)
                    patch(.35,.22,.34,.16,ink,.15)
                    patch(.42,.41,.047,.43,rust,.16)
                    rod(pt(.48,.29,.22),pt(.48,.55,.24),.18,rubber)
                    rod(pt(.18,.47,.22),pt(.72,.47,.28),.145,black)
                if z<=6.18:
                    t=.22 if z<5 else .679
                    rod(pt(0,t),pt(1,t),.182,rubber,7)
                def rim(i,h):
                    x,l,v=V(prev[0]).lerp(V(q[0]),i)
                    return s*x,l,v+h
                for i,j in [(0,.32),(.46,1)]:
                    for e in sides:
                        add([rim(i,0),rim(j,0),rim(j,.89),rim(i,.89)][::e],lead)
                rod(rim(0,.89),rim(1,.89),.091,ash)
                rod(rim(.32,.55),rim(.46,.55),.086,shade)
                for i in (.02,.46,.74):
                    x,l,v=rim(i,0)
                    rod((x-s*.42,l,v),(x,l,v+.86),.09,steel,4)
        prev=q
    add(q,lead)
    for s in sides:
        for y in (-17,-10,-4,1,6,11):
            x=7.89*s
            h=2.34 if y< -8 else 3.19
            def tire(a,r):
                return (x,y+r*cos(a),h+r*sin(a))
            for i in range(12):
                rod(tire(i*pi/6,.7),tire((i+1)*pi/6,.7),.196,rubber,6)
            for k in sides:
                rod((7.7*s,y-k*.79,3.5 if y< -8 else 6.3),
                    tire(pi/2+k*.66,.71),.049,black,4)
        x=s*3.45
        rod((x,-23,-3),(x,-29.6,-3.38),.33,red,8)
        for j in range(4):
            a=j*pi/2
            rod((x,-29.6,-3.38),(x+1.54*cos(a),-29.81,-3.38+1.54*sin(a)),.314,'ac7a4c',6,.51)
        box(x,-31.7,-4.92,.41,2.27,3.87,red,.19,dy=.49)


def housework():
    cabins(-6,17,5.4,12.25,1)
    cabins(2,16,8.31,10.34,1)
    pilot(11.86,11.22,10.42)
    tower(6,11.22,12)
    for s in sides:
        boat(s*6.1,-1.62,8.31)
        rail((s*6.25,2.3,8.31),(s*6.25,16.5,8.31))
        rail((s*5.24,2.6,11.22),(s*5.24,8,11.22))
        post(s*3,14,14,.24,1.3,shade)
        oval(s*3,14,15.34,.38,.38,.39,white,8)
        for j in range(5):
            post(s*6.28,j*3.1+3.7,8.31,.084,2.57,pale,4)
        box(s*6.11,10,10.88,2.17,13.34,.34,pale,.24,floor)
        rail((s*7.16,3.6,11.22),(s*7.16,9.6,11.22))
    box(0,-1,8.31,5.21,5.2,6.02,steel,1.18,dy=-.88,t=.88)
    box(0,-1.88,14.33,4.61,4.61,1.26,rubber,1,ink,dy=-.18)
    for s in sides:
        post(s*1.02,-2.17,15.59,.79,.51,black,10)
        for i in range(6):
            box(2.49*s,-1.3,9+i*.39,.26,3,.214,deck)
    post(0,7.63,11.22,.19,6.1,ash)
    rod((0,7.63,16.5),(0,5,16.5),.16,pale)
    with moving('Navigation scanner',(0,7.63,17.29),'z',360,3):
        post(0,7.63,17.25,.38,.41,shade)
        box(0,7.63,17.66,3.91,.45,.35,white,.14)


def deckwork():
    for s in sides:
        for x,y,z in [(5.41,-30,2.6),(5.81,-21,2.6),(5.9,-12,2.6),(4.62,21,5.57)]:
            x*=s
            box(x,y,z,1.22,2.76,.19,shade,.16)
            for k in sides:
                post(x,y+.69*k,z+.19,.37,1.04,black)
                post(x,y+.69*k,z+1.23,.46,.12,steel)
        x=s*1.87
        post(x,23.4,5.73,.76,1.38,shade,10)
        post(x,23.4,7.11,.94,.22,ink,10)
        rod((x,24,6.82),(s*2.45,30.1,7.04),.14,black)
        for i in range(3):
            circle(s*4.3,-16,2.64,.51+i*.15,.119,rope)
        stripe(s*3.44,-30,2.63,s*3.44,-9,.11,gold)
        for j in range(11):
            stripe(s*3.5,-29+j*2,2.63,s*3.85,-28.67+j*2,.11,gold)
        box(s*3.53,-33,2.6,1.22,1.88,1.43,lead,.16)
        post(s*3.53,-33,4.03,.51,1.12,steel,10)
        post(s*3.53,-33,5.15,.63,.21,gold,10)
        box(s*5,-9.38,2.6,2.1,4.32,.36,shade)
        for i in range(9):
            box(s*5,-10.94+i*.397,2.91+i*.285,1.81,.46,.13,steel)
        for k in sides:
            x=s*5+k*.9
            rod((x,-11.35,2.6),(x,-6.8,5.4),.12,shade)
            rod((x,-11.35,3.61),(x,-6.8,6.41),.054,pale)
            for i in range(4):
                post(x,-11.35+i*1.5,2.6+i*.923,.059,1.04,pale)
    rod((-3.35,-33.74,3.19),(3.35,-33.74,3.19),.62,steel,12)
    # Stern rope guard, side lockers and the service pipes into the winch beds.
    for s in sides:
        x=4.58*s
        rod((x,-13.1,2.6),(x,-13.1,6.04),.23,shade,8)
        rod((x,-13.1,6.04),(s*2.87,-13.1,7.22),.23,steel,8)
        rod((x,-11.32,2.6),(x,-13.1,5.66),.135,steel)
        box(s*2.12,-7.48,2.6,3,1.29,2.26,steel,.19,deck)
        for k in range(6):
            box(s*2.12,-8.14,3.48+k*.21,2.38,.14,.12,deck)
        for j in (0,1):
            x=s*(2.86+j*.25)
            rod((x,-8,2.79),(x,-27,2.79),.091,shade if j else steel,6)
            for y in (-17,-27):
                rod((x,y,2.79),(x,y,4.6),.099,lead,6)
                rod((x,y,4.6),(s*2.72,y,4.6),.116,black)
            for y in range(-26,-8,3):
                box(x,y,2.6,.23,.194,.34,ash)
        # Shrouds from the mainmast to the gallery.
        rod((0,5,20.45),(s*6.98,4,11.22),.044,deck,4)
        rod((0,5,21.42),(s*4.5,15.11,14),.039,shade,4)
    rod((-2.87,-13.1,7.22),(2.87,-13.1,7.22),.23,steel,8)
    post(0,32.63,7.2,.076,3.38,pale)



def operator():
    # Station on the port side outside the wire lane.
    navy='263d54'
    def p(x,y,h):
        return (-4.89+x,-23.66+y,2.6+h)
    soft_patch(base,*p(.15,0,.012),.86,.73,'362e28',floor)
    box(*p(.56,0,0),.65,1,.14,shade,.1)
    box(*p(.56,0,.14),.36,.57,.81,steel)
    box(*p(.55,0,.95),.47,.98,.26,lead,.07,ash)
    for j,c in enumerate(['439376',orange,gold]):
        post(*p(.59,-.092+j*.092,1.21),.037,.032,c)
    for s in sides:
        post(*p(.417,s*.29,1.21),.022,.143,ink,6)
        oval(*p(.417,s*.29,1.35),.066,.066,.056,ink,6)
        box(*p(.04,s*.175,0),.32,.15,.16,ink,.036)
        rod(p(0,s*.175,.153),p(.027,s*.141,.488),.093,navy,7,1.16)
        rod(p(.027,s*.141,.488),p(0,s*.091,.884),.113,navy,7,1.11)
        rod(p(.023,s*.19,1.37),p(.133,s*.296,1.077),.103,navy,7,.86)
        rod(p(.133,s*.296,1.077),p(.374,s*.29,1.298),.087,navy,7,.84)
        oval(*p(.386,s*.29,1.317),.088,.069,.072,rope,7)
    post(*p(0,0,.805),.201,.169,navy,8)
    post(*p(0,0,.945),.21,.452,safety,8,1.23)
    post(*p(0,0,1.151),.239,.055,white,8)
    post(*p(0,0,1.365),.248,.072,orange,8,.83)
    post(*p(.033,0,1.407),.094,.12,navy)
    with moving('Winch operator',p(.033,0,1.49),'z',78,6,1.5):
        def q(x,y,h):
            return p(.033+.777*x+.629*y,-.629*x+.777*y,h)
        oval(*q(0,0,1.62),.141,.132,.181,'b8815d',9)
        oval(*q(.134,0,1.609),.043,.04,.041,'b8815d',6)
        for s in sides:
            oval(*q(-.031,s*.128,1.623),.062,.042,.078,ink,6)
        post(*q(.02,0,1.697),.178,.037,gold,10)
        oval(*q(0,0,1.732),.154,.155,.112,gold,10)


begin('sliva',69.2)
hull()
housework()
deckwork()
wire_test()
operator()
bake(base,1.83)
finish((0,-22,5.7),smooth)
