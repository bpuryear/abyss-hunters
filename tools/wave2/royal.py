"""RN escorts, 1987 visual study. All stations in metres, bow +Y."""
from slip import *
from batteries import mk8, gcm
import bristol_dart
from batteries.rig import place
from frigate_pair import bake_recesses, door, vents, director
from cg47 import lifering
from kidd import canisters, companionway, launch
import amazon_masts, bristol_masts, seacat, oerlikon

nonslip='465e61'
soot='303939'


def tier(a,b,z,w,h,k=.55):
    box(0,(a+b)/2,z,w,b-a,h-.17,ash,k)
    box(0,(a+b)/2,z+h-.17,w+.19,b-a+.16,.17,pale,k,nonslip)


def wheelhouse(y,z,w,l):
    # Inclined screen, brows, bridge wings and signal projectors.
    bristol=w>10
    def frame(t,r,d):
        return ring(0,y+d,z+t,w*r,l*r,(.72 if bristol else 1.87)*r)
    rows=[frame(0,.92,0),frame(1.29,1,.24),frame(1.41,1.016,.24),
          frame(2.39,1.063,.38),frame(2.51,1.092,.38),frame(2.71,1.092,.38)]
    for a,b,c in zip(rows,rows[1:],(ash,pale,'1b3743',deck,pale)):
        join(a,b,c)
    add(rows[0][::-1],shade)
    add(rows[-1],nonslip)
    for i in range(8):
        p,q=rows[2:4]
        n=ceil((V(p[i])-V(p[i-1])).length/1.24)
        for j in range(n):
            a,b=[V(r[i]).lerp(V(r[i-1]),j/n) for r in (p,q)]
            rod(a,b,.066,pale,4)
            if i in (2,3,4):
                rod(a.lerp(b,.94),a.lerp(b,.27)+V((.18,.061,0)),.031,black,4)
    for s in sides:
        x=s*(w*.5+1.04)
        box(x*.91,y-.6,z-.18,2.92,l-.46,.21,ash,.42,nonslip)
        box(x,y-.66,z,.14,l-1.34,1.14,steel)
        box(x-s*.62,y+l/2-1.3,z,1.38,.18,1.15,pale)
        for a in (y+1.04,y-2):
            rod((x-s*1.69,a,z-1.48),(x,a,z-.13),.135,steel,4)
        post(x-s*.42,y-1.54,z,.17,1.58,shade)
        p=V((x-s*.42,y-1.54,z+1.67))
        d=V((s*.71,.71,.09))
        rod(p-d*.38,p+d*.31,.355,ash,12)
        rod(p+d*.31,p+d*.38,.363,black,12)
        rod(p+d*.38,p+d*.399,.31,'f5e7b8',12)
        post(s*w*.35,y+1.75,z+2.71,.067,3.85,black,5,.33)
        post(s*w*.35,y+1.75,z+2.71,.125,.56,ash)
        box(s*w*.36,y+2.44,z+2.73,.94,.81,.41,steel,.13)
        rod((s*w*.36,y+2.46,z+3.35),(s*w*.36,y+2.89,z+3.35),.246,pale,10)
    if bristol:
        box(0,y-.12,z+2.71,3.76,2.94,.43,steel,.33,nonslip)
        for s in sides:
            box(s*1.13,y+.49,z+3.14,.71,.67,.48,ash,.09)
            post(s*1.13,y+.49,z+3.62,.23,.34,black)
            post(s*1.13,y+.49,z+3.96,.294,.097,pale)
    else:
        for s in sides:
            rod((s*1.22,y-.42,z+2.71),(s*1.22,y-.42,z+3.78),.109,ash)
            box(s*1.22,y-.42,z+3.67,.51,.76,.26,shade,.11)
    rail((-w*.33,y+l*.55+.38,z+2.71),(w*.33,y+l*.55+.38,z+2.71),.64)


def stack(x,y,z,w,l,h,lean,amazon=False):
    # Swept uptake. The dark lip slopes down aft on Amazon.
    def section(t,k):
        p=ring(x,y-lean*t,z+t*h,w*k,l*k,w*k*.24)
        return [(a,b,c+(.27*(b-y+lean*t)*t*t if amazon else 0)) for a,b,c in p]
    rows=[section(t,k) for t,k in [(0,1),(.23,.986),(.88,.76),(.92,.79),(1,.75),(1,.64),(.69,.62)]]
    for a,b,c in zip(rows,rows[1:],(steel,ash,deck,soot,black,ink)):
        join(a,b,c)
    add(rows[-1],black)
    for t in (.22,.24,.85):
        a=section(t,1.02-t*.27)
        for i in range(8):
            rod(a[i-1],a[i],.057,shade,4)
    for s in sides:
        vents(x+s*w*.492,y-.13*lean,z+.45,s,l*.51)
        rod((x+s*.36*w,y-l*.45,z),(x+s*.285*w,y-lean-l*.33,z+h*.95),.126,steel)
        if amazon:
            # Squadron numeral on the sloping wall.
            def p(u,v):
                t=.56+v*.171
                return (s*(w*(.986-(t-.23)*.226)/2+.034),y-lean*t+s*u,z+h*t)
            for a,b in [((.27,0),(.27,1)),((.27,1),(-.56,.29)),((-.56,.29),(.57,.29))]:
                rod(p(*a),p(*b),.104,deck,4)


def flight_deck(y,z,r,a,b):
    circle(0,y,z+.045,r,.176,white)
    stripe(0,a,z+.046,0,b,.17,white)
    stripe(-r-1,y,z+.047,r+1,y,.18,white)
    post(0,y,z+.048,1.12,.035,shade,24)
    for s in sides:
        x=s*(r+.71)
        stripe(x,a,z+.043,x,b,.13,pale)
        for i in range(6):
            v=a+1+(b-a-2)*i/5
            box(x,v,z+.054,.27,.37,.077,deck)
            box(x,v,z+.131,.17,.22,.061,'d3d1a9')
        for j in range(3):
            for i in range(5):
                post(s*(.76+j*1.17),y+(i-2)*1.47,z+.043,.092,.019,black,6)
    if r>4:
        for s in sides:
            stripe(s*1.38,y-2.36,z+.095,s*1.38,y+2.36,.43,white)
        stripe(-1.38,y,z+.096,1.38,y,.41,white)
    post(0,a-.83,z,.086,3.19,steel,6,.49)
    for s in sides:
        rod((s*.79,a,z),(0,a-.83,z+2.14),.047,pale,4)


def exocets():
    # Four out-splayed rectangular MM38 containers. Ribbed doors and saddles.
    for s in sides:
        for j in range(2):
            o=V((s*(1.95+1.294*j),24.53-j*.56,8.33))
            f=V((s*.382,.893,.237)).normalized()
            right=f.cross(V((0,0,1))).normalized()
            up=right.cross(f)
            def rim(y,k):
                return [o+f*y+right*(u*k)+up*(v*k) for u,v in
                        [(.58,-.47),(.48,-.57),(-.48,-.57),(-.58,-.47),
                         (-.58,.47),(-.48,.57),(.48,.57),(.58,.47)]]
            loft([rim(-2.97,1),rim(2.97,1)],'758992')
            for y in (-2.99,-1.69,.5,1.92,2.99):
                loft([rim(y-.076,1.06),rim(y+.076,1.06)],deck if abs(y)>2 else pale)
            for t in sides:
                loft([rim(t*3.09,.88),rim(t*3.16,.86)][::t],steel)
                for k in (-.25,0,.25):
                    a=o+f*(t*3.17)+up*k
                    rod(a-right*.44,a+right*.44,.048,pale,4)
                p=o+f*(t*1.81)
                box(p.x,p.y,6.73,.83,.63,p.z-6.75,shade)


def nets(z):
    # Folded mesh safety panels below the flight-deck edge.
    for s in sides:
        for i in range(5):
            y=-57.91+i*3.56
            def p(t,h):
                return (s*(4.45+.095*(y+58+t)+h*.93),y+t,z-.15-.46*h)
            for j in range(7):
                rod(p(j*.56,0),p(j*.56,1),.055 if j in (0,6) else .023,steel,3)
            for j in range(4):
                rod(p(0,j/3),p(3.36,j/3),.046 if j in (0,3) else .022,ash,3)


def access(x,y,z,h):
    for s in sides:
        post(x+s*.3,y,z,.052,h+.7,pale,4)
        rod((x+s*.3,y,z+h+.7),(x+s*.3,y+.46,z+h+.1),.045,steel,4)
    for i in range(1,ceil(h/.33)):
        box(x,y,z+i*.33,.6,.105,.061,steel)


def lockers(x,y,z,s):
    # Weather covers with overhanging lids, contrasting dogs and feet.
    for i in range(2):
        v=y+i*1.42
        for t in sides:
            box(x,v+t*.42,z,.53,.12,.21,deck)
        box(x,v,z+.2,.62,1.21,.84,steel,.057)
        box(x,v,z+1.04,.71,1.29,.084,pale)
        box(x+s*.324,v,z+.85,.056,.136,.29,deck)


def hangar(z):
    for s in sides:
        x=4.23*s
        box(x,-35.22,7.17,1.26,7.22,.22,steel,top=nonslip)
        rail((4.79*s,-38.74,7.39),(4.79*s,-31.71,7.39))
        for y in (-38.4,-36.2,-34,-32.16):
            rod((x,y,6.51),(4.8*s,y,7.21),.086,steel,4)
        box(x,-35.45,8.07,.12,3.21,1.04,deck)
        for y in (-36.52,-35.45,-34.38):
            box(x+s*.063,y,8.18,.128,.86,.75,glass)
        rod((x,-38.13,9.29),(x,-31.7,9.29),.078,pale,6)
        box(s*3.62,-39.58,8.37,.59,.32,.43,shade)
        box(s*3.62,-39.76,8.46,.48,.064,.24,'e3ce94')
        lockers(s*2.87,-32,10,s)
        rail((s*3.11,-29.2,12.18),(s*3.11,-21,12.18))
        vents(s*3.34,-25.47,10.63,s,4.21)
    access(-2.24,-29.82,10,2.18)
    access(2.56,-39.84,z,4.89)
    circle(0,-33.7,10.038,1.86,.084,'d3c6a2')


def after_flat(z):
    # Bristol has an exposed weapon deck and no aircraft hangar.
    access(-2.31,-35.78,z,3.67)
    access(2.91,-42.56,z-2.35,2.35)
    box(0,-35.61,z,2.28,.18,2.31,shade)
    box(0,-35.73,z+.11,2.06,.09,2.14,steel)
    for i in range(5):
        box(0,-35.79,z+.27+i*.406,2.02,.066,.107,ash)
    for s in sides:
        lockers(3.53*s,-38.96,z,s)
        rail((s*4.19,-41.56,z),(s*4.19,-35.81,z))
        box(s*1.19,-39.82,z,1.4,2.64,.16,shade,.18,steel)
        for t in sides:
            box(s*1.19,-39.82+t*.98,z+.16,1.48,.113,.113,pale)
        for j in range(4):
            box(s*2.33,-42.43,z-1.82+j*.26,1.67,.16,.082,steel)
    circle(0,-46,z-2.32,2.99,.091,pale)


def amazon(z):
    tier(-39.3,-20.1,z,8.34,10-z)
    tier(-20.1,2.6,z,7.17,7.45-z)
    tier(-20.1,1.61,7.45,6.87,2.55)
    tier(2.6,21,z,10.26,7.45-z)
    tier(1.61,19.78,7.45,8.73,2.55,.92)
    tier(21,26.94,z,8.39,6.74-z,.97)
    exocets()
    wheelhouse(15.91,10,9.13,6.44)
    tier(8.36,13.2,10,5.99,2.71)
    director(10.63,12.71,1,1.13)
    pin=amazon_masts.mast(True,6,10)
    amazon_masts.mast(False,-10.9,10)
    stack(0,-15.7,10,6.36,7.34,7.54,1.39,True)
    tier(-29.62,-20.54,10,6.63,2.18)
    director(-26.97,12.18,-1,1.2)
    # Roller shutter and inset corners on the after face of the hangar.
    box(0,-39.36,z,6.53,.21,4.66,deck)
    for i in range(13):
        box(0,-39.49,z+.11+i*.332,6.19,.074,.29,steel)
    box(0,-39.65,z+4.7,7.47,.86,.19,pale,top=deck)
    rail((-3.62,-40,9.5),(3.62,-40,9.5))
    for s in sides:
        for a,b in ((-38.66,-20.61),(-19.66,1.05),(2.66,11.87)):
            x=s*(4.03 if b< -20 or a>0 else 3.3)
            rail((x,a,10),(x,b,10))
        for y in (2.42,6.62,9.4,12.73,15.96,18.06):
            box(s*4.37,y,8.52,.12,1.18,.59,glass)
        for y in (-6.75,-15.46):
            vents(s*3.44,y,8.43,s,3.42)
        door(s*4.17,-37.72,z,s)
        door(s*3.58,-5.26,z,s)
        door(s*5.13,17.09,z,s)
        lifering(s*4.16,-36,6.12,s)
        lifering(s*5.14,14.64,6.03,s)
        canisters(s,5.16,-33,7.41)
        canisters(s,5.2,8.06,7.49)
        # Boat and davit sized to the beam of a frigate.
        first=len(base.v)
        launch(s,-24.68,6.99)
        for i in range(first,len(base.v)):
            x,y,h=base.v[i]
            base.v[i]=(x*.879,y,h)
        box(s*5.05,0,7.21,3.09,3.76,.24,ash,.47,nonslip)
        for a in (-1.39,1.39):
            rod((s*3.46,a,z+.47),(s*6.08,a,7.22),.141,steel)
        for t in sides:
            rail((s*3.71,t*1.73,7.45),(s*6.17,t*1.73,7.45),.77)
        post(s*3.57,-37,10,.077,6.54,steel,6,.29)
        companionway(s*4.39,-6.97,z,3.51,7.45-z)
    nets(z)
    hangar(z)
    for s in sides:
        lockers(2.62*s,-4.66,10,s)
        # A recessed boat-deck passage beneath the bridge wings.
        box(s*5.16,5.84,5.01,.096,4.27,1.99,deck)
        for j in range(4):
            box(s*5.21,3.72+j*1.41,z,.162,.156,2.69,steel)
            rod((s*5.25,3.72+j*1.41,6.51),(s*5.25,4.37+j*1.41,7.23),.084,ash,4)
        door(s*5.22,5.83,z,s)
    flight_deck(-48.8,z,3.63,-56.3,-40.73)
    return pin


def dome(y,z):
    # Type 909 cylindrical base, collar and ivory hemispherical weather cover.
    post(0,y,z,2.67,.35,steel,24)
    post(0,y,z+.35,2.43,1.79,ash,24)
    post(0,y,z+2.14,2.51,.13,shade,24)
    for i in range(7):
        def curve(j):
            a=j*pi/14.08
            return [(2.39*cos(a)*cos(t*tau/24),y+2.39*cos(a)*sin(t*tau/24),
                     z+2.27+2.47*sin(a)) for t in range(24)]
        smooth.extend(range(len(base.f),len(base.f)+24))
        join(curve(i),curve(i+1),'e6e4d8')
    add(curve(7),white)


def bristol(z):
    tier(7.43,35.76,z,12.43,9.5-z)
    tier(10.34,23.78,9.5,10.63,2.79)
    wheelhouse(20.08,12.29,11.06,6.84)
    tier(11.64,17.51,12.29,8.02,2.71)
    pin=bristol_masts.mast(True,15,15)
    tier(28.19,35.76,9.5,8.37,.61)
    dome(32,10.11)
    post(0,39.07,z,2.33,.23,steel,18)
    post(0,39.07,z+.23,2.17,.07,nonslip,18)
    tier(-7.61,7.43,z,8.08,9.5-z)
    stack(0,4.59,9.5,5.86,7.14,9.12,1.47)
    tier(-35.52,-7.61,z,11.16,9.5-z)
    bristol_masts.mast(False,-14,9.5)
    for s in sides:
        stack(s*3.33,-21.5,9.5,3.91,6.78,7.65,1.36)
    dome(-31.55,9.5)
    for s in sides:
        launch(s,-2.95,8.22)
        for y in (29.74,17.23,9.3):
            door(s*6.22,y,z,s)
        for y in (12,22.8,32.88):
            vents(s*6.22,y,z+1.24,s,3.53)
        for y in (18.67,14.91,12.42):
            box(s*5.33,y,10.63,.14,1.21,.57,glass)
        for y in (-27,-16.6,-11.53):
            vents(s*5.59,y,z+1.63,s,3.71)
        door(s*5.59,-32.57,z,s)
        lifering(s*5.6,-30.51,7.45,s)
        lifering(s*6.23,20.44,7.49,s)
        companionway(s*6.94,12.49,z,4.41,9.5-z)
        canisters(s,7.21,17.24,8.54)
        canisters(s,6.48,-23.05,8.36)
        canisters(s,6.48,-26.56,8.36)
        for y,x,w in ((25,6.6,5.84),(-9,6.77,3.88)):
            box(s*(x-.63),y,9.22,4.48,w,.28,ash,.71,nonslip)
            for t in sides:
                a=y+t*(w*.5-.35)
                rod((s*(x-1.14),a,z+.39),(s*(x+1.07),a,9.25),.148,steel)
                rail((s*(x-.87),a,9.5),(s*(x+.97),a,9.5),.83)
        for x,a,b in ((6,8.16,20.87),(6,28.44,35.01),(5.43,-34.9,-11.14)):
            rail((s*x,a,9.5),(s*x,b,9.5))
        post(s*4.61,-33.92,9.5,.113,6.12,ash,6,.35)
    aft=z-2.35
    tier(-42.35,-35.53,aft,8.68,2.35)
    for s in sides:
        companionway(s*5.05,-38.75,aft,3.2,2.35)
    after_flat(z)
    for s in sides:
        lockers(s*2.67,10.21,9.5,s)
        lockers(s*3.53,-17.64,9.5,s)
        # Jackstaff connections, boat and bridge equipment.
        rail((s*3.9,12.24,15),(s*3.9,16.53,15))
        vents(s*5.34,21.94,10.13,s,2.56)
        rod((s*3.71,7.93,9.5),(s*3.71,3.22,15.24),.179,steel)
        rod((s*3.71,7.93,9.5),(s*3.71,6.43,13.21),.114,pale)
        rod((s*3.71,6.43,13.21),(s*3.71,4.89,12.98),.105,shade)
        rod((s*3.71,3.22,15.24),(s*6.19,.09,12.28),.056,deck)
        post(s*3.71,7.93,9.5,.44,.89,steel,8)
        for a in (.61,1.67):
            box(s*(2.1+a),38.81,z,.74,2.18,.42,steel,.14,ash)
    for j in range(10):
        a=j*tau/10
        post(2.24*cos(a),39.07+2.24*sin(a),z+.226,.066,.064,deck,6)
    flight_deck(-62.45,aft,4.89,-74.26,-51.06)
    return pin


def draw(key,z):
    large=key=='bristol'
    pin=bristol(z) if large else amazon(z)
    y,h=(57,6.83) if large else (33,4.97)
    post(0,y,z,2.47,h-z,steel,24,.94)
    circle(0,y,h+.012,2.06,.14,shade)
    base.limits,base.mounts,base.pivots=[],[],[]
    base.smooth=set()
    def train():
        base.limits.append(len(base.v))
    def elevate(pivot):
        train()
        base.pivots.append(pivot)
    base.train,base.elevate=train,elevate
    place(base,mk8,0,y,h,0,1,[(0,0,0),(3,21,13),(5,21,13),(9,-24,6),(12,0,0)])
    if large:
        place(base,bristol_dart,0,-46,z-2.35,0,-1,[(0,0,0),(4,-29,38),(6,-29,38),(9,24,18),(12,0,0)])
        for s in sides:
            place(base,gcm,s*6.6,25,9.5,s,0,[(0,0,0),(3+s,23*s,24),(5,23*s,24),
                                            (8,-18*s,9),(10,-18*s,9),(12,0,0)])
    else:
        place(base,seacat.Amazon,0,-33.7,10,0,-1,[(0,0,0),(2,8,43),(4,8,43),(8,-21,23),(12,0,0)])
    for s in sides:
        place(base,oerlikon,s*(6.77 if large else 5.05),-9 if large else 0,9.5 if large else 7.45,
              s,0,[(0,0,0),(1,0,0),(4-s,27*s,18),(6,27*s,18),(9,-21*s,29),(12,0,0)])
    smooth.extend(sorted(base.smooth))
    bake_recesses(strength=.71,reach=2.31)
    finish(*pin,(base.limits,base.mounts))
