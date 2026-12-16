"""Hecla in survey whites. Dimensions and outfit are approximate."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from service import *

snow='d9ded8'
buff='dfac5f'
teal='39645f'

def lifebuoy(x,y,z,flat=False):
    def point(j):
        u=.36*cos(j*pi/8)
        v=.36*sin(j*pi/8)
        return (x+u,y+v,z) if flat else (x,y+u,z+v)
    for j in range(16):
        rod(point(j),point(j+1),.1,white if j%4==0 else orange,5)

def deck_gear():
    # Breakwater, triangular stays, centre hatch and paired winding drums.
    for s in sides:
        a=(0,23.9,4.47)
        b=(s*5.86,21.7,4.41)
        c=(s*5.86,21.7,5.46)
        d=(0,23.9,5.83)
        add([a,b,c,d][::-s],snow)
        add([a,b,c,d][::s],pale)
        rod(c,d,.101,white)
        for j in range(1,6):
            foot=V(a).lerp(V(b),j/6)
            rod(foot-V((0,1,0)),V(d).lerp(V(c),j/6),.081,ash)
        box(s*3.98,25.4,4.71,2.03,1.62,.34,deck,.14)
        for x in (3.38,4.58):box(x*s,25.4,5,.21,1.09,1.13,ash)
        rod((s*3.38,25.4,5.84),(s*4.58,25.4,5.84),.54,ochre,12)
        for j in range(7):
            x=3.49+j*.144
            rod((s*x,25.4,5.84),(s*(x+.081),25.4,5.84),.56,'a5774c',12)
        for x in (3.34,4.62):
            rod((s*x,25.4,5.84),(s*(x+.13),25.4,5.84),.66,shade,12)
        box(s*4,29.36,5.26,1.15,1.72,.31,ash)
        for y in (28.9,29.78):
            post(s*4,y,5.56,.22,.58,black)
            post(s*4,y,6.11,.28,.1,shade)
        for j in range(2):
            box(s*4.52,20.14+j*.81,4.37,1.95,.53,.75,shade)
            rod((s*3.74,20.14+j*.81,5.17),(s*5.32,20.14+j*.81,5.17),.32,white,9)
    box(0,21.13,4.35,3.41,2.46,.53,ash,.27)
    box(0,21.13,4.88,3.56,2.59,.16,white,.28,shade)
    for j in range(-2,3):box(j*.65,21.13,5.04,.13,2.34,.085,steel)
    post(0,26.4,4.94,.91,.22,shade,16)
    for j in range(4):circle(0,26.4,5.18,j*.142+.34,.115,buff)

def hangar_gear():
    rail((-4,-17.71,9.68),(4,-17.71,9.68))
    for s in sides:
        rail((s*4,-17.71,9.68),(s*4,-12.28,9.68))
        x=s*4.11
        for j in range(2):
            y=-16.72+3.7*j
            box(x,y,7.65,.17,1.54,1.31,shade)
            for k in range(5):box(x+.12*s,y,7.79+.24*k,.15,1.46,.087,pale)
        for y in (-15.31,-14.67):
            post(x+.23*s,y,6.92,.057,3.52,white)
            rod((x,y,9.5),(x+.23*s,y,9.5),.05,ash)
        for j in range(10):
            z=7.12+j*.296
            rod((x+.23*s,-15.31,z),(x+.23*s,-14.67,z),.047,shade)
        box(2.78*s,-13.4,9.68,1.45,1.76,.64,snow,.19)
        box(2.78*s,-13.4,10.32,1.58,1.89,.18,ash,.23,deck)
        for j in range(4):box(2.78*s,-14+j*.41,10.5,1.42,.09,.08,pale)
        box(s*5.02,-16.92,6.92,1.09,1.39,.94,orange,.12)
        box(s*5.02,-16.92,7.86,1.18,1.48,.14,white,.12)
        lifebuoy(6.08*s,-14.8,6.17)
        for y in (4.8,9.5):lifebuoy(6.22*s,y,6.15)
        lifebuoy(5.63*s,6.52,8.37)
        post(3.44*s,-17.53,9.68,.085,1.41,ash)
        rod((3.44*s,-17.31,11.1),(3.44*s,-17.93,10.93),.24,deck,8,1.3)
        rod((3.44*s,-17.93,10.93),(3.44*s,-17.99,10.91),.3,'ecdbad',8)
    box(0,-15.75,9.68,3.21,2.34,.28,ash,.23,white)
    for j in range(4):box(-1.08+.72*j,-15.75,9.96,.59,1.91,.12,glass)

def shell():
    begin('hecla',79.0)
    previous=None
    for y,w,m,h in [(-39.5,4,2,4.3),(-39,5.1,3,4.3),(-37,6,4,4.3),
                    (-31,6.86,6,4.3),(-24,7.32,7,4.3),(-17,7.5,7.44,4.3),
                    (-9,7.5,7.5,4.3),(0,7.5,7.5,4.3),(10,7.5,7.47,4.3),
                    (16,7.46,7.22,4.3),(21,7.23,6.64,4.45),(25,6.66,5.76,4.85),
                    (31,5.1,3.66,5.67),(35,3.22,1.86,6.35),(38,1.4,.65,6.93),(39.5,.07,.04,7.3)]:
        w*=7.7/7.5
        m*=7.7/7.5
        r=max(0,y/39.5)**5*4.3
        d=4.7-min(4,max(0,-y-27)*.315)-r*.4
        side=[(w,y,h),(w,y,h-.19),(m,y-r,.55),(m*.99,y-r,.29),
              (m*.97,y-r,-.45),(m*.91,y-r,-d*.76),(m*.74,y-r,-d*.95),(m*.45,y-r,-d)]
        q=side+[(-x,b,c) for x,b,c in reversed(side)]
        if previous:
            tones=[white,snow,'425960',tar,'a34c39',red,'763c36']
            join(previous,q,[teal]+tones+['633735']+tones[::-1])
            for s in sides:
                rail((s*previous[0][0],*previous[0][1:]),(s*w,y,h),.56 if -9<=y<=0 else .93)
                def patch(u,v,a,b,color,e=.045):
                    def point(j,k):
                        x,l,z=V(previous[1]).lerp(V(previous[2]),k).lerp(V(q[1]).lerp(V(q[2]),k),j)
                        return (s*(x+e),l,z)
                    add([point(u,v),point(u,v+b),point(u+a,v+b),point(u+a,v)][::s],color)
                for j in range(1,4):
                    u=j/4
                    if -31<=y<=21:
                        patch(u-.04,.22,.08,.11,ash)
                        patch(u-.032,.232,.064,.086,glass,.063)
                    patch(u-.02,.03,.04,.044,shade)
                    patch(u,.074,.014,random.uniform(.06,.33),'b6ada0')
                if y==31:
                    for i,ch in enumerate('A133'):
                        for j,t in enumerate(dict(A='010101111101101',**{'1':'010110010010111','3':'111001111001111'})[ch]):
                            if t=='1':patch(.475+s*(4*i+j%3-7)*.051,.26+j//3*.088,.052,.09,ink,.095)
                if y==38:
                    patch(.08,.25,.49,.19,shade,.14)
                    patch(.14,.275,.37,.14,tar,.18)
                    patch(.22,.44,.05,.31,'ba9983',.13)
        else:add(q[::-1],snow)
        previous=q
    add(q,snow)
    for s in sides:
        for y in [26,29,32]:
            z=4.8+(y-25)*.135
            post(s*2,y,z,.36,.84,ash)
            post(s*2,y,z+.81,.43,.12,tar)
        rod((2*s,26,5.74),(1.4*s,35,6.8),.11,black)
    post(0,37,6.5,.1,4.6,white,6,.46)

def launches(s):
    # Telescoping davit heads carry the falls and suspended boat together.
    x=5.55*s
    for y in (-8.6,-1.4):
        box(3.1*s,y,4.3,.63,.72,6.4,snow,.12)
        rod((3.1*s,y,7.6),(4.54*s,y,10.39),.18,ash)
        box(3.24*s,y,10.28,3.35,.68,.68,buff)
        box(4.82*s,y,10.23,.24,.8,.78,deck)
        box(x,y,4.3,2.5,.43,1.01,shade)
    with moving('Survey launch '+('starboard' if s>0 else 'port'),(x,-5,5),'tx',s*2.46,12,2 if s>0 else 8):
        for y in (-8.6,-1.4):
            box(3.98*s,y,10.4,3.55,.4,.4,white)
            box(x,y,10.12,.52,.5,.68,ochre)
            post(x,y,7.57,.047,2.57,tar)
            box(x,y,7.42,.23,.27,.33,orange)
            for a in sides:rod((x,y,7.57),(x+a*.84,y,6.24),.046,black)
        prev=None
        for y,w in [(-10.4,1.06),(-9,1.32),(-4,1.42),(-2,1.21),(-1,.81),(.4,.04)]:
            half=[(w,y,6.34),(w,y,6.14),(w*.93,y-.13,5.45),(.48*w,y-.28,5.31)]
            q=[(x+a,b,c) for a,b,c in half]+[(x-a,b,c) for a,b,c in half[::-1]]
            if prev:join(prev,q,[green,tar,white,'234c61',ink,'234c61',white,tar])
            else:add(q[::-1],snow)
            prev=q
        add(q,white)
        box(x,-5,6.34,2.29,4.72,.59,white,.38)
        box(x,-5,6.93,2.25,4.66,.85,glass,.39,dy=.19)
        box(x,-4.86,7.78,2.55,4.94,.22,orange,.42)
        for a in sides:
            for j in range(-2,3):box(x+a*1.13,-5+j*.9,6.93,.09,.1,.85,white,dy=.19)
            for j in (-9,-6,-3):
                rod((x+a*1.42,j,6.45),(x+a*1.42,j+.21,5.67),.15,ochre,7)
        lifebuoy(x,-6.49,8.13,True)
        box(x,-5,8,.67,.49,.14,white,.08)
        # Large roof numerals distinguish the launches from above.
        glyph='010110010010111' if s>0 else '111001111100111'
        for i,v in enumerate(glyph):
            if v=='1':box(x+(i%3-1)*.346,-3.75+(.56-i//3*.28),8,.35,.282,.035,white)
        for a in sides:
            rod((x+a*.99,-7.06,8.15),(x+a*.99,-3.07,8.15),.043,white)
            for y in (-7.06,-5,-3.07):post(x+a*.99,y,8,.05,.16,white)
            chine=[(x+a*w,y,5.76) for y,w in [(-10.42,1.04),(-9,1.29),(-4,1.39),(-2,1.18),(-1,.79),(.27,.04)]]
            for b,c in zip(chine,chine[1:]):rod(b,c,.066,'325769')
            for y,w in [(-10.05,1),(-7.66,1.19),(-2.25,1.08),(-.88,.64)]:
                post(x+a*w,y,6.34,.045,.57,white)
            rod((x+a,-10.05,6.91),(x+a*1.19,-7.66,6.91),.041,white)
            rod((x+a*1.08,-2.25,6.91),(x+a*.64,-.88,6.91),.041,white)
            rod((x+a*.64,-.88,6.91),(x,.06,6.91),.041,white)
            box(x+a*.74,-9.52,6.34,.46,.73,.29,ash,.06,white)
        rod((x-1,-10.05,6.91),(x+1,-10.05,6.91),.042,white)
        for j in range(3):circle(x,-9.53,6.36,.13+j*.092,.082,buff)
        post(x,-5,8,.067,1.1,white)
        post(x,-5,9,.13,.22,gold)

def quarters(a,b,z,w):
    box(0,(a+b)/2,z,w,b-a,2.41,snow,.65)
    box(0,(a+b)/2,z+2.4,w+.48,b-a+.48,.22,white,.77,teal)
    for s in sides:
        x=w*s/2
        rail((x,6.7 if a==1.5 else a+.4,z+2.62),(x,b-.4,z+2.62))
        for j in range(int((b-a-1)/1.6)):
            y=a+1.4+j*1.6
            if j%6==1:
                box(x,y,z+.1,.18,1,2.16,ash)
                box(x+.1*s,y,z+.18,.08,.87,2,snow)
                box(x+.15*s,y,z+1.5,.06,.46,.39,glass)
            else:
                box(x,y,z+1.35,.16,.85,.66,shade)
                box(x+.09*s,y,z+1.42,.06,.72,.53,glass)
        for j in range(1,int(w/2)):
            box(s*(j-.5),b,z+1.34,.67,.15,.64,glass)


def hecla():
    shell()
    deck_gear()
    hangar_gear()
    quarters(1.5,19,4.3,12)
    quarters(3,17,6.92,10.8)
    pilot(12.45,9.54,10.1)
    quarters(-18,-11.45,4.3,11.8)
    box(0,-15,6.92,8.2,6,2.55,snow,.31)
    box(0,-15,9.47,8.57,6.43,.21,white,.4,teal)
    box(0,-18,6.98,6.6,.13,2.37,shade)
    for j in range(8):box(0,-18.08,7.12+.28*j,6.5,.09,.09,steel)
    platform(-28.88,6.92,14.94,20.85,4.3)
    for s in sides:
        launches(s)
        for j in range(12):
            box(s*6.91,3.2+.24*j,4.3+.214*j,1.04,.3,.13,ash)
        for x in (6.44,7.36):
            rod((s*x,3.2,4.3),(s*x,6,6.92),.093,shade)
            rod((s*x,3.2,5.2),(s*x,6,7.82),.054,white)
            for y,z in [(3.2,4.3),(6,6.92)]:post(s*x,y,z,.047,.9,white)
        for j in range(4):
            y=7.1+j*1.28
            box(s*6.67,y,4.3,1.21,.85,.46,shade)
            rod((6.04*s,y,5.16),(7.28*s,y,5.16),.47,white,10)
            rod((6.8*s,y,5.16),(6.95*s,y,5.16),.485,orange,10)
        for j in range(5):box(s*2.48,-5,5.34+j*.39,.14,5.2,.21,deck)
    box(0,-5,4.3,4.95,12.9,3.73,snow,.5,green)
    box(0,-4.7,8.03,4.42,6.54,5.51,buff,1.48,dy=-.92,t=.86)
    box(0,-5.62,13.54,3.84,5.7,1.62,tar,1.29,dy=-.27,t=.96)
    for s in sides:post(s*.76,-6,15,.62,.52,black,12)
    tower(6.8,9.54,14.2)
    for s in sides:
        rod((s*4,4,9.54),(0,5.8,21.5),.034,tar)
        rod((s*4,15,12.3),(0,5.8,23.7),.034,tar)
        post(3.9*s,13,12.3,.18,.83,ash)
        with moving('Bridge lamp '+str(s),(3.9*s,13,13.13),'z',78*s,6,1+s):
            rod((s*3.9,12.63,13.3),(s*3.9,13.41,13.3),.34,shade,10,1.28)
            rod((s*3.9,13.41,13.3),(s*3.9,13.46,13.3),.37,'f6dfa4',10)
    finish((6,-5,8))

if __name__=='__main__':
    hecla()
