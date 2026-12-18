"""Early RN River. Open bridge and lantern after IWM FL 10173."""
from slip import *

paint='c8d7d7'
blue='7394a7'
floor='506164'
canvas='aea68b'
brass='bb945a'


def block(a,b,z,w,h,c):
    y=(a+b)/2
    box(0,y,z,w,b-a,h-.11,c,.42)
    box(0,y,z+h-.19,w+.28,b-a+.28,.19,paint,.5,floor)
    for s in sides:
        x=s*w/2
        box(x,a+1.25,z+.12,.14,.88,1.81,deck)
        box(x+s*.08,a+1.25,z+.19,.1,.73,1.66,pale)
        box(x+s*.16,a+1.39,z+1,.09,.32,.07,black)
        for i in range(int((b-a-2)/1.43)):
            p=b-1-i*1.43
            rod((x,p,z+1.39),(x+s*.08,p,z+1.39),.179,shade,8)
            rod((x+s*.08,p,z+1.39),(x+s*.1,p,z+1.39),.128,ink,8)
        rod((x,a+.53,z+h-.36),(x,b-.53,z+h-.36),.05,steel,4)


def ladder(x,y,z,h,run):
    for s in sides:
        rod((x+s*.365,y,z),(x+s*.365,y+run,z+h),.072,ash,4)
        rod((x+s*.365,y,z),(x+s*.365,y,z+.76),.036,pale,4)
        rod((x+s*.365,y,z+.76),(x+s*.365,y+run,z+h+.76),.039,pale,4)
        rod((x+s*.365,y+run,z+h),(x+s*.365,y+run,z+h+.76),.036,pale,4)
    n=ceil(h/.32)
    for i in range(n):
        t=(i+.85)/n
        box(x,y+run*t,z+h*t-.06,.73,.22,.07,steel)


def screen(x,y,z,r,start,end,h):
    # Folded cap and two skins around an open platform.
    def arc(a,b):
        return [(x+a*cos(t),y+a*sin(t),z+b)
                for t in (start+(end-start)*i/16 for i in range(17))]
    for (a,b),(u,v),c in zip([(r,0),(r,h),(r-.08,h)],
                             [(r,h),(r-.08,h),(r-.08,0)],[paint,white,steel]):
        lo,hi=arc(a,b),arc(u,v)
        for i in range(16):
            add([lo[i],lo[i+1],hi[i+1],hi[i]],c)
    for i in (0,-1):
        add([arc(r,0)[i],arc(r,h)[i],arc(r-.08,h)[i],arc(r-.08,0)[i]][::1 if i==0 else -1],paint)


def bridge():
    box(-3.36,6.1,6.69,1.33,1,.19,paint,0,floor)
    ladder(-3.56,3.97,4.58,2.3,1.72)
    block(3.5,18.6,4.58,5.9,2.3,paint)
    block(8.92,13.46,6.88,4.47,2.41,blue)
    box(0,15.69,6.88,5.04,4.46,1.26,paint,.72)
    box(0,15.69,8.14,5.04,4.46,.9,glass,.72,dy=.14)
    box(0,15.69,9.04,7.72,5.43,.25,paint,1.02,floor)
    for i in range(-3,4):
        box(i*.6,17.92,8.14,.092,.14,.9,pale,dy=.14)
    box(0,18.28,9.29,5.67,.17,1.03,paint)
    box(0,18.28,10.32,5.7,.25,.094,white)
    post(0,17.17,9.29,.23,1.11,shade)
    post(0,17.17,10.4,.34,.36,brass)
    post(0,17.17,10.76,.27,.09,ink)
    for s in sides:
        for i in range(5):
            box(s*2.52,14.14+i*.766,8.14,.16,.13,.9,pale,dy=.14)
        for z in (9.31,10.32):
            rod((s*2.78,18.28,z),(s*3.76,17.32,z),.073,white,4)
        box(s*3.76,15.31,9.29,.17,4.06,1.03,paint)
        a=(s*2.78,18.28,9.29)
        b=(s*3.76,17.32,9.29)
        panel=[a,b,(*b[:2],10.32),(*a[:2],10.32)]
        add(panel[::s],paint)
        add(panel[::-s],ash)
        box(s*3.89,16,9.46,.33,.86,.59,shade)
        post(s*4,16,10.05,.16,.25,'bd4230' if s<0 else '308664')
        box(s*3.05,16.57,9.29,.57,1.08,.85,canvas)
        rod((s*2.3,16.55,7.2),(s*3.58,16.55,9.05),.102,steel)
        rail((s*2.96,18.05,6.88),(s*2.96,14.25,6.88))
        # A cantilevered gallery carries the beam Oerlikon and its ready lockers.
        x=s*4.42
        box(s*2.95,11.6,9.065,3.04,3.39,.225,ash,.32,floor)
        post(x,11.4,9.04,1.71,.23,paint,24)
        post(x,11.4,9.27,1.705,.02,floor,24)
        screen(x,11.4,9.29,1.68,-2.05+(pi if s<0 else 0),2.05+(pi if s<0 else 0),.8)
        for y in (10.5,12.28):
            rod((s*2.89,y,5.44),(s*4.53,y,9.05),.116,steel)
            rod((s*2.94,y,7),(s*5.41,y,9.05),.085,ash)
            box(s*2.62,y,9.29,.61,.78,.65,blue)
            box(s*2.62,y,9.94,.69,.85,.08,pale)
        rail((s*2.16,9.88,9.29),(s*3.76,9.88,9.29))
        ladder(s*1.57,7.69,6.88,2.41,1.1)
        rail((s*3,4.12 if s>0 else 6.55,6.88),(s*3,9.54,6.88))
    # Type 271 lantern, segmented glazing under a lipped roof.
    post(0,13.73,9.29,1.17,1.94,paint,12)
    post(0,13.73,11.23,1.28,.18,shade,12)
    post(0,13.73,11.41,1.12,1.14,'263540',12,.9)
    for i in range(12):
        a=i*tau/12
        rod((1.13*cos(a),13.73+1.13*sin(a),11.41),
            (1.02*cos(a),13.73+1.02*sin(a),12.55),.038,shade,4)
    post(0,13.73,12.55,1.12,.15,pale,12)
    post(0,13.73,12.7,1.07,.17,steel,12,.22)


def spars():
    def point(z,x=0):
        return (x,7.1+(21.5-z)*.058,z)
    rod(point(6.88),point(23.35),.228,steel,8,.42)
    rod(point(21.5,-4.5),point(21.5,4.5),.093,shade)
    rod(point(18,-2.8),point(18,2.8),.062,steel)
    for s in sides:
        rod((s*2.12,5.41,6.88),point(15.68),.145,steel,6,.72)
        rod(point(23.35),point(21.5,s*4.5),.026,black,3)
        rod(point(21.5,s*4.35),(s*2.93,5.46,6.88),.029,deck,3)
        rod(point(21.5,s*3.58),(s*3.17,10.05,9.29),.023,deck,3)
        rod(point(18,s*2.72),(s*3.26,10.05,9.29),.021,deck,3)
        rod(point(20),(s*4.85,3.36,4.58),.028,deck,3)
    for i in range(23):
        rod(point(7.12+i*.376,-.32),point(7.12+i*.376,.32),.036,pale,4)
    post(*point(15.61),.98,.13,pale,12)
    post(*point(15.74),.85,.81,ash,12)
    post(*point(16.55),.84,.03,deck,12)
    post(*point(23.29),.13,.94,black)
    for z in (23.42,24.12):
        rod(point(z,-1.27),point(z,1.27),.042,deck,4)
        for i in range(-2,3):
            x=i*.54
            rod(point(z,x),(x,point(z)[1]+.41,z),.032,black,4)
    rod((0,-20,4.75),(0,-20.73,15.51),.165,steel,7,.47)
    rod((-2.5,-20.53,12.61),(2.5,-20.53,12.61),.073,shade)
    for s in sides:
        rod((0,-20.73,15.5),(s*2.5,-20.53,12.61),.026,black,3)
        rod((s*2.5,-20.53,12.61),(s*2.73,-21.6,4.74),.024,deck,3)
        rod(point(21.5,s*1.92),(s*2.5,-20.53,12.61),.024,deck,3)
    post(0,-20.73,15.49,.074,1.63,deck)
    for i in range(4):
        a=i*pi/2
        for z in (15.55,17.08):
            rod((0,-20.73,z),(.54*cos(a),-20.73+.54*sin(a),16.34),.044,shade,4)


def machinery():
    block(-7.2,3.5,4.58,4.11,2.24,blue)
    def rim(h,k):
        return [(1.49*k*cos(i*tau/20),-.88-.13*h+1.94*k*sin(i*tau/20),6.82+h)
                for i in range(20)]
    bottom=rim(0,1.15)
    for h,k,c in [(.48,1,steel),(2.6,1,paint),(2.72,1.035,shade),(2.8,1,pale),
                  (5.58,1,paint),(5.73,1.035,shade),(6.87,1,black),(7,1.05,deck),
                  (7,.86,black),(6,.86,ink)]:
        top=rim(h,k)
        join(bottom,top,c)
        bottom=top
    add(bottom,ink)
    for s in sides:
        rod((s*1.21,.32,6.82),(s*1.21,-.62,14.03),.115,shade,7)
        rod((s*1.26,-2.03,6.82),(s*1.26,-2.94,13.85),.082,steel,6)
        rod((s*1.12,-3.06,13.77),(0,-1.8,14.29),.056,black,4)
        rod((s*1.12,-.6,13.77),(0,-1.8,14.29),.056,black,4)
        rail((s*2.11,-6.75,6.82),(s*2.11,2.85,6.82))
        for y in (-5.87,2.38):
            x=s*.96
            post(x,y,6.82,.416,1.64,ash,10)
            rod((x,y,8.46),(x+s*.54,y,8.46),.43,paint,10,1.39)
            rod((x+s*.54,y,8.46),(x+s*.59,y,8.46),.511,'633e38',10)
        box(s*2.07,-1.4,5.23,.16,3.1,1.13,deck)
        for j in range(5):
            box(s*2.18,-1.4,5.31+j*.22,.13,3.05,.09,pale)
    for i in range(16):
        y=-2.84-i*.053
        rod((-.28,y,6.94+i*.407),(.28,y,6.94+i*.407),.042,steel,4)


def cutter(s):
    x=s*4.11
    def edge(w,z):
        half=[(-3.51,.46,.19),(-2.44,.84,.07),(-.7,1,0),(.9,.97,0),
              (2.45,.67,.14),(3.54,.057,.45)]
        return [(x+i*w*d,y*(.86+.14*w)-1.37,z+h) for i in (1,-1) for y,d,h in half[::i]]
    a=edge(.43,5.29)
    add(a[::-1],deck)
    for w,z,c in [(.89,5.72,shade),(1,6.27,paint),(1.025,6.39,black),
                  (.92,6.39,brass),(.86,5.96,'877355')]:
        b=edge(w,z)
        join(a,b,c)
        a=b
    add(a,'655444')
    for i in range(5):
        box(x,-3.5+1.05*i,6.13,1.59 if i%4 else 1.26,.25,.09,'ac8e6c')
    for t in sides:
        y=-1.37+t*2.18
        box(x,y,4.58,1.26,.28,.85,steel)
        post(s*2.75,y,4.58,.15,3.35,pale)
        rod((s*2.75,y,7.91),(x,y,8.64),.141,paint,6,.69)
        rod((s*2.75,y,6.89),(x,y,8.64),.061,steel,4)
        for j in sides:
            rod((x+j*.06,y,8.64),(x+j*.06,y,7.3),.037,deck,4)
            rod((x,y,7.3),(x+j*.7,y,6.35),.04,black,4)
        post(x,y,7.23,.11,.29,brass,6)
    rod((s*2.75,-3.55,7.91),(s*2.75,.81,7.91),.055,steel,4)


def hedgehog():
    box(0,21.26,4.58,3.27,2.53,.34,shade,.17,deck)
    for s in sides:
        box(s*1.44,21.26,4.92,.23,2.36,.76,steel)
        box(s*2.4,21.26,4.58,.86,2.51,.99,paint,.075)
        box(s*2.4,21.26,5.57,.94,2.57,.09,ash)
    # Six files of four bombs, fanned out on inclined spigots.
    for i in range(6):
        for j in range(4):
            p=V(((i-2.5)*.41,20.27+j*.49,4.92))
            d=V(((i-2.5)*.047,.45+j*.06,1))
            rod(p,p+d*.55,.063,steel,5)
            rod(p+d*.5,p+d*1.05,.127,'414939',7)
            rod(p+d*1.05,p+d*1.18,.127,'777457',7,.57)
    post(0,27,4.57,2.86,.43,steel,24)
    post(0,27,5,2.89,.09,floor,24)
    for s in sides:
        for y in (25.16,28.79):
            box(s*2.84,y,4.58,.74,1.75,.93,paint)
            box(s*2.84,y,5.51,.82,1.8,.09,steel)


def quarterdeck():
    box(3.12,-26.71,4.58,1.54,1,.19,paint,0,floor)
    ladder(3.42,-28.91,2.42,2.35,1.8)
    block(-29.43,-10,2.42,5.64,2.35,paint)
    block(-18.69,-12.07,4.77,4.27,2.28,blue)
    for s in sides:
        rail((s*2.88,-24,4.77),(s*2.88,-10.61,4.77))
        rail((s*2.15,-18.27,7.05),(s*2.15,-12.62,7.05),.86)
        rail((s*2.15,-18.27,7.05),(0,-18.27,7.05),.86)
        ladder(s*3.74,-10.41,2.42,2.16,1.41)
        ladder(s*1.26,-10.59,4.77,2.28,-1.39)
        box(s*1.14,-13.27,7.05,.95,1.44,.68,steel)
        box(s*1.14,-13.27,7.73,1,1.51,.12,pale)
        box(s*2.39,-23.23,4.77,.76,1.7,.9,ash)
        box(s*2.39,-23.23,5.67,.87,1.8,.1,paint)
        for y in (-31.38,-35.79):
            # Thrower, trainer and reserve charges on channel rails.
            x=s*3.76
            post(x,y,2.42,.51,.19,steel)
            rod((x,y,2.61),(s*4.19,y,3.35),.22,deck,7)
            rod((s*4.19,y-.39,3.47),(s*4.19,y+.39,3.47),.29,black,10)
            rod((s*3.39,y,2.42),(s*4.14,y,3.22),.08,ash)
            for t in sides:
                box(s*2.53+t*.19,y,2.42,.11,2.9,.25,steel)
            for j in range(-1,2):
                p=y+j*.87
                rod((s*2.53,p-.38,2.91),(s*2.53,p+.38,2.91),.29,'384043',10)
                for t in sides:
                    rod((s*2.53,p+t*.23,2.91),(s*2.53,p+t*.29,2.91),.302,steel,8)
    box(0,-9.5,4.5,2.1,1.47,.27,shade,0,floor)
    box(0,-21.97,4.77,2.06,2.35,.55,shade,.18)
    for i in range(4):
        box(0,-22.77+i*.51,5.32,1.8,.35,.12,glass)
    box(0,-33.14,2.42,1.6,2.12,.55,steel,.12)
    box(0,-33.14,2.97,1.72,2.24,.11,pale,.12,floor)


def draw():
    bridge()
    spars()
    machinery()
    for s in sides:
        cutter(s)
        stores(s)
    hedgehog()
    quarterdeck()
    return (4.5,7.1,21.5),[
        ('single4',0,27,5.09,0,1),('single4',0,-27,4.77,0,-1),
        ('aa20',-4.42,11.4,9.29,-1,0),('aa20',4.42,11.4,9.29,1,0),
        ('lamp',0,-16,7.05,0,-1)]


def carley(x,y,z):
    # Stow vertically, sprung off the bulkhead at the foot.
    s=copysign(1,x)
    def p(a,b,d=0):
        return (x+s*(d-b*.26),y+a,z+b)
    for i in range(-5,6):
        h=.49 if abs(i)<5 else .34
        rod(p(i*.2,h),p(i*.2,-h),.079,'927e5e',4)
    for j in (-.24,.24):
        rod(p(-1.23,j,-.06),p(1.23,j,-.06),.041,deck,4)
    edge=[p(.8*t+.56*cos(i*pi/8),.56*sin(i*pi/8)) for t in sides
          for i in range(-4+(8 if t<0 else 0),5+(8 if t<0 else 0))]
    for a,b in zip(edge,edge[1:]+edge[:1]):
        rod(a,b,.172,canvas,7)
    for t in sides:
        rod(p(.65*t,.67,.17),p(.65*t,-.67,.17),.034,deck,4)
        rod(p(.65*t,-.67,.17),p(.65*t,-.67,-.61),.046,shade,4)


def stores(s):
    carley(s*3.39,7.4,5.54)
    carley(s*3.26,-16.12,3.47)
    carley(s*3.26,-20.08,3.47)
    # Rescue rings, hose drums and their footings.
    for x,y,z in [(s*3.13,14.85,5.61),(s*3.01,-25.19,3.5)]:
        def point(i):
            return (x,y+.345*cos(i*pi/8),z+.345*sin(i*pi/8))
        for i in range(16):
            rod(point(i),point(i+1),.091,orange if i%4 else white,5)
        box(x-s*.1,y,z-.345,.16,.23,.72,steel)
    for x,y,z in [(s*3.9,-6.41,4.58),(s*3.63,-12.1,2.42),(s*3.49,30.38,4.68)]:
        for t in sides:
            box(x+t*.49,y,z,.12,.72,.67,ash,0,deck,t=.61)
            rod((x+t*.35,y,z+.58),(x+t*.43,y,z+.58),.47,blue,12)
        rod((x-.58,y,z+.58),(x+.58,y,z+.58),.108,deck)
        for i in range(-3,4):
            rod((x+i*.1-.044,y,z+.58),(x+i*.1+.044,y,z+.58),.37,'857a66',10)
    # Aft davit serving the spare charges.
    x=s*3.57
    post(x,-33.6,2.42,.21,.64,shade)
    post(x,-33.6,3,.107,1.7,pale)
    rod((x,-33.6,4.69),(s*2.56,-32.68,4.86),.084,steel)
    rod((x,-33.6,3.54),(s*2.56,-32.68,4.86),.063,shade)
    rod((s*2.56,-32.68,4.86),(s*2.56,-32.68,3.83),.031,deck,4)
    post(s*2.56,-32.68,3.74,.084,.24,brass)
    # Binoculars flanking the binnacle.
    x=s*2.25
    post(x,17.4,9.29,.18,.16,steel)
    post(x,17.4,9.45,.09,1.13,shade)
    rod((x-.23,17.4,10.58),(x+.23,17.4,10.58),.065,steel)
    for t in sides:
        a=x+t*.14
        rod((a,17.2,10.62),(a,17.75,10.71),.081,black,8,1.45)
        rod((a,17.75,10.71),(a,17.78,10.715),.089,glass,8)
