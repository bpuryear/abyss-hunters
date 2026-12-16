"""Dubna class. Approximate loaded profile from the Fury roster photograph."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from service import *

cream='e2e0d6'
slate='848c99'
oxide='825044'

def shell():
    begin('dubna',130.2)
    old=None
    for y,w,m,h,d in [
        (-65.1,5.28,3,6.2,1.3),(-64,6.23,4.2,6.1,2.8),(-60,7.4,6.2,5.8,5),
        (-55,8,7.4,5.6,6.4),(-46,8.45,8.24,5.6,7),(-35,8.5,8.5,5.6,7.1),
        (-24,8.5,8.5,5.6,7.1),(-22,8.5,8.5,3.2,7.1),(-19,8.5,8.5,2.35,7.1),
        (0,8.5,8.5,2.35,7.1),(19,8.5,8.5,2.35,7.1),(22,8.5,8.5,3.2,7.1),
        (24,8.5,8.5,5.6,7.1),(36,8.5,8.4,5.6,7.1),(45,8.25,7.66,5.6,7.1),
        (52,7.25,6,5.85,7),(57,5.5,3.98,6.22,6.82),(61,3.37,2,6.8,6.3),
        (64,1.1,.5,7.42,5.33),(65.1,.065,.035,7.67,4.9)]:
        a=max(y/65.1,0)**6*3.45
        b=max(-y/65.1,0)**14
        p=[(w,y,h),(w,y,h-.24),(m,y-a,.45),(m*.99,y-a,-.43),
           (m*.955,y-a+3*b,-d*.71),(m*.81,y-a+4*b,-d*.95),(m*.51,y-a+5*b,-d)]
        q=p+[(-x,Y,Z) for x,Y,Z in reversed(p)]
        if old:
            colors=[paint,slate,tar,'9f4537','873d34','783832']
            join(old,q,[oxide if abs(y)>24 else deck]+colors+[red]+colors[::-1])
            for s in sides:
                if y<=-24 or y>24:
                    rail((s*old[0][0],*old[0][1:]),(s*w,y,h))
                def patch(a,b,u,v,c,e=.045):
                    def at(i,j):
                        x,Y,Z=V(old[1]).lerp(V(q[1]),i).lerp(V(old[2]).lerp(V(q[2]),i),j)
                        return s*(x+e),Y,Z
                    add([at(a,b),at(a,b+v),at(a+u,b+v),at(a+u,b)][::s],c)
                for i in range(3):
                    u=random.uniform(.04,.91)
                    patch(u,.04,.046,.077,ink)
                    patch(u,.117,.017,random.uniform(.12,.56),random.choice([rust,'73777c','807676']))
                if y==61:
                    patch(.07,.22,.57,.3,tar,.14)
                    patch(.14,.28,.45,.18,ink,.17)
                    patch(.24,.52,.065,.37,rust,.15)
        else:add(q[::-1],slate)
        old=q
    add(q,slate)
    oval(0,59,-4.7,1.36,4.55,1.96,red,12)

def cabins(a,b,w,z,levels):
    for i in range(levels):
        h=z+i*2.6
        box(0,(a+b)/2,h,w,b-a,2.52,cream,.52)
        box(0,(a+b)/2,h+2.48,w+.42,b-a+.44,.12,white,.58,green)
        for s in sides:
            x=w*.5*s
            for j,y in enumerate(range(a+2,b-1,3)):
                if j==0:
                    box(x,y,h+.14,.14,1.1,2.06,shade)
                    box(x+s*.08,y,h+.23,.09,.94,1.87,pale)
                    box(x+s*.14,y,h+1.36,.08,.46,.42,glass)
                else:
                    for k in sides:box(x,y+.39*k,h+1.36,.12,.41,.56,ink)
            for j in range(-2,3):
                box(j*w*.16,b,h+1.33,.82,.13,.62,glass)

def stern():
    cabins(-49,-24,14.6,5.6,1)
    cabins(-45,-25,10,8.2,1)
    cabins(-32,-25,12.8,10.8,2)
    pilot(-28.6,16,13)
    tower(-31,18.78,7)
    # Black oval uptake with the characteristic three coloured bands.
    for z,h,c in [(10.8,4,tar),(14.8,.94,'be3932'),(15.74,.77,'273d60'),(16.51,.9,white),(17.41,.96,tar)]:
        loft([[(2.12*cos(tau*i/18),-40+3.28*sin(tau*i/18),H) for i in range(18)] for H in (z,z+h)],c,ink)
    for s in sides:
        post(s*.89,-40.75,18.35,.66,.23,black)
        post(s*.89,-40.75,18.57,.49,.025,ink)
        rail((s*7.4,-48,8.2),(s*7.4,-25,8.2))
        for y in (-44,-36):
            x=s*6.53
            for k in sides:
                a=y+k*2.31
                rod((x-s*.98,a,8.2),(x-s*.98,a,12.56),.17,pale)
                rod((x-s*.98,a,12.56),(x,a,13.23),.16,cream)
                rod((x,a,13.23),(x,a,11.26),.068,tar)
                rod((x,a,8.2),(x,a,10.4),.19,steel)
            oval(x,y,10.93,1.19,3.64,1.16,orange,12)
            oval(x,y,10.91,1.26,3.7,.17,'943930',12)
            for i in range(-2,3):box(x+s*.94,y+.76*i,11.4,.17,.51,.35,ink)
        for y in (-58,-52):
            post(s*5.83,y,5.6,.48,1.1,tar)
            post(s*5.83,y,6.7,.61,.22,steel)
        box(s*3,-54,5.59,3,5,1.4,slate,.28,green)
        for i in range(5):box(s*3,-54,5.92+i*.2,3.08,4.3,.13,deck)
    post(0,-58,5.7,.26,6,cream)

def boom(s):
    x,y=s*5.82,-12
    post(x,y,5.6,.86,15,cream,10,.77)
    rod((x,y,19),(s*8.2,y,23),.83,cream,8,.62)
    rod((x,y,14),(s*2,y,18.6),.28,pale)
    for h in [7.56,11,15,19.5]:
        post(x,y,h,.95,.29,pale)
    for k in sides:
        post(x+k*.37,y-1,6,.058,13.6,white)
        for h in [7,13,19]:rod((x+k*.37,y-1,h),(x+k*.37,y,h),.076,shade)
    for i in range(30):
        h=6.34+i*.44
        rod((x-.37,y-1,h),(x+.37,y-1,h),.05,white,4)
    x+=s*1.46
    for h in (8.5,18):
        rod((x,y,h),(s*5.82,y,h),.32,shade)
        post(x,y,h-.46,.35,.92,tar)
    with moving(('Port' if s<0 else 'Starboard')+' hose derrick',(x,y,8.5),'z',-s*69,12,2.2+s*1.1):
        def tip(t):
            return (x+s*2*t,y+11.7*t,8.5+4.6*t)
        rod(tip(0),tip(.05),.36,cream,8)
        rod(tip(.05),tip(1),.36,cream,8,.62)
        for i in (.09,.36,.77,.95):rod(tip(i),tip(i+.03),.39,pale,8)
        for reach,r in [(1,.078),(.66,.054)]:
            head=V((x,y,18))
            elbow=head.lerp(V(tip(reach)),.07)
            rod(head,elbow,r,tar)
            rod(elbow,tip(reach),r,tar)
        a,b,h=tip(1)
        box(a,b,h-.47,.78,.84,.88,ochre,.16)
        for k in sides:rod((a,b+k*.23,h),(a,b+k*.97,h-2),.068,black)
        def loop(i):
            t=pi*i/14
            return a,b+cos(t),h-2-3.27*sin(t)
        for i in range(14):
            rod(loop(i),loop(i+1),.21,tar,7)
            if i in (2,10):rod(loop(i),loop(i+.47),.24,ochre,7)

def drum(s):
    x,y,z=s*5.8,16,7.13
    box(x,y,5.6,3.3,3.1,.22,shade)
    for k in sides:
        box(x+k*1.44,y,5.82,.29,2.45,1.62,steel,t=.68)
        rod((x+k*.89,y,z),(x+k*1.65,y,z),.29,black,8)
    with moving(('Port' if s<0 else 'Starboard')+' hose reel',(x,y,z),'x',s*294,6,1+s*.72):
        rod((x-1,y,z),(x+1,y,z),.86,tar,12)
        for i in range(6):
            a=x-.96+i*.32
            rod((a,y,z),(a+.28,y,z),.92,black,12)
        for k in sides:
            a=x+k
            rod((a,y,z),(a+k*.12,y,z),1.12,pale,14)
            for i in range(5):
                t=i*tau/5
                rod((a+k*.14,y,z),(a+k*.14,y+cos(t),z+sin(t)),.089,deck if i else orange)

def forecastle():
    cabins(29,41,12,5.6,1)
    cabins(32,40,8,8.2,1)
    post(0,43,5.6,.31,12,cream,8,.37)
    box(0,43,14.6,4,.24,.18,white)
    for s in sides:
        rail((s*6,30,8.2),(s*6,40,8.2))
        for y in (48,51):
            x=s*3.6
            post(x,y,5.6,.76,1.5,shade)
            post(x,y,7.1,.86,.24,tar)
        rod((s*3.6,51,6.62),(s*1.5,59,6.94),.18,tar)
    post(0,34,10.8,.69,1.3,steel)
    with moving('Forecastle stores jib',(0,34,12),'z',-78,12,5.75):
        post(0,34,11.97,.57,.33,tar)
        post(0,34,12.30,.57,2.08,cream)
        box(0,33.15,13.1,1.3,1.77,1.17,paint,.21)
        rod((0,34,14),(0,41.4,17.8),.51,cream,8,.41)
        rod((0,34,12.77),(0,38,16),.18,shade)
        rod((0,41.4,17.8),(0,41.4,12.18),.061,tar)
        box(0,41.4,11.7,.52,.52,.59,ochre,.1)

def walkway(s):
    # Exposed pipe runs behind narrow uprights below the raised gangway.
    for i,c in enumerate([steel,tar,pale]):
        z=2.95+i*.69
        x=s*6.92
        rod((x,-23,z),(x,23,z),.24,c,7)
        for y in range(-19,21,6):
            rod((x,y,z),(x,y+.24,z),.31,oxide if i==1 else shade,7)
    for y in range(-18,20,5):
        rod((s*7.74,y,2.35),(s*7.74,y+3,5.18),.1,slate)
        box(s*7.25,y,2.35,1.41,.35,.28,shade)
    for x in [3.96,7.56]:
        stripe(s*x,12,5.63,s*x,20,.12,ochre)
    for y in [-19,-16,22,26,28]:
        x=s*6.14
        post(x,y,5.6,.46,.84,deck)
        post(x,y,6.44,.55,.16,pale)
        post(x,y,6.6,.32,.059,tar)
    for y in [-46,-34,-25,31,39]:
        x=s*7.46
        rod((x,y,6.82),(x,y,7.6),.53,orange,8)
        rod((x,y,7.05),(x,y,7.37),.55,white,8)
        box(x,y,5.6,.46,.24,1.6,shade)
    # Ventilator banks, boat deck access and ladder treads.
    for y in [-42,-38]:
        for i in range(5):
            box(s*4.98,y,8.62+i*.28,.14,2.6,.17,deck)
    for dx in [-.53,.53]:
        x=s*6.26+dx
        rod((x,-21,5.6),(x,-24,8.25),.13,steel)
        rod((x,-21,6.57),(x,-24,9.22),.062,cream)
        for y,h in [(-21,5.6),(-24,8.25)]:
            post(x,y,h,.06,.97,white)
    for j in range(9):
        box(s*6.26,-21-j/3,5.65+.294*j,1.08,.39,.12,pale)

def dubna():
    shell()
    stern()
    oildeck(-20,20,2.35,8)
    passage(-24,24,16.7,5.18)
    cabins(-6,11,10,5.6,1)
    cabins(0,5,6,8.2,2)
    box(0,-12,18.3,12,1.18,.61,cream)
    rail((-5.8,-12,18.91),(5.8,-12,18.91))
    for s in sides:
        post(s*2.5,2,13.4,.29,3.95,cream)
        post(s*2.5,2,16.52,.49,.2,pale)
        rail((s*5,-5,8.2),(s*5,10,8.2))
        walkway(s)
        boom(s)
        drum(s)
    forecastle()
    finish((11,-8,10.8))

if __name__=='__main__':
    dubna()
