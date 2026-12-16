"""Clemenceau R98. Impression of the late 1980s, with fictional deck traffic."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import bake, soft_patch

D=16
sea='455360'
chalk='ede8d7'
blue='215496'
scarlet='dc4938'
lemon='ffbc35'
fog='adbbc1'

def shell():
    prev=None
    for y,b,w in [(-128,8,11),(-122,10,12),(-112,12,13.5),(-100,13.5,15),
                  (-85,14.9,16),(-70,15.6,16),(-55,15.95,16),(-40,16,16),
                  (-25,16,16),(-10,16,16),(5,16,16),(20,16,16),(35,16,16),
                  (50,15.8,16),(65,15.1,16),(80,13.6,16),(94,11,15),
                  (105,8.5,13.4),(115,5.6,10.8),(123,3,7),(129,1,3),(132.5,.08,.16)]:
        aft=max(0,-y/128)**11
        bow=max(0,y/132.5)**6
        a=y-9*bow+6*aft
        d=8.6-3*bow-4*aft
        h=8.7+6.2*bow
        q=[(w,y,h),(w,y,h-.28),(b,a,.82),(.997*b,a,.42),(.99*b,a,-.65),
           (.95*b,a,-.6*d),(.86*b,a+aft,-.82*d),(.69*b,a+2*aft,-.95*d),
           (.36*b,a+3*aft,-d)]
        q+= [(-x,t,z) for x,t,z in q[::-1]]
        if prev:
            c=[fog,steel,shade,black,'994e40',red,'79403b','733934']
            join(prev,q,[deck]+c+['663432']+c[::-1])
            for s in sides:
                def mark(u,v,l,k,color):
                    p=[]
                    for i,j in [(u,v),(u,v+k),(u+l,v+k),(u+l,v)]:
                        x,t,z=V(prev[1]).lerp(V(q[1]),i).lerp(V(prev[2]).lerp(V(q[2]),i),j)
                        p.append((s*(x+.09),t,z))
                    add(p[::s],color)
                if y<129:
                    for i in range(5):
                        u=.07+i*.195
                        mark(u,.08,.046,.063,deck)
                        mark(u,.143,.016,random.uniform(.08,.45),random.choice(['868886','7e8c94','798b92']))
                    for i in range(5):
                        mark(random.uniform(.01,.86),random.uniform(.81,.95),.09,.025,'74848b')
                if y==123:mark(.34,.18,.23,.18,ink)
        else:add(q[::-1],steel)
        prev=q
    add(q,steel)
    # Recessed boat galleries beneath the overhang.
    box(0,-4,8.6,29,187,6.56,shade,.72)
    for s in sides:
        for y in range(-88,90,13):
            if s==1 and abs(y+32)<15:continue
            box(s*15.1,y,8.64,1.8,12.97,6.57,ash)
            box(s*16,y,9.08,.14,9.45,4.2,deck)
            for j in range(6):
                box(s*16.09,y,9.22+j*.66,.1,9.14,.53,steel)
            if abs(y)<67:
                box(s*17.2,y,8.39,3,12.84,.37,steel,0,deck)
                rail((s*18.62,y-6.3,8.76),(s*18.62,y+6.3,8.76))
        for y in [-119,-113,-107,-101,94,100,106,112,118]:
            for x in [4,9]:
                post(s*x,y,8.6,.41,6.6,ash,6)
                rod((s*x,y,10),(s*(x+5),y,15.2),.24,steel,4)
    for s,y,x in [(-1,-9,27),(-1,22,31),(1,4,24),(1,23,24),(-1,-56,21),(1,-68,21)]:
        box(s*x,y,11.58,8,15.5,.48,steel,1,deck)
        rail((s*(x+3.88),y-6.69,12.06),(s*(x+3.88),y+6.69,12.06))
        for t in (y-5,y,y+5):
            rod((s*15,t,6.22),(s*(x+3.36),t,11.7),.32,ash,5)
            box(s*(x+1.9),t,12.06,2.33,4.2,1.1,fog,.44)
            box(s*(x+3.09),t,12.28,.12,3.05,.47,shade)
    for y in (-41.4,-22.6):
        box(18,y,8.35,7,.8,6.85,ash)
        for x in (17,20):
            box(x,y,8.35,.45,1,6.85,deck)
            rod((15,y,5.7),(x,y,8.52),.24,steel,5)
    box(14.6,-32,8.65,.32,18,6.54,ink)
    for y in range(-39,-23,3):
        box(14.8,y,14,.1,1.8,.27,chalk)

def deckskin():
    # Station, port and starboard limits of the flight deck.
    outline=[(-132.5,-6,12),(-126,-10,18),(-99,-14,19),(-88,-20,24),
             (-60,-23,24),(-48,-25,29),(-41,-26,29),(-41,-26,16),
             (-23,-29,16),(-23,-29,29),(-14,-30,29),(-8,-31,26),
             (28,-35,26),(43,-35,22),(65,-32,20),(82,-20,18),
             (112,-16,16),(128,-14,14),(132.5,-10,10)]
    for (a,l,r),(b,m,n) in zip(outline,outline[1:]):
        if a==b:continue
        loft([[(l,a,z),(r,a,z),(n,b,z),(m,b,z)] for z in (15.1,D)],steel,sea)
        for s,x,u in [(-1,l,m),(1,r,n)]:
            if s==1 and a==-41:continue
            def p(f,k,z):return (x+(u-x)*f+s*k,a+(b-a)*f,z)
            rod(p(0,0,15.2),p(1,0,15.2),.32,fog,4)
            rod(p(0,1.31,15.7),p(1,1.31,15.7),.095,pale,4)
            count=ceil((b-a)/4)
            for i in range(count):
                t=(i+.5)/count
                rod(p(t,0,15.23),p(t,1.31,15.7),.085,steel,4)
                stripe(*p(t,-.27,D+.023),*p(t,-1.14,D)[:2],.24,chalk)
                if -96<a<85 and (i%2==0):
                    rod((s*14.4,p(t,0,0)[1],9.1),p(t,-.9,15.28),.36,steel,4)
                    rod(p(t,-.9,15.28),p(t,-.9,15.65),.36,ash,4)
            if abs(x)>22:
                for i in range(int((b-a)/4)):
                    t=(i+.5)/int((b-a)/4)
                    rod(p(t-.98/(b-a),.39,14.99),p(t+.98/(b-a),.39,14.99),.49,pale,6)
    stripe(-10,132.16,D+.031,10,132.16,.64,chalk)
    for y in range(18,42,4):
        stripe(-32,y,D+.042,-27,y+3,.67,chalk)
    def lane(y):return -9-.14*y
    for s in sides:
        for j in (0,1):
            v=s*(9+.67*j)
            stripe(lane(-123)+v,-123,D+.032,lane(64)+v,64,.32,chalk if not j else scarlet)
        stripe(4+s*7.5,38,D+.035,4+s*7.5,129,.29,chalk)
        stripe(4+s*.66,45,D+.026,4+s*.66,128,.41,black)
        for y in range(-112,-75,4):
            stripe(lane(y)+s*6,y,D+.039,lane(y)+s*9,y+.42*s,1.28,chalk)
    for y in range(-128,61,6):
        stripe(lane(y),y,D+.041,lane(y+3),y+3,.49,lemon)
    for y in range(42,126,6):stripe(4,y,D+.039,4,y+3,.42,lemon)
    for i in range(150):
        y=random.uniform(-113,37)
        v=random.choice(sides)*random.uniform(.85,3.4)
        t=y+random.uniform(1.2,8)
        stripe(lane(y)+v,y,D+.018,lane(t)+v,t,random.uniform(.06,.27),random.choice(['343e48','3c4753','555e67']))
    for i in range(-40,-23,2):
        stripe(14.25,i,D+.03,15.88,i+.7,.5,lemon)
    for y in (-42,-22):
        for i in range(16,28,2):stripe(i,y-.73,D+.03,i+.74,y+.73,.5,lemon)
    # Large deck code on the port bow.
    for x,k in [(-12,9),(-7,8)]:
        for t in (110,114,118):stripe(x-1.9,t,D+.04,x+1.9,t,.87,chalk)
        for s in sides:
            stripe(x+s*1.47,114 if s<0 and k==9 else 110,D+.04,x+s*1.47,118,.86,chalk)

def island():
    x=20
    box(x,9,D,8,42,6,ash,1,deck)
    box(x,9,22,9,42,.4,pale,1,deck)
    for y,l,h in [(-6,10,28),(23,14,30)]:
        box(x,y,22.4,7,l-2,h-24.4,ash,.83)
        for z in (h-4.5,h-2):
            box(x,y,z,9,l,1.41,ink,1,dy=.2,t=1.06)
            box(x,y+.2,z+1.41,10,l+1,.59,pale,1,deck)
            for s in sides:
                for j in range(7):
                    a=y+(j-3)*(l-2)/6
                    rod((x+s*4.5,a,z),(x+s*4.81,a+.2,z+1.42),.098,fog,4)
                    rod((x+j-3,y+s*l/2,z),(x+j-3,y+.22+s*l*.53,z+1.42),.092,fog,4)
        for s in sides:
            rail((x+s*4.88,y-l/2+1,h),(x+s*4.88,y+l/2-1,h))
    for s in sides:
        rail((x+s*4.44,-10,22.4),(x+s*4.44,28,22.4))
        for y in range(-9,29,2):
            box(x+s*4,y,20,.18,1.03,.79,glass)
        for y in [-8,1,15,24]:
            box(x+s*4,y,16,.24,1.2,2.35,steel)
            box(x+s*4.14,y,17.21,.07,.59,.59,ink)
        for i,k in enumerate(('9','8')):
            for j,bits in enumerate(['111','101','111','001' if k=='9' else '101','111']):
                for n,bit in enumerate(bits):
                    if bit=='1':
                        box(x+s*4.06,8+s*(i*4+n-3)*.57,19.2-j*.65,.09,.57,.65,chalk)
    box(x,5,22.4,7.4,11,9.7,fog,1.4,dy=-2,t=.78)
    box(x,3,32.1,6,8.8,2.25,black,1.12,ink,dy=-.52,t=.9)
    for s in sides:
        for i in range(5):
            box(x+s*3.64,5,23+i*.39,.16,7,.21,shade)
        for y in [11,16]:rod((x+3*s,y,22.4),(x,13,39),.24,steel,5)
    post(x,13,22,.78,21,fog,8,.48)
    post(x,13,43,.26,5,deck,6,.58)
    for z,w in [(33,8),(37,6),(41,4),(44,2)]:
        box(x,13,z,w*2,1.4,.31,steel,0,deck)
        for s in sides:
            rod((x,13,z-2.5),(x+s*w,13,z),.13,ash,4)
            rod((x,13,z+3),(x+s*w,13,z),.062,deck,3)
            post(x+s*w,13,z,.1,1.34,pale,4)
    for i,c in enumerate([blue,chalk,scarlet]):
        a,b=[.24*sin(k*1.2) for k in (i,i+1)]
        for s in sides:add([(x+a,13-i*1.22,47-.2*i),(x+a,13-i*1.22,44.8-.2*i),(x+b,11.78-i*1.22,44.6-.2*i),(x+b,11.78-i*1.22,46.8-.2*i)][::s],c)

def aircraft(x,y,angle=0):
    start=len(base.v)
    coat='617688'
    prev=None
    for t,r,h in [(-6,.45,1.76),(-4,.66,1.71),(-1,.91,1.64),(2,.92,1.65),(4,.61,1.68),(6,.33,1.61),(6.84,.034,1.51)]:
        q=[(r*cos(i*pi/5),t,h-r*sin(i*pi/5)) for i in range(10)]
        if prev:join(prev,q,([shade]+[fog]*4+[shade]+[coat]*4) if t<6 else black)
        else:add(q[::-1],ink)
        prev=q
    add(q,ink)
    box(0,2.5,2,1.37,3.39,.97,glass,.52,dy=-.29,t=.55)
    box(0,2.2,2.1,1.36,.11,.91,steel,dy=-.29,t=.59)
    box(0,-4.34,1.98,.27,3.32,2.46,coat,dy=-1.29,t=.4)
    box(0,-5.63,4.44,.16,1.36,.17,scarlet)
    for s in sides:
        for a,b,c in [(5,1.8,0),(2.38,3.4,-4.88)]:
            f=.46 if c else 1
            pts=[(.09,c-2.18*f),(a,c-3.26*f),(a,c-2.08*f),(.09,c+1.81*f)]
            loft([[(s*u,t,z) for u,t in pts][::s] for z in (b-.15,b)],coat)
        for j,c in enumerate([scarlet,chalk,blue]):
            r=.51-.15*j
            add([(s*3.63+r*cos(i*pi/6),-1.93+r*sin(i*pi/6),1.82+.013*j) for i in range(12)],c)
        rod((s*.79,-.7,.96),(s*1.36,-.7,.32),.099,ash,5)
        rod((s*1.24,-.7,.32),(s*1.5,-.7,.32),.32,black,8)
    post(0,3.79,.27,.11,.99,ash,5)
    rod((-.13,3.79,.27),(.13,3.79,.27),.27,black,8)
    for i in range(start,len(base.v)):
        u,t,z=base.v[i]
        base.v[i]=(x+u*cos(angle)-t*sin(angle),y+t*cos(angle)+u*sin(angle),D+z)

def traffic():
    for y in (-78,-62):
        aircraft(16,y,.52)
    for y in (-47,-32,-17,-2,13):
        aircraft(-23.8-.14*y,y,.14)
    with moving('Ascenseur tribord',(24,-32,D),'tz',-6.55,12):
        box(24,-32,D-.75,15.93,17.9,.75,shade,0,'5c6973')
        soft_patch(base,24,-32,D+.018,4.7,6.7,'26333f','5c6973')
        for s in sides:
            for j in range(-7,8,2):
                stripe(24+s*7.52,-32+j,D+.04,24+s*7.52,-31+j,.27,chalk)
                stripe(24+j,-32+s*8.42,D+.04,25+j,-32+s*8.42,.27,chalk)
            rod((16,-32+s*7.86,D-1),(31,-32+s*7.86,D-1),.34,steel,4)
        aircraft(24,-32)
    with moving('Tracteur',(12,-41,D),'ty',17,12,2):
        # Low cab, sill, two-step bumper and a recessed radiator.
        ochre='d3a636'
        box(12,-41,D+.59,2.16,4.62,.59,ochre,.24)
        box(12,-41,D+.29,1.78,1.54,.32,ink,.09)
        box(12,-40.57,D+1.18,1.92,1.96,.99,glass,.17)
        box(12,-40.57,D+2.17,2.12,2.13,.11,ochre,.12)
        post(12,-40.57,D+2.28,.17,.08,ink)
        post(12,-40.57,D+2.36,.12,.17,orange)
        for s in sides:
            box(12,-41+s*2.29,D+.47,2.04,.17,.22,ink,.06)
            box(12,-41+s*2.32,D+.73,.85,.06,.36,shade)
            for k in range(3):
                box(12,-41+s*2.36,D+.77+k*.11,.71,.04,.04,black)
            box(12+s*.972,-40.57,D+1.18,.05,.075,1,ochre)
            box(12+s*.985,-40.57,D+1.31,.046,.29,.055,ash)
            box(12+s*.91,-41,D+.41,.22,1.14,.09,steel)
            for j in sides:
                box(12+s*.91,-40.57+j*.93,D+1.18,.14,.14,1,ochre)
                box(12+s*.74,-41+j*2.31,D+.84,.35,.08,.19,chalk if j>0 else scarlet)
    for j in sides:
        y,z=-41+j*1.39,D+.48
        with moving(f'Essieu {j}',(12,y,z),'ty',17,12,2,radius=.48):
            rod((10.81,y,z),(13.19,y,z),.1,ink,8)
            for s in sides:
                x=12+s*1.255
                rod((x-.15,y,z),(x+.15,y,z),.48,black,20)
                rod((x,y,z),(x+s*.17,y,z),.29,lemon,8)
                rod((x,y+.16,z),(x+s*.19,y+.16,z),.07,deck,6)

begin('clemenceau',265)
shell()
deckskin()
island()
traffic()
bake(base)
finish((21,-32,18))
