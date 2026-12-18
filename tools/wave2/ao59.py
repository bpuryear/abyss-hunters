"""AO-59 Mississinewa, 1944. www.navsource.net/archives/09/19/19059.htm
NH 97279 (091905913.jpg, 25 May) starboard bow, NH 97280 (091905902.jpg)
port quarter. Separate interpretations of 32/3AO, including the dark patch
beneath the 59 and the sweeping pale stern. Both views are foreshortened.
Undated battery list there includes four twin 20s. Exact May fit, locations,
reeving, loaded trim and underwater lines inferred. Running rigging stowed.
"""
from slip import *
from cvbofors import ready, shield
from cvskin import paint

D,M,L='202831','617683','acb9bc'
cap='c5cdca'
wire='343b40'
floor='414f5d'
pin=(0,-83,11.8)

def masks(s):
    # Actual longitudinal stations in metres. Clip in y,z plane.
    def patch(c,*pts):
        return c,[(50+y/1.69,z) for y,z in pts]
    def bar(a,b,d):
        return patch(D,(a,-1),(a+d,11),(b+d,11),(b,-1))
    if s==1:
        return [patch(L,(69,2.6),(66,11),(87,11),(87,2.6)),
                patch(D,(-51,-1),(-51,11),(-6,11),(-8,-1)),
                bar(-73,-68,2),bar(-64,-59,2),bar(-56,-53,2),
                bar(17,19,-3),bar(27,30,-4),bar(38,42,-4),
                bar(49,56,-5),bar(65,73,-5)]
    return [patch(L,(19,2.5),(-77,2.5),(-82,11),(22,11)),
            patch(L,(86,2.5),(41,2.5),(47,11),(86,11)),
            patch(D,(-72,-1),(-77,2.5),(-58,2.6),(-53,3),(-49,4),(-44,5.8),(-41,11),(-39,-1)),
            patch(D,(-43,-1),(-44,11),(-25,11),(-29,-1)),
            bar(-27,-21,7),bar(-18,-14,7),bar(13,22,7),bar(29,33,6),
            bar(36,40,6),bar(59,67,6),bar(69,72,6),bar(75,77,6),
            patch(M,(85,4),(78,5),(73,6.4),(69,11),(85,11))]

def skin():
    # half breadth at deck and load line, draft, sheer
    frames=[(-84.5,.12,.06,1,5.94),(-84,3,.85,1.4,5.9),
            (-82,6,2,2,5.8),(-78,8.2,4,3.1,5.6),(-72,9.7,6,5.1,5.35),
            (-64,10.75,8.6,7.9,5.07),(-54,11.3,10.6,9.4,4.9),
            (-42,11.45,11.45,9.7,4.8),(-24,11.45,11.45,9.7,4.8),
            (0,11.45,11.45,9.7,4.8),(22,11.45,11.45,9.7,4.8),
            (36,11.42,11.3,9.7,4.86),(48,11.12,10.72,9.7,5.05),
            (52,10.8,10.2,9.7,5.18),(56,10.45,9.6,9.7,7.15),
            (64,9.1,7.9,9.7,7.44),(70,7.38,6.12,9.66,7.76),
            (75,5.35,4.25,9.55,8.11),(80,2.8,2.05,9.12,8.57),
            (84.5,.09,.06,7.3,9)]
    for s in sides:
        last=None
        for y,b,w,d,h in frames:
            r=max(0,y/84.5)**5
            shape=[(b,y,h),(w,y-2*r,.42),(w*.998,y-2.2*r,-.43),
                   (.965*w,y-2.3*r,-d*.48),(.9*w,y-2.7*r,-d*.81),
                   (.81*w,y-3.2*r,-d*.943),(.67*w,y-4*r,-d),(0,y-4*r,-d)]
            q=[V((s*x,u,z)) for x,u,z in shape]
            if last:
                for i,c in enumerate([M,'262d32','994a3f','894139','793834','683435','643230']):
                    a,b1,e,f=[last[i],last[i+1],q[i+1],q[i]][::s]
                    if i:
                        add([a,b1,e,f],c)
                    else:
                        for tri in [[a,b1,e],[e,f,a]]:
                            paint(tri,c,masks(s),84.5,10)
                a,b1=last[0],q[0]
                add([a,b1,(0,y,h),(0,a.y,a.z)][::s],floor)
                rail(a,b1)
                rod(a,b1,.095,M,5)
                # Streaks and scuppers on the sheer strake
                def surface(t,k,offset=.026):
                    a,b,c,d1=last[0],last[1],q[1],q[0]
                    p=a.lerp(d1,t).lerp(b.lerp(c,t),k)
                    p.x+=s*offset
                    return p
                if y<81:
                    for j in range(int((y-a.y)/3)):
                        t=random.uniform(.07,.88)
                        add([surface(t,.014),surface(t,.061),surface(t+.043,.061),surface(t+.043,.014)][::s],ink)
                        add([surface(t,.061),surface(t+.008,random.uniform(.09,.36)),surface(t+.02,.061)][::s],random.choice([rust,'576469',shade]))
                if y==70:
                    for j,glyph in enumerate(['111100111001111','111101111001111']):
                        for k,v in enumerate(glyph):
                            if v=='0':continue
                            t=.58+s*(j*4+k%3-3)*.031
                            z=.156+k//3*.031
                            for ds,dz,o,c in [(-.008*s,.008,.046,ink),(0,0,.082,white)]:
                                add([surface(t+ds+u,z+dz+l,o) for u,l in [(0,0),(0,.031),(.031,.031),(.031,0)]][::s],c)
                if y==80:
                    p=surface(.35,.34,.08)
                    rod(p-V((s*.3,.15,0)),p,.68,black,12)
                    rod(p+V((0,0,1.05)),p-V((0,0,.85)),.21,wire,6)
                    for u in sides:
                        rod(p-V((0,0,.85)),p+V((-s*u*.43,u*.8,-.46)),.23,wire,5,1.5)
            else:
                add((q+ [V((0,y,h))])[::-s],M)
            last=q
        add((q+[V((0,y,h))])[::s],M)
        x=s*4.15
        rod((x,-56,-5.6),(x,-73,-6.35),.39,red,12)
        rod((x,-73,-6.35),(x,-74.6,-6.35),.68,'997344',10,.34)
        for i in range(4):
            t=i*pi/2+.3
            def blade(r,a,k):
                return (x+r*cos(t+a),-73.34+k,-6.35+r*sin(t+a))
            outline=[(.38,-.32,.19),(2.12,-.16,.3),(2.61,.06,.12),(2.65,.28,-.16),(2.15,.45,-.29),(.4,.45,-.16)]
            loft([[blade(r,a,k+u) for r,a,k in outline] for u in [.07,-.07]],'af8851')
        rod((x,-71,-6.25),(x+s*2,-68,-2.4),.24,red,6)
        rod((s*10.45,-46,-7),(s*10.45,42,-7),.31,red,4)
    box(0,-77,-8.85,.62,5.65,7.1,red,.29,dy=1.4)

def tub(x,y,z,r,h,c):
    post(x,y,h,r*.62,z-h-.24,c,10,1.35)
    post(x,y,z-.29,r,.27,M,20)
    post(x,y,z-.04,r,.04,floor,20)
    def arc(radius,d):
        angle=atan2(y if x==0 else y*.047,x)
        return [(x+radius*cos(angle+i*pi/10),y+radius*sin(angle+i*pi/10),z+d) for i in range(-8,9)]
    sections=[arc(a,b) for a,b in [(r,0),(r,1.077),(r+.012,1.077),(r+.012,1.11),(r-shield,1.11),(r-shield,0)]]
    for a,b,k in zip(sections,sections[1:],[c,M,c,L,M]):
        for j in range(16):add([a[j],a[j+1],b[j+1],b[j]],k)
    for i in (0,-1):
        add([row[i] for row in sections][::1 if i==0 else -1],c)
    for u,v,w in arc(r,.01)[::4]:post(u,v,w,.055,1.03,M,4)

def rooms(y,z,w,l,h,c,over):
    box(0,y,z,w,l,h-.12,c,.52,floor)
    box(0,y,z+h-.24,over,l+.92,.24,L,.57,floor)
    for s in sides:
        for j in range(int(l/2)):
            u=y-l/2+1.18+j*2
            x=w*.5*s
            if j%4==1:
                box(x,u,z+.1,.16,.98,2,M)
                box(x+s*.09,u,z+.22,.04,.8,1.81,L)
                box(x+s*.12,u,z+1.4,.06,.41,.34,ink)
            else:
                rod((x,u,z+1.55),(x+.09*s,u,z+1.55),.29,M,8)
                rod((x+.08*s,u,z+1.55),(x+.12*s,u,z+1.55),.21,ink,8)
        rail((s*(over/2-.18),y-l/2,z+h),(s*(over/2-.18),y+l/2,z+h))
        for j in range(int(l/3)):
            post(s*(over/2-.22),y-l/2+.76+j*3,z,.09,h,L,5)

def cowl(x,y,z,h,r):
    post(x,y,z,r,h,L,10)
    post(x,y,z+h-.37,r*1.06,.14,M,10)
    def section(a,k):
        return [(x+k*r*cos(t),y+r*.95*(1-cos(a))-k*r*sin(t)*sin(a),
                 z+h+r*.95*sin(a)+k*r*sin(t)*cos(a)) for t in (i*pi/6 for i in range(12))]
    rings=[section(a*pi/8,k) for a,k in enumerate([1,1,1.04,1.14,1.34])]
    for a,b in zip(rings,rings[1:]):join(a,b,L)
    join(rings[-1],section(pi/2,1.17),cap)
    add(section(pi/2,1.17),ink)

def launch(x,y,z):
    for d in sides:
        u=y+d*2.92
        a=(x*.78,u,z)
        b=(x*.81,u,z+3.4)
        c=(x,u,z+3.87)
        rod(a,b,.16,M,6)
        rod(b,c,.15,ash,6,.57)
        rod(c,(x,u,z+1.14),.054,wire,4)
    loft([ring(x,y,z+.28,1.39,7,.5),ring(x,y,z+1.57,2.65,8.94,1.22),
          ring(x,y,z+1.68,2.72,9,1.24)],M,deck)
    box(x,y,z+1.68,2.55,8.86,.54,'8e938c',1.2,t=.79)

def transfer(a,b):
    box(0,(a+b)/2,7.34,2,b-a,.26,M,top='796e5d')
    for s in sides:
        rail((s*.94,a,7.6),(s*.94,b,7.6))
        for j in range(3):
            x=s*(1.34+j*.63)
            rod((x,a,5.54),(x,b,5.54),.25,[M,ash,'846956'][j],7)
        for y in range(a+2,b,5):
            post(s*.82,y,4.8,.13,2.56,M,4)
            box(s*1.92,y,5,2.55,.23,.31,deck)
        for y in range(a+4,b-1,9):
            x=s*5.32
            post(x,y,4.81,1.41,.62,M,10)
            post(x,y,5.43,1.02,.28,L,10)
            post(x,y,5.71,1.12,.11,deck,10)
            rod((s*1.28,y-2,5.93),(s*8.55,y-2,5.93),.193,ash,6)
            post(x,y-2,4.84,.22,1.74,M,6)
            post(x,y-2,6.58,.43,.105,'ab573e',8)
            rod((s*8.21,y-2,5.93),(s*8.55,y-2,5.93),.34,wire,8)
            u=y+1
            x=s*8.58
            box(x,u,4.78,2.75,2,.44,M)
            rod((x-1,u,5.99),(x+1,u,5.99),.72,black,9)
            for d in sides:
                rod((x+d,u,5.99),(x+d*1.12,u,5.99),.87,steel,10)

def rigging():
    for y,z,h in [(46,5,27),(-23,4.8,27),(11,13.4,26)]:
        post(0,y,z,.74,h-z-6,L,10,.56)
        post(0,y,h-6,.24,6.15,M,7,.48)
        for j in (6,3):
            post(0,y,h-j,1.52 if j==6 else 1,.27,M,10)
        rod((-4,y,h-1.95),(4,y,h-1.95),.085,ash,6)
        for s in sides:
            rod((0,y,h-.56),(s*4,y,h-1.95),.029,wire,3)
            rod((s*4,y,h-1.95),(s*5,y+1,z),.032,wire,3)
            rod((0,y,h-5.9),(s*7,y-5,z-.45),.045,wire,3)
        if y==11:
            for k in range(5):
                rod((-1.17,y,h+.08+k*.26),(1.17,y,h+.08+k*.26),.06,wire,4)
            for x in (-1,0,1):post(x,y,h,.07,1.27,wire,4)
    for a,b in [(-23,11),(11,46)]:
        for s in sides:
            rod((s*2,a,24.1),(s*2,(a+b)/2,21.9),.036,wire,3)
            rod((s*2,(a+b)/2,21.9),(s*2,b,24.1),.036,wire,3)
    for y,d,l in [(-41,1,14),(-23,1,16),(4,-1,10),(28,1,15),(46,1,7)]:
        for s in sides:
            x=s*4.4
            post(x,y,4.78,.41,13.75,L,8,.69)
            post(x,y,18.37,.45,.39,M,8)
            a=(x,y,8.06)
            b=(s*7,y+d*l,9.74)
            c=(x,y,18.55)
            rod(a,b,.248,steel,7,.67)
            post(x,y,7.74,.52,.68,M,8)
            rod(b,c,.061,wire,4)
            rod((s*7.21,y+d*l,9.76),(x+s*.25,y,18.42),.039,wire,3)
            rod(c,(x,y-d*3,4.75),.046,wire,3)
            rod((x,y-d*2,4.75),b,.038,wire,3)
            rod((s*7,y+d*l,4.75),b,.103,M,4)
            rod(b,(s*9,y+d*(l-3),4.75),.044,wire,3)
            rod((s*6.72,y+d*l,9.74),(s*7.27,y+d*l,9.74),.29,deck,8)

def draw():
    skin()
    transfer(-44,7)
    transfer(23,53)
    rooms(-58,4.76,14.4,28,2.94,M,20.5)
    rooms(-58,7.70,11.6,15,2.9,L,14.2)
    rooms(15,4.8,15.8,16,2.8,M,19.7)
    rooms(15,7.6,12,14,2.6,L,16)
    rooms(16,10.2,10,11,2.6,M,16)
    box(0,17.7,12.8,11,6.92,1.3,L,.75)
    box(0,17.7,14.1,11.16,7,1.14,ink,.79)
    for i in range(-5,6):
        box(i*.923,21.2,14.1,.125,.16,1.15,ash)
    box(0,17.7,15.24,12.1,7.8,.25,L,.93,deck)
    box(0,17.9,15.49,7,4.1,1.28,L,.56,deck)
    post(0,19,16.77,.91,.62,M,10)
    oval(0,19,17.4,.87,.87,.65,black,8)
    for z,h,w,c in [(10.6,9.74,2.34,L),(20.34,.38,2.46,M),(20.72,.07,2.18,black)]:
        loft([[(w*cos(i*pi/10),-58+w*1.38*sin(i*pi/10),v) for i in range(20)] for v in (z,z+h)],c)
    post(0,-83,5.69,.09,6.19,ash,6)
    post(0,83,8.8,.083,4.12,ash,5)
    stations=[('five',0,-77,8.3,0,-1)]
    tub(0,-77,8.3,3.61,5.37,M)
    for s in sides:
        x=s*2.24
        post(x,74,7.83,.84,1.14,M,10)
        post(x,74,8.97,.99,.24,L,10)
        rod((x,74,8.25),(s*1.16,81,8.88),.16,wire,6)
        launch(8.57*s,-57,7.7)
        launch(8.37*s,12,7.6)
        for i in range(4):
            cowl(s*4.34,-62.4+i*2.74,10.6,2.2+(i%2)*.54,.59)
        for j in range(4):
            box(s*5.6,15.5+j*1.28,14.12,.11,.13,1.15,L)
        for y in (-63,-53):
            box(s*2.4,y,10.62,2.89,2.42,1.56,M,.17)
            for i in range(5):box(s*3.88,y,10.79+i*.28,.18,2.09,.11,L)
        for kind,x,y,z,dx,dy,r,h in [
            ('three',4,65,9.5,0,1,2.95,7.28),('three',6,-67,10.6,0,-1,2.83,7.7),
            ('pair',7,56,9,s,0,2.78,6.36),('pair',8,-49,11,s,0,2.73,7.7),
            ('twentyTwin',9,19,12.8,s,0,1.87,10.14),('twentyTwin',10,-11,7.6,s,0,1.91,4.8)]:
            tub(x*s,y,z,r,h,L if y!=-11 else M)
            if kind=='pair':ready(base,x*s,y,z,r,atan2(y*.047,x*s))
            stations.append((kind,x*s,y,z,dx,dy))
    wing_galleries()
    outfitting()
    rigging()
    return pin,stations


def outfitting():
    for s in sides:
        # Waterways, deck drains, rubbing strakes and bitts.
        for y in (-38,-28,-19,-6,2,29,39,49,69,-72):
            x=(5.84 if y==69 else 8.61 if y==-72 else 10.24)*s
            z=7.72 if y==69 else 5.31 if y==-72 else 4.78
            box(x,y,z,.86,2.12,.33,M,top=deck)
            for d in sides:
                post(x,y+d*.57,z+.33,.231,.62,wire,7)
                post(x,y+d*.57,z+.95,.308,.107,steel,7)
        for y in range(-42,46,4):
            box(s*11.45,y,4.02,.15,.47,.21,black)
            box(s*11.49,y,4.23,.2,.58,.073,M)
        # Floodlights, bridge voice pipes, wing repeaters.
        for x in (4.4,5.3):
            post(s*x,16.1,15.49,.11,.98,steel,6)
            rod((s*x,15.91,16.47),(s*x,16.48,16.47),.29,M,8)
            rod((s*x,16.48,16.47),(s*x,16.51,16.47),.25,cap,8)
        for y,z in [(20.3,15.49),(16.8,15.49),(-64,10.6)]:
            post(s*4,y,z,.16,1.11,L,6)
            post(s*4,y,z+1.11,.36,.31,M,8)
        # Steam lines straddle the stack, with individual stays.
        x=s*2.39
        post(x,-58,10.6,.145,10.63,L,7)
        post(x,-58,21.23,.21,.19,black,7)
        for i in range(4):
            box(x,-58,12+2.41*i,.73,.47,.099,M)
        for y,z in [(-50,7.7),(20,7.6),(-14,4.8),(51,5.18)]:
            x=s*(9 if y<0 else 8.7)
            box(x,y,z,1.08,2.64,1.21,M,.1)
            for i in range(3):
                box(x,y-.86+.86*i,z+1.21,1.13,.8,.112,ash)
        # Inclined access at the ends of the deck houses.
        for y,d,z,h,x in [(-44,1,4.8,2.9,4.75),(23,1,4.8,2.8,2.71),(7,-1,4.8,2.8,2.71),(-72,-1,5.43,2.27,5.1)]:
            x*=s
            for j in range(9):
                box(x,y+d*(.47+j*.32),z+h*(8-j)/9,1.08,.37,.11,M,top=steel)
            for k in sides:
                u=x+k*.54
                for v in (0,.95):
                    rod((u,y+d*.42,z+h+v),(u,y+d*3.24,z+v),.074,L,4)
                for t in (0,.5,1):
                    post(u,y+d*(.42+2.82*t),z+h*(1-t),.049,.97,M,4)


def wing_galleries():
    # NH 97279 shows dark recesses between bright gallery edges. The
    # side cantilevers and gussets are approximations from the two views.
    for s in sides:
        x=s*8.65
        box(x,19,9.9,3.26,4.38,.30,M,.45,floor)
        for y in (17.53,20.47):
            rod((s*6,y,7.66),(s*9.78,y,9.97),.193,M,4)
            box(s*8.01,y,9.69,4.42,.19,.31,steel)
            box(s*9.57,y,9.42,.19,.19,.46,L)
        for y in (17.3,20.7):
            rod((s*6.4,y,10.17),(s*8.48,y,12.57),.123,M,4)
            box(s*6.88,y,12.52,3.88,.115,.24,L)
        box(s*6.89,19,12.61,3.98,3.52,.18,M,top=floor)
    for y,z,w,h in ((23.0,4.8,15.8,2.8),(22.,7.6,12,2.6),(21.5,10.2,10,2.6)):
        box(0,y+.58,z+.018,w+.48,1.33,.149,L,.16,floor)
        box(0,y+.49,z+h-.24,w+.52,1.43,.227,L,.12,floor)
        rail((-w*.5,y+1.2,z+.16),(w*.5,y+1.2,z+.16))
        for j in range(-4,5):
            x=j*(w-.68)/8
            post(x,y+1.17,z+.12,.072,h-.27,L,6)
            if j<4:
                box(x+(w-.68)/16,y+.031,z+1.18,(w-.68)/8-.16,.114,.79,ink,.043)
                box(x+(w-.68)/16,y+.098,z+1.14,(w-.68)/8-.083,.215,.095,ash)
