"""AS-39, transit fit. Stacked working galleries, launches and open bridge wings."""
from slip import *
from cg47 import lifering, hatch
from frigate_pair import vents


def gallery(z):
    box(0,-4,z,20.8,111,2.65,'586c76',1.7)
    box(0,-5,z+2.47,24.8,109,.38,ash,1.35,deck)
    for s in sides:
        x=s*12.22
        rail((x,-58,z+2.85),(x,48,z+2.85))
        for i in range(27):
            y=-57+4*i
            box(x,y,z,.18,.21,2.54,steel)
            rod((x,y,z+1.82),(x-s*.78,y,z+2.56),.12,steel,4)
            if i%5==0:
                hatch(s*10.42,y+1,z+.12,s)
                ladder(x,y+1.75,z,2.85)
            elif i%3==1:
                vents(s*10.41,y+1,z+.72,s,2.64)
            else:
                box(s*10.41,y+1,z+.22,.17,2.61,2.11,black)
                box(s*10.52,y+1,z+.21,.08,2.4,1.95,shade)
        for h in (1.99,2.26):
            rod((11*s,-58,z+h),(11*s,49,z+h),.113,ash,5)
        # Double racks of float capsules and long, stowed accommodation ladders.
        for y in (-35,-20,27):
            for i in range(4):
                a=y+i*1.25
                box(x,a,z+.17,1.54,.11,1.83,shade)
                for j in range(2):
                    h=z+.71+j*.91
                    rod((s*11.72,a,h),(s*13.08,a,h),.433,pale,8)
                    rod((s*12.74,a,h),(s*12.84,a,h),.46,deck,8)
        for y in (-7,12):
            box(s*13.19,y,z+.39,1.28,17,.27,steel,top=deck)
            rail((s*13.77,y-8.5,z+.66),(s*13.77,y+8.5,z+.66))
            for t in sides:
                rod((x,y+t*6,z+2.52),(13.8*s,y+t*7.7,z+.5),.07,ash,4)
    for y in (-59.35,49.35):
        rail((-10.91,y,z+2.85),(10.91,y,z+2.85))


def launch(x,y,z,s,cover):
    # Carvel hull picked out with wale, washboards and canvas over the cockpit.
    def section(w,l,h):
        return [(x+w*a,y+l*b,z+h+abs(b)**4*.31) for a,b in
                ((.67,-1),(.99,-.65),(1,.32),(.74,.76),(0,1),
                 (-.74,.76),(-1,.32),(-.99,-.65),(-.67,-1))]
    loft([section(.46,4.3,.68),section(1.22,5.02,1.28),section(1.39,5.44,2.01)],pale,deck)
    loft([section(1.42,5.47,1.99),section(1.43,5.47,2.13)],black,steel)
    if cover:
        loft([section(1.35,5.38,2.14),section(1.19,4.58,2.74),
              section(.48,3.3,3.07)],'d9dad0')
    else:
        box(x,y+.91,z+2.11,2.11,4.6,.59,white,.5)
        box(x,y+1,z+2.7,2,4.26,.73,glass,.46)
        box(x,y+1,z+3.43,2.24,4.63,.16,pale,.53)
        for i in range(3):
            box(x+s,y+i*1.48-.51,z+2.7,.1,.09,.75,white)
            box(x,y-2-i*.87,z+2.19,2.13,.31,.15,rust)
    for t in sides:
        a=y+t*3.36
        box(x,a,z,2.81,.29,.83,shade)
        for u in sides:
            rod((x+u*1.32,a,z+.25),(x+u*.94,a,z+1.26),.16,steel,4)
        elbow=(x-s*1.84,a,z+3.91)
        rod((x-s*2.78,a,z),elbow,.28,ash,5,.69)
        rod(elbow,(x,a,z+4.47),.21,ash,5,.63)
        rod((x,a,z+4.47),(x,a,z+2.24),.054,black,4)
        rod((x-s*2.78,a,z+.22),(x,a,z+4.41),.047,shade,4)
        post(x-s*2.78,a,z,.48,.73,steel)


def mount(x,y,z,s):
    post(x,y,z,.57,.23,shade)
    post(x,y,z+.2,.13,1.19,steel)
    box(x,y,z+1.31,1.13,.24,.25,black)
    for t in sides:
        box(x+s*.34,y+t*.31,z+.73,.089,.49,1.05,steel)
    rod((x,y,z+1.45),(x+s*1.81,y,z+1.54),.069,ink,6)
    box(x,y+.32,z+1.14,.52,.39,.37,'5d6959')


def pilothouse(z):
    box(0,41,z,18.7,15.7,5.46,steel,1.28)
    box(0,41,z+2.66,18.92,15.92,.16,ash,1.32)
    for i in range(-5,6):
        x=i*1.39
        rod((x,48.84,z+4.32),(x,48.99,z+4.32),.216,shade,8)
        rod((x,48.98,z+4.32),(x,49.05,z+4.32),.156,ink,8)
    for s in sides:
        hatch(9.36*s,45,z+.1,s)
        vents(9.36*s,39,z+1,s,5.4)
        hatch(9.36*s,35.83,z+2.94,s)
        for i in range(5):
            box(9.36*s,37+i*2.1,z+4.08,.13,.82,.64,glass)
        for y in (39.7,42.3,45,47.6):
            rod((9.34*s,y,z+3.03),(12.55*s,y,z+5.52),.173,shade,4)
    h=z+5.7
    for a in (h,h+2.89):
        box(0,43.5,a-.24,25.95,10.84,.24,pale,1.09,deck)
        for s in sides:
            box(s*12.84,43.5,a,.19,8.74,1.21,ash)
            box(s*8.44,48.84,a,6.92,.16,1.21,steel)
            rod((11.88*s,48.85,a+.6),(12.84*s,47.86,a+.6),.62,steel,4)
            rail((s*5,38.23,a),(s*11.93,38.23,a))
    box(0,43,h,15.9,11.98,1.31,ash,1.14)
    # Seventeen lights across the front, separated by narrow steel mullions.
    lo=ring(0,43,h+1.31,15.9,11.98,1.14)
    hi=ring(0,43,h+2.66,16.35,12.43,1.24)
    for i,n in enumerate((12,8,2,17,2,8,2,2)):
        a,b,c,d=[V(v) for v in (lo[i-1],lo[i],hi[i-1],hi[i])]
        for j in range(n):
            for l,r,col in ((0,.19,pale),(.19,1,glass if j%3 else ink)):
                add([p.lerp(q,(j+u)/n) for p,q,u in ((a,b,l),(a,b,r),(c,d,r),(c,d,l))],col)
    box(0,43,h+2.65,16.94,12.92,.26,pale,1.58,deck)
    box(0,48.88,h+2.89,13.41,.21,1.21,ash)
    for s in sides:
        for y in (40,43.7,47.62):
            post(12.28*s,y,h,.098,2.68,pale)
        post(10.84*s,46,h,.24,1.42,shade)
        box(10.84*s,46,h+1.4,.9,.42,.41,steel)
        post(12.81*s,47.43,h+1.17,.18,.31,red if s<0 else '2c9475')
        a=10.36*s
        post(a,45,h+2.89,.24,1.44,steel)
        rod((a,44.66,h+4.44),(a,45.46,h+4.44),.51,shade,12)
        rod((a,45.45,h+4.44),(a,45.52,h+4.44),.42,'e9ddbe',12)
        post(11.88*s,40.12,h+2.89,.21,1.45,ash)
        post(11.88*s,40.12,h+4.3,.073,7.53,black,4,.28)
    box(0,41,h+2.91,9.57,7.45,1.44,steel,.68,deck)
    rail((-4.32,44.61,h+4.35),(4.32,44.61,h+4.35))


def foremast(z):
    post(0,41,z,.93,12.6,ash,12,.43)
    post(0,41,z+12.6,.39,3.5,pale,10)
    for h in (3.1,7.4,11.9,15.5):
        post(0,41,z+h,.98-.029*h,.29,shade,12)
    box(0,41,z+11.87,14.14,.54,.26,ash)
    for s in sides:
        rod((0,41,z+7.23),(s*4.2,41,z+12),.106,steel)
        rod((0,41,z+15.54),(s*6.88,41,z+12),.051,black,4)
        for x in (4.92,5.86,7):
            rod((s*x,41,z+12),(s*x*.69,41,z-.23),.033,shade,3)
        post(7*s,41,z+12,.086,.63,deck)
        post(7*s,41,z+12.61,.13,.19,white)
        rod((s*3.67,41,z),(s*.51,41,z+8.15),.159,steel)
        rod((s*3.93,38,z),(s*.51,41,z+8.15),.12,steel)
        post(3*s,43,z,.24,2.16,shade)
        post(3*s,43,z+2.16,.111,8.86,steel,5,.34)
        for h in (8,9.88):
            rod((s*3-.81,43,z+h),(s*3+.81,43,z+h),.054,steel,4)
    post(0,41,z+15.87,1.14,.23,steel,16)
    return (7,41,z+12),(0,41,z+16.1)


def machinery(z):
    box(0,-43.6,z,17.74,29.54,2.68,steel,.93)
    box(0,-43.6,z+2.64,18.17,29.94,.25,pale,1.03,deck)
    box(0,-45,z+2.89,11.42,13.91,2.23,steel,.87,deck)
    for s in sides:
        rail((s*8.91,-57.29,z+2.89),(s*8.91,-50,z+2.89))
        rail((s*8.91,-48.34,z+2.89),(s*8.91,-30,z+2.89))
        for y in (-55,-49,-39,-32):
            vents(s*8.89,y,z+1,s,4.22)
        vents(s*5.73,-45,z+3.61,s,8.62)
        hatch(s*8.89,-44,z+.16,s)
        lifering(8.93*s,-42.53,z+1.44,s)
        ladder(9.1*s,-51.83,z,2.89)
        mount(s*10.87,-55,z,s)
        launch(s*6.35,-33.22,z+2.89,s,True)
        for y in (-54,-50,-41):
            post(s*7,y,z+2.89,.54,1.31,ash)
            post(s*7,y,z+4.19,.78,.46,shade,10)
        post(s*4.68,-50,z+5.12,.22,1.37,shade)
        post(s*4.68,-50,z+6.48,.092,9.35,deck,5,.31)
    rail((-7.94,-58.43,z+2.89),(7.94,-58.43,z+2.89))
    # The black uptake lip slopes down toward the stern.
    a=ring(0,-45,z+5.11,6.9,7.61,1.64)
    b=ring(0,-45.88,z+10.55,6.23,7.31,1.51)
    c=[(x,y,h+2.21+.21*(y+46)) for x,y,h in b]
    loft([a,b],ash)
    loft([b,c],black,ink)
    for s in sides:
        post(1.38*s,-44.34,z+11.1,1.19,2.48,black,12)
        post(1.38*s,-44.34,z+13.55,.94,.06,ink,12)
        rod((s*3.52,-44,z+5),(s*3.15,-44.82,z+11.02),.21,steel,6)
    post(0,-39.25,z+5,.48,14.72,ash,10,.38)
    post(0,-39.25,z+19.69,.088,3.35,deck)
    rod((-4,-39.25,z+19.5),(4,-39.25,z+19.5),.103,steel)
    for s in sides:
        rod((0,-39.25,z+16.63),(3*s,-39.25,z+19.5),.064,shade,4)
        rod((0,-39.25,z+18),(s*4.2,-42,z+5.12),.045,deck,3)


def workshops(z):
    box(0,10,z,12.52,46.9,2.76,steel,.74)
    box(0,10,z+2.66,13.02,47.1,.24,pale,.8,deck)
    for s in sides:
        rail((6.41*s,-12.73,z+2.9),(6.41*s,32.75,z+2.9))
        for y in (-8,4,16,28):
            hatch(6.28*s,y-3,z+.12,s)
            vents(6.28*s,y+1,z+1,s,4.61)
            ladder(6.49*s,y+4.11,z,2.9)
            box(4.18*s,y,z+2.9,2.76,6.46,.86,shade,.19,ash)
            for t in sides:
                box(4.18*s,y+1.65*t,z+3.76,2.51,2.82,.14,steel)
        for i,y in enumerate((-8,5,18)):
            launch(9.78*s,y,z,s,i!=1 or s<0)
        lifering(6.43*s,26.36,z+1.4,s)
        mount(s*10.98,29,z,s)
        # Topped cargo derricks alongside the forward block.
        x=4.35*s
        post(x,31.21,z+2.9,.48,8.5,ash,10,.6)
        post(x,31.21,z+11.4,.43,.47,shade)
        rod((x,31.21,z+4.52),(x,21.12,z+8.82),.26,steel,8,.62)
        rod((x,31.21,z+11.65),(x,21.12,z+8.82),.058,black,4)
        rod((x,21.12,z+8.82),(x,21.12,z+3.91),.044,deck,4)
        box(x,21.12,z+7.85,.39,.31,.56,gold)
        for y in (-24,-18):
            box(s*8.69,y,z,4.51,4.91,.48,shade,top=steel)
            for i in range(3):
                box(s*8.69,y+1.54*(i-1),z+.48,4.24,1.39,.16,ash)
            for t in sides:
                box(s*8.69+t*1.63,y,z+.64,.1,4.62,.06,gold)
    for i in range(2):
        box(0,22.5+i*6,z+2.9,4.3,4.86,.4,shade,.32,ash)
        for j in range(5):
            box(0,20.71+i*6+j*.89,z+3.3,3.66,.53,.09,deck)


def outfitting(z):
    for s in sides:
        # Companionways reach the outboard working deck from the crane apron.
        for y in (-50,35):
            x=s*10.5
            edge=9.36 if y>0 else 9.085
            box((edge+11.36)*s/2,y+.8,z+2.66,11.36-edge,1.71,.23,ash,top=deck)
            rail((11.31*s,y,z+2.89),(11.31*s,y+1.63,z+2.89))
            rail((9.42*s,y+1.63,z+2.89),(11.31*s,y+1.63,z+2.89))
            for u in sides:
                post(x+u*.63,y+1.36,z,.089,2.66,steel,4)
            for u in sides:
                for h in (0,.94):
                    rod((x+u*.65,y-3,z+h),(x+u*.65,y,z+h+2.89),.072,ash,4)
                for j in range(4):
                    post(x+u*.65,y-j,z+2.89-j*.96,.048,.96,ash,4)
            for j in range(10):
                box(x,y-2.85+j*.3,z+.19+j*.289,1.32,.33,.1,steel,top=deck)
        lifering(12.24*s,-46,z+.55,s)
        lifering(12.24*s,37,z+.55,s)
        # Paired ventilator banks and lockers behind the enclosed wheelhouse.
        for j in range(3):
            x=s*(1.41+j*2.1)
            box(x,35.56,z+5.7,1.78,3.32,1.18,ash,.27,shade)
            for i in range(4):
                box(x,34.55+i*.67,z+6.88,1.42,.34,.16,steel)
        for y in (-46,-42):
            x=s*10.73
            box(x,y,z,2.12,3.25,1.48,steel,.14,shade)
            vents(x+s*1.07,y,z+.25,s,2.78)
        for y in (-21,-15):
            x=s*5.17
            post(x,y,z,.71,.24,shade,8)
            post(x,y,z+.24,.49,.83,steel,8)
            post(x,y,z+1.07,.69,.19,pale,8)


def draw(z):
    from tender_cranes import land_crane
    gallery(z)
    h=z+2.85
    outfitting(h)
    machinery(h)
    workshops(h)
    pilothouse(h)
    land_crane(0,-23,h,41)
    return foremast(h+10.05)
