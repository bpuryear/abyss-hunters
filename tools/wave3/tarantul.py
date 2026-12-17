"""Tarantul, 1987 impression. Unnumbered. Imagined weather watch on the quarterdeck."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import bake,soft_patch
from leygues import sheer_rail

oxide='99513e'
line='d3ba8a'
blue='324761'
fire='ff5a21'
canvas='566875'
haze='9caab6'


def shell():
    prev=None
    for y,w,m,h in [(-28.05,3.91,3.62,2.2),(-26,4.26,3.96,2.2),(-21,4.71,4.49,2.2),
                    (-15,4.97,4.78,2.2),(-9,5.1,4.9,2.2),(-3,5.1,4.96,2.2),
                    (3,5.1,4.84,2.2),(8,5.04,4.6,2.49),(12,4.81,4.22,2.8),
                    (16,4.31,3.48,3.19),(20,3.44,2.61,3.64),(23,2.46,1.76,4.01),
                    (26,1.12,.77,4.46),(28.05,.024,.018,4.8)]:
        u=y-3.34*max(0,y/28.05)**4
        d=2.46-1.25*abs(y/28.05)**4
        edge=[(w,y,h),(w,y,h-.19),(m,u,.71),(m-.01,u,.54),(.99*m,u,.39),
              (.96*m,u,-.29),(.88*m,u,-.48*d),(.49*m,u,-.81*d),(.11*m,u,-d)]
        row=edge+[(-x,l,z) for x,l,z in edge[::-1]]
        if prev:
            bands=[pale,haze,shade,white,ink,'b15542',red,'733636']
            join(prev,row,[oxide]+bands+['602f32']+bands[::-1])
            for s in sides:
                x,l,z=prev[0]
                sheer_rail((s*x,l,z),(s*w,y,h),.85)
                rod((s*x,l,z-.17),(s*w,y,h-.17),.074,steel,4)
                def skin(a,b,e=.033):
                    i,j,k=V(prev[1]).lerp(V(row[1]),a).lerp(V(prev[2]).lerp(V(row[2]),a),b)
                    return (s*(i+e),j,k)
                if y==26:
                    for r,c,e in [(.155,steel,.052),(.12,ink,.081)]:
                        add([skin(.4+r*cos(t*pi/6),.34-r*.68*sin(t*pi/6),e) for t in range(12)][::s],c)
                elif y<=20:
                    for a in (.19,.72):
                        add([skin(a+i*.06,b) for i,b in [(0,.06),(0,.14),(1,.14),(1,.06)]][::s],deck)
                        add([skin(a+i*.04,b) for i,b in [(0,.14),(.3,random.uniform(.3,.64)),(1,.14)]][::s],'958985')
        else:
            add(row[::-1],steel)
            rail((-w,y,h),(w,y,h),.85)
        prev=row
    add(row,haze)


def buoy(x,y,z):
    def p(i):
        return (x,y+.34*cos(i*pi/8),z+.34*sin(i*pi/8))
    for i in range(16):
        rod(p(i),p(i+1),.083,white if i%4==0 else fire,5)


def bridge():
    box(0,-3,2.2,5.74,27,2.89,steel,.96,oxide)
    box(0,-3,5.09,5.94,27.25,.15,pale,1,oxide)
    box(0,5.2,5.24,5.42,9.89,2.31,pale,.94,oxide,dy=-.42,t=.86)
    box(0,4.78,7.55,6.75,9.11,.21,pale,.95,oxide)
    box(0,5.1,7.76,5.08,7.71,1.03,haze,.79)
    # Raked glazing across five planes with a narrow band of reflected sky.
    def frame(t):
        return ring(0,5.1+.13*t,8.79+1.11*t,5.08+.34*t,7.71+.36*t,.79+.08*t)
    low,high=frame(0),frame(1)
    loft([low,high],ash)
    for i,n in enumerate((4,9,1,6,1,9,1,4)):
        def pane(u,t,e):
            a,b=V(low[i-1]).lerp(V(high[i-1]),t),V(low[i]).lerp(V(high[i]),t)
            return a.lerp(b,u)+e*(b-a).cross(V((0,0,1))).normalized()
        for j in range(n):
            for a,b,d,e,c in [(.14,.89,.104,.018,deck),(.21,.82,.17,.031,glass),(.67,.82,.17,.048,'608c9c')]:
                add([pane((j+u)/n,t,e) for u,t in [(d,a),(1-d,a),(1-d,b),(d,b)]],c)
            if i==3:
                rod(pane((j+.2)/n,.19,.08),pane((j+.66)/n,.88,.08),.023,ink,4)
    box(0,5.23,9.9,5.88,8.52,.2,pale,.95,oxide)
    for s in sides:
        for y in [-15.1,-12.4,-10.98,-7,-5.71,-3,1.56,3.46,5.33,6.64,8]:
            rod((s*2.85,y,4.27),(s*2.93,y,4.27),.2,deck,8)
            rod((s*2.93,y,4.27),(s*2.95,y,4.27),.145,ink,8)
        for y in [-13.85,4.34]:
            box(s*2.898,y,2.7,.121,1,2.21,shade)
            box(s*2.969,y,2.78,.071,.83,2.04,pale)
            box(s*3.026,y,4.24,.06,.41,.38,glass)
            box(s*3.06,y+.2,3.69,.083,.28,.066,ink)
        for a,b in [(-15.5,-10.8),(-9.5,-.4)]:
            rail((s*2.91,a,5.24),(s*2.91,b,5.24))
        rail((s*3.32,1.26,7.76),(s*3.32,8.36,7.76))
        buoy(s*3.34,6.64,8.21)
        for y in (2,3.52,5.04,6.56,8.08):
            rod((s*2.33,y,6.71),(s*2.53,y,6.739),.194,deck,9)
            rod((s*2.53,y,6.739),(s*2.55,y,6.742),.142,glass,9)
        for k in sides:
            rod((s*2.27+k*.31,-17.66,2.2),(s*2.27+k*.31,-16.33,5.36),.051,pale)
        for j in range(9):
            box(s*2.27,-17.58+.14*j,2.41+.34*j,.66,.18,.07,ash)
    for j in range(-2,3):
        rod((j*.66,9.27,6.86),(j*.66,9.41,6.91),.18,glass,9)


def silhouette():
    # Broad white fairing and a swept lattice mast.
    post(0,4.21,10.1,2.08,.24,steel,18)
    post(0,4.21,10.34,1.99,1.98,white,18)
    loft([[(1.99*cos(a)*cos(t*tau/18),4.21+1.99*cos(a)*sin(t*tau/18),
            12.32+1.99*sin(a)) for t in range(18)] for a in (0,.29,.58,.87,1.16,1.45)],white)
    post(0,4.21,10.49,2.02,.068,pale,18)
    def leg(s,k,t):
        return (s*(1.74-1.32*t),-1.23-1.85*t+k*(1.13-.82*t),5.24+12.21*t)
    for s in sides:
        for k in sides:
            rod(leg(s,k,0),leg(s,k,1),.155,steel,7,.61)
            for j in range(5):
                a,b=j/5,(j+1)/5
                rod(leg(s,k,a),leg(-s,k,b),.061,pale,4)
                rod(leg(s,k,a),leg(s,-k,b),.059,ash,4)
                if s==1:rod(leg(s,k,b),leg(-s,k,b),.079,steel,4)
        for z,w,y in [(13.06,3.33,-2.34),(15.1,2.48,-2.68),(17.45,1.23,-3.08)]:
            rod((0,y,z),(s*w,y,z),.123,ash)
            rod((0,y+.17,z-1.06),(s*w*.83,y,z),.071,steel)
            post(s*w,y,z,.052,.84,pale)
            oval(s*w,y,z+.86,.111,.111,.166,white,6)
        rod((s*3.33,-2.34,13.06),(s*2.78,-8.5,5.34),.02,line,3)
        rod((s*2.7,-11.66,5.24),(s*2.7,-13.7,14.26),.059,steel,5,.31)
    box(0,-3.08,17.41,2.5,2,.19,pale,.36)
    post(0,-3.08,17.6,.56,1.15,white,12,.74)
    oval(0,-3.08,18.89,.68,.68,.72,white,12)
    post(0,-3.08,18.75,.071,2.73,ash)
    post(0,-3.08,21.48,.117,.19,white)
    for y in [-5.6,-9.38]:
        box(0,y,5.24,3.76,2.94,2.93,blue,.44,deck,dy=-.51,t=.79)
        box(0,y-.51,8.17,3.11,2.45,.57,black,.36,ink)
        for s in sides:
            post(s*.7,y-.51,8.74,.49,.18,deck,9)
            for i in range(6):
                box(s*(1.81-.035*i),y-.31,5.93+.225*i,.126,1.93,.108,steel)


def outfit():
    # Plain tied covers. Warm seams pick up the quarterdeck line coils.
    for x,y,z,w,l,h in [(0,15.65,2.91,3.96,4.94,2.28),(0,-13.52,5.24,3.35,4.02,1.61),
                         (3.95,-3.8,2.2,1.99,11.82,3.85),(-3.95,-3.8,2.2,1.99,11.82,3.85)]:
        box(x,y,z,w,l,.57,shade,.32)
        box(x,y,z+.57,w,l,h-.57,canvas,.45,dy=-.34,t=.81)
        for a in [-.31,0,.31]:
            u=y+a*l*.81-.34
            box(x,u,z+h,w*.81,.093,.029,line)
            for s in sides:
                rod((x+s*w*.505,y+a*l,z+.57),(x+s*w*.405,u,z+h+.025),.047,line,4)
    for s in sides:
        for x,y,z in [(2.9,-26,2.2),(3.86,-14,2.2),(1.79,21.6,3.83)]:
            box(s*x,y,z-.13,.74,1.19,.24,shade,.09)
            for k in sides:
                post(s*x,y+.28*k,z+.11,.151,.43,ink)
                post(s*x,y+.28*k,z+.54,.211,.079,steel)
        for y in [-13.42,-11.47]:
            rod((s*2,y-.88,5.81),(s*2,y+.88,5.81),.479,white,10)
            for k in sides:
                box(s*2,y+k*.56,5.24,.84,.16,.32,shade)
                rod((s*2,y+k*.55,5.81),(s*2,y+k*.66,5.81),.5,steel,10)
        for j in range(6):
            circle(s*2.9,-24.62,2.217,.144+j*.063,.056,line)
    post(0,23.66,3.94,.54,.68,ink,10)
    post(0,23.66,4.62,.64,.133,steel,10)
    post(0,27.57,4.67,.059,1.92,ash)
    # Tender on wooden cradles.
    for y in (-23.4,-20.16):
        box(-.88,y,2.2,3.14,.31,.48,rust)
    box(-.88,-21.78,2.58,1.72,4.81,.85,white,.73,t=1.39)
    box(-.88,-21.78,3.43,2.48,6.74,.16,black,.99)
    box(-.88,-21.78,3.59,2.38,6.61,.24,'386575',.96,t=.88)
    for y in (-23.4,-20.16):
        rod((-1.94,y,3.85),(.18,y,3.85),.055,line)
        for s in sides:
            rod((-.88+1.46*s,y,2.61),(-.88+1.06*s,y,3.85),.055,line)


def weather():
    x,y=2.89,-22.34
    soft_patch(base,x,y,2.212,.51,.62,'462e29',oxide)
    post(x,y,2.2,.248,.16,shade)
    post(x,y,2.36,.075,2.89,pale)
    post(x,y,5.25,.117,.14,gold)
    with moving('Striped windsock',(x,y,5.12),'z',-36,3):
        post(x,y,5.01,.105,.21,deck)
        def hoop(t,i,r=0):
            a=tau*i/12
            b=.352-.193*t+r
            return (x+.61*t+b*cos(a),y-.49-2.12*t+.26*b*cos(a),5.12-.47*t*t+b*sin(a))
        for i in range(12):
            if i%4==0:rod((x,y,5.12),hoop(0,i),.022,line,4)
            rod(hoop(0,i),hoop(0,i+1),.031,fire,4)
            for j in range(5):
                for s in sides:
                    add([hoop((j+u)/5,i+v,.005*s) for u,v in [(0,0),(1,0),(1,1),(0,1)]][::-s],white if j%2 else fire)
    def p(x,y,z):
        return (2.89+x,-20.69+y,2.2+z)
    skin='cd8b64'
    for s in sides:
        soft_patch(base,*p(.154*s,.081*s, .012),.26,.33,'422e2a',oxide)
        box(*p(.154*s,.081*s-.042,0),.17,.358,.143,ink,.044)
        rod(p(.154*s,.081*s,.13),p(.136*s,.05*s-.052,.52),.092,blue,7,1.17)
        rod(p(.136*s,.05*s-.052,.5),p(.095*s,0,.883),.11,blue,7,1.16)
    post(*p(0,0,.791),.207,.23,ink)
    post(*p(0,0,.95),.2,.444,fire,8,1.27)
    post(*p(0,0,1.133),.234,.056,white)
    post(*p(0,0,1.36),.255,.091,gold,8,.61)
    post(*p(0,0,1.43),.085,.1,skin)
    with moving('Look up at streamer',p(0,0,1.46),'x',-24,6):
        oval(*p(0,-.018,1.598),.132,.149,.18,skin,9)
        oval(*p(0,-.157,1.593),.035,.033,.04,skin,6)
        for s in sides:
            oval(*p(.064*s,-.15,1.628),.018,.014,.017,ink,5)
        post(*p(0,0,1.68),.156,.066,blue,10)
        post(*p(0,0,1.746),.183,.079,white,10,.83)
        box(*p(0,-.156,1.681),.269,.17,.027,ink,.04)
    rod(p(-.21,0,1.34),p(-.31,-.11,1.033),.097,blue,7,.87)
    rod(p(-.31,-.11,1.033),p(-.17,-.364,1.142),.084,blue,7,.79)
    oval(*p(-.17,-.364,1.142),.076,.094,.066,skin,6)
    box(*p(-.08,-.386,1.18),.33,.24,.029,rust)
    box(*p(-.08,-.386,1.209),.293,.21,.012,white)
    with moving('Shield eyes',p(.205,0,1.337),'x',-69,6):
        rod(p(.205,0,1.337),p(.357,-.126,1.031),.108,blue,7,.82)
        rod(p(.357,-.126,1.031),p(.25,-.432,1.081),.089,blue,7,.81)
        rod(p(.268,-.391,1.075),p(.25,-.432,1.081),.08,white,7)
        oval(*p(.204,-.468,1.102),.107,.079,.061,skin,7)


begin('tarantul',56.1)
for build in (shell,bridge,silhouette,outfit,weather):
    build()
    print(build.__name__,sum(len(f)-2 for f in base.f),sum(len(f)-2 for part in parts for f in part[-2]),flush=True)
bake(base,1.88)
finish((2.89,-22.1,3.95))
