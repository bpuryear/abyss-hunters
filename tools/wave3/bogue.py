"""USS Bogue, approximate Atlantic appearance in 1943. Metres, bow +Y."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *

begin('bogue',151)
navy='526a80'
blue='6b8090'
dark='354858'
rim='93a2ab'
stain='475d70'
chalk='dcd9c7'
D=13
def hull():
    prev=None
    for y,w,b,h in [
        (-75.5,1.6,.79,6.6),(-74.5,4.2,2,6.6),(-72,6.34,3.4,6.6),
        (-68,7.75,5.42,6.6),(-62,8.96,7.2,6.6),(-54,9.84,9,6.6),
        (-44,10.46,10.12,6.6),(-32,10.6,10.6,6.6),(-20,10.6,10.6,6.6),
        (-8,10.6,10.6,6.6),(4,10.6,10.6,6.6),(16,10.6,10.6,6.6),
        (28,10.6,10.54,6.6),(39,10.53,10.12,6.6),(48,10,9.14,6.6),
        (54,9.32,7.95,6.88),(60,8,6.32,7.36),(66,6.03,4.05,8.14),
        (71,3.61,1.96,8.96),(74,1.51,.65,9.54),(75.5,.08,.05,9.85)]:
        rake=5.4*max(0,y/75.5)**6
        aft=max(0,-y/75.5)**9
        d=7.9-2.3*rake/5.4-3*aft
        a=y-rake+6*aft
        side=[(w,y,h),(w,y,h-.19),(b,a,.64),(.996*b,a,.19),
              (.985*b,a,-.61),(.955*b,a+aft,-d*.68),(.83*b,a+2*aft,-d*.88),
              (.62*b,a+3*aft,-d*.975),(.34*b,a+4*aft,-d)]
        frame=side+[(-x,l,z) for x,l,z in side[::-1]]
        if prev:
            colors=[blue,navy,stain,black,'984e44',red,'763a39','6a3333']
            join(prev,frame,[dark]+colors+['603234']+colors[::-1])
            for s in sides:
                def paint(u,v,l,k,c,e=.068):
                    pts=[]
                    for i,j in [(u,v),(u,v+k),(u+l,v+k),(u+l,v)]:
                        x,t,z=V(prev[1]).lerp(V(frame[1]),i).lerp(V(prev[2]).lerp(V(frame[2]),i),j)
                        pts.append((s*(x+e),t,z))
                    add(pts[::s],c)
                if -72<y<=71:
                    for i in range(4):
                        u=.14+.225*i
                        paint(u,.058,.043,.061,dark)
                        paint(u+.005,.119,.016,random.uniform(.1,.48),random.choice(['656c72','566d7d','726e69']))
                    for i in range(9):
                        paint(random.uniform(.03,.87),random.uniform(.78,.96),.035,.018,'627886')
                if y==71:
                    paint(.16,.16,.38,.17,dark,.22)
                    paint(.22,.19,.26,.11,ink,.28)
                    paint(.27,.33,.048,.4,'726863',.22)
                if y<=-54 or y>=54:
                    x,t,z=prev[0]
                    rail((s*x,t,z),(s*w,y,h))
        else:add(frame[::-1],navy)
        prev=frame
    add(frame,navy)
    for s in sides:
        for y,x,h in [(63,3.48,7.79),(68,2.52,8.51),(-69,4.36,6.6),(-72,2.58,6.6)]:
            box(s*x,y,h,1.22,1.89,.19,blue)
            for t in (-.5,.5):
                post(s*x,y+t,h+.19,.27,.79,black)
                post(s*x,y+t,h+.98,.34,.12,steel)
        post(s*1.55,61,7.38,.83,.51,steel,10)
        post(s*1.55,61,7.89,.57,.77,black,10)
        post(s*1.55,61,8.66,.74,.15,blue,10)
        rod((s*1.55,61,7.97),(s*2.28,69,8.85),.13,black)
        box(s*5.44,-56,6.6,4.6,6,3.38,navy,.33,dark)

def galleries():
    # Open hangar with narrow exterior walks and recessed roller doors.
    box(0,0,6.47,19,102,.2,blue,.7,dark)
    for y in [-50.6,50.6]:
        box(0,y,6.67,18.9,.8,5.71,navy,.26)
        box(0,y*1.009,6.67,9,.17,4.92,ink)
        for j in range(12):
            box(0,y*1.011,6.71+.398*j,8.63,.19,.33,shade)
    for s in sides:
        for y in range(-45,46,10):
            box(s*9.15,y,6.64,.66,10,5.83,dark)
            box(s*9.54,y,6.66,.24,2.93,5.77,navy)
            box(s*9.66,y,6.94,.11,1.26,2.15,blue)
            box(s*9.73,y,8.24,.07,.61,.45,ink)
            for j in range(7):
                box(s*9.51,y+5,7.26+j*.51,.17,6.44,.45,shade)
            box(s*9.76,y+5,10.82,.39,7.18,.62,blue)
            box(s*9.91,y,6.66,.27,10,.59,navy)
            for a in [-1.63,1.63]:
                rod((s*9.76,y+a,7.14),(s*12,y+a,12.41),.205,blue,4)
        for y in (-61,-56,55,60,65):
            x=4.97 if y==65 else 6.94
            post(s*x,y,6.57,.28,5.88,blue,6)
            rod((s*x,y,9.02),(s*11.64,y,12.34),.21,navy,4)
            rod((s*x,y,8.75),(s*x,y-4.99,12.4),.165,blue,4)
        for x in (4.95,9.42):
            box(s*x,0,11.71,.34,133,.61,dark)
            box(s*x,0,11.64,.58,133,.11,blue)
        for y in (-62,-38,-19,0,19,38,61):
            l=12 if abs(y)>40 else 17
            box(s*12.69,y,10.86,1.55,l,.25,navy,0,dark)
            box(s*13.38,y,11.11,.16,l,1.07,blue)
            box(s*13.38,y,12.18,.19,l,.082,rim)
            for j in range(5):
                t=y+l*(j-2)*.208
                rod((s*11.97,t,12.47),(s*13.39,t,10.88),.108,stain,4)
                box(s*13.49,t,11.32,.09,1.68,.34,dark)
            if abs(y) in (38,19):
                for j in (-4,0,4):
                    t=y+j
                    box(s*13.62,t,10.73,.54,3.52,1.24,steel,.21)
                    box(s*13.91,t,10.92,.06,2.88,.86,stain)
                    for a in (-1,1):box(s*13.98,t+a,10.72,.1,.15,1.26,black)
        for y in (-52,47):
            box(s*12.11,y,9.89,5.72,7.42,.39,navy,.98,dark)
            for a in (-2.41,2.41):
                rod((s*9.41,y+a,5.54),(s*14.56,y+a,10.04),.23,blue,4)
            rail((s*14.91,y-2.71,10.28),(s*14.91,y+2.71,10.28))
    for y in [-66,-62,-58,-54,54,58,62,66]:
        box(0,y,11.94,23.84,.36,.44,blue)

def flight():
    # Two independent lifts with bearing shoes against the shaft guides.
    for a,b in [(-68,-38),(-26,28),(40,68)]:
        box(0,(a+b)/2,D-.69,24.4,b-a,.69,blue,0,stain)
    for y in (-32,34):
        for s in sides:
            box(9.15*s,y,D-.69,6.1,12,.69,blue,0,stain)
            box(6.21*s,y,6.67,.22,12,5.74,dark)
            for j in (-4,4):box(6.07*s,y+j,6.67,.25,.63,5.79,steel)
            box(0,y+s*6.09,6.67,12.21,.18,5.75,dark)
        with moving(('Forward' if y>0 else 'Aft')+' aircraft lift',(0,y,D),'tz',-5.64,12,4 if y>0 else 0):
            # Aft platform carries the parked aircraft. Paint the wheel and
            # fuselage shade on the moving surface so it rides the elevator.
            if y>0:
                box(0,y,D-.64,11.82,11.84,.64,shade,0,'596c77')
            else:
                floor=ring(0,y,D-.64,11.82,11.84)
                add(floor[::-1],shade)
                join(floor,ring(0,y,D,11.82,11.84),shade)
                xs=[-5.91,-3.4,-2.1,-1.45,-.99,-.5,0,.5,.99,1.45,2.1,3.4,5.91]
                ys=[-5.92,-4,-3.38,-2.9,-1.6,0,.81,1.44,2.15,3.5,4.5,5.92]
                for a,b in zip(xs,xs[1:]):
                    for c,d in zip(ys,ys[1:]):
                        corners=[(a,c),(b,c),(b,d),(a,d)]
                        add([(u,y+v,D) for u,v in corners],'596c77')
                        for j,(u,v) in enumerate(corners):
                            body=.35*exp(-(u/2.23)**2-(v/3.34)**2)
                            tyres=.55*exp(-((abs(u)-.99)/.48)**2-((v-1.44)/.63)**2)
                            tail=.54*exp(-(u/.45)**2-((v+3.38)/.54)**2)
                            for k in range(3):base.colors[4*(j-4)+k]*=1-body-tyres-tail
            for s in sides:
                for j in (-4,4):box(5.96*s,y+j,D-.64,.27,.53,.44,black)
                for j in range(-5,6):
                    stripe(s*5.59,y+j-.38,D+.017,s*5.59,y+j+.31,.14,chalk)
                    stripe(j-.38,y+s*5.59,D+.017,j+.31,y+s*5.59,.14,chalk)
            for j in (-4,0,4):stripe(0,y+j-1,D+.02,0,y+j+1,.26,chalk)
            if y<0:airframe(0,y,True)
    for i in range(-136,136):
        y=i*.5
        for a,b in ([(-12.13,-6.1),(6.1,12.13)] if -38<=y<-26 or 28<=y<40 else [(-12.13,12.13)]):
            stripe(a,y+.25,D+.007,b,y+.25,.465,random.choice(['53687b','536575','506577','506374','56697b']))
            for j in range(2):
                x=random.uniform(a,b-1.5)
                stripe(x,y+.22,D+.012,x+1.35,y+.22,.07,'657685')
    for s in sides:
        stripe(s*10.59,-67.86,D+.02,s*10.59,67.86,.28,chalk)
        for y in range(-67,68,2):
            stripe(s*11.44,y,D+.024,s*12.16,y,.13,white)
        for y in range(-64,65,4):
            stripe(s*7.64,y-.67,D+.02,s*7.64,y+.67,.19,chalk)
        for y in range(-56,-39,3):
            stripe(s*.01,y,D+.038,s*10.92,y,.098,black)
    for y in range(-56,57,4):
        if -38<=y<=-26 or 28<=y<=40:continue
        stripe(0,y-1,D+.02,0,y+1,.29,chalk)
    for s in sides:
        for a,b,c,d in [(-2,0,-2,3),(2,-3,2,3),(-2,3,2,3),(-2,0,2,0),(-2,-3,2,-3)]:
            stripe(a*s,(62+b)*s,D+.028,c*s,(62+d)*s,.67,chalk)

def island():
    x=12.93
    box(x,16,12.29,4.73,18,.74,blue,.74,dark)
    box(x,16,13.03,3.74,14,3.37,blue,.61)
    box(x,17.58,16.4,5.32,13.58,.28,rim,.93,dark)
    box(x,17.73,16.68,3.59,9.47,1.24,blue,.61)
    box(x,17.73,17.92,3.59,9.47,1.24,ink,.61,dy=.28,t=1.08)
    box(x,18.01,19.16,4.47,10.81,.31,rim,.84,dark)
    for s in sides:
        rail((x+s*2.57,11.96,16.68),(x+s*2.57,23.23,16.68))
        for j in range(8):
            y=14.19+j
            rod((x+s*1.81,y,17.9),(x+s*1.97,y+.32,19.17),.076,steel,4)
            box(x+s*1.88,y,14.67,.13,.61,.73,ink)
        for y in [10,14,18,22]:
            rod((10,y,7.21),(15.08,y,12.54),.31,blue,4)
        rail((x+s*2.11,13.54,19.47),(x+s*2.11,22.48,19.47))
        rod((x+s*1.73,13,19.4),(x,15,27.43),.19,blue,6,.63)
    for j in range(-2,3):
        rod((x+j*.55,22.48,17.9),(x+j*.59,23.14,19.17),.067,steel,4)
    post(x,15,19.47,.41,10.84,blue,8,.54)
    post(x,15,30.31,.13,3.16,black,6)
    for z,w in [(24,4.37),(27,3.21),(30,2.22)]:
        box(x,15,z,2*w,.68,.18,dark)
        for s in sides:
            rod((x,15,z-1.63),(x+w*s,15,z),.083,steel,4)
            rod((x,15,z+2.36),(x+w*s,15,z),.04,black,3)
            rod((x+w*s,15,z),(x+s*1.71,13+.55*(z-24),19.47),.03,black,3)
    box(x,20.39,19.47,2.7,3.58,1.13,blue,.39,dark)
    for j in (-1,0,1):post(x+.74*j,20.78,20.6,.22,1.05,steel)

def airframe(x,y,fold):
    coat='384f65'
    def p(a,b,c):return (x+a,y+b,D+c)
    prev=None
    for t,w,z,h in [(-4,.13,.97,.19),(-2,.42,1.34,.54),(.11,.73,1.89,.79),(1.51,.79,2.06,.82),(2.96,.77,2.31,.77),(3.23,.65,2.36,.65)]:
        frame=[p(w*cos(j*pi/5),t,z-h*sin(j*pi/5)) for j in range(10)]
        if prev:join(prev,frame,[blue]+[pale]*4+[blue]+[coat]*4)
        else:add(frame[::-1],coat)
        prev=frame
    add(frame,black)
    box(*p(0,-3.38,1),.19,1.59,1.71,coat,dy=-.38,t=.54)
    box(*p(0,-3.29,1.11),3.75,1.25,.14,blue,.38)
    box(*p(0,.26,2.48),1.12,2.22,.84,glass,.36,dy=-.15,t=.55)
    for t in [-.54,.35,1.06]:
        box(*p(0,t,2.57),1.04,.07,.79,steel,dy=-.16,t=.61)
    for s in sides:
        box(*p(s*.99,1.21,1.62),1.91,2.57,.19,coat,dy=.04)
        if fold:
            loft([[p(s*u,t,z) for t,z in [(2.41,1.66),(.08,3.58),(-2.89,2.59),(-3.12,1.37)]][::s] for u in [1.81,1.96]],blue)
        else:
            loft([[p(s*u,t,z+.087*u+.16*t) for u,t in [(1.67,-.08),(5.41,.38),(5.79,.77),(5.79,1.58),(5.45,1.91),(1.67,2.43)]][::s] for z in (1.39,1.55)],coat)
        rod(p(.43*s,1.54,1.47),p(.98*s,1.44,.38),.087,steel,5)
        rod(p(.83*s,1.44,.37),p(1.12*s,1.44,.37),.37,black,12)
        rod(p(1.12*s,1.44,.37),p(1.15*s,1.44,.37),.17,steel,6)
        for j in sides:box(*p(.99*s,1.44+.38*j,0),.41,.19,.16,gold)
        def insignia(a,b):
            return p(1.97*s,-1.39+a,2.22+b) if fold else p(s*(4.15+a),1.12+b,1.58+.087*(4.15+a)+.16*(1.12+b))
        add([insignia(.62*cos(i*pi/8),.62*sin(i*pi/8)) for i in range(16)][::s],'20364e')
        def star(i):
            a=i*pi/5
            r=.58 if i%2==0 else .24
            return V(insignia(r*sin(a),r*cos(a)))+V((s*.016,0,0) if fold else (0,0,.016))
        add([star(i) for i in range(10)][::-s],white)
    post(x,y-3.38,D+.17,.072,.86,rim,5)
    rod(p(-.112,-3.38,.18),p(.112,-3.38,.18),.18,black,8)
    rod(p(0,3.16,2.36),p(0,3.66,2.36),.22,steel,8,.44)
    def blades():
        for j in range(3):
            a=j*tau/3+.48
            def tip(r):return p(r*sin(a),3.49,2.36+r*cos(a))
            rod(tip(.11),tip(1.35),.114,black,5,.71)
            rod(tip(1.35),tip(1.51),.085,gold,5)
    if fold:blades()
    else:
        with moving('Propeller',p(0,3.49,2.36),'y',360,2):blades()

def fittings():
    # Paired boat stations on the outboard platforms.
    for s in sides:
        for y in (-52,47):
            x=s*13.65
            for t in (y-1.85,y+1.85):
                post(x,t,10.28,.096,.73,steel,5)
                rod((s*13.31,t,10.92),(s*14.05,t,10.92),.105,black,4)
            loft([ring(x,y,10.97,.76,4.33,.31),ring(x,y,11.74,1.92,5.52,.83)],blue)
            box(x,y,11.74,1.98,5.61,.12,rim,.84)
            box(x,y,11.86,1.79,5.46,.15,'857e6a',.78,t=.88)
            for t in (y-1.85,y+1.85):
                box(x,t,12.01,1.6,.16,.05,dark)
        for a,b in [(-33,-19),(25,36)]:
            rail((s*10.45,a,6.6),(s*10.45,b,6.6))
        for y in (-13,7):
            x=s*11.54
            box(x,y,8.09,3.84,4.54,.34,navy,.41,dark)
            for t in (-1.5,1.5):
                rod((s*10.5,y+t,5.27),(s*13.24,y+t,8.24),.157,blue,4)
            for j in range(6):
                rod((s*10.61,y-1.51+.61*j,8.79),(s*13.21,y-1.51+.61*j,8.79),.29,steel,6)
            rail((s*13.35,y-1.84,8.43),(s*13.35,y+1.84,8.43))
    # Short outboard exhaust trunks below the flight deck.
    for y in (-6,-3):
        rod((9.34,y,7.57),(13.32,y,9.23),.95,stain,10)
        rod((13.22,y,9.18),(14.79,y,10.62),.93,black,10)
        rod((14.79,y,10.62),(14.84,y,10.67),.76,'101b25',10)
hull()
fittings()
galleries()
island()
flight()
for y in (14,24,45):
    airframe(-7.11,y,True)
airframe(0,-11,False)
finish((0,-31,13.4))
