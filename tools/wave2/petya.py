"""Project 159A. Layout from RussianShips, deck details from DN-ST-84-01625/30."""
from slip import *
from royal_names import _beam, _stroke, _glyphs

oxide='814e40'
tar='293339'


def markings(rows):
    # SKR-87, 1987
    for s in sides:
        for offset,c in ((-8.6,'4'),(-.3,'2'),(8,'1')):
            def project(p):
                y=21+s*(offset+p.x+p.y*.12)*.157
                z=.94+p.y*.157
                return (s*(_beam(rows,y,z)+.081),y,z)
            for line in _glyphs[c]:
                _stroke(line,.81,project,white)


def warping_head(x,y,z):
    # Flared iron drum and rolled lip, kept dull against the red deck.
    rings=[[(x+r*cos(i*tau/10),y+r*sin(i*tau/10),z+h) for i in range(10)]
           for h,r in ((0,.36),(.14,.26),(.41,.24),(.51,.36),(.59,.36))]
    loft(rings,tar,deck)
    post(x,y,z+.59,.15,.065,shade)


def moorings(s,sheer):
    # Approximate from 928. Separate the chain leads from the outboard bitts.
    def height(y):
        return sheer(y/base.L)
    for x,y in ((3.02,-36.4),(3.44,-25),(3.29,18),(2.39,31.2)):
        h=height(y)
        box(s*x,y,h-.14,.62,1.38,.28,deck,top=shade)
        for d in sides:
            post(s*x,y+.37*d,h+.14,.165,.42,tar,7)
            post(s*x,y+.37*d,h+.56,.207,.068,deck,7)
    x=s*.89
    h=height(31.7)
    box(x,31.7,h-.15,.98,1.14,.39,shade,.12,deck)
    warping_head(x,31.7,h+.24)
    a=(x,32.02,h+.31)
    for y,w in ((34,.81),(36.4,.69)):
        b=(s*w,y,height(y)+.15)
        rod(a,b,.084,tar,6)
        box(s*w,y,height(y)-.08,.45,.62,.2,shade,.08,tar)
        a=b
    # Swept breakwater ahead of the forward twin, with knees on its aft face.
    def edge(t):
        y=28.4-1.56*t
        return V((s*3.12*t,y,height(y)-.06))
    a,b=edge(0),edge(1)
    c,d=b+V((0,.34,.86)),a+V((0,.34,1.1))
    lip=V((0,.087,0))
    loft([[a,b,b+lip,a+lip][::s],[d,c,c+lip,d+lip][::s]],steel)
    rod(d,c,.06,shade,5)
    for t in (.21,.56,.91):
        foot=edge(t)
        rod(foot+V((0,-.58,.045)),d.lerp(c,t),.067,shade,4)


def PTA(y,z):
    post(0,y,z,1.21,.47,shade,14)
    post(0,y,z+.47,1.32,.13,tar,14)
    for i in range(-2,3):
        x=.55*i
        def tube(a,b,r,c):
            rod((x,y+a,z+.93),(x,y+b,z+.93),r,c,9)
        tube(-2.61,2.66,.246,steel)
        tube(-2.76,-2.58,.265,pale)
        tube(2.63,2.78,.269,pale)
        tube(2.78,2.81,.205,ink)
        tube(-2.82,-2.76,.154,shade)
        rod((x,y-2.31,z+1.17),(x,y+2.46,z+1.17),.046,ash,4)
    for d in sides:
        box(0,y+d*1.47,z+.49,2.79,.21,.74,shade,.06)
        box(0,y+d*1.47,z+1.23,2.85,.24,.042,pale)
    box(0,y,z+1.16,1.1,1.08,.25,steel,.12)


def rbu(x,y,z):
    post(x,y,z,.81,.25,shade,12)
    post(x,y,z+.25,.68,.24,steel,12)
    for d in sides:
        box(x+d*.62,y,z+.49,.23,1.04,.94,ash,.09,dy=-.16,t=.68)
    p=V((x,y,z+1.42))
    a=V((0,.94,.342))
    rod(p-a*.79,p+a*.87,.405,shade,10)
    for i in range(12):
        t=(i+.5)*tau/12
        q=p+V((cos(t),-.342*sin(t),.94*sin(t)))*.676
        rod(q-a*.88,q+a*.9,.169,steel,8)
        rod(q+a*.89,q+a*1.03,.176,pale,8)
        rod(q+a*1.03,q+a*1.046,.134,ink,8)
        rod(q-a*.88,q-a*.91,.12,tar,6)


def bridge(z):
    box(0,9.45,z,6.28,14.2,2.65,steel,.68)
    box(0,9.45,z+2.65,6.48,14.41,.17,pale,.75,oxide)
    box(0,6.62,z+2.82,6.16,3.26,3.23,ash,.34)
    box(0,10,z+2.82,5.68,4.43,2.28,ash,.59)
    box(0,10,z+5.1,5.85,4.6,.14,pale,.63)
    box(0,10.14,z+5.24,5.68,4.42,.77,ink,.63,dy=.14,t=1.047)
    box(0,10.26,z+6.01,6.48,4.99,.2,pale,.81,oxide)
    box(0,6.6,z+6.05,6.36,3.48,.16,pale,.38,oxide)
    for i in range(-3,4):
        rod((i*.733,12.34,z+5.22),(i*.767,12.61,z+6.05),.063,pale,4)
        if i<3:
            rod((i*.74+.26,12.64,z+5.97),(i*.74+.54,12.45,z+5.39),.032,black,4)
    for s in sides:
        rbu(s*1.64,14.68,z+2.82)
        rail((s*3.08,9,z+2.82),(s*3.08,15.7,z+2.82),.78)
        rail((s*.2,16.52,z+2.82),(s*2.35,16.52,z+2.82),.72)
        # Deep bridge wings and compact light platforms
        box(s*3.29,10.29,z+2.68,1.37,4.45,.19,shade,.21,oxide)
        box(s*3.9,10.33,z+2.87,.14,4.03,1.28,steel)
        box(s*3.91,10.33,z+4.15,.17,4.09,.08,pale)
        box(s*3.35,12.32,z+2.87,1.13,.14,1.36,ash)
        for y in (9,10.28,11.54):
            rod((s*3.12,y,z+1.55),(s*3.89,y,z+2.68),.11,shade,4)
            rod((s*2.81,y,z+5.2),(s*3,y+.08,z+6.06),.062,ash,4)
        box(s*3.1,6.77,z+4.87,.09,1.32,.53,ink)
        box(s*3.28,6.77,z+4.61,1.02,1.73,.16,shade,.22)
        post(s*3.38,6.75,z+4.77,.13,.84,steel)
        rod((s*3.38,6.44,z+5.61),(s*3.38,7.1,z+5.61),.3,ash,10)
        rod((s*3.38,7.1,z+5.61),(s*3.38,7.14,z+5.61),.247,'ffefcd',10)
        post(s*2.54,8.71,z+6.21,.102,.42,ash)
        post(s*2.54,8.71,z+6.63,.059,7.41,black,5,.29)
        for y in (4.12,8.7,15.14):
            box(s*3.16,y,z+.19,.1,.94,1.95,shade)
            box(s*3.22,y,z+.26,.08,.79,1.81,ash)
            rod((s*3.26,y,z+1.66),(s*3.31,y,z+1.66),.166,glass,8)
            box(s*3.3,y-.2,z+1,.077,.26,.07,black)
        for y in (5.32,6.52,7.72,13.37):
            rod((s*3.12,y,z+1.71),(s*3.22,y,z+1.71),.22,pale,9)
            rod((s*3.22,y,z+1.71),(s*3.25,y,z+1.71),.17,ink,9)
        for y in (9.48,10.73,11.98):
            def point(i):
                return (s*3.27,y+.39*cos(i*pi/6),z+1.54+.39*sin(i*pi/6))
            for i in range(12):
                rod(point(i),point(i+1),.103,white if i%3==0 else orange,5)
        for i in range(2):
            for j in range(2):
                y=2.98+1.24*i
                a=z+3.22+.68*j
                rod((s*2.08,y,a),(s*3.24,y,a),.34,white,8)
                rod((s*2.58,y,a),(s*2.68,y,a),.358,shade,8)
                box(s*2.65,y,z+2.82,.15,.72,.13,shade)
        box(s*2.79,2.66,z+2.66,1.04,1.42,.16,steel,.09,oxide)
        for i in range(13):
            box(s*2.79,-.56+i*.24,z+.224*i,.8,.22,.085,shade)
        for x in (2.4,3.18):
            rod((s*x,-.56,z),(s*x,2.39,z+2.78),.076,steel,4)
            rod((s*x,-.56,z+.93),(s*x,2.39,z+3.71),.044,pale,4)
            for i in (0,6,12):
                post(s*x,-.56+i*.24,z+.224*i,.04,.94,ash,4)
        # Signal deck stanchions, ventilation cowls and running lights
        rail((s*3,5.55,z+6.21),(s*3,11.74,z+6.21),.7)
        rail((s*3,5.55,z+6.21),(s*.83,5.09,z+6.21),.7)
        post(s*1.98,6.36,z+6.21,.31,.46,shade)
        post(s*1.98,6.36,z+6.67,.38,.13,pale)
        box(s*3.92,11.98,z+3.59,.32,.64,.45,shade)
        post(s*3.99,11.98,z+4.04,.135,.26,'449571' if s>0 else 'cc5346')
        post(s*3.99,11.98,z+4.3,.17,.055,black)
        # Vertical pipe runs on the break and ladder up the RBU platform
        rod((s*3.26,14.18,z+.12),(s*3.26,14.18,z+2.62),.087,ash)
        for h in (.36,1.94,2.57):
            box(s*3.21,14.18,z+h,.33,.29,.067,shade)
        post(s*.36,16.69,z+.18,.047,3.27,steel,4)
        for h in (.21,2.43):
            rod((s*.36,16.44,z+h),(s*.36,16.69,z+h),.062,pale,4)
        for y in (5.53,7.88):
            post(s*3.17,y,z+2.82,.054,1.97,steel,5)
    for i in range(9):
        box(0,16.69,z+.26+i*.29,.72,.095,.066,pale)
    box(0,6.43,z+6.21,1.55,1.21,.31,shade,.16)
    box(0,6.43,z+6.52,1.67,1.32,.13,ash,.17)
    # Fut-B director and feed arms
    post(0,9.53,z+6.21,1.15,.47,steel,14)
    post(0,9.53,z+6.68,.52,1.37,shade,10)
    box(0,9.53,z+7.33,1.48,1.42,1.13,ash,.25)
    a=V((.23,.955,.185)).normalized()
    p=V((0,10.04,z+8.03))
    rod(p,p+a*.84,.37,steel,18,3.16)
    rod(p+a*.84,p+a*.87,1.1,shade,18)
    for s in sides:
        rod(p+a*.87+V((s*.94,-s*.22,0)),p+a*1.65,.053,tar,4)
    rod(p+a*1.56,p+a*1.84,.18,pale,8)


def lattice(z):
    def frame(i):
        w=2.53-.33*i
        return ring(0,3.33-.13*i,z+2.82+1.7*i,w,w)
    for i in range(6):
        p,q=frame(i),frame(i+1)
        for j in range(4):
            rod(p[j],q[j],.1,steel,6)
            rod(p[j-1],p[j],.064,pale,4)
            rod(p[j-1],q[j],.061,shade,4)
            rod(p[j],q[j-1],.056,ash,4)
    box(0,2.58,z+12.87,3.1,2.56,.18,shade,.46,tar)
    post(0,2.6,z+13.05,.39,1.08,ash)
    for s in sides:
        end=(s*5.16,2.5,z+11.44)
        rod((0,2.5,z+11.44),end,.09,shade)
        rod((0,2.5,z+12.75),end,.062,shade)
        rod((0,2.5,z+10.55),end,.049,black)
        for x in (3.04,4.17,5.12):
            rod((s*x,2.5,z+11.44),(s*2.97,6.3,z+6.16),.024,tar,3)
            post(s*x,2.5,z+11.44,.06,.42,steel,4)
        post(s*1.07,2.45,z+13.05,.055,1.25,ink)
    rod((0,2.72,z+11.15),(0,-.67,z+13.86),.113,steel)
    rod((0,2.55,z+12.86),(0,-.67,z+13.86),.081,ash)
    for i in range(4):
        post(0,-.67+.74*i,z+13.86-.59*i,.059,.32*i+.045,shade)
    post(0,-.67,z+13.86,.124,3.25,steel,6,.32)
    for i in range(3):
        box(0,-.67,z+14.84+i*.64,1.45-.28*i,.091,.082,ash)
    box(0,3.75,z+9.1,2.43,1.59,.16,steel,.31)
    post(0,4.22,z+9.26,.15,.63,ash)
    box(0,4.22,z+9.89,2.3,.32,.23,pale)
    # Split, tilted search screen with open horizontal bars
    for s in sides:
        def edge(i,j):
            return (s*(.15+2.19*i),2.57+.74*i-.52*j,z+13.94+.34*i+1.03*j)
        for i in range(6):
            rod(edge(0,i/5),edge(1,i/5),.066,steel if i%5 else ash,4)
        for i in range(4):
            rod(edge(i/3,0),edge(i/3,1),.061,shade,4)
        rod(edge(1,.47),(0,2.56,z+14.19),.081,tar)


def uptake(z):
    def rim(t):
        return [(x,y,z+t+.234*(y+5)) for x,y,_ in ring(0,-5,0,4.36,6.03,.65)]
    loft([ring(0,-5,z,4.65,6.43,.7),rim(3.08)],steel)
    loft([rim(3.08),rim(3.61)],tar,black)
    for s in sides:
        box(s*1.04,-5.64,z+2.81,1.61,3.62,1.03,black,.46,ink,dy=-.26)
        for i in range(4):
            box(s*1.04,-7.01+i*.65,z+3.84,1.27,.1,.074,tar)
        box(s*2.29,-4.17,z+.69,.14,3.1,1.97,tar)
        for i in range(8):
            box(s*2.4,-4.17,z+.72+.23*i,.21,3.07,.102,shade)
        for y in (-5.77,-3.41):
            box(s*3.35,y,z,1.25,.21,.43,shade)
        for y in (-7.36,-1.82):
            rod((s*2.54,y,z),(s*2.93,y,z+2.5),.104,steel)
            rod((s*2.93,y,z+2.5),(s*3.57,y,z+2.81),.105,pale)
            rod((s*3.57,y,z+2.81),(s*3.57,-4.59+.63*(y+4.59),z+1.03),.039,tar,4)
        x=s*3.55
        loft([ring(x,-4.59,z+.39,.79,4.07,.36),ring(x,-4.59,z+1.06,1.61,5.24,.69)],ash,oxide)
        for y in (-6.08,-5.13,-4.18,-3.23):
            box(x,y,z+1.06,1.32,.26,.12,'b58b67')
        for d in sides:
            box(x+d*.76,-4.59,z+1.06,.094,3.99,.18,pale)
    post(0,-6.47,z+3.11,.09,5.98,tar,5,.36)
    rod((0,-6.47,z+8.91),(0,-.67,z+15.14),.025,tar,3)


def draw(z):
    bridge(z)
    lattice(z)
    uptake(z)
    for y in (-14,-30.41):
        PTA(y,z)
    stations=[]
    for y,h,d in ((21,.36,1),(-20.5,.25,-1)):
        post(0,y,z-.06,1.89,h+.01,shade,24)
        post(0,y,z+h-.05,1.76,.05,ash,24)
        stations.append(('ak726',0,y,z+h,0,d))
    for s in sides:
        # Quarterdeck mine rails and stern capstans
        for x in (2.21,2.63):
            rod((s*x,-38.7,z+.18),(s*x,-26.81,z+.18),.058,steel,4)
        for i in range(9):
            box(s*2.42,-38.6+i*1.45,z,.62,.135,.17,shade)
        box(s*1.16,-38.2,z,.96,1.03,.22,steel,.13)
        warping_head(s*1.16,-38.2,z+.22)
        for y in (-36.44,-33.9,-9.31,-24.06):
            box(s*1.48,y,z,.94,1.21,.41,steel,.12)
            box(s*1.48,y,z+.41,1.04,1.32,.12,shade,.13,deck)
            for d in sides:
                box(s*1.96,y+d*.34,z+.29,.09,.13,.21,deck)
        rail((s*2.38,-39.6,z),(s*.33,-39.6,z))
        rod((s*1.16,-38.92,z),(0,-39.68,z+1.63),.048,ash)
    post(0,-39.68,z,.089,3.94,white,7,.57)
    post(0,39.21,z+1.54,.071,2.74,ash,6,.61)
    return (0,-39.68,z+3.85),stations
