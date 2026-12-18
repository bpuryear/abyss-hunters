"""Leahy class, pre-NTU double ender. Stations estimated from NavSource
6417014, 6408652 and 6408660, showing CG-16 in 1986 and 1983.
"""
from slip import *
from cg47 import lifering
from frigate_pair import door, vents, director
from kidd import canisters, companionway, launch
from mk16 import asroc
from us_macks import pair


def missile_decks(z):
    # The painted safety arc and forward transfer box follow the forecastle.
    def skin(y):
        for u,v in zip((.26,.4,.53,.66,.745),(.4,.53,.66,.745,.85)):
            if y<=81.25*v:
                a,b=[3.1*max(0,(i-.43)/.57)**1.85 for i in (u,v)]
                return z+a+(b-a)*(y/81.25-u)/(v-u)
        return z

    start=len(base.v)
    for s in sides:
        for b in (57.94,63.11):
            stripe(0,b,.034,3.74*s,b,.29,white)
        stripe(s*3.63,57.8,.032,s*3.63,63.25,.29,white)
        for i in range(4):
            stripe(s*(.1+i*.88),60.53,.038,s*(.76+i*.88),60.53,.36,white)
    for i in range(start,len(base.v)):
        x,b,a=base.v[i]
        base.v[i]=(x,b,a+skin(b))
    for y,h in ((51,z+.87),(-57,z+.37)):
        start=len(base.v)
        circle(0,y,.044,5.78,.15,'bb5b4f')
        for s in sides:
            box(s*3.56,y+4.88*s,.01,.71,.77,.22,pale,.13,steel)
        for i in range(start,len(base.v)):
            x,b,a=base.v[i]
            base.v[i]=(x,b,a+skin(b))
        post(0,y,z-.02,1.87,h-z-.1,steel,20)
        post(0,y,h-.12,1.76,.12,shade,20)
    box(0,42.7,z,6.74,3.55,2.69,steel,.36,deck)
    box(0,42.7,z+2.69,6.92,3.66,.13,pale,.39,shade)
    for s in sides:
        box(1.51*s,44.49,z+.31,2.83,.09,2.26,deck)
        box(1.51*s,44.55,z+.41,2.62,.09,2.08,ash)
        box(1.51*s,42.97,z+2.82,2.71,2.93,.09,ash)
        box(1.51*s,-48.63,z+.11,2.83,.16,2.38,ash)
        for y in (-65,-77):
            stripe(0,y,z+.026,5*s,y,.38,white)
        stripe(s*5,-64.81,z+.026,s*5,-77.19,.32,white)
        for i in range(6):
            stripe(s*(i*.86+.08),-70.7,z+.03,s*(i*.86+.68),-70.7,.48,white)
    asroc(36.51,z+.13)


def illuminators(y,z,sign,h):
    # SPG-55 trainable units on stepped cylindrical foundations.
    post(0,y,z,1.92,h,steel,16,.92)
    post(0,y,z+h-.24,2.19,.24,pale,16)
    post(0,y,z+h,2.11,.042,deck,16)
    director(y,z+h+.04,sign,1.57)
    for s in sides:
        for b in (-.68,.68):
            rod((s*1.51,y+b,z),(s*1.95,y+b,z+h-.21),.11,shade,4)
        box(s*1.03,y-.49*sign,z+h+1.54,.67,1.27,1.33,pale,.09,ash)
        rod((s*.91,y,z+h+2.58),(s*1.31,y,z+h+2.58),.41,shade,8)
        rod((s*1.29,y,z+h+2.58),(s*1.37,y,z+h+2.58),.31,pale,8)
        rail((s*1.82,y-.94,z+h),(s*1.82,y+.94,z+h),.8)


def pilothouse(z):
    box(0,15.2,z,10.3,28.8,5.26,steel,.62,deck)
    box(0,15.2,z+2.45,13.3,29.26,.21,ash,.62,deck)
    box(0,15.2,z+5.08,14.45,29.8,.23,pale,.83,deck)
    # Long enclosed bridge wings, cantilevered brow and raked glazing.
    box(0,25.45,z+5.31,9.94,8.78,1.33,ash,1.48)
    lo=ring(0,25.45,z+6.64,9.94,8.78,1.48)
    hi=ring(0,25.56,z+7.62,10.25,9,1.51)
    for i,n in enumerate((1,6,2,9,2,6,1,4)):
        a,b,c,d=[V(p) for p in (lo[i-1],lo[i],hi[i-1],hi[i])]
        for j in range(n):
            for f,g,col in ((0,.16,pale),(.16,1,ink if j%3 else glass)):
                add([p.lerp(q,(j+t)/n) for p,q,t in
                     ((a,b,f),(a,b,g),(c,d,g),(c,d,f))],col)
    box(0,25.57,z+7.62,11,9.64,.28,pale,1.53,deck)
    box(0,11.13,z+5.31,8.42,20.39,2.48,ash,.33,deck)
    box(0,11.13,z+7.79,8.92,20.78,.21,pale,.39,deck)
    for s in sides:
        box(s*7.08,15.1,z+5.31,.23,27.87,1.21,ash)
        box(s*7.08,15.1,z+6.52,.29,27.9,.09,pale)
        box(s*5.64,28.95,z+5.31,2.92,.22,1.21,ash)
        box(s*6.08,1.35,z+5.31,2.19,.23,1.22,ash)
        for y in (3,10,17,24,28):
            rod((s*5.1,y,z+3.41),(s*6.99,y,z+5.11),.15,shade,4)
            post(s*6.52,y,z,.102,2.49,steel,5)
        for y in (4,21,27):
            door(s*5.16,y,z,s)
        vents(s*5.16,17,z+.81,s,4.13)
        vents(s*5.16,7,z+3.66,s,3.88)
        canisters(s,6.62,11,z+2.69)
        canisters(s,6.62,14.14,z+2.69)
        for h in (1.08,1.56):
            rod((s*5.44,6,z+h),(s*5.44,15,z+h),.146,pale,6)
            rod((s*5.44,15,z+h),(s*5.44,15.81,z+.1),.146,pale,6)
        lifering(s*7.19,23,z+5.92,s)
        rail((s*6.58,17.12,z+2.66),(s*6.58,29,z+2.66))
        rail((s*4.39,2,z+8),(s*4.39,20,z+8))
        post(s*6,27.92,z+5.3,.2,1.37,steel)
        post(s*6,27.92,z+6.67,.37,.24,deck)
        post(s*5.93,21.47,z+5.3,.17,1.52,steel)
        a=V((s*5.93,21.47,z+6.82))
        d=V((s*.79,.61,0))
        rod(a-d*.54,a+d*.32,.46,steel,10)
        rod(a+d*.32,a+d*.44,.42,black,10)
        rod(a+d*.44,a+d*.45,.34,'e6dcc5',10)
        box(s*5.85,6,z+5.3,1.59,3.36,1.85,steel,.23,pale)
        vents(s*6.65,6,z+6,s,2.7)
        post(s*3.91,22.61,z+7.89,.09,5.9,shade,5,.3)
        for a in (1,2.32,3.64):
            rod((a*s,29.55,z+4.09),(a*s,29.69,z+4.09),.23,ink,8)
    # Walkway around the raised forward director, with braced return steps.
    box(0,17.06,z+10.92,5.84,4.52,.23,steel,.72,deck)
    for s in sides:
        rail((s*2.85,15.72,z+11.15),(s*2.85,18.49,z+11.15))
        for y in (15.92,18.09):
            rod((s*1.29,y,z+8.31),(s*2.76,y,z+10.94),.127,shade)
        rail((s*4.13,22.59,z+7.9),(s*4.13,28.46,z+7.9))
        rail((s*3.76,29.07,z+7.9),(s*.12,29.07,z+7.9))
        box(s*2.74,24.82,z+7.9,1.19,1.82,.69,steel,.1,ash)
        rail((s*6.32,21,z+5.36),(s*6.32,26,z+5.36))
    illuminators(25.61,z+7.9,1,.76)
    illuminators(17.08,z+8,1,3.46)


def harpoons(s,z):
    # Outboard banks aft of the gun galleries, double stacks inclined
    # across the hull. The darker exhaust covers face the ship's side.
    box(s*4.8,-28.1,z,5.45,2.31,.16,shade)
    for a,h in ((3.01,2.72),(6.66,.65)):
        box(s*a,-28.1,z+.14,.29,2.14,h,steel)
    for b in (-28.65,-27.55):
        for i in range(2):
            a=V((s*(7.21-.51*i),b,z+.77+.91*i))
            axis=V((-s*.866,0,.5))
            u=V((0,1,0))
            v=axis.cross(u)
            def section(d,r):
                return [a+axis*d+(u*cos(t*tau/8)+v*sin(t*tau/8))*r for t in range(8)]
            prev=section(0,.44)
            add(prev[::-1],deck)
            for d,r,c in ((.21,.44,shade),(.28,.41,steel),(2.4,.41,ash),
                          (2.44,.45,shade),(2.63,.45,steel),(2.68,.41,shade),
                          (5.76,.41,ash),(5.81,.44,steel),(6,.44,pale)):
                row=section(d,r)
                join(prev,row,c)
                prev=row
            add(prev,steel)


def waist(z):
    box(0,-12.14,z,7.92,26,5.11,steel,.47,deck)
    box(0,-11.76,z+5.07,8.64,25.21,.23,pale,.41,deck)
    box(0,-32.25,z,12.68,32.66,2.51,steel,.78,deck)
    box(0,-32.25,z+2.46,13.43,32.66,.22,pale,.84,deck)
    box(0,-21.5,z+2.68,13.21,6.81,2.39,ash,.55,deck)
    for s in sides:
        launch(s,-6.42,z+2.4)
        rail((s*4.21,-16.72,z+5.3),(s*4.21,-.62,z+5.3))
        vents(s*3.96,-12,z+3.1,s,4.11)
        door(s*3.96,-1.2,z,s)
        for a in (-14.71,-11.28,-1.14):
            post(s*6.65,a,z,.12,2.49,steel)
            rod((s*4,a,z+.76),(s*6.65,a,z+2.42),.107,shade,4)
        box(s*5.62,-13.17,z+2.41,3.32,5.87,.19,ash,.39,deck)
        canisters(s,6.32,-14.25,z+2.6)
        lifering(s*6.35,-20.35,z+1.32,s)
        door(s*6.35,-23,z,s)
        vents(s*6.35,-18.49,z+.86,s,2.2)
        box(s*6.55,-21.5,z+5.05,4.76,6.04,.25,pale,.73,deck)
        circle(s*6.55,-21.5,z+5.33,1.77,.1,'cba46a')
        for j in sides:
            rod((s*6.49,-21.5+2*j,z+3.02),(s*8.72,-21.5+2*j,z+5.1),.19,shade,4)
        harpoons(s,z+2.68)
        companionway(s*5.82,-51.67,z,3.26,2.68)
        rail((s*6.61,-47.55,z+2.68),(s*6.61,-30.42,z+2.68))
        for b in (-33,-36):
            box(s*3.65,b,z+2.68,1.59,2.14,1.29,steel,.13,ash)
        for b in (-44.44,-41.06):
            box(s*3.81,b,z+2.68,2.61,2.68,.14,shade,.16,deck)
            stripe(s*2.43,b,z+2.84,s*5.19,b,.15,'ba594d')
    illuminators(-31.27,z+2.68,-1,5.19)
    illuminators(-37.15,z+2.68,-1,1.43)


def draw(z):
    missile_decks(z)
    pilothouse(z)
    waist(z)
    pin=pair('leahy',(8.8,z+8),(-12,z+5.3))
    return pin,[('mk10',0,51,z+.87,1),('mk10',0,-57,z+.37,-1),
                ('phalanx',-6.55,-21.5,z+5.3,-1),('phalanx',6.55,-21.5,z+5.3,1)]
