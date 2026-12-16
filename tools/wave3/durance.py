"""Durance A629, 1987 study. Metric, +Y bow. Deck activity is illustrative."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from service import *
from deck_paint import bake, soft_patch

mist='adbdc4'
foam='d1dbd9'
slate='435969'
oil='212c34'
saffron='ee912c'
smooth=[]

def rail(a,b,h=.92):
    # Open triangular tubing, ends seated in the stanchions.
    a,b=V(a),V(b)
    d=b-a
    n=ceil(d.length/3.54)
    up=V((0,0,h))
    across=d.cross(up).normalized()*.065
    along=d.normalized()*.059
    for i in range(n):
        v=a+d*i/n
        section=[v+across,v-across+along,v-across-along]
        join(section,[p+up for p in section],ash)
    section=[a+up+across,a+up-across,a+up*1.12]
    join(section,[p+d for p in section],pale)

def hull():
    last=None
    for y,w,m,z in [
        (-78.6,7.1,4.4,6),(-76,8.3,5.5,6),(-72,9.4,7.23,6),
        (-65,10,9,6),(-55,10.5,10.16,6),
        *[(i,10.6,10.6,6) for i in range(-45,36,10)],
        (44,10.53,10.24,6.37),(53,10.02,9.13,7.02),(65,7.63,5.71,8.34),
        (71,4.72,3.38,9.21),(76,1.84,.98,10),(78.6,.06,.03,10.48)]:
        a=max(0,-y/78.6)**12
        b=max(0,y/78.6)**6
        u=y+2.8*a-6*b
        d=8.55-6.6*a-3*b
        half=[(w,y,z),(w,y-.14*b,z-.26),(m,u,.8),(m*.997,u,.43),
              (m*.99,u,-.61),(m*.956,u+2*a,-d*.66),(m*.87,u+3*a,-d*.88),
              (m*.56,u+4*a,-d)]
        q=half+[(-x,l,h) for x,l,h in half[::-1]]
        if last:
            bands=[pale,'97aab4',shade,oil,'a44e3c',red,'743a34']
            smooth.extend(len(base.f)+i for i in (2,5,6,7,9,10,11,14))
            join(last,q,[slate]+bands+['623232']+bands[::-1])
            for s in sides:
                rail((s*last[0][0],*last[0][1:]),(s*w,y,z))
                def point(i,j,e):
                    x,l,h=V(last[1]).lerp(V(last[2]),j).lerp(V(q[1]).lerp(V(q[2]),j),i)
                    return s*(x+e),l,h
                def patch(i,j,l,h,c,e=.055):
                    add([point(x,t,e) for x,t in [(i,j),(i,j+h),(i+l,j+h),(i+l,j)]][::s],c)
                for i in (.12,.45,.78):
                    patch(i,0,.048,.059,shade)
                    add([point(i,.059,.06),point(i+.01,random.uniform(.19,.53),.06),
                         point(i+.03,.059,.06)][::s],'857d74')
                if y==65:
                    for j,g in enumerate(('010101111101101','111100111101111',
                                          '111001111100111','111101111001111')):
                        for k,value in enumerate(g):
                            if value=='1':
                                patch(.478+s*(4*j+k%3-7)*.044,.22+k//3*.072,.044,.072,ink,.12)
                if y==76:
                    patch(.12,.17,.46,.22,shade,.12)
                    patch(.16,.19,.38,.18,oil,.14)
                    patch(.27,.39,.06,.42,rust,.13)
                    rod(point(.3,.21,.24),point(.34,.52,.24),.19,black)
                    rod(point(.1,.46,.24),point(.61,.46,.24),.16,oil)
                if y in (-72,-65,-55,-45,-35,35,44):
                    for j in range(5):
                        patch(.11+j*.17,.24,.055,.079,glass)
        else:add(q[::-1],steel)
        last=q
    add(q,steel)

def stores(x,y):
    # A timber pallet slung from a slewing jib. Keep the crates high
    # enough to pass above the deck edge all the way outboard.
    soft_patch(base,x,y,6.018,2.44,2.44,'263541',slate)
    post(x,y,6,1.48,4.53,steel,10,.71)
    post(x,y,10.29,1.29,.28,oil,10)
    with moving('Swing pallet outboard',(x,y,10.5),'z',-86,12):
        box(x,y-.6,10.5,2.84,4.18,2.46,mist,.42,deck)
        box(x,y-2,10.86,3.13,1.78,1.56,shade,.27)
        box(x+1.41,y+.25,11.48,1.36,2.06,1.64,glass,.24)
        box(x+1.41,y+.25,13.12,1.51,2.27,.21,foam)
        a=y+10
        for s in sides:
            rod((x+s*.64,y-2,12.8),(x+s*.51,y,17.9),.2,steel)
            rod((x+s*.51,y,17.9),(x+s*.64,y+1,12.8),.14,ash)
            rod((x+s*.51,y,17.9),(x+s*.34,a,17),.07,oil)
            rod((x+s*.64,y,12.64),(x+s*.39,a,17),.43,mist,6,.64)
            rod((x+s*.32,a,17),(x+s*.17,a,13.52),.075,black)
            for d in sides:
                rod((x,a,13.52),(x+s*1.38,a+d*1.08,9.52),.063,'e9b369')
            box(x+s*.68,a,9.53,1.31,2.08,1.7,'ac6940',.09)
            box(x+s*.68,a,11.23,1.35,2.1,.1,'cf945e')
            for k in sides:
                box(x+s*.68+k*.39,a,9.55,.09,2.16,1.81,oil)
                box(x+s*.68,a+k*1.05,10.13,.44,.07,.34,white)
        box(x,a,9.28,2.88,2.23,.25,'75533c')
        box(x,a,16.64,1.48,1,.92,saffron,.16)
        box(x,a,13.21,.74,.59,.84,saffron,.12)
    # The signalman's shoulders stay fixed while his paddles sweep.
    u,v=x+3.72,y+4.12
    soft_patch(base,u,v,6.02,.77,.52,'192832',slate)
    for s in sides:
        box(u+s*.17,v+.04,6,.21,.4,.16,oil)
        rod((u+s*.17,v,6.12),(u+s*.1,v,6.97),.124,ink,6)
        arm=u+s*.29
        with moving('Signal paddle '+str(s),(arm,v,7.32),'y',-s*74,3,s*.21):
            rod((u+s*.18,v,7.32),(u+s*.87,v,7.32),.113,ink,6)
            rod((u+s*.76,v,7.32),(u+s*1.03,v,7.32),.081,white)
            rod((u+s*1.03,v,7.32),(u+s*1.42,v,7.32),.093,'ff5921',6)
    box(u,v,6.88,.56,.38,.58,orange,.09)
    box(u,v,7.08,.58,.4,.11,gold,.09)
    post(u,v,7.46,.156,.33,'a97352')
    post(u,v,7.71,.216,.17,gold,8,.73)

def station(y):
    # Paired kingposts, transverse girder and long festoons of hose.
    box(0,y,19.1,16,1.32,1.24,mist,.18,slate)
    rail((-7.9,y,20.34),(7.9,y,20.34))
    for s in sides:
        x=s*7.6
        box(x,y,6,3.62,4.23,2.41,steel,.33,deck)
        box(x,y,8.41,1.62,2.13,14.53,mist,.23,t=.8)
        for z in (9,14,18.83,22.8):
            box(x,y,z,1.82,2.24,.34,shade,.21)
        rod((x,y,15),(x*.47,y,19.3),.23,ash)
        rod((s*8.52,y,9),(s*8.52,y,23),.18,black)
        box(s*8.78,y,14.2,1.35,1.72,1.72,steel,.19)
        rod((s*9,y,15),(s*11.38,y,15),.34,pale,7)
        rod((s*11.1,y,15),(s*11.49,y,15),.48,saffron,7)
        for d in sides:
            rod((x,y,11),(s*9.5,y+d*5.77,18),.29,ash,4)
            rod((x,y,22.93),(s*9.5,y+d*5.77,18),.075,oil,3)
            def loop(i):
                return (s*(9+i*.5),y+d*i*5.77,15+3*i-7.39*sin(pi*i))
            # Sweep one continuous pipe around the bight.
            for j in range(9):
                t=j/8
                tangent=(V(loop(t+.01))-V(loop(t-.01))).normalized()
                normal=tangent.cross(V((1,0,0))).normalized()
                across=tangent.cross(normal)
                section=[V(loop(t))+.24*(normal*cos(i*tau/5)+across*sin(i*tau/5))
                         for i in range(5)]
                if j:join(previous,section,oil)
                previous=section
            post(s*9.5,y+d*5.77,17.43,.37,.85,ochre,4)
            post(s*9.5,y+d*5.77,16.58,.28,.85,ink,4)
        for j in range(4):
            add([(s*9.46,y+d,6.48+j*.4+h)
                 for d,h in [(-1.6,0),(1.6,0),(1.6,.2),(-1.6,.2)]][::s],deck)

def cabins(a,b,z,w,n):
    for i in range(n):
        h=z+i*2.91
        box(0,(a+b)/2,h,w,b-a,2.69,mist,.76)
        box(0,(a+b)/2,h+2.69,w+.51,b-a+.51,.22,pale,.81,slate)
        for s in sides:
            x=s*(w/2+.04)
            for j in range(a+2,b-1,2):
                if j==a+4:
                    box(x,j,h+.15,.13,1.12,2.13,shade)
                    box(x+s*.08,j,h+.24,.13,.98,1.95,pale)
                u=x+s*(.19 if j==a+4 else .03)
                add([(u,j+d,h+t) for d,t in [(-.29,1.3),(.29,1.3),(.29,1.84),(-.29,1.84)]][::s],glass)
            for j in range(1,int(w/2)-1,2):
                add([(j*s+d,b+.07,h+t) for d,t in [(-.31,1.32),(-.31,1.85),(.31,1.85),(.31,1.32)]],glass)

def islands():
    cabins(21,39,6,19,2)
    cabins(25,39,11.82,14,2)
    pilot(35,17.64,16.8)
    tower(28,17.64,13)
    for s in sides:
        boat(s*8.62,26,11.82)
        rail((s*9.57,30,11.82),(s*9.57,38,11.82))
    cabins(-53,-29,6,19,1)
    cabins(-43,-30,8.91,13,2)
    box(0,-48,8.91,16,10,5.82,mist,.7,slate)
    box(0,-53,8.91,11,.13,5.31,ink)
    for i in range(10):
        box(0,-53.11,9.02+i*.52,10.7,.11,.44,steel)
    platform(-65.7,8.91,19.31,25.4,6)
    box(0,-39,14.73,6.64,7.44,6.69,mist,.92,dy=-1)
    box(0,-40,21.42,6.79,7.6,2.18,oil,.96,ink,dy=-.37)
    # Lighter after signal mast stepped just forward of the casing.
    post(0,-32.3,14.73,.49,11.7,ash,6,.33)
    post(0,-32.3,26.43,.11,2.9,oil,4)
    box(0,-32.3,24,7.5,.5,.26,pale)
    for s in sides:
        rod((s*3,-31,14.73),(0,-32.3,22),.19,steel,4)
        rod((s*3.56,-32.3,24.2),(0,-32.3,26.23),.055,oil,3)
        for j in range(3):
            box(s*8.04,-51+j*2.85,9,.21,.19,5.62,pale)
    for s in sides:
        post(s*1.52,-40.4,23.6,1.32,.53,ink,8)
        boat(s*8.37,-37,8.91)
        for j in range(5):
            box(s*3.33,-39.47,16.31+j*.63,.14,4.34,.29,deck)
        for j in range(6):
            box(s*6.38,-53.07,9.1+j*.78,.39,.16,.58,orange if j%2 else white)
        for j in range(4):
            box(s*9.41,-75+j*6,8.91,.24,.33,.11,gold)
        post(s*7.5,-52,14.73,.11,1.1,shade)
        post(s*7.5,-52,15.83,.24,.29,orange)
        for x in (2,5):
            post(s*x,55,7,.63,1.51,steel)
            post(s*x,55,8.51,.79,.24,oil)
            rod((s*x,55,8.34),(s*2.69,71,9.41),.12,oil)
    post(0,72,9.26,.129,6.93,ash)
    rod((-1.61,72,14.88),(1.61,72,14.88),.089,shade)

if __name__=='__main__':
    begin('durance',157.2)
    hull()
    islands()
    box(0,-4,8,2.47,50,.26,ash,0,slate)
    for s in sides:
        rail((s*1.18,-29,8.26),(s*1.18,21,8.26))
        for i in range(2):
            x=s*(1.76+i*.64)
            rod((x,-29,6.68),(x,21,6.68),.27,ash if i else shade,6)
        for y in range(-27,21,7):
            box(s*1.58,y,6,2.43,.42,.48,deck)
            box(s*1,y,6.48,.23,.26,1.52,steel)
    for y in (-6,12):station(y)
    stores(4,-25)
    bake(base)
    finish((8,-19,11.6),smooth)
