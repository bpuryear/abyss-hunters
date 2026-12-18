"""U-569, May 1943. The survivor report gives the two single Flaks and
their step. Outline from the USN aerial view, rail runs and finish inferred.
"""
from slip import *
import vintage

face='93a1a3'
lip='c0cbca'
belt='64747a'
tar='343c40'
wood='655549'
wire='505d61'
pin=(1.58,-2.27,6.82)


def fence(points,z,h=.93):
    for i,(x,y) in enumerate(points):
        post(x,y,z,.032,h,ash,4)
        if i:
            for dh in (.46*h,h):
                rod((*points[i-1],z+dh),(x,y,z+dh),.026,lip,4)


def wintergarten(y,z,r,front):
    # Cut the rounded trailing edge into a flat landing between stations.
    side=[(r,front),(r,y)]
    rim=side+[(r*cos(i*pi/12),y-r*sin(i*pi/12)) for i in range(1,12)]
    rim+=[(-x,b) for x,b in reversed(side)]
    def section(h,f):
        return [(x*f,y+(b-y)*f,h) for x,b in reversed(rim)]
    loft([section(z-.35,.78),section(z-.14,1)],belt)
    loft([section(z-.14,1),section(z,1)],face,wood)
    for s in sides:
        for angle in (0,.56,1.06):
            rod((s*.51,y+.37,2.14),(s*r*.94*cos(angle),y-r*.94*sin(angle),z-.15),.072,belt)
        fence([(s*x,b) for x,b in rim[:7]],z)
        for j in range(1,7):
            x=s*j*.207
            end=y-sqrt(r*r-x*x)+.09
            stripe(x,end,z+.012,x,front-.03,.025,tar)
    if y<-5:
        fence(rim[6:10],z)
    else:
        for s in sides:
            rod((s*.344,y-r+.09,z-.06),(s*.344,y-r-.5,z-.73),.043,belt)
        for j in range(2):
            box(0,y-r-.1-j*.18,z-.28-j*.23,.79,.28,.075,ash)


def tower():
    # Long curved shoulders and a recessed bridge. Leave the aft end open.
    side=[(1.35,-1.99),(1.42,-.94),(1.42,1.25),(1.35,2.23),
          (1.18,2.94),(.93,3.47),(.6,3.86),(.29,4.04)]
    outline=side+[(0,4.09)]+[(-x,y) for x,y in reversed(side)]
    def at(h,k=1):
        return [(x*k,1+(y-1)*k,h) for x,y in outline]
    loft([at(1.53,1.057),at(1.85),at(4.25,.955),at(4.55)],face,wood)
    # The fairwater continues aft under the galleries.
    box(0,-4.25,1.51,2.02,7.04,2.07,belt,.79,top=black,t=.76)
    box(0,-2.67,3.54,1.61,3.67,.77,face,.45,t=.83)
    wintergarten(-3.6,4.55,1.55,-1.98)
    wintergarten(-6.65,3.85,1.66,-4.67)
    layers=[(4.54,1),(5.44,1.03),(5.46,1.105),(5.54,1.105),
            (5.55,1.01),(5.96,1.025),(6,1.048),(6,.96),(4.55,.94)]
    for (a,b),(c,d),col in zip(layers,layers[1:],[face,belt,lip,ash,face,ash,lip,belt]):
        lo,hi=at(a,b),at(c,d)
        for i in range(1,len(lo)):
            add([lo[i-1],lo[i],hi[i],hi[i-1]],col)
    for s in sides:
        box(s*1.345,-1.97,4.55,.157,.1,1.45,ash)
        # Intake grille, access ladder, side light box and grab rail.
        box(s*1.37,.62,3.56,.11,1.12,.51,belt)
        box(s*1.43,.62,3.61,.04,1.02,.41,ink)
        for i in range(4):
            box(s*1.458,.62,3.66+.098*i,.051,1.035,.039,ash)
        for y in (-.94,-.48):
            rod((s*1.56,y,1.56),(s*1.51,y,5.44),.036,ash)
            for h in (2.04,3.31,4.76):
                rod((s*1.32,y,h),(s*1.54,y,h),.032,belt)
        for j in range(11):
            x=s*(1.558-.004*j)
            rod((x,-.94,1.91+j*.306),(x,-.48,1.91+j*.306),.036,lip)
        box(s*1.42,1.51,4.71,.34,.68,.48,belt,.08)
        box(s*1.53,1.7,4.8,.17,.36,.28,black)
        post(s*1.56,1.84,4.82,.088,.24,'355956' if s>0 else '713f37')
        rod((s*1.52,-.31,2.92),(s*1.47,2.05,2.92),.035,lip)
        for y in (-.31,.9,2.05):
            rod((s*1.22,y,2.92),(s*1.5,y,2.92),.037,ash)
        for j in range(7):
            y=.04+.29*j
            x=s*(1.4-.07*max(0,y-1.24))
            box(x,y,4.16,.071,.164,.092,black)
            box(x,y,4.126,.08,.183,.034,lip)
        for j in range(9):
            y=random.uniform(-.23,1.21)
            h=random.uniform(.16,.74)
            add([(s*x,y+dy,z) for x,dy,z in ((1.437,0,5.38),(1.43,.02,5.38-h),
                                             (1.46,.065,5.38))][::s],'7e8786')
    # Bridge hatch, bearing sight, paired shears, sky and attack scopes.
    post(0,2.25,4.55,.43,.2,black,16)
    post(0,2.25,4.75,.37,.06,ash,16)
    post(0,3.15,4.55,.132,1.39,belt)
    post(0,3.15,5.94,.26,.18,black,12,.82)
    for y,h in ((1.07,8.21),(-.73,8.97)):
        post(0,y,4.55,.401,1.7,belt,12,.82)
        post(0,y,6.25,.36,.17,ash,12)
        post(0,y,6.42,.16,h-6.64,ash,10,.6)
        post(0,y,h-.22,.122,.27,black)
        box(0,y+.105,h-.15,.13,.086,.11,glass)
        for s in sides:
            rod((s*.68,y,4.55),(s*.22,y,6.24),.07,face)
    box(0,.14,5.88,.45,1.42,.21,belt)
    post(-.92,.23,4.55,.077,1.73,belt)
    for i in range(12):
        def loop(a):
            return (-.92+.35*sin(a),.23,6.63-.35*cos(a))
        rod(loop(i*pi/6),loop((i+1)*pi/6),.039,black)


def aerial(a,b):
    rod(a,b,.024,wire,4)
    for t in (.055,.074,.92,.94):
        rod(V(a).lerp(V(b),t),V(a).lerp(V(b),t+.01),.062,tar,6)


def fittings():
    for s in sides:
        # Separate rudders in the propeller streams, stocks under the counter.
        x=s*1.34
        loft([ring(x,y,h,w,l,k) for y,h,w,l,k in [
              (-30.89,-3.98,.10,1.46,.044),(-30.93,-3.78,.18,1.96,.076),
              (-30.75,-2.13,.23,1.84,.084),(-30.71,-1.72,.14,1.33,.064)]],vintage.wet)
        for h in (-3.53,-2.06):
            box(x,-30.36,h,.274,.56,.112,belt,.043)
        rod((0,-30.46,-1.15),(x,-30.52,-1.78),.132,belt,8)
        post(x,-30.52,-2.02,.11,.37,belt)
        # Broken lengths of lifeline each side of gun and engine room.
        for start,end in ((-14,-8.2),(4.48,12.47)):
            fence([(s*1.32,start+(end-start)*i/5) for i in range(6)],1.54,.77)
        for y in (-24,23):
            z=vintage.shape(y/base.L)[2]
            box(s*.6,y,z-.06,.32,.91,.16,belt,.07)
            for dy in (-.22,.22):
                post(s*.6,y+dy,z+.1,.085,.21,black)
                post(s*.6,y+dy,z+.31,.115,.056,face)
        # Stern antenna spreader. The starboard support carries the hoist.
        rod((s*.6,-27.6,1.19),(s*1.03,-28.8,2.38),.065,belt)
        rod((s*.49,-29.62,1.03),(s*1.03,-28.8,2.38),.066,face)
        post(s*1.58,-2.27,4.5,.052,2.4 if s>0 else 2.07,ash)
        rod((s*1.39,-1.88,5.36),(s*1.58,-2.27,6.55),.044,belt)
        aerial((s*1.58,-2.27,6.55),(s*1.03,-28.8,2.38))
    rod((-1.06,-28.8,2.38),(1.06,-28.8,2.38),.055,ash)
    aerial((0,4.13,5.95),(0,31.53,2.59))
    post(0,31.53,2.18,.084,.44,belt)
    # Recessed starboard anchor and arms.
    rod((.52,29.45,1.32),(.82,29.45,1.32),.495,belt,12)
    rod((.82,29.45,1.32),(.86,29.45,1.32),.41,ink,12)
    rod((.89,29.45,.91),(.62,29.45,2.12),.106,ash)
    for s in sides:
        rod((.89,29.45,.96),(.9,29.45+s*.42,1.21),.085,face)
        rod((.9,29.45+s*.42,1.21),(.89,29.45+s*.32,1.43),.13,ash,5,.17)
    # Loading hatches and slotted grates over the casing.
    for y in (-20,-10.1,12,19):
        z=vintage.shape(y/base.L)[2]
        post(0,y,z-.056,.54,.166,tar,16)
        post(0,y,z+.11,.465,.072,belt,16)
        post(0,y,z+.182,.347,.019,face,16)
        box(0,y,z+.2,.39,.074,.058,tar)
    for y in (-23,-17,-15.5,-12.5,5.36,14.5,16,21,26):
        z=vintage.shape(y/base.L)[2]
        box(0,y,z-.067,1.32,1.32,.146,tar,.09,top=ink)
        for i in range(8):
            box(0,y-.56+i*.16,z+.079,1.23,.086,.034,wood)
    post(0,7.7,1.56,.78,.08,belt,20)
    circle(0,7.7,1.653,.618,.041,ash)


def casing():
    # Thin, broken bands of lighter timber alongside the deck slots.
    for j in range(-28,29):
        y0=j*base.L/32
        y1=(j+1)*base.L/32
        for s in sides:
            for k in range(1,5):
                def corner(y,f):
                    _,w,h=vintage.shape(y/base.L)
                    return (s*w*f,y,h+.009)
                a=(k-1)*.2+.024
                b=k*.2-.045
                add([corner(y0,a),corner(y0,b),corner(y1,b),corner(y1,a)][::s],
                    random.choice(['544e47','5a534d','4e4b45','484845']))
    for s in sides:
        # Tie-downs along the inner edge of the saddle tanks.
        for i in range(-8,9):
            y=i*1.65
            w=vintage.shape(y/base.L)[0]
            q=(1-(y/(base.L*.59))**6)**.62*.96+.04
            x=s*.739*w
            z=-1.1825+1.892*sqrt(q*q-(.179/.44)**2)
            box(x,y,z-.09,.27,.36,.105,belt,.043,top=ash)
            box(x,y,z+.015,.095,.224,.042,black)
        # Paired exhaust outlets aft and drain slits in the gallery trunk.
        for y in (-11.91,-11.43):
            rod((s*1.54,y,.97),(s*1.918,y,.97),.225,belt,12)
            rod((s*1.918,y,.97),(s*1.936,y,.97),.167,ink,12)
        for j in range(10):
            y=-6.49+j*.41
            box(s*.924,y,2.39,.063,.265,.215,black)
            box(s*.946,y,2.36,.072,.284,.033,face)
        for y,z,r in [(-3.1,4.55,1.24),(-6.18,3.85,1.34)]:
            box(s*r,y,z,.38,.75,.48,belt,.059)
            box(s*r,y,z+.48,.4,.79,.058,ash,.063,top=face)
            for b in (-.24,.24):
                box(s*(r-.194),y+b,z+.37,.048,.083,.142,black)
    for y in (-20,-10.1,12,19):
        z=vintage.shape(y/base.L)[2]+.269
        for j in range(8):
            def point(i):
                return (.233*cos(i*pi/4),y+.233*sin(i*pi/4),z)
            rod(point(j),point(j+1),.021,ash,4)
            if j%2==0:
                rod((0,y,z-.02),point(j),.02,belt,4)


def draw(screw):
    vintage.hull('viic',rudder=False,screw=screw)
    tower()
    fittings()
    casing()
    return pin,[('sk88',0,7.7,1.64,0,1),('c38',0,-3.6,4.55,0,-1),
                ('c38',0,-6.65,3.85,0,-1)]
