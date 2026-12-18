"""USS Pargo SS-264. Black paint and cut-down fairwater, Mare Island, March 1944."""
from slip import *
import vintage

skin,low,coal,void='35404a','273039','192229','0d1419'
rim,wear,wood,wet='60707a','8d9897','393939','202932'
pin=(0,-7.73,6.15)


def fence(points,h=1):
    last=None
    for x,y,z in points:
        post(x,y,z-.024,.03,h+.05,rim,5)
        if last:
            a,b,c=last
            for u in (.46,h):
                rod((a,b,c+u),(x,y,z+u),.019 if u==h else .012,wear,4)
        last=x,y,z


def walk():
    # Individual deck slats and a dark limber line below the rounded edge.
    for i in range(-27,30):
        def corner(k,f):
            y=k*95/64
            _,w,h=vintage.shape(k/32)
            return (f*w,y,h+.019)
        for j in range(-14,14):
            c=random.choice(('424343','484745','464442','373838','3b3a39'))
            add([corner(k,f/14) for k,f in ((i,j+.09),(i,j+.91),
                (i+1,j+.91),(i+1,j+.09))],c)
        for s in sides:
            def face(k,t):
                w,d,z=vintage.shape(k/32)
                return (s*(d+.042+t*(max(d*1.03,w*.845)-d-.012)),
                        k*95/64,z-.1-t*(.71*z-.1))
            if -25<i<25:
                add([face(k,t) for k,t in ((i,.85),(i,.94),(i+1,.94),(i+1,.85))][::s],void)
                for j in range(4):
                    t=random.uniform(.08,.75)
                    a,b=face(i,t),face(i+1,t)
                    u=random.random()*.81
                    add([V(a).lerp(V(b),u),V(face(i,t+.18)).lerp(V(face(i+1,t+.18)),u),
                         V(a).lerp(V(b),u+.047)][::s],random.choice(('42484a','303944','46413f')))
    for s in sides:
        path=[]
        for y in range(-19,30,3):
            _,w,h=vintage.shape(y/47.5)
            path.append((s*(w-.12),y,h))
        fence(path,.86)
        for y in (-32,-23,-17,17,23,30):
            z=vintage.shape(y/47.5)[2]
            x=s*(vintage.shape(y/47.5)[1]-.44)
            box(x,y,z,.62,1.81,.051,coal,.07)
            for j in range(13):
                box(x,y-.78+.13*j,z+.05,.55,.075,.024,rim)
        for y in (-28,27):
            x=1.36*s
            box(x,y,1.82,.43,1.1,.18,low,.07)
            for t in (-.26,.26):
                post(x,y+t,2,.14,.29,skin)
                post(x,y+t,2.29,.185,.055,rim)
    for y,r in [(-37,.41),(-26,.61),(-15,.53),(-9,.44),(19,.54),(24,.59),(35,.41)]:
        z=vintage.shape(y/47.5)[2]
        post(0,y,z-.08,r,.18,coal,20)
        post(0,y,z+.1,r*.94,.06,rim,20,.94)
        post(0,y,z+.16,r*.8,.036,skin,20)
        for j in range(6):
            a=j*pi/3
            rod((0,y,z+.19),(.43*r*cos(a),y+.43*r*sin(a),z+.26),.022,wear,4)
        circle(0,y,z+.266,.4*r,.054,wear)
        box(0,y-.89*r,z+.15,.33,.13,.093,low)
    for y in [-39,31,40]:
        z=vintage.shape(y/47.5)[2]
        for dz,r,h,c in [(-.1,.42,.16,low),(.06,.29,.33,skin),(.39,.35,.086,rim)]:
            post(0,y,z+dz,r,h,c,14)
    # Panama leads at both ends.
    for y in (-40,45):
        z=vintage.shape(y/47.5)[2]
        box(0,y,z-.07,.97,.24,.18,low,.05)
        pts=[(.4*cos(i*pi/10),y,z+.238+.236*sin(i*pi/10)) for i in range(11)]
        for a,b in zip(pts,pts[1:]):rod(a,b,.084,skin,6)
    post(0,10.4,1.89,.69,.09,low,24)
    circle(0,10.4,1.985,.53,.047,rim)


def outline(back,front,w,l,z):
    return [(w*cos(i*pi/12),y+l*sin(i*pi/12),z)
            for y,j in ((front,0),(back,12)) for i in range(j,j+13)]


def fairwater():
    # Riveted lower trunk. The bow gun shelf overhangs the tapering front.
    loft([outline(-5.93,3.96,1.49,1.46,1.85),
          outline(-5.93,3.85,1.32,1.4,4.07)],skin,low)
    loft([outline(-5.93,2.04,1.37,1.43,3.97),
          outline(-5.93,2,1.32,1.4,4.56)],skin,low)
    for s in sides:
        for z in (2.42,3.3,3.97):
            x=s*(1.50-.076*(z-1.85))
            rod((x,-5.93,z),(x,3.8,z),.019,low,4)
            for j in range(80):
                y=-5.89+j*.12
                add([(x+s*.022,y+a,z+b) for a,b in ((-.015,0),(0,-.015),(.015,0),(0,.015))][::s],rim)
        for y in (-3,3.19):
            # Rounded personnel opening and grab irons on the sloping wall.
            for r,c,d in ((.35,rim,.02),(.31,void,.042)):
                path=[]
                for j in range(16):
                    a=j*pi/8
                    z=(3.48 if j<8 else 2.3)+r*sin(a)
                    path.append((s*(1.49+d-.076*(z-1.85)),y+r*cos(a),z))
                add(path[::s],c)
            for i in range(6):
                z=2.21+.35*i
                x=s*(1.51-.076*(z-1.85))
                u=y-.68
                for a in (-.16,.16):rod((x,u+a,z),(x+s*.146,u+a,z),.023,rim)
                rod((x+s*.146,u-.16,z),(x+s*.146,u+.16,z),.023,wear)
        rod((s*1.43,-2.38,4.23),(s*1.43,1.77,4.23),.031,rim)
        for y in (-2.38,0,1.77):
            rod((s*1.32,y,4.23),(s*1.43,y,4.23),.035,wear)
    for s,z in ((1,4.14),(-1,4.61)):
        def floor(h):
            return [(x,s*y,h) for x,y in [(1.65,2.54),(1.65,6.4),(.94,7.42),
                    (-.94,7.42),(-1.65,6.4),(-1.65,2.54)]][::s]
        loft([floor(z-.15),floor(z-.048)],low)
        loft([floor(z-.048),floor(z)],rim,wood)
        for j in range(-11,12):
            x=j*.14
            stripe(x,2.6*s,z+.012,x,s*(7.41-max(0,abs(x)-.93)*1.44),.023,coal)
        path=floor(z)[::s]
        fence([path[0],(1.65,4.52,z),*path[1:-1],(-1.65,4.52,z),path[-1]])
        for x in (-1.3,1.3):
            rod((0,s*4.34,3.11),(x,6.17*s,z-.108),.098,low)
    rod((0,-7.34,4.43),pin,.045,rim)
    # Open bridge well and overhanging wind deflector.
    rings=[outline(-2.81,2.31,w,l,z) for w,l,z in (
        (1.37,1.34,4.01),(1.29,1.23,7.17),(1.29,1.23,7.31),
        (1.39,1.34,7.36),(1.39,1.34,7.62),(1.33,1.3,7.68),
        (1.21,1.17,7.68),(1.21,1.17,6.53))]
    for a,b,c in zip(rings,rings[1:],(skin,void,coal,skin,rim,wear,low)):join(a,b,c)
    add(rings[-1],wood)
    box(0,3.602,4.14,.6,.11,2.23,coal,.048)
    box(0,3.654,4.14,.51,.06,2.12,void)
    for y,z in ((3.59,6.98),(-4.1,7.02)):
        post(0,y,z-.13,.154,.36,low)
        post(0,y,z-.09,.168,.221,'a49876',10)
    # Ready-use cylinders in the sheltered recess facing aft.
    box(0,-3.76,4.61,2.12,.8,2.83,coal,.28)
    box(0,-3.72,7.42,2.24,1.09,.19,skin,.21,wear)
    for s in sides:
        for z in (5.11,5.93,6.75):
            x=.59*s
            rod((x,-4,z),(x,-4.37,z),.36,low,14)
            rod((x,-4.37,z),(x,-4.42,z),.322,rim,14)
            box(x,-4.45,z-.056,.53,.08,.11,skin)
            box(x,-4.49,z-.138,.066,.072,.276,wear)
        post(.16*s,-4.54,4.61,.027,3.28,rim)
        rod((.16*s,-4.54,7.86),(.16*s,-4.07,7.48),.03,rim)
        x=s*1.325
        box(x,-2.58,6.21,.23,.47,.58,low,.058)
        box(x+s*.097,-2.58,6.29,.085,.34,.4,'9e5244' if s<0 else '338270')
        for j in range(90):
            y=random.uniform(-2.74,2.29)
            z=random.choice([7.15,6.97,4.94])
            def p(u,v):return (s*(1.395-.025*(v-4)),u,v)
            add([p(y,z),p(y,z-random.uniform(.05,.77)),p(y+random.uniform(.02,.074),z)][::s],
                random.choice(('41494b','2b353c','3d474e','454443')))
    for j in range(11):
        z=4.91+j*.28
        rod((-.16,-4.54,z),(.16,-4.54,z),.023,wear)


def shears():
    for s in sides:
        x=s*.83
        post(x,1.9,6.51,.114,1.51,skin)
        post(x,1.9,8,.189,.23,rim)
        for a in (-.1,.1):
            rod((x+a,1.77,8.23),(x+a,2.23,8.29),.082,coal,8,1.41)
        fence([(s*.91,y,6.54) for y in (-2.64,-1.54,0,1.39)],2.18)
        rod((s*1.22,-2.67,7.61),(s*.42,-.73,11.41),.047,rim)
        rod((s*1.18,2.09,7.61),(s*.36,.86,11.5),.045,rim)
        post(s*.46,-.96,6.54,.075,5.31,rim)
        post(s*.46,.98,6.54,.075,5.31,rim)
        for j in range(5):
            z=7.77+j*.93
            box(s*.46,0,z,.093,2.06,.142,skin,top=rim)
            rod((s*.46,(-1)**j*.96,z),(s*.46,-(-1)**j*.96,z+.93),.043,rim)
        post(s*.25,-1.49,6.55,.032,5.36,rim)
    for j in range(17):
        z=7.09+.29*j
        rod((-.25,-1.49,z),(.25,-1.49,z),.022,wear)
    for y,h in ((-.54,12.39),(.52,12.15)):
        post(0,y,6.5,.4,5.24,skin,12,.77)
        for z in (7.82,9.61,11.64):
            post(0,y,z,.39,.126,rim,12)
        post(0,y,11.72,.16,h-11.72,wear,12)
        post(0,y,h,.147,.23,skin)
        box(0,y+.135,h+.075,.148,.04,.093,void)
    post(0,-1.95,6.53,.224,3.49,skin,10)
    post(0,-1.95,10,.104,3.43,rim)
    post(0,-1.95,13.4,.062,2.2,wear)
    for z in (9.89,10.24,14.55,15.32):
        post(0,-1.95,z,.28 if z<12 else .097,.14,low)
    post(0,1.63,6.52,.36,3.31,skin,12,.72)
    post(0,1.63,9.79,.143,1.96,rim)
    post(0,1.63,11.47,.33,.24,low,12)
    # Shallow elliptical SJ reflector with central feed.
    def dish(r,d):
        return [(.83*r*cos(i*pi/12),1.63+d,11.85+.344*r*sin(i*pi/12)) for i in range(24)]
    rings=[dish(r,d) for r,d in ((.28,-.15),(.96,.08),(1,.14),(.94,.16),(.48,-.016),(.19,-.05))]
    add(rings[0],skin)
    for a,b,c in zip(rings,rings[1:],(skin,rim,wear,rim,low)):join(b,a,c)
    add(rings[-1][::-1],low)
    for i in range(0,24,3):
        rod(rings[0][i],rings[1][i],.026,wear)
    for s in sides:
        rod((s*.67,1.74,11.85),(0,2.23,11.85),.023,skin)
    rod((0,2.18,11.85),(0,2.31,11.85),.084,rim)


def crutch():
    # The p05 muzzle crutch pivots forward on deck shoes for training.
    # Highest point 2.84 m, below the 3.17 m underside of the level chase.
    for s in sides:
        x=.51*s
        box(x,13.81,1.9,.22,.42,.092,low,.044,rim)
        for a in (-.14,.14):
            post(x,13.81+a,1.99,.037,.033,wear,6)
        rod((x-.118,13.81,2.04),(x+.118,13.81,2.04),.068,rim,8)
        rod((x,13.81,2.04),(.061*s,14.73,2.68),.049,skin,8)
        rod((x,13.81,2.04),(.369*s,14.1,2.242),.071,rim,8)
        rod((.216*s,14.4,2.45),(.216*s,14.67,1.94),.033,low,6)
        rod((.216*s,14.67,1.94),(.216*s,14.79,1.94),.047,rim,6)
        rod((.127*s,14.75,2.688),(.174*s,14.91,2.802),.038,wear,8)
    rod((-.131,14.74,2.68),(.131,14.74,2.68),.056,rim,8)
    box(0,14.45,2.396,.389,.068,.168,skin,.025,rim,dy=.213,t=.652)


def stern_step():
    # Beyond the Panama lead the casing ends abruptly, exposing the rounded
    # top of the stern tube space. Blend the stock sheer into that shoulder.
    for i,(x,y,z) in enumerate(base.v):
        if y>=-40.15 or z<=0:continue
        w,d,h=vintage.shape(y/47.5)
        t=min(1,(-40.15-y)/1.41)
        u=t*t*(3-2*t)
        crown=(.88-.091*(-40.15-y))*(1-.31*min(1,abs(x)/d)**2)
        base.v[i]=(x,y,z*(1-u+u*crown/h))
    # A curved skin above the lowered flat, narrowing to a fine stern.
    previous=None
    for k in range(33):
        y=-47.5+k*7.45/32
        w,d,h=vintage.shape(y/47.5)
        crown=.88-.091*(-40.15-y)
        section=[(.99*d*cos(i*pi/14),y,crown*(.60+.40*sin(i*pi/14)))
                 for i in range(14,-1,-1)]
        section.extend([(.9*d,y,-.08),(-.9*d,y,-.08)])
        if previous:join(previous,section,skin)
        else:add(section[::-1],skin)
        previous=section
    add(previous,low)
    for s in sides:
        for j in range(11):
            y=-41.55-j*.43
            _,d,h=vintage.shape(y/47.5)
            x=.15*s*d
            z=(.88-.091*(-40.15-y))*.986
            post(x,y,z-.101,.036,.14,void,6)


def draw(screw):
    vintage.hull('gato',rudder=False,screw=screw,paint=(rim,skin,low,wood,wet))
    # Stern post and balanced foil, clear of both propeller discs.
    post(0,-43.13,-4.83,.16,4.05,low)
    loft([[(w*cos(i*pi/9),y+l*sin(i*pi/9),z) for i in range(18)]
          for z,w,l,y in ((-4.98,.14,1.32,-43.31),(-4.81,.22,1.61,-43.36),
                          (-2.66,.26,1.96,-43.6),(-1.47,.19,1.68,-43.94))],wet,low)
    walk()
    stern_step()
    crutch()
    fairwater()
    shears()
    return pin,[('us4',0,10.4,1.98,0,1),('mk4',0,5.6,4.14,0,1),
                ('mk4',0,-5.6,4.61,0,-1)]
