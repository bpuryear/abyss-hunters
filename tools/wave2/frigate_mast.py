"""Steam escort macks. Distances are relative to the foot of the uptake."""
from slip import *


def uptake(y,z):
    # The forward face slopes back to the black cap. Twin outboard exhausts
    # leave the centreline clear for the mast and forward radar table.
    def shell(h,a,b,d):
        return [(a*cos(i*tau/16),y+d+b*sin(i*tau/16),z+h) for i in range(16)]
    rings=[shell(*r) for r in [(0,2.64,2.94,0),(2.38,2.45,2.48,-.46),
                               (2.51,2.45,2.45,-.49),(4.93,2.19,2,-.92)]]
    add(rings[0][::-1],shade)
    for a,b,c in zip(rings,rings[1:],(steel,shade,black)):
        join(a,b,c)
    add(rings[-1],deck)
    for s in sides:
        x=1.56*s
        def lip(h,r):
            return [(x+r*cos(i*tau/12),y-1+r*1.61*sin(i*tau/12),z+h) for i in range(12)]
        layers=[lip(*r) for r in [(4.02,.82),(5.21,.83),(5.39,.91),(5.39,.74),(4.95,.69)]]
        for a,b,c in zip(layers,layers[1:],(black,'30373b',deck,ink)):
            join(a,b,c)
        add(layers[-1],'11191d')
        rod((s*1.76,y+.76,z+2.26),(s*1.08,y+3.05,z+5.03),.16,black,5)
        rod((s*.93,y-2.22,z+3.68),(s*.93,y-3.04,z+5.08),.14,black,4)
        # Steam pipes and relief valves
        rod((s*2.61,y,z+.12),(s*2.32,y-.89,z+3.96),.103,shade,5)
        post(s*2.32,y-.89,z+3.9,.152,.24,black,6)
    box(0,y+.06,z+4.94,3.03,6.63,.28,black,.61,deck)
    post(0,y+1.86,z+5.2,.82,.46,black,10,.76)
    post(0,y+1.86,z+5.66,.46,.8,deck,8,1.38)


def panel(y,z):
    # Brooke's SPS-52. Tilt the whole cabinet including the backplane.
    def point(x,d,h):
        return (x,y+.94*d-.342*h,z+.342*d+.94*h)
    def slab(a,b,d,e,h,k,c):
        loft([[point(i,j,t) for i,j in [(a,d),(b,d),(b,e),(a,e)]]
              for t in (h,k)],c)
    slab(-2.3,2.3,-.59,.35,0,3.83,'343e46')
    for i in range(6):
        a=-2.25+i*.75
        slab(a,a+.71,.33,.41,.09,3.74,('192730','202d35')[i%2])
    for i in range(-3,4):
        x=.74*i
        slab(x-.052,x+.052,-.77,-.58,0,3.83,deck)
    for h in (.16,1.9,3.56):
        slab(-2.3,2.3,-.84,-.74,h,h+.1,black)
    for s in sides:
        rod((0,y,z-.35),point(s*2,-.73,1.96),.115,black,4)


def reflector(y,z,width,height,angle,large):
    # A curved wire screen, clipped at the corners, fed from the open side.
    def point(i,j):
        x=i*width/12
        d=width*(.004*i*i+.011*(j-2)**2-.016*(j-2))
        return V((x*cos(angle)-d*sin(angle),y+x*sin(angle)+d*cos(angle),z+j*height/4))
    step=1 if large else 2
    r=.068 if large else .05
    for i in range(-6,7,step):
        end=int(abs(i)==6)
        rod(point(i,end),point(i,4-end),r,deck,3)
        if end:
            for j in (0,4):
                rod(point(i,1+j//2),point(i*(6-step)/6,j),r,black,3)
    for j in range(5):
        edge=6-step if j in (0,4) else 6
        for a,b in zip((-edge,-2,2),(-2,2,edge)):
            rod(point(a,j),point(b,j),r*1.2,black,3)
    hub=V((0,y,z-.17))
    feed=point(0,2)+V((-sin(angle),cos(angle),.06))*width*.31
    rod(feed,feed+V((sin(angle),-cos(angle),0))*.42,r*2.52,deck,5)
    for s in sides:
        rod(hub,point(s*4,0),r*1.71,black,4)
        rod(point(s*4,0),feed,r,black,3)
        if large:
            rear=point(s*2,2)+V((sin(angle),-cos(angle),0))*.86
            for i in (0,4):
                for j in (0,4):
                    rod(rear,point(i*s,j),r,black,3)
            rod(hub,rear,.12,black,4)


def yards(y,z,brooke):
    w=5.6 if brooke else 5.21
    box(0,y,z,2*w,.48,.25,black)
    for s in sides:
        rod((0,y,z-.98),(s*w,y,z+.15),.095,black,4)
        for i in range(1,5):
            a=s*w*i/5
            rod((a,y,z),(a,y,z-.98+.226*i),.063,deck,3)
        for i in (0,1,2):
            x=s*(w-.22-i*.93)
            rod((x,y,z),(s*(2.48-.25*i),y+2.05,z-14.98),.03,deck,3)
            post(x,y,z+.22,.061,(1.67,.87,1.18)[i],deck,4,.59)
        post(s*(w-.22),y,z+.23,.33,.11,shade,6)
        box(s*(w-.22),y,z+1.82,.13,.66,.14,pale)
        rod((s*(w-.73),y,z+.72),(s*(w-1.67),y,z+.72),.053,black,3)
        post(s*(w-.73),y,z+.23,.062,.51,black,4)


def guard(x,y,z,dx,dy):
    for i in (0,.5,1):
        post(x+i*dx,y+i*dy,z,.038,.91,deck,3)
    for h in (.44,.89):
        rod((x,y,z+h),(x+dx,y+dy,z+h),.036,black,3)


def mack(brooke,y,z):
    uptake(y,z)
    if brooke:
        panel(y+2.03,z+6.39)
    else:
        reflector(y+1.68,z+6.53,6.65,2.82,.42,True)
        # Garcia's electronics gallery below the yard, flanked by two cans.
        box(0,y-.8,z+12.21,6.38,1.69,.22,black,.39,deck)
        for s in sides:
            x=s*2.58
            rod((0,y-.8,z+11.06),(x,y-.8,z+12.26),.105,black,4)
            post(x,y-.8,z+12.43,.52,1.21,black,8)
            oval(x,y-.8,z+13.64,.51,.51,.4,deck,8)
            guard(s*.12,y-.03,z+12.43,s*2.65,0)
            box(s*2.65,y+1.21,z+4.71,2.62,1.42,.25,black,.22,deck)
            post(s*3.32,y+1.19,z+4.95,.53,1.11,black,8)
            oval(s*3.32,y+1.19,z+6.06,.51,.51,.42,deck,8)
            rod((s*1.67,y+.78,z+2.09),(s*3.38,y+1.19,z+4.79),.16,shade,5)
    post(0,y-1.34,z+5.2,.57,10.03,black,10,.57)
    for s in sides:
        guard(s*1.46,y-2.56,z+5.22,0,5.26)
        guard(s*1.18,y-3.09,z+15.3,0,2.81)
        guard(s*.68,y-3.66,z+11.65,0,2.11)
        # Mast ladder, stays and after signal platform.
        for h in (6,8,10,12,14):
            rod((s*.24,y-1.95,z+h),(s*.16,y-1.4,z+h),.062,black,3)
        post(s*.24,y-1.95,z+5.21,.06,9.88,deck,4)
        rod((s*.42,y-1.34,z+8.12),(s*.42,y-3.91,z+11.66),.096,black,4)
        rod((s*.42,y-1.34,z+10.22),(s*.42,y-2.91,z+10.22),.084,black,4)
        rod((s*.38,y-3.81,z+11.58),(s*2.2,y-1.54,z+.41),.038,black,3)
        rod((0,y-1.34,z+13.69),(s*.64,y-3.12,z+15.14),.104,black,4)
    for i in range(20):
        h=z+5.48+i*.48
        rod((-.24,y-1.95,h),(.24,y-1.95,h),.044,black,3)
    box(0,y-2.11,z+11.47,1.46,3.84,.18,black,.29,deck)
    box(0,y-1.5,z+15.04,2.45,4.08,.26,black,.42,deck)
    yards(y-1.26,z+15.07,brooke)
    post(0,y-.74,z+15.3,.39,.99,black,8)
    reflector(y-.74,z+16.38,3.72,1.19,-.58 if brooke else .22,False)
    post(0,y-2.92,z+15.26,.314,8.14,black,7,.44)
    for s in sides:
        rod((s*.18,y-2.92,z+15.4),(s*.135,y-2.92,z+23.44),.048,deck,3)
    post(0,y-2.92,z+23.39,.41,.51,deck,7)
    rod((0,y-2.92,z+20.74),(0,y-4,z+20.74),.088,black,4)
    post(0,y-4,z+20.74,.079,1.84,deck,4,.48)
    rod((0,y-2.92,z+15.41),(0,y-5,z+16.5),.074,black,4)
    rod((0,y-2.92,z+18.23),(0,y-5,z+16.5),.032,deck,3)
