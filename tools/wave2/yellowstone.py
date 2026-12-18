"""AD-41. Long open gallery and boats stowed for sea, in metres."""
from slip import *


def stairs(x,y,z,h=2.7):
    for s in sides:
        a=x+s*.51
        rod((a,y,z),(a,y+2,z+h),.1,steel,4)
        rail((a,y,z),(a,y+2,z+h))
    for i in range(11):
        box(x,y+i*.2,z+i*h/10-.07,1,.28,.09,pale,top=deck)


def gallery(z):
    box(0,-.5,z,20.6,127,2.56,'526471',.8,shade)
    box(0,-.5,z+2.38,24,127,.32,ash,1.2,deck)
    for s in sides:
        x=12*s
        rail((x,-64,z+2.7),(x,61.6,z+2.7))
        box(x,-1,z+2.48,.17,125,.2,pale)
        for y in range(-63,62,4):
            box(x,y,z,.22,.25,2.45,ash)
            box(x,y,z+2,.25,.3,.4,steel,t=1.95)
            box(s*10.32,y+1,z+.18,.16,1.25,2.02,deck)
            if (y+63)%12:
                box(s*10.45,y+1,z+.24,.14,1.11,1.9,steel)
            else:
                box(s*11,y+2,z,.96,1.5,1.3,shade,top=steel)
        # Double tiers of capsule rafts in recessed bays.
        for start,n in [(-62,3),(-52,3),(-31,2),(-19,1),(-14,1),(3,3),(20,2),(51,2)]:
            for i in range(n):
                y=start+1.75*i
                box(x,y,z+.16,.95,.52,1.92,shade)
                for h in [.65,1.67]:
                    a=z+h
                    rod((x,y-.76,a),(x,y+.76,a),.446,'d7dad2',8)
                    for d in [-.49,.49]:
                        rod((x,y+d-.044,a),(x,y+d+.044,a),.46,shade,6)
                box(x,y,z+1.1,1.15,1.57,.09,steel)
        stairs(s*5,63,z+2.7,-2.7)
    for a,b in [(-10.8,-5.6),(-4.4,4.4),(5.6,10.8)]:
        rail((a,62.93,z+2.7),(b,62.93,z+2.7))


def launch(x,y,z,length,cabin=True):
    s=copysign(1,x)
    for i in sides:
        b=y+i*length*.28
        box(x,b,z,2.55,.36,.74,shade)
        rod((x-1.55*s,b,z),(x-s*1.55,b,z+3.45),.16,steel)
        rod((x-1.55*s,b,z+2.9),(x,b,z+4),.15,ash)
        rod((x,b,z+4),(x,b,z+1.44),.042,black,4)
        post(x,b,z+3.89,.24,.22,shade)
    def sheer(w,l,h):
        return [(x+w*a,y+length*l*b,z+h+max(0,b-.2)) for a,b in
                [(1,-.32),(1,.19),(.69,.36),(.09,.51),(-.09,.51),(-.69,.36),
                 (-1,.19),(-1,-.32),(-.77,-.47),(.77,-.47)]]
    loft([sheer(.62,.82,.46),sheer(1.29,.99,1.26)],'758488',deck)
    loft([sheer(1.32,1,1.25),sheer(1.33,1,1.49)],pale,shade)
    box(x,y,z+1.49,2.09,length*.68,.05,deck,.67)
    for i in [-.26,-.14,.23]:
        box(x,y+i*length,z+1.53,2.16,.24,.1,ash)
    if cabin:
        box(x,y+.44,z+1.53,1.74,3.9,.54,ash,.33)
        box(x,y+.44,z+2.07,1.68,3.85,.54,glass,.32)
        box(x,y+.44,z+2.61,1.95,4.08,.13,white,.4)
        for i in range(-1,3):
            box(x,y+i,z+2.06,1.75,.12,.58,pale)


def derrick(s,y,z,aft):
    x=s*(11.25 if aft else 10)
    h=16 if aft else 10
    reach=20 if aft else 17
    post(x,y,z,.95,1,shade)
    post(x,y,z,.59,h,ash,10,.73)
    post(x,y,z+h-.5,.6,.56,pale)
    if not aft:
        box(x,y,z+3,3.19,3.5,3.44,steel,.26,deck)
        box(x,y+1.18,z+5,2.93,1.4,1.1,glass)
        box(x,y+1.18,z+6.1,3,1.48,.17,pale)
        for i in sides:
            rod((x+s*1.3,y+i*1.3,z+6.4),(x,y,z+h),.18,ash)
    a=(x,y+.27,z+5.3)
    b=(x,y+reach,z+6.21)
    rod(a,b,.39,ash,8,.59)
    for d in [-.24,.24]:
        rod((x+d,y,z+h-.32),(x+d,y+reach,z+6.21),.051,black,4)
    for i in sides:
        rod((x+i*.65,y+reach-1,z),(x,y+reach-1,z+6.21),.115,shade)
    rod(b,(x,y+reach,z+4.23),.06,black,4)
    post(x,y+reach,z+3.85,.23,.44,gold)
    if aft:
        rod((x,y,z+h-.77),(x*.63,y+3,z+2.8),.048,black,4)


def lamp(x,y,z,s):
    post(x,y,z,.125,1.36,ash)
    rod((x-.41*s,y,z+1.33),(x+.39*s,y,z+1.42),.43,shade,10)
    rod((x+.39*s,y,z+1.42),(x+.45*s,y,z+1.43),.36,white,10)


def buoy(x,y,z):
    # Cork ring with four white tape wraps on a bulkhead hanger.
    box(x,y,z-.36,.15,.18,.78,shade)
    def hoop(a):
        return [(x+.083*cos(t), y+(.36+.083*sin(t))*cos(a),
                 z+(.36+.083*sin(t))*sin(a)) for t in (0,pi/2,pi,1.5*pi)]
    for i in range(16):
        join(hoop(i*pi/8),hoop((i+1)*pi/8),white if i%4==1 else orange)


def service_fittings(s,z):
    for y in (24,34.3,45.5):
        x=7.95*s
        box(x,y,z+.1,.17,1.19,2.24,shade)
        box(x+s*.1,y,z+.19,.11,.98,2.05,pale)
        box(x+s*.17,y,z+1.51,.06,.45,.38,glass)
        box(x+s*.2,y-.24,z+.96,.08,.33,.07,black)
        buoy(x+.13*s,y+1.13,z+1.62)
        # Scuppers carrying runoff past the gallery deck.
        post(8.21*s,y-.89,z,.113,4.76,steel)
        rod((8.21*s,y-.89,z+4.76),(9.11*s,y-.89,z+5.17),.114,ash)
    buoy(10.12*s,-57,z+1.49)
    for y in (-46,-24,6):
        x=9.42*s
        box(x,y,z,1.86,1.55,.46,shade)
        for i in sides:
            box(x+i*.72,y,z+.38,.18,.48,.96,steel)
            rod((x+i*.52,y,z+1.12),(x+i*.63,y,z+1.12),.66,ash,10)
        for i in range(6):
            rod((x-.51+i*.17,y,z+1.12),(x-.35+i*.17,y,z+1.12),.51,black,8)
        rod((x-.86,y,z+1.12),(x+.86,y,z+1.12),.14,pale,8)
    for x in (1.5,4.5):
        box(s*x,26,z+5.4,2.5,3.4,1.28,ash,.24,steel)
        for j in range(4):
            box(s*x,24.29,z+5.63+.25*j,1.99,.09,.13,deck)
    rail((s*9.2,23.5,z+5.4),(s*2,23.5,z+5.4))
    rod((s*8,22.95,z),(s*8,22.95,z+11),.13,steel,8,.66)
    post(8*s,22.95,z+10.86,.14,.36,white)


def wheelhouse(z):
    house(23,59,z,15.8,5.4)
    box(0,41,z+4.98,18.7,36.6,.42,ash,.74,deck)
    box(0,53.5,z,19.5,11.2,5.16,steel,.41)
    # Cantilevered wings and the continuous band of bridge glass.
    u=z+5.4
    box(0,54,u-.31,24.8,12.48,.33,pale,.85,deck)
    box(0,53.54,u,20,12.51,1.24,ash,1.12)
    box(0,53.54,u+1.24,20.16,12.63,1.18,'182f3a',1.13,dy=.28)
    for i in range(-7,8):
        x=i*1.21
        box(x,59.89,u+1.23,.138,.16,1.24,pale,dy=.28)
        if i<7:
            box(x+.6,60.04,u+1.88,1.02,.054,.39,glass,dy=.095)
    box(0,53.7,u+2.42,20.94,13.73,.34,pale,1.38,deck)
    rail((-9,60.48,u+2.76),(9,60.48,u+2.76))
    box(0,40,u,10.2,15,2.59,steel,.56,deck)
    box(0,40,u+2.52,13.75,15.6,.24,ash,.52,deck)
    for s in sides:
        x=s*12.24
        box(x,54,u,.27,11.24,1.32,steel)
        box(s*10.62,59.54,u,3.16,.27,1.29,steel)
        box(x,54,u+1.31,.34,11.34,.11,pale)
        post(s*11.12,56,u,.24,1.69,shade)
        post(s*11.12,56,u+1.68,.29,.41,orange if s<0 else '48977b')
        for i in range(8):
            box(s*10.1,48.98+i*1.39,u+1.23,.17,.14,1.21,ash,dy=.28)
        for y in [49,53,57]:
            rod((9.55*s,y,u-2.4),(x,y,u-.26),.23,ash,4)
        stairs(10.85*s,46,u-2.7)
        stairs(8*s,45.4,u,2.76)
        box(10.87*s,47,z+2.53,2.38,2.7,.22,ash,top=deck)
        rod((s*9.54,48.55,z+.2),(s*11,47,z+2.6),.18,steel)
        rail((s*9.2,23.5,u),(s*9.2,44.5,u))
        rail((s*6.78,32.91,u+2.76),(s*6.78,47.1,u+2.76))
        rail((10.33*s,48.32,u+2.76),(10.33*s,59.1,u+2.76))
        launch(10.25*s,41.6,z,8,False)
        stairs(6.1*s,21,z)
        stairs(4.6*s,30.3,u,2.76)
        lamp(s*8.78,49.85,u+2.76,s)
        for y in [36,39,42,45]:
            box(5.12*s,y,u+1.23,.16,1.55,.63,glass)
        for y in [26,32]:
            box(8*s,y,z+.7,.39,2.64,2.68,shade)
            for j in range(7):
                box(8.23*s,y,z+.83+j*.37,.14,2.65,.103,ash)
        for y in [40,44,52]:
            post(s*5.89,y,u+2.76,.135,.84,shade)
            post(s*5.89,y,u+3.6,.077,5.1,ash,5,.45)
        box(5.4*s,53,u+2.76,2.3,2.8,.87,steel,.19,pale)
        for i in range(3):
            post(s*(2.86+i),49,u+2.76,.29,.81,ash)
            post(s*(2.86+i),49,u+3.57,.38,.19,pale)
    for i in range(-6,7):
        box(i*1.34,59.12,z+2.73,1,.14,.56,glass)
    box(0,57,u+2.76,3.8,1.77,.88,steel,.35,pale)
    post(0,57,u+3.64,.14,2.7,steel)
    box(0,57,u+6.31,2.28,.26,.18,ash)
    return u+2.76


def foremast(z):
    y=36
    box(0,y,z,3.5,3.5,2,ash,.38,deck)
    post(0,y,z+2,.56,47.4-z-2,steel,12,.49)
    for h,w in [(41.1,7.83),(45.3,3.03)]:
        box(0,y,h,2*w,.69,.21,ash,top=shade)
        for s in sides:
            rod((0,y,h-2.1),(s*w*.79,y,h),.114,shade)
            rod((0,y,h+.1),(s*w*.59,y,h+1.45),.079,steel)
            post(s*w*.59,y,h,.074,1.56,ash)
            post(s*(w-.19),y,h,.087,1.3,steel)
            post(s*(w-.19),y,h+1.3,.165,.27,white)
    for s in sides:
        rod((s*4,33,z),(0,y,40.6),.046,black,4)
        rod((s*4,42,z),(0,y,40.6),.046,black,4)
        for x in (5,6,7):
            rod((s*x,y,41.05),(s*x*.94,y,z),.032,shade,3)
        rod((s*7.82,y,41.1),(s*8.31,y,42),.07,shade)
    # Auxiliary antenna stands abaft the turning circle.
    box(0,33.69,45.2,2.1,5.1,.19,ash,top=deck)
    rod((0,y,42.6),(0,31.4,45.3),.14,shade)
    post(0,32.1,45.28,.14,8.6,ash,6,.51)
    post(0,32.1,53.87,.12,.34,white)
    lamp(0,31.42,45.39,1)
    post(0,y,47.15,.52,.5,pale)
    return (6,y,41.05),(0,y,47.65)


def engine_room(z):
    box(0,-57,z,20,14,2.58,steel,.24)
    box(0,-57,z+2.52,20.18,14,.28,pale,top=deck)
    u=z+2.8
    # Elliptical, forward-high lip, two exhaust liners.
    def rim(r,h):
        return [(2.47*r*cos(i*tau/24),-57-.077*h+3*r*sin(i*tau/24),
                 u+h+.067*h*sin(i*tau/24)) for i in range(24)]
    loft([rim(1.11,0),rim(.92,7.7)],ash)
    loft([rim(.92,7.7),rim(.9,9.38)],black,ink)
    for s in sides:
        post(.89*s,-58,u+8.85,.77,.77,'172127',12)
        rail((9.94*s,-64,u),(9.94*s,-50,u))
        stairs(8*s,-50,u,-2.8)
        for y in (-62,-53):
            box(s*10,y,z+.68,.15,2.64,1.53,deck)
            for i in range(5):
                box(s*10.1,y,z+.75+i*.29,.13,2.63,.104,ash)
            box(s*6,y,u,3,2.8,1.07,shade,.18,pale)
        rod((s*2,-56,u),(s*1.58,-55.98,u+8.73),.135,steel)
        for i in range(2):
            for j in range(2):
                box(s*(2.69-j*.13),-57.9+i*1.42,u+2.2+1.46*j,.14,1.14,1.26,shade)
        rod((s*5,-52,u),(0,-51,33),.053,black,4)
        rod((0,-51,32.2),(s*3.43,-51,35.07),.109,steel)
        for i in [1,2,3]:
            post(i*s,-51,34.53,.075,1.45,pale)
    post(0,-51,u,.59,16,ash,10,.52)
    box(0,-51,34.96,7.14,.51,.21,shade)
    post(0,-51,u+16,.77,.97,white,12)
    post(0,-61,u,.38,11,shade)
    post(0,-61,u+10.96,.59,.4,ash)
    for s in sides:
        rod((s*3,-63,u),(0,-61,u+11),.056,black,4)


def draw(z):
    from tender_cranes import yellow_crane
    gallery(z)
    z+=2.7
    top=wheelhouse(z)
    engine_room(z)
    for s in sides:
        service_fittings(s,z)
        derrick(s,-62,z,True)
        derrick(s,-8,z,False)
        launch(9.74*s,-17,z,12)
        launch(9.74*s,-37.91,z,14,False)
        launch(9.74*s,.51,z,10)
        for y in [-43,-33,19]:
            box(3.75*s,y,z,5.5,5.4,.53,shade,.23,steel)
            for i in [-2,-1,0,1,2]:
                box(3.75*s+i,y,z+.53,.12,5.34,.108,pale)
    yellow_crane(-3.8,13,z,-31)
    yellow_crane(3.8,-27,z,29)
    return foremast(top)
