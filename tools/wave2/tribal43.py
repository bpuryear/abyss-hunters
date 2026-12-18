"""RN Tribal, Atlantic wartime interpretation. Profile cue: IWM A 18092."""
from slip import *
from wartime_light import pompom

blue='465e6e'
paint='acbfc4'
floor='444d52'
canvas='b7b29d'


def casing(a,b,z,w,h,c):
    y=(a+b)/2
    box(0,y,z,w,b-a,h-.13,c,.55)
    box(0,y,z+h-.23,w+.25,b-a+.25,.23,pale,.63,floor)
    for s in sides:
        x=s*w/2
        rod((x,a+.57,z+h-.4),(x,b-.57,z+h-.4),.063,shade,5)
        for i in range(int((b-a-1)/1.25)):
            t=a+1.17+i*1.25
            if i%6==1:
                box(x,t,z+.09,.14,.91,1.98,deck)
                box(x+s*.08,t,z+.16,.12,.79,1.83,ash)
                box(x+s*.16,t,z+1,.11,.44,.084,shade)
            else:
                rod((x,t,z+1.54),(x+s*.09,t,z+1.54),.173,pale,8)
                rod((x+s*.08,t,z+1.54),(x+s*.11,t,z+1.54),.131,ink,8)


def steps(x,y,z,d,h):
    for s in sides:
        a=x+s*.42
        for v in (0,.84):
            rod((a,y,z+v),(a,y+d,z+h+v),.055,pale,4)
        for t in (0,.5,1):
            post(a,y+t*d,z+h*t,.05,.85,ash,4)
    for i in range(10):
        t=i/10
        box(x,y+d*t,z+h*t,.85,.26,.08,shade,top=ash)


def float_net(x,y,z):
    # Carley float lashed upright
    s=copysign(1,x)
    box(x,y,z+.1,.25,2.49,1.04,'827c69')
    pts=ring(0,0,0,2.87,1.27,.34)
    for i,(u,v,_) in enumerate(pts):
        a,b,_=pts[i-1]
        rod((x,y+a,z+.62+b),(x,y+u,z+.62+v),.18,canvas,7)
    for q in sides:
        box(x,y+.81*q,z-.11,.41,.103,1.47,deck)
        rod((x+s*.14,y+.61*q,z+.16),(x+s*.14,y-.61*q,z+1.06),.032,canvas,4)


def bridge():
    casing(12.1,31.2,5.19,6.56,2.61,paint)
    # Broad curved blast shield over A mount, cutaway deckhouse below.
    post(0,28.6,7.57,3.48,.23,pale,24)
    post(0,28.6,7.79,3.39,.03,floor,24)
    casing(16.2,24.84,7.8,5.84,2.47,blue)
    box(0,20.9,10.27,5.1,7.25,1.31,paint,1)
    box(0,20.9,11.58,5.1,7.25,.67,glass,1)
    box(0,20.9,12.25,5.5,7.67,.19,pale,1,floor)
    for i in range(-3,4):
        box(i*.515,24.53,11.58,.115,.16,.67,pale)
    for s in sides:
        for i in range(6):
            box(s*2.55,18.27+i*1.05,11.58,.16,.115,.67,ash)
        box(s*2.06,24.04,11.58,.15,.15,.67,ash)
        # Outboard signal wings with splinter screens and running lights
        x=4.73*s
        box(3.68*s,20.3,10.03,2.48,6.1,.24,pale,.43,deck)
        box(x,20.3,10.27,.15,5.28,1.13,ash)
        box(3.54*s,23.04,10.27,2.43,.16,1.13,ash)
        box(x,21.72,10.54,.47,.86,.9,blue)
        rod((x,21.72,11),(x+.29*s,21.72,11),.24,red if s<0 else '429269',9)
        for y in (18.37,20.3,22.23):
            rod((x,y,10.1),(s*2.86,y,8),.106,shade)
        rail((x,17.79,10.27),(s*2.57,17.79,10.27))
        float_net(s*3.47,20.4,7.97)
        steps(s*4.44,10,2.89,2,2.3)
        # Oerlikon sponsons
        x=s*4.27
        post(x,15.2,7.57,1.36,.23,steel,18)
        rod((x,15.2,7.61),(s*3.23,15.2,5.43),.15,shade)
        points=[(x+s*1.31*cos(i*pi/8),15.2+1.31*sin(i*pi/8),7.8) for i in range(-5,6)]
        for a,b in zip(points,points[1:]):
            rod(a,b,.106,shade,4)
            u,v=V(a)+V((0,0,.72)),V(b)+V((0,0,.72))
            add([a,b,v,u],paint)
            add([u,v,b,a],steel)
            rod(u,v,.058,pale,4)
        box(3.96*s,16.87,7.59,1.54,1.99,.21,ash,.15,deck)
        steps(3.96*s,16.49,7.8,1.47,2.47)
        rail((3.32*s,12.21,7.8),(3.32*s,14,7.8))
        rail((3.32*s,22.3,7.8),(3.32*s,25.44,7.8))
        # Open compass platform
        box(s*2.6,21.41,12.44,.15,4.76,1.06,ash)
        loft([[(s*x,y,z) for x,y in [(2.51,23.73),(2.69,23.79),
              (1.72,24.76),(1.66,24.58)]][::s] for z in (12.44,13.5)],ash,pale)
        post(s*1.94,22.5,12.44,.13,1.32,steel)
        rod((s*1.94,22.24,13.76),(s*1.94,22.84,13.76),.16,black,7)
    box(0,24.65,12.44,3.55,.15,1.06,paint)
    post(0,23.3,12.44,.34,1.08,shade)
    oval(0,23.3,13.58,.39,.39,.31,'aa8356')
    # Director control tower, optical rangefinder and Type 285 aerials
    post(0,19.26,12.44,1.43,1.86,steel,14,.77)
    post(0,19.26,14.3,1.56,.2,black,14)
    box(0,19.26,14.5,3.25,3,1.52,blue,.68,deck,t=.9)
    rod((-2.48,19.26,15.32),(2.48,19.26,15.32),.31,steel,10)
    for s in sides:
        box(s*2.16,19.26,14.87,.71,1.21,.92,paint,.16)
        box(s*2.16,19.88,15.16,.44,.1,.3,ink)
        post(s*.88,19.26,16,.1,.84,shade)
    rod((-2,19.26,16.76),(2,19.26,16.76),.089,black)
    for i in range(6):
        x=(i-2.5)*.73
        rod((x,18.89,16.67),(x,20.42,17.06),.049,black,4)
        for j in range(4):
            rod((x-.3,18.9+j*.49,16.67+j*.125),(x+.3,18.9+j*.49,16.67+j*.125),.032,deck,4)


def funnel(y,a,b,h):
    def row(t,k):
        return [(a*k*cos(i*tau/20),y+b*k*sin(i*tau/20)-t*h*.13,5.25+t*h) for i in range(20)]
    prev=row(0,1.12)
    for t,k,c in [(.12,1,shade),(.56,1,paint),(.57,1.022,steel),
                  (.92,1,paint),(.97,1,black),(.99,1.06,ink),(1,1.06,black),
                  (1,.88,deck),(.83,.88,ink)]:
        q=row(t,k)
        join(prev,q,c)
        prev=q
    add(prev,ink)
    for s in sides:
        x=s*a*.81
        v=y+b*.65
        rod((x,v,5.25),(x,v-.13*h,5.5+h),.11,ash,7)
        rod((s*.25,y-b,5.25),(s*.25,y-b-h*.13,5.25+h),.044,shade,4)
    for u in (-.41,0,.41):
        rod((a*u,y-h*.13+b*.94,5.25+h),(a*u,y-h*.13,5.62+h),.059,deck,4)
        rod((a*u,y-h*.13,5.62+h),(a*u,y-h*.13-b*.94,5.25+h),.059,deck,4)
    for j in range(int(h/.38)):
        v=y-b-.13*j*.38
        rod((-.25,v,5.25+j*.38),(.25,v,5.25+j*.38),.039,shade,4)


def boat(s,y):
    x=s*4.2
    def frame(w,l,z):
        return [(x+w*cos(i*tau/16)*(1-.17*sin(i*tau/16)),
                 y+l*sin(i*tau/16),z+.25*sin(i*tau/16)**2) for i in range(16)]
    q=frame(.29,2.92,3.64)
    add(q[::-1],blue)
    for w,l,z,c in [(1,3.64,4.48,shade),(1.02,3.68,4.69,ash),(.87,3.54,4.71,'bf9164'),(.67,3.15,4.11,steel)]:
        r=frame(w,l,z)
        join(q,r,c)
        q=r
    add(q,deck)
    for i in range(-2,3):
        box(x,y+i*1.04,4.46,1.65-.22*abs(i),.36,.1,'ad8966')
    for d in sides:
        t=y+d*2.27
        knee=(s*3.01,t,6.23)
        end=(x,t,6.72)
        rod((s*2.92,t,2.89),knee,.177,steel,7,.74)
        rod(knee,end,.139,pale,6,.65)
        rod(end,(x,t,4.42),.047,deck,4)
        rod((x,t,6.21),(x,t,6.59),.13,shade,6)
        for j in sides:
            rod((x,t,5.22),(x+j*.63,t,4.68),.039,deck,4)


def tubes():
    post(0,-8.6,2.89,1.63,.54,shade,16)
    box(0,-8.6,3.43,3.42,4.4,.28,steel)
    for i in range(4):
        x=(i-1.5)*.82
        rod((x,-12.53,4.04),(x,-4.69,4.04),.369,blue,10)
        for y in (-12.54,-10,-7,-4.94):
            rod((x,y,4.04),(x,y+.31,4.04),.403,ash,10)
        rod((x,-4.68,4.04),(x,-4.6,4.04),.326,ink,10)
        rod((x,-12,4.4),(x,-6,4.4),.067,steel)
    box(0,-9.24,4.4,1.64,1.66,1.12,paint,.35,floor,t=.86)
    box(0,-9.24,5.28,1.48,1.51,.16,glass,.34)


def rigging():
    def mast(z,x=0):
        return (x,13.45+(25-z)*.06,z)
    rod(mast(7.8),mast(22),.249,steel,8,.72)
    rod(mast(22),mast(33),.168,black,8,.56)
    post(0,-21.85,9.13,.133,9.8,shade,7,.53)
    rod(mast(31,-.49),mast(31,.49),.062,deck,5)
    for s in sides:
        rod(mast(20),(s*2.6,12.63,7.8),.15,shade,7)
        rod(mast(29),(s*4,12.3,5.19),.034,black,3)
        rod(mast(31,s*.3),(s*.41,-21.85,18.2),.031,black,3)
        rod((0,-21.85,17),(s*3,-27,5.5),.034,deck,3)
    rod((-.58,-21.85,18.2),(.58,-21.85,18.2),.056,deck,5)
    for z,w in [(25,4.6),(30,3.82)]:
        rod(mast(z,-w),mast(z,w),.1,deck,6)
        for s in sides:
            rod(mast(z,s*w),mast(z+2.5),.039,black,4)
            rod(mast(z,s*w*.71),mast(z-1.33),.067,deck,4)
            for i in range(3):
                rod(mast(z,s*(1.5+i*.77)),(s*(2+i*.55),17.86,10.27),.026,black,3)
    for z,r in [(20,1.23),(22.42,.79),(32.5,.5)]:
        x,y,_=mast(z)
        post(0,y,z,r,.17,deck,10)
        post(0,y,z+.17,r*.81,.73,ash,10,1.19)
    for z,w in [(33,.84),(34,1.96),(35,1.96)]:
        rod(mast(z,-w),mast(z,w),.065,black,4)
    for i in range(-2,3):
        rod(mast(33.58,i*.86),mast(35.42,i*.86),.055,black,4)
    rod(mast(33),mast(35.5),.078,deck)
    rod((-1,-21.85,18.2),(1,-21.85,18.2),.07,deck)
    return mast(25,4.6)


def draw():
    bridge()
    casing(-4.21,11.98,2.89,5.24,2.36,blue)
    funnel(8.23,1.73,2.23,8.59)
    funnel(-1.68,1.37,1.74,7.22)
    tubes()
    casing(-35.16,-13.04,2.89,6.28,2.62,paint)
    casing(-23.58,-18.19,5.51,3.69,2.41,blue)
    box(0,-20.9,7.92,3.23,4.52,1.21,steel,.56,floor)
    post(0,-20,9.13,.59,.09,ash,14)
    post(0,-15.6,5.51,1.68,.15,shade,18)
    pompom(base,0,-15.6,5.66)
    for s in sides:
        boat(s,6.55)
        boat(s,-1.44)
        rail((s*2.65,-3.63,5.25),(s*2.65,11.38,5.25))
        float_net(s*2.72,7.55,5.42)
        float_net(s*2.72,-1.33,5.42)
        for y in (2.04,3.57,-25.24):
            z=5.51 if y<0 else 5.25
            x=s*1.62
            box(x,y,z,1.47,1.32,1.54,ash,.17,deck)
            box(x+s*.74,y,z+.26,.08,1.05,1.08,deck)
            for j in range(5):
                box(x+s*.79,y,z+.32+j*.22,.09,1,.079,steel)
        rail((s*3.15,-33.66,5.51),(s*3.15,-13.62,5.51))
        rail((s*1.57,-22.53,9.13),(s*1.57,-19.27,9.13))
        float_net(s*3.23,-24.14,5.67)
        float_net(s*3.23,-19.3,5.67)
        for y in (-28.01,-17.91):
            box(s*2.27,y,5.51,1.14,1.24,.96,blue,.12)
            box(s*2.27,y,6.45,1.21,1.31,.12,ash,.12,steel)
        box(s*2.34,-22.97,7.71,1.6,1.49,.21,ash,.21,deck)
        steps(s*2.53,-26.04,5.51,2.51,2.41)
        box(s*3.56,-34.41,5.3,1.79,1.52,.21,ash,.21,deck)
        steps(s*3.88,-36.9,2.89,2.14,2.62)
        for y in (-44,-45.67,-47.34):
            box(s*2.62,y,2.89,.91,1.11,.56,shade)
            rod((s*2.62,y-.5,3.61),(s*2.62,y+.5,3.61),.35,deck,9)
    stations=[]
    for kind,y,z,d,r in [('twin47',35.8,5.36,1,1.83),('twin47',28.6,7.96,1,1.83),
                         ('twin4',-32,5.66,-1,1.59),('twin47',-39.4,3.05,-1,1.83)]:
        post(0,y,z-.22,r,.22,shade,24)
        stations.append((kind,0,y,z,0,d))
    for s in sides:
        stations.append(('aa20',4.27*s,15.2,7.8,s,0))
    stations.append(('lamp',0,-20,9.22,0,-1))
    return rigging(),stations
