"""USS Ticonderoga, original twin-arm fit. Blender +Y points to the bow."""
from slip import *
import cg47_masts
from cg47_mounts import gun, launcher


def panel(origin,normal):
    # Chamfered layered array faces on the sloped deckhouse skin.
    n=V(normal).normalized()
    u=V((0,0,1)).cross(n).normalized()
    v=n.cross(u)
    corners=[(1,-.45),(1,.45),(.45,1),(-.45,1),(-1,.45),(-1,-.45),(-.45,-1),(.45,-1)]
    def rim(r,d):return [V(origin)+n*d+(u*x+v*z)*r for x,z in corners]
    join(rim(2.46,0),rim(2.46,.16),shade)
    join(rim(2.46,.16),rim(2.31,.20),steel)
    join(rim(2.31,.20),rim(2.24,.21),pale)
    add(rim(2.24,.21),'c4c4b3')
    for x,z in corners:
        p=V(origin)+n*.195+(u*x+v*z)*2.38
        rod(p,p+n*.056,.053,deck,4)


def hatch(x,y,z,side):
    box(x,y,z, .13,1.23,2.19,deck,.04)
    box(x+side*.078,y,z+.09,.09,1.09,2.03,ash,.034)
    box(x+side*.14,y,z+1.36,.07,.6,.45,glass)
    box(x+side*.17,y-.27,z+.88,.09,.31,.07,pale)
    for h in (.37,1.68):box(x+side*.12,y+.5,z+h,.13,.18,.21,shade)


def lifering(x,y,z,side):
    a=V((x,y,z))
    rod(a,a+V((side*.115,0,0)),.46,shade,12)
    def loop(t):
        axis=V((0,cos(t),sin(t)))
        return [a+axis*(.356+.1*cos(j*pi/2))+V((side*(.22+.1*sin(j*pi/2)),0,0)) for j in range(4)]
    for i in range(16):
        join(loop(i*tau/16),loop((i+1)*tau/16),white if i%4==0 else orange)


def house(y,s):
    # Bow and starboard on the forward block, stern and port aft.
    box(0,y,6.15,15.8,12.4,6.42,steel,.46,shade)
    box(0,y,12.52,16.01,12.58,.19,ash,.53,deck)
    loft([ring(0,y,12.68,15.8,12.4,.54),ring(0,y,19.18,12.2,8.8,.57)],ash,deck)
    panel((s*7,y,15.93),(s,0,1.8/6.5))
    panel((0,y+s*5.3,15.93),(0,s,1.8/6.5))
    for side in sides:
        x=side*7.94
        hatch(x,y+s*1.6,6.25,side)
        lifering(x,y+s*.17,7.85,side)
        box(x,y,12.27,.15,11.3,.25,shade)
        for j in range(3):
            box(x,y+s*(j*1.45-.58),10.04,.18,.69,.49,deck)
            box(x,y+s*(j*1.45-.58),10.48,.29,.8,.08,ash)
        for i in range(3):
            box(x,y-s*3.95,7.1+i*1.68,.13,1.34,1.05,shade)
            for j in range(3):
                box(x+side*.08,y-s*3.95,7.19+i*1.68+j*.34,.12,1.31,.083,ash)
        for j in range(2):
            rod((x,y+s*(3.77+j*.33),6.22),(x,y+s*(3.77+j*.33),12.55),.084,ash,5)
        box(x,y,11.42,.14,10.97,.13,ash)
        if side!=s:
            box(x,y,12.46,1.36,10.67,.24,steel,top=deck)
            rail((x+side*.6,y-5.18,12.7),(x+side*.6,y+5.18,12.7))
    box(0,y,19.14,12.54,9.16,.24,pale,.69,deck)


def director(x,y,z,h,az):
    post(x,y,z,.83,h,steel,10,.78)
    post(x,y,z+h-.3,1.04,.36,shade,10)
    pivot=V((x,y,z+h+1.05))
    n=V((sin(az),cos(az),.94)).normalized()
    u=V((cos(az),-sin(az),0))
    v=n.cross(u)
    for side in sides:
        rod((x+side*.76,y,z+h),pivot+u*side*.67,.19,ash)
    def bowl(d,r):
        return [pivot+n*d+(u*cos(tau*i/14)+v*sin(tau*i/14))*r for i in range(14)]
    rod(pivot-n*.36,pivot+n*.32,.56,steel,10)
    join(bowl(.02,.58),bowl(.64,1.39),steel)
    join(bowl(.64,1.39),bowl(.68,1.34),ash)
    join(bowl(.68,1.34),bowl(.28,.25),'cecfc6')
    rod(pivot+n*.27,pivot+n*1.41,.071,shade,5)
    rod(pivot+n*1.34,pivot+n*1.55,.155,pale,6)


def pilothouse():
    box(0,28.1,19.29,12.48,6.98,.33,shade,.98)
    box(0,28.1,19.54,11.96,6.66,.78,steel,.88)
    box(0,28.1,20.32,12.03,6.71,1.11,glass,.97,dy=.28)
    for j in range(-6,7):
        rod((j*.84,31.49,20.31),(j*.84,31.77,21.47),.066,pale,4)
    for s in sides:
        for i in range(6):box(s*6.03,25.82+i*.89,20.32,.14,.115,1.12,pale,dy=.28)
        box(s*6.42,26.5,19.32,2.41,4.97,.33,steel,.3,deck)
        rail((s*7.53,24.4,19.65),(s*7.53,28.63,19.65))
        post(s*7.31,28.33,19.64,.16,1.43,shade)
        post(s*7.31,28.33,21.05,.23,.23,'4b8562' if s>0 else red)
    box(0,28.38,21.43,12.82,7.53,.26,pale,1.12,deck)
    director(1.87,26.51,21.69,2.02,.38)
    director(-1.8,28.57,21.69,.72,-.6)
    rail((-4.84,31.94,21.69),(4.84,31.94,21.69))


def hangar():
    # A raised landing deck projects aft of two slatted doors.
    box(0,-45.78,6.14,13.82,18.42,2.27,steel,.35,deck)
    box(0,-45.78,8.39,16.68,18.7,.31,ash,.54,deck)
    for s in sides:
        box(s*6.99,-45.78,7.65,.33,17.68,.77,shade)
        for i in range(5):
            box(s*7.18,-39.9-i*3.06,6.65,.1,1.6,.72,deck)
        for j in range(6):
            y=-38.3-j*3.05
            rod((s*6.47,y,6.16),(s*8.17,y,8.42),.144,shade,4)
        box(s*3.63,-36.79,8.7,6.32,.36,5.11,shade,.05)
        for i in range(14):
            box(s*3.63,-37,8.72+i*.35,6.04,.14,.295,'a9b3b5')
        stripe(s*3.62,-37.25,8.75,s*3.62,-52.64,.15,white)
        stripe(s*7.89,-37.4,8.74,s*7.89,-54.4,.18,white)
    box(0,-36.64,13.85,16.43,1.97,.29,ash,.26,deck)
    rail((-7.51,-37.53,14.14),(7.51,-37.53,14.14))
    circle(0,-47.16,8.74,5.55,.21,white)
    for y in [-48.45,-45.91]:stripe(-2.28,y,8.77,2.28,y,.23,gold)
    stripe(0,-48.45,8.77,0,-45.91,.23,gold)
    director(-1.36,-27.76,19.38,2.44,pi-.52)
    director(1.53,-32.32,19.38,.82,pi+.51)


def waist():
    box(0,-.43,6.13,8.81,47.71,5.87,shade,.48,deck)
    box(0,-.43,11.95,9.37,47.71,.23,ash,.54,deck)
    box(0,19.3,12.18,10.66,6.82,3,steel,.23,deck)
    for s in sides:
        x=s*6.21
        box(x,11.95,6.18,3.61,8.17,5.68,steel,.32)
        box(x,11.95,11.81,3.71,8.33,.37,ash,.36,deck)
        box(x,-18.49,6.18,3.66,10.84,5.78,steel,.29)
        box(x,-18.49,11.91,4.03,10.87,.27,ash,.31,deck)
        for y in [-18,12]:
            for k in range(4):
                box(s*8.05,y-2.7+k*1.78,8.8,.17,1.47,2.06,shade)
                for i in range(4):box(s*8.15,y-2.7+k*1.78,9.07+i*.47,.11,1.44,.11,steel)
        # Boat cradles, crossed davits and two projecting galleries.
        y=-8.56 if s<0 else 2.27
        for off in sides:
            rod((x,y+off*3.39,6.18),(x,y-off*3.39,8.71),.139,ash,4)
        box(x,y,8.68,3.43,7.44,.26,shade,.4,deck)
        box(s*4.48,y,6.2,.23,8.46,5.73,'44545d')
        for a in [-2.2,2.2]:
            box(x,y+a,8.93,1.52,.29,.71,shade)
            post(s*7.68,y+a,6.17,.13,2.57,shade,4)
        boat(x,y,8.94)
        bay=2.22 if s<0 else -8.1
        hatch(s*4.48,bay,6.27,s)
        lifering(s*4.48,bay+1.56,7.77,s)
        for h in [9.19,12.18]:
            box(x,bay,h-.42,4.16,7.19,.21,deck,.77)
            box(x,bay,h-.23,4.26,7.3,.23,ash,.77,deck)
            rail((s*8.24,bay-2.83,h),(s*8.24,bay+2.83,h))
            for i in sides:
                rod((s*4.4,bay+i*1.99,h-2.49),(s*7.66,bay+i*1.99,h-.24),.144,shade,4)
        for i in range(5):
            a=8.77+i*1.56
            rod((s*7.89,a,7.69),(s*8.39,a,7.69),.57,pale,8)
        post(x,bay,12.18,.73,1.63,steel)
        oval(x,bay,13.94,.77,.77,.92,pale,8)


def stern():
    # The canisters clear the after gun's inspection arc.
    for s in sides:
        box(s*2.56,-82.06,3.63,3.58,3.44,.45,shade)
        for i in sides:
            for j in range(2):
                y=-82.06+i*.58
                a=V((s*(1.08+j*.61),y,4.62+j*.78))
                b=a+V((s*3.79,0,2.58))
                rod(a,b,.47,steel,8)
                rod(b,b+(b-a)*.042,.5,ash,8)
                rod((s*(2.97+j*.61),y,4.07),(a+b)*.5,.14,shade,4)
    post(0,-85.49,3.65,.094,5.27,ash,5,.49)


def draw(fore,deck_z):
    # Capstans and paired mooring lines leave the forward arc open.
    for s in sides:
        post(s*1.56,70,7.31,.65,.64,shade,10)
        post(s*1.56,70,7.93,.77,.21,steel,10)
        rod((s*1.56,70,8.04),(s*.66,81.15,8.58),.115,black)
    house(29,1)
    house(-30.5,-1)
    pilothouse()
    hangar()
    waist()
    cg47_masts.tops()
    stern()
    limits,mounts=[],[]
    def mount(draw,y,z,sign,keys):
        x,a,h=draw(y,z,sign,limits)
        limits.append(len(base.v))
        mounts.append(dict(base=[0,z,-y],joint=[x,h-z,y-a],
                           keys=[[t,yaw,sign*pitch] for t,yaw,pitch in keys]))
    mount(gun,55,fore,1,[(0,0,0),(3,19,9),(5,19,9),(8,-17,-7),(10,-17,-7),(12,0,0)])
    mount(launcher,41.8,deck_z+.05,1,[(0,0,0),(2,-26,8),(4,-26,8),(8,22,-8),(9,22,-8),(12,0,0)])
    mount(launcher,-60,deck_z,-1,[(0,0,0),(1,0,0),(4,25,-8),(6,25,-8),(10,-17,6),(12,0,0)])
    mount(gun,-73,deck_z-2.53,-1,[(0,0,0),(2,0,0),(5,-17,14),(7,-17,14),(10,19,7),(12,0,0)])
    return limits,mounts
