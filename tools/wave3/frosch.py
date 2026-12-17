"""Project 108 Frosch I, 1987. Interpretive model with imagined deck transport drill."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import waterline_fade,bake

oxide='824c40'
slate='798d95'
chalk='d8d2b3'
steelblue='8599a2'
canvas='576456'
tar='202629'
smooth=[]


def shell():
    # Shoal-draught hull and wide, raked, two-leaf bow.
    previous=None
    for y,w,m in [(-49,4.54,4.24),(-46,5.11,4.83),(-41,5.48,5.27),
                  *[(i,5.55,5.49) for i in range(-36,32,6)],
                  (36,5.49,5.32),(41,5.12,4.73),(45,4.37,3.96),
                  (47,3.31,3.03),(48.4,1.56,1.29),(49,.035,.02)]:
        a=max(0,(y-38)/11)
        b=max(0,(-y-36)/13)
        h=3.2+2.8*a
        u=y-3.32*a
        d=2.8-1.48*a-1.43*b
        half=[(w,y,h),(w,y,h-.17),(m,u,.55),(m,u,.31),(m*.99,u,-.29),
              (m*.95,u+b,-d*.68),(m*.8,u+b*1.6,-d*.91),(m*.59,u+b*2,-d)]
        row=half+[(-x,l,z) for x,l,z in half[::-1]]
        if previous:
            cols=[pale,steelblue,'bec6be',black,'9f4938',red,'79352d']
            smooth.extend(len(base.f)+i for i in (5,6,7,9,10,11))
            join(previous,row,[oxide]+cols+['662f2b']+cols[::-1])
            waterline_fade(base,0.77)
            for s in sides:
                p,l,z=previous[0]
                rod((s*p,l,z-.14),(s*w,y,h-.14),.071,shade,4)
                if y<=-36 or y>41:
                    rail((s*p,l,z),(s*w,y,h),.82)
                def point(i,j,e=.032):
                    top=V(previous[1]).lerp(V(row[1]),i)
                    low=V(previous[2]).lerp(V(row[2]),i)
                    x,r,t=top.lerp(low,j)
                    return s*(x+e),r,t
                if y<=41:
                    for i in (random.uniform(.09,.34),random.uniform(.58,.84)):
                        add([point(i+k,j) for k,j in [(0,.03),(0,.12),(.1,.12),(.1,.03)]][::s],deck)
                        for t,c in [(.01,'8b8276'),(.036,'936347')]:
                            add([point(i+t,.12,.039+t),point(i+t,random.uniform(.24,.75),.039+t),
                                 point(i+.09-t*.8,.12,.039+t)][::s],c)
                if y==45:
                    for r,c,e in [(.174,shade,.065),(.122,ink,.099)]:
                        add([point(.55+r*cos(i*pi/6),.42-r*.71*sin(i*pi/6),e)
                             for i in range(12)][::s],c)
                if y==47:
                    rod(point(.03,0),point(.03,1),.145,ink,6)
                    for j in (.13,.72):
                        rod(point(.02,j,.063),point(.02,j+.16,.063),.147,pale,8)
        else:
            add(row[::-1],steel)
        previous=row
    add(row,steel)
    rod((0,48.99,6),(0,45.68,.51),.083,ink,5)
    for s in sides:
        # Raised side passages around the central lane.
        for y1,y2,h in [(-37,-3,7.6),(-3,32,4.75),(32,40,6.02)]:
            w=5.16 if y1==32 else 5.52
            x=s*(w+3.36)/2
            box(x,(y1+y2)/2,3.2,w-3.36,y2-y1,h-3.2,steel,.12,oxide)
            rail((s*(w-.09),y1,h),(s*(w-.09),y2,h),.85)
            box(x,(y1+y2)/2,h-.17,w-3.25,y2-y1,.14,pale)
            # Recessed margin under the walkways and a darker well lining.
            box(s*w,(y1+y2)/2,h-.41,.062,y2-y1-.09,.238,'405361')
            box(s*3.36,(y1+y2)/2,3.2,.046,y2-y1-.08,h-3.38,'485962')
            for j in range(y1+1,y2,2):
                box(s*3.34,j,3.2,.16,.17,h-3.23,slate)
                box(s*w,j,h-.63,.068,.41,.22,black)
            if y1==-37:
                for j in range(-35,-4,2):
                    rod((s*w,j,5.98),(s*5.606,j,5.98),.247,pale,9)
                    rod((s*5.606,j,5.98),(s*5.626,j,5.98),.19,ink,9)
        for j in (-42,-33,-5,4,26,30,36):
            h=3.2 if j<-37 else 7.6 if j<-3 else 4.75 if j<32 else 6.02
            x=s*4.22
            box(x,j,h,.86,1.81,.115,shade)
            for k in sides:
                post(x,j+k*.46,h+.115,.18,.47,tar)
                post(x,j+k*.46,h+.585,.23,.084,ash)
        stripe(s*1.78,-47,3.226,s*1.78,37,.126,chalk)
        for j in range(-46,37,2):
            stripe(s*2.85,j,3.224,s*2.85,j+1,.16,gold)
            box(s*2.48,j,3.21,.24,.42,.038,deck,.08)
            stripe(s*2.48,j-.16,3.26,s*2.48,j+.16,.045,pale)
        for j in range(7):
            stripe(s*.22,32+j*.68,3.239,s*1.64,31.1+j*.68,.31,chalk)
        # Raised ribbed gate, folded back against the inner face of the bow.
        box(s*2.84,38,3.2,.35,.5,3.26,shade,dy=.84)
        post(s*3.8,33,6.02,.155,3.18,pale)
        rod((s*3.8,33,9.1),(s*2.84,38.84,6.37),.058,tar)
    box(0,38,3.2,5.46,.38,3.14,deck,dy=.81)
    for i in range(-6,7):
        box(i*.41,37.76,3.2,.18,.17,3.14,steel,dy=.81)
    for h in (.27,1.57,3.04):
        box(0,37.65+h*.258,3.2+h,5.43,.14,.16,ash)
    for j in range(-44,31,4):
        stripe(0,j,3.221,0,j+1.86,.105,chalk)
        for s in sides:
            for k in range(3):
                x=s*random.uniform(.81,1.21)
                stripe(x,j,3.233,x+.02,j+random.uniform(.6,3.82),random.uniform(.04,.24),
                       random.choice(['74473e','734339','78463b']))


def bridge_deck():
    box(0,-18,7.43,10.94,30,.31,steel,0,oxide)
    house(-19,-6.77,7.74,8.45,3.26)
    box(0,-10.85,11,6.03,7.7,1.36,ash,.62)
    box(0,-10.85,12.36,6.04,7.7,1.07,glass,.62,dy=.2)
    box(0,-10.65,13.43,6.56,8.19,.22,pale,.74,oxide)
    for i in range(-4,5):
        x=i*.596
        box(x,-7,12.36,.088,.112,1.07,pale,dy=.2)
        if i<4:
            box(x+.298,-6.821,13.09,.48,.046,.26,'4a7784',dy=.049)
            rod((x+.08,-6.92,12.4),(x+.4,-6.776,13.2),.023,black,4)
    for s in sides:
        for j in range(-14,-7):
            box(s*3.03,j,12.36,.17,.13,1.07,pale,dy=.2)
        box(s*4.18,-10.48,10.76,2.59,6.57,.24,pale,.19,oxide)
        box(s*4.21,-7.32,11,2.46,.19,1.09,steel)
        rail((s*5.39,-13.52,11),(s*5.39,-10.84,11))
        rail((s*5.39,-8.16,11),(s*5.39,-7.32,11))
        for j in (-8,-12.9):
            rod((s*4.18,j,9.4),(s*5.37,j,10.82),.125,ash,4)
        # Paired raked uptakes behind the narrow bridge.
        x=s*3.76
        box(x,-22.04,7.74,2.67,4.85,6.12,steel,.44,dy=-1.26,t=.86)
        box(x,-23.3,13.86,2.34,4.24,1.26,black,.38,dy=-.26)
        for j in sides:
            post(x,-23.56+j*.88,15.12,.76,.37,tar,12)
            post(x,-23.56+j*.88,15.49,.65,.026,ink,12)
        for j in range(8):
            box(x+s*(1.32-j*.01),-22.65,8.51+j*.26,.18,2.62,.137,deck)
        boat(s*3.97,-28.93,7.74)
        for j in range(4):
            a=-34.15-j*.73
            rod((s*3.56,a,8.18),(s*4.99,a,8.18),.361,white,9)
            rod((s*4.22,a,8.18),(s*4.32,a,8.18),.384,shade,9)
            box(s*4.27,a,7.6,1.48,.62,.27,deck)
        for k in sides:
            rod((s*2.6+k*.33,-6.19,7.74),(s*2.6+k*.33,-6.77,11),.057,ash)
        for j in range(10):
            box(s*2.6,-6.23-j*.058,8+j*.315,.74,.21,.078,pale)
    for a in (-32.93,-3.07):
        rail((-5.28,a,7.74),(5.28,a,7.74))
    # Bridge skylights and raised foredeck coamings.
    for s in sides:
        for j in range(3):
            box(s*1.91,-12.1+j*1.27,13.65,.91,1.04,.22,slate,.06,deck)
            box(s*1.91,-12.1+j*1.27,13.87,.78,.88,.045,glass)
        for j in (-3.04,2.98):
            box(s*2.1,-10.65+j,13.65,.74,.55,.54,ash,.104,shade)
        rail((s*3.07,-13.8,13.65),(s*3.07,-7.54,13.65),.76)
        for j in (-32.1,-5.64):
            box(s*5.53,j,4.2,.126,3.17,1.28,shade)
            for k in range(6):
                box(s*5.61,j,4.34+k*.196,.091,3.14,.084,pale)
        box(s*3.61,-39.5,3.2,1.6,2.7,.43,steel,.17,slate)
        for j in sides:
            box(s*3.61,-39.5+j*.96,3.63,1.44,.18,.074,pale)
        post(s*3.62,-45.3,3.2,.63,.48,shade,12)
        post(s*3.62,-45.3,3.68,.44,.42,black,12)
        post(s*3.62,-45.3,4.1,.58,.11,pale,12)
        for j in range(4):
            circle(s*3.56,-47.14,3.228,.31+j*.08,.077,'c9a774')
    post(-4.3,-9.45,11,.21,1.23,shade)
    post(-4.3,-9.45,12.23,.36,.26,orange)
    # Opposite bridge wing remains clear for the separately fitted searchlight.


def skyline():
    def corner(s,t,i):
        return s*(1.63-.221*i),-16.97+t*(1.36-.181*i)-i*.27,11+1.79*i
    for s in sides:
        for t in sides:
            rod(corner(s,t,0),corner(s,t,6),.162,slate,6,.54)
            for i in range(6):
                rod(corner(s,t,i),corner(t,-s,i+1),.073,ash,4)
                rod(corner(s,t,i),corner(t,-s,i),.062,shade,4)
        for i,w in [(2,4.53),(4,3.59),(6,2.41)]:
            _,y,z=corner(0,0,i)
            if s==1:
                box(0,y,z,w*2,.97,.17,ash,.21,slate)
            rod(corner(s,0,i-1),(s*w,y,z),.096,ash)
            post(s*w,y,z,.063,1.23,shade)
            post(s*w,y,z+1.23,.09,.21,white)
            rod((s*w,y,z),(0,-18.59,24.11),.035,deck,3)
        rod((s*4.51,-17.51,14.61),(s*4.02,-14.17,11),.03,chalk,3)
        rod((s*2.38,-13.34,13.65),(s*3.34,-14.14,19.93),.064,shade,5,.35)
        # Life rings on the bridge wings.
        def point(i):
            return (s*5.48,-12.23+.402*cos(i*pi/8),11.54+.402*sin(i*pi/8))
        for i in range(16):
            rod(point(i),point(i+1),.083,orange if i%4 else white,5)
    post(0,-18.59,21.74,.149,4.08,shade,7,.61)
    post(0,-18.59,25.82,.134,.21,white)
    box(0,-15.91,18.15,1.51,3.89,.19,ash,.35)
    post(0,-14.47,18.34,.32,.56,white)
    with moving('Harbour sweep',(0,-14.47,18.88),'z',360,4):
        post(0,-14.47,18.84,.21,.27,deck)
        box(0,-14.47,19.11,3.08,.41,.26,white,.12)
    with moving('Baltic colours',(0,-18.59,24.04),'z',-29,3):
        def cloth(i,z):
            return .17*i+.14*sin(i*.84),-18.59-i*.25,24.99-.04*i-z
        for i in range(12):
            for lo,hi,c in [(0,.49,'b82e22'),(.49,.71,black),(.71,.93,'b82e22'),(.93,1.15,'dda336'),(1.15,1.64,'b82e22')]:
                face=[cloth(i+a,b) for a,b in [(0,lo),(1,lo),(1,hi),(0,hi)]]
                for s in sides:
                    add(face[::s],c)
        for s in sides:
            for r,c,off in [(.392,gold,.022),(.307,'ab2a22',.038)]:
                points=[]
                for i in range(16):
                    x,y,z=cloth(6+r*3.26*cos(i*pi/8),.82+r*sin(i*pi/8))
                    points.append((x+off*s,y,z))
                add(points[::s],c)


def transport():
    # Compact cab-over with an open bed, strapped cargo and two driven axle tracks.
    y=11
    blue='407e8b'
    wood='c19664'
    with moving('Stores lorry',(0,y,3.2),'ty',8,12,3):
        box(0,y,3.66,1.51,4.54,.45,tar,.107)
        box(0,y+1.42,4.175,2.31,1.83,.775,blue,.197)
        box(0,y+1.42,4.95,2.31,1.83,.8,glass,.197,dy=-.127,t=.96)
        box(0,y+1.293,5.75,2.36,1.94,.14,chalk,.21)
        box(0,y+2.34,4.26,1.13,.059,.536,tar,.022)
        for j in range(5):
            box(0,y+2.383,4.326+.094*j,1.07,.052,.033,slate)
        box(0,y+2.298,3.856,2.39,.195,.23,shade,.075)
        box(0,y+2.406,3.91,.53,.037,.137,chalk)
        box(0,y+2.346,4.95,.06,.068,.8,pale,dy=-.164)
        box(0,y-.962,4.175,2.35,2.821,.18,shade,0,'937455')
        for s in sides:
            rod((s*.838,y+2.316,4.49),(s*.838,y+2.412,4.49),.164,tar,12)
            rod((s*.838,y+2.412,4.49),(s*.838,y+2.428,4.49),.121,'fff1bf',12)
            box(s*.831,y+2.35,4.774,.22,.055,.106,orange)
            for a,b in [(.69,-.073),(2.138,-.156)]:
                rod((s*1.15,y+a,4.92),(s*1.11,y+a+b,5.77),.069,blue,4)
            rod((s*.942,y+2.335,4.95),(s*.907,y+2.17,5.75),.048,blue,4)
            rod((s*.16,y+2.36,4.995),(s*.69,y+2.297,5.3),.021,black,4)
            rod((s*1.05,y+2.14,5.58),(s*1.375,y+2.194,5.56),.034,tar)
            box(s*1.364,y+2.19,5.244,.211,.089,.36,black,.038)
            box(s*1.16,y+.787,4.773,.048,.216,.052,ash)
            box(s*.984,y-2.319,3.8,.23,.11,.185,'be3528')
            for j in range(3):
                box(s*1.128,y-.96,4.36+j*.176,.094,2.82,.154,blue)
                if j<2:
                    box(s*.55,y-1.031,4.355+j*.47,.99,2.35,.45,wood,.031,'dfbb84')
                    box(s*1.053,y-1.03,4.51+j*.47,.023,.402,.19,chalk)
                    for k in range(4):
                        box(s*1.07,y-1.03,4.533+j*.47+k*.038,.014,.29-k*.03,.017,ink)
                    for k in sides:
                        box(s*.55,y-1.031+k*1.184,4.39+j*.47,.97,.041,.068,'97744b')
                for k in sides:
                    box(0,y-.96+k*1.36,4.36+j*.176,2.17,.092,.154,blue)
            for j in (-2.307,-.967,.363):
                box(s*1.181,y+j,4.18,.071,.087,.741,slate)
            rod((-.795,y+s*1.24,3.66),(.795,y+s*1.24,3.66),.136,black,9)
            for j in (-1.87,-.29):
                box(s*.528,y+j,5.272,1.06,.085,.044,tar)
                rod((s*1.064,y+j,5.28),(s*1.064,y+j,4.35),.045,black,4)
            box(s*.481,y+1.21,5.89,.26,.33,.06,black)
            post(s*.481,y+1.21,5.95,.116,.16,gold)
    for j in sides:
        a=y+j*1.24
        with moving('Lorry axle '+str(j),(0,a,3.66),'ty',8,12,3,radius=.46):
            for s in sides:
                rod((s*.797,a,3.66),(s*1.183,a,3.66),.46,tar,24)
                rod((s*1.183,a,3.66),(s*1.199,a,3.66),.292,slate,12)
                rod((s*1.199,a,3.66),(s*1.224,a,3.66),.213,black,12)
                rod((s*1.224,a,3.66),(s*1.265,a,3.66),.123,steel,8)
                rod((s*1.224,a+.137,3.66),(s*1.241,a+.137,3.66),.044,chalk,6)


def guide():
    # Face the driver from just outside the starboard lane line.
    navy='273848'
    vest='f86624'
    def p(x,y,z):
        return 2.29+x,18.76+y,3.2+z
    for s in sides:
        box(*p(s*.21,-.07,0),.165,.32,.13,black,.041)
        rod(p(s*.21,0,.11),p(s*.16,-.051,.49),.093,navy,7,1.18)
        rod(p(s*.16,-.051,.49),p(s*.115,0,.93),.107,navy,7,1.23)
    post(*p(0,0,.836),.201,.18,navy)
    post(*p(0,0,.974),.202,.463,vest,10,1.27)
    for z in (1.07,1.245):
        post(*p(0,0,z),.232+(z-1.07)*.12,.047,chalk,10)
    oval(*p(0,-.036,1.564),.132,.147,.19,'c18a66',9)
    post(*p(0,-.06,1.653),.18,.037,gold,10)
    oval(*p(0,-.04,1.689),.159,.16,.128,gold,9)
    rod(p(.196,0,1.351),p(.329,.038,1.026),.097,navy)
    rod(p(.329,.038,1.026),p(.219,-.16,.895),.083,navy)
    oval(*p(.222,-.181,.859),.072,.071,.11,white,7)
    with moving('Guide the driver',p(-.206,0,1.351),'x',-68,3):
        rod(p(-.206,0,1.351),p(-.357,-.293,1.219),.094,navy)
        rod(p(-.357,-.293,1.219),p(-.41,-.61,1.37),.083,navy)
        rod(p(-.391,-.499,1.314),p(-.407,-.578,1.354),.091,gold)
        oval(*p(-.421,-.654,1.403),.073,.113,.069,white,7)


begin('frosch',98)
for build in (shell,bridge_deck,skyline,transport,guide):
    build()
    print(build.__name__,sum(len(f)-2 for f in base.f),sum(len(f)-2 for part in parts for f in part[-2]))
bake(base,1.96)
finish((.72,16.6,4.09),smooth)
