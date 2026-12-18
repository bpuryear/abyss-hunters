"""Z25 after the twin conversion. ONI 204 station spacing, estimated light fit."""
from slip import *
from tribal43 import steps

grey='b1bfc2'
dark='6d808e'
floor='424a50'
wood='a57d56'


def cabin(y0,y1,z,roof,w,c):
    y=(y0+y1)/2
    box(0,y,z,w,y1-y0,roof-z-.14,c,.64)
    box(0,y,roof-.2,w+.35,y1-y0+.35,.2,pale,.79,floor)
    for s in sides:
        x=s*w/2
        rod((x,y0+.72,roof-.42),(x,y1-.72,roof-.42),.075,shade)
        for i in range(int((y1-y0-1)/1.36)):
            t=y0+1.31+1.36*i
            if i%6==1:
                box(x,t,z+.13,.16,.96,2.03,deck)
                box(x+.08*s,t,z+.22,.14,.81,1.86,ash)
                box(x+.17*s,t,z+1,.1,.46,.09,black)
            elif i%6==4:
                box(x,t,z+.53,.12,1.19,1.34,black)
                for j in range(5):
                    box(x+.064*s,t,z+.62+.25*j,.11,1.1,.106,steel)
            else:
                rod((x,t,z+1.66),(x+s*.08,t,z+1.66),.185,pale,8)
                rod((x+s*.07,t,z+1.66),(x+s*.1,t,z+1.66),.133,ink,8)


def flak(x,y,z,s):
    # Unshielded 2 cm, outboard parking position
    post(x,y,z,.46,.77,dark,8,.36)
    post(x,y,z+.74,.22,.36,steel)
    box(x,y,z+.96,.9,.26,.31,black)
    rod((x+.41*s,y,z+1.12),(x+1.78*s,y,z+1.57),.073,ink,7,.62)
    rod((x+.41*s,y,z+1.12),(x+.96*s,y,z+1.3),.121,dark,7)
    box(x,y+.22,z+1.1,.32,.39,.24,deck)
    for d in sides:
        box(x-s*.49,y+.14*d,z+.98,.23,.093,.24,wood)


def wing(x,y,z,s,r):
    post(x,y,z-.23,r,.2,steel,16)
    post(x,y,z-.03,r,.03,floor,16)
    for i in range(-5,5):
        a,b=i*pi/8,(i+1)*pi/8
        loft([[(x+s*u*cos(t),y+u*sin(t),h) for u,t in
              [(r,a),(r,b),(r-.12,b),(r-.12,a)]][::s] for h in (z,z+.86)],grey,pale)
    for d in sides:
        rod((x+s*.84,y+d*.91,z-.2),(x-s*1.48,y+d*.91,z-2.3),.14,steel)
        rod((x-s*1.48,y+d*.91,z-2.3),(x-s*1.48,y+d*.91,z-.2),.11,shade)
        rod((x-s*1.48,y+d*.91,z-1.2),(x+s*.32,y+d*.91,z-.21),.096,grey)


def optics(y,z,radar=False):
    post(0,y,z,1.14,1.06,steel,14,.83)
    post(0,y,z+1,1.34,.18,deck,14)
    post(0,y,z+1.18,1.25,1.09,grey,14,.82)
    rod((-2.67,y,z+1.77),(2.67,y,z+1.77),.23,shade,8)
    for s in sides:
        box(2.38*s,y,z+1.42,.74,.9,.71,ash,.14)
        box(2.38*s,y+.46,z+1.61,.42,.11,.29,ink)
    if radar:
        # Mattress antenna on the optical director
        for s in sides:
            rod((s*.77,y,z+2),(s*1.54,y+.49,z+3.74),.087,shade)
        for h in (2.5,3.29,4.08):
            rod((-3,y+.49,z+h),(3,y+.49,z+h),.052,black,4)
        for i in range(-6,7):
            x=i*.5
            post(x,y+.49,z+2.5,.042,1.58,deck,4)
            if i<6:
                rod((x,y+.49,z+3.29),(x+.5,y+.49,z+4.08),.032,black,4)


def bridge():
    cabin(18.3,33.6,5.64,8.22,6.2,grey)
    cabin(21.4,30.3,8.22,10.72,5.38,dark)
    box(0,25.94,10.72,4.65,7.13,1.16,ash,.74)
    box(0,25.94,11.88,4.65,7.13,.71,glass,.74)
    box(0,25.94,12.59,5,7.46,.21,pale,.85,floor)
    for y,z,w in [(33.61,5.64,2.31),(30.31,8.22,1.95)]:
        for d in sides:
            box(d*1.48,y+.06,z+.1,.71,.13,.81,steel,.05,grey)
            box(d*1.48,y+.132,z+.17,.59,.04,.67,grey)
            for i in range(2):
                x=d*(.49+i*.94)
                rod((x,y,z+1.53),(x,y+.08,z+1.53),.195,ash,10)
                rod((x,y+.08,z+1.53),(x,y+.11,z+1.53),.146,ink,10)
        rod((-w,y+.1,z+1.89),(w,y+.1,z+1.89),.046,steel,5)
        for i in range(-2,3):
            rod((i*.91,y,z+1.89),(i*.91,y+.12,z+1.89),.043,shade,5)
    for i in range(-3,4):
        box(i*.53,29.5,11.88,.115,.15,.71,grey)
    for s in sides:
        for j in range(6):
            box(s*2.32,23.1+j*1.13,11.88,.15,.12,.71,grey)
        # Compass deck and signalling wings
        box(s*2.42,26.04,12.8,.15,5.6,.91,grey)
        loft([[(s*x,y,z) for x,y in [(2.34,28.8),(2.49,28.8),
              (1.65,29.69),(1.58,29.54)]][::s] for z in (12.8,13.71)],grey,pale)
        box(s*3.63,25.6,10.5,2.83,5.72,.22,ash,.44,floor)
        box(s*4.94,25.6,10.72,.17,4.91,1.1,grey)
        box(s*3.51,28.29,10.72,2.48,.17,1.1,grey)
        rail((s*2.36,22.88,10.72),(s*4.59,22.88,10.72))
        box(s*4.99,27.4,11,.4,.65,.69,shade)
        rod((s*5.14,27.4,11.36),(s*5.26,27.4,11.36),.19,red if s<0 else '318166',8)
        for t in (23.73,25.6,27.47):
            rod((s*4.79,t,10.54),(s*2.59,t,8.44),.115,shade)
        post(s*4.13,26.75,10.72,.15,1.43,shade)
        rod((s*4.13,26.51,12.15),(s*4.13,27.08,12.15),.17,black,7)
        wing(s*3.97,31.59,8.22,s,1.45)
        flak(s*3.97,31.59,8.22,s)
        steps(s*3.9,7.91,3.23,2.09,2.41)
        steps(s*2.52,18.9,8.22,2.54,2.5)
        rail((s*3.17,18.99,8.22),(s*3.17,29.99,8.22))
    box(0,29.61,12.8,3.31,.16,.91,grey)
    post(0,28.49,12.8,.36,1.25,shade)
    post(0,28.49,14.05,.46,.24,wood,10,.58)
    optics(24.68,12.8,True)


def funnel(y,z,h,a,b):
    # Canted cap rises at the leading edge, with a recessed throat and rain bars
    def point(t,k,u):
        return (a*k*cos(u),y-.1*t*h+b*k*sin(u),z+t*h+.67*sin(u)*t)
    def rim(t,k):
        return [point(t,k,i*tau/24) for i in range(24)]
    prev=rim(0,1.12)
    for t,k,c in [(.18,1,shade),(.62,1,grey),(.638,1.028,steel),(.88,1,'c0cbcd'),
                  (.97,1,black),(.975,1.056,steel),(1,1.056,black),(1,.89,deck),(.83,.89,ink)]:
        q=rim(t,k)
        join(prev,q,c)
        prev=q
    add(prev,ink)
    for i in range(1,6):
        u=i*pi/6
        rod(point(1,1,u),point(1,1,-u),.066,deck)
    for s in sides:
        for u in (pi/2+s*.92,pi/2+s*1.13):
            rod(point(0,1.07,u),point(1.023,1.07,u),.108,steel,7)
        rod(point(0,1.02,-pi/2+s*.14),point(1,1.02,-pi/2+s*.14),.057,deck)
    for i in range(1,int(h/.41)):
        t=i*.38/h
        rod(point(t,1.02,-pi/2-.14),point(t,1.02,-pi/2+.14),.044,shade,4)


def cutter(s):
    x=s*4.13
    def rim(w,l,z):
        return [(x+w*cos(t)*(1-.18*sin(t)),15+l*sin(t),z+.32*sin(t)**2)
                for t in (i*tau/16 for i in range(16))]
    prev=rim(.32,3.09,6.05)
    add(prev[::-1],shade)
    for w,l,z,c in [(1,3.98,6.84,grey),(1,4,7.02,pale),(.87,3.82,7.02,wood),(.66,3.45,6.48,steel)]:
        q=rim(w,l,z)
        join(prev,q,c)
        prev=q
    add(prev,floor)
    for i in range(-2,3):
        box(x,15+i*1.1,6.81,1.78-.23*abs(i),.36,.09,wood)
    for d in sides:
        t=15+d*2.27
        box(x,t,5.64,1.49,.23,.73,dark)
        rod((s*2.8,t,5.64),(s*2.85,t,8.31),.157,steel,7,.76)
        rod((s*2.85,t,8.31),(x,t,8.89),.13,ash,7,.66)
        rod((x,t,8.89),(x,t,6.84),.052,deck,4)


def tubes(y):
    post(0,y,3.23,1.65,.53,dark,16)
    box(0,y,3.76,3.55,4.8,.29,steel)
    for i in range(4):
        x=(i-1.5)*.85
        rod((x,y-4,4.39),(x,y+4,4.39),.357,shade,10)
        for t in (-4,-2.5,.83,3.72):
            rod((x,y+t,4.39),(x,y+t+.3,4.39),.393,grey,10)
        rod((x,y-4.07,4.39),(x,y-3.99,4.39),.301,ink,10)
        rod((x,y-3.67,4.72),(x,y+3.95,4.72),.054,steel)
    box(0,y+1.32,4.72,1.66,1.95,1.01,ash,.33,floor,t=.85)
    box(0,y+1.32,5.39,1.54,1.79,.18,glass,.32)


def rigging():
    def fore(z,x=0):
        return (x,19.8+(23-z)*.064,z)
    rod(fore(8.22),fore(18.44),.29,steel,9,.75)
    rod(fore(18.44),fore(28),.21,black,8,.5)
    post(0,-36.9,8.43,.158,6.52,dark,7,.57)
    rod((-1,-36.9,14.47),(1,-36.9,14.47),.073,black)
    rod((0,-36.9,12.6),(0,-38.94,14.4),.07,deck)
    for s in sides:
        rod(fore(17.45),(s*2,19.3,8.22),.133,shade,7)
        rod(fore(26),(s*4.91,11,5.64),.031,deck,3)
        rod(fore(23,s*1.22),(s*.85,-36.9,14.47),.034,black,3)
        rod((0,-36.9,13.2),(s*1.24,-37.34,8.43),.088,shade)
    for z,w in [(23,4.5),(25.63,2.92),(27.33,.53)]:
        rod(fore(z,-w),fore(z,w),.083,black,6)
        for s in sides:
            rod(fore(z,s*w),fore(min(28,z+1.97)),.036,deck,4)
            rod(fore(z,s*w*.79),fore(z-1.06),.054,deck,4)
    for s in sides:
        for i in range(4):
            rod(fore(23,s*(1.88+.75*i)),(s*(2.6+.56*i),23.1,10.72),.033,shade,4)
    for z,r in [(18.32,1.29),(22.28,.74),(27.87,.35)]:
        x,y,_=fore(z)
        post(0,y,z,r,.16,deck,12)
        post(0,y,z+.16,r*.78,.61,steel,12,1.2)
    return fore(23,4.5)


def stern(s):
    # Empty mine tracks diverge around the aft gun platform
    for d in sides:
        pts=[(s*x+d*.36,y,3.31) for x,y in [(4.32,-12),(4.32,-42),(3.76,-52),(2.95,-62.34)]]
        for a,b in zip(pts,pts[1:]):
            rod(a,b,.095,steel,4)
        box(1.39*s+d*.48,-60.47,3.23,.114,3.98,.65,shade)
    x=1.39*s
    for i in range(5):
        y=-62+i*.76
        rod((x-.47,y,3.67),(x+.47,y,3.67),.32,dark,9)
        for d in sides:
            a=x+d*.31
            rod((a-.045,y,3.67),(a+.045,y,3.67),.337,steel,9)
    box(x,-56.87,3.23,1.61,1.72,.16,steel,.16)
    post(x,-56.87,3.39,.51,.53,dark,10,.74)
    post(x,-56.87,3.92,.53,.11,grey,10)
    post(s*2.43,-54.8,3.23,.12,2.13,steel)
    rod((s*2.43,-54.8,5.36),(s*1.57,-57.5,5.11),.097,ash)
    rod((s*2.43,-54.8,4.1),(s*1.57,-57.5,5.11),.059,deck)


def draw():
    bridge()
    funnel(16,5.64,7.18,1.94,2.86)
    tubes(4.25)
    cabin(-13.18,-.66,3.23,6.1,5.19,grey)
    funnel(-3.88,6.1,5.46,1.57,2.26)
    box(0,-11.32,6.1,2.86,3.16,2.58,dark,.39,floor)
    post(0,-11.3,8.68,.69,.22,ash,12)
    tubes(-19.92)
    cabin(-44.28,-26.83,3.23,5.95,5.92,grey)
    cabin(-37.79,-33.12,5.95,8.43,3.7,dark)
    optics(-34.9,8.43)
    for s in sides:
        cutter(s)
        wing(s*3.91,-6.5,6.1,s,1.73)
        wing(s*3.29,-10.78,6.1,s,1.39)
        flak(s*3.29,-10.78,6.1,s)
        steps(s*1.92,-7.6,6.1,-2.45,2.58)
        box(s*1.94,-10.42,8.46,1.52,1.21,.22,ash,.16,floor)
        rail((s*1.42,-12.41,8.68),(s*1.42,-10.15,8.68))
        rail((s*2.57,-4.56,6.1),(s*2.57,-1.37,6.1))
        steps(s*2.84,-46.42,3.23,2.71,2.72)
        box(s*2.78,-43.61,5.73,1.2,1.4,.22,ash,.14,floor)
        rail((s*3.04,-42.87,5.95),(s*3.04,-27.56,5.95))
        steps(s*2.4,-40.11,5.95,2.36,2.48)
        box(s*2.24,-37.02,8.21,1.28,1.78,.22,ash,.14,floor)
        for y in (-32.52,-27.9):
            box(s*2.23,y,5.95,1.03,.9,.86,steel,.11)
            box(s*2.23,y,6.81,1.15,1.02,.115,ash,.12,floor)
        # Slatted rescue floats secured to the aft deckhouse
        for y in (-38.8,-34.79):
            x=s*3.12
            for i in range(-4,5):
                box(x,y+.27*i,4.11,.12,.177,1.01,wood)
            rim=ring(0,0,0,2.86,1.27,.36)
            for i,(a,b,_) in enumerate(rim):
                u,v,_=rim[i-1]
                rod((x,y+a,4.62+b),(x,y+u,4.62+v),.194,'bbb398',7)
            for d in sides:
                box(x,y+.8*d,3.8,.45,.104,1.64,shade)
        stern(s)
    # Park the center gun aft, between the two ladders.
    first=len(base.v)
    flak(0,0,6.1,1)
    base.v[first:]=[(y,-7.63-x,z) for x,y,z in base.v[first:]]
    stations=[]
    for kind,y,z,d,r,bottom in [('gerTwin',39.6,6.18,1,1.99,5.64),
                                 ('gerSingle',-30,6.15,1,1.61,5.95),
                                 ('gerSingle',-41.3,6.15,-1,1.61,5.95),
                                 ('gerSingle',-49,3.44,-1,1.61,3.23)]:
        post(0,y,bottom,r,z-bottom,shade,24)
        stations.append((kind,0,y,z,0,d))
    for s in sides:
        stations.append(('ger37',s*3.91,-6.5,6.1,s,0))
    stations.append(('lamp',0,-11.3,8.9,0,-1))
    return rigging(),stations
