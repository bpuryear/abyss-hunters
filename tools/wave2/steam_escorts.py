"""USS Charles F. Adams and USS Knox. Ship stations from late-service profiles."""
from slip import *
from frigate_pair import door, vents, director, bake_recesses
from cg47 import lifering
from kidd import canisters, companionway, launch
from adams_masts import mast
from knox_mack import mack
from mk16 import asroc
from mk42 import escort_gun as gun
from mk11 import launcher as tartar
from mk25 import launcher as sparrow


def bridge(y,z,ddg):
    # Open wings around a separate glazed pilot house and signal deck.
    w=8.4 if ddg else 9.26
    k=1.48 if ddg else .85
    box(0,y,z-.21,13.16,8.42,.23,pale,.88,deck)
    box(0,y,z,w,7,1.12,ash,k)
    low=ring(0,y,z+1.12,w,7,k)
    high=ring(0,y+.12,z+2.05,w+.27,7.24,k)
    for i,n in enumerate([1,5,2,8,2,5,1,4]):
        a,b,c,d=[V(p) for p in (low[i-1],low[i],high[i-1],high[i])]
        for j in range(n):
            for u,v,color in [(j,j+.18,pale),(j+.18,j+1,glass if j%3 else '18333e')]:
                add([p.lerp(q,t/n) for p,q,t in [(a,b,u),(a,b,v),(c,d,v),(c,d,u)]],color)
    box(0,y+.09,z+2.05,w+.86,7.95,.19,pale,k,deck)
    box(0,y-.91,z+2.24,4.85,4.98,.51,steel,.47,deck)
    director(y-.93,z+2.75,1,1.19 if ddg else 1.06)
    for s in sides:
        box(s*6.46,y,z,.21,6.84,1.08,pale)
        box(s*5.28,y+3.36,z,2.43,.2,1.06,ash)
        rail((s*6.32,y-3.33,z),(s*3.3,y-3.33,z))
        for b in (y-2.3,y+2.86):
            rod((s*4.87,b,z-2.41),(s*6.3,b,z-.2),.148,shade,4)
        # Wing pelorus and hooded searchlight with recessed lens.
        post(s*5.48,y+2.11,z,.22,1.14,steel,7,.71)
        post(s*5.48,y+2.11,z+1.14,.33,.19,deck,9)
        p=V((s*5.71,y-1.61,z+1.56))
        a=V((.66*s,.75,.04))
        post(p.x,p.y,z,.16,1.39)
        rod(p-a*.51,p+a*.31,.464,steel,12)
        rod(p+a*.31,p+a*.45,.49,black,12)
        rod(p+a*.45,p+a*.46,.404,'d6d5bd',12)
        post(s*3.34,y-2.18,z+2.21,.074,5.24,shade,5,.35)
        box(s*6.52,y+2.59,z+.63,.28,.54,.28,steel,0,red if s<0 else '527b66')
        rail((s*(w/2+.17),y-2,z+2.24),(s*(w/2+.17),y+2,z+2.24))
        box(s*2.76,y+2,z+2.23,1.07,1.86,.81,ash,.15,steel)


def receiver(s,y,z):
    x=s*5.72
    box(x,y,z,2.04,3.36,.19,ash,.24,deck)
    post(x,y,z+.19,.42,1.09,steel)
    box(x,y,z+1.18,1.42,2.57,1.39,steel,.26,pale)
    for j in sides:
        box(x+.66*s,y+.57*j,z+1.44,.22,1.03,.86,shade)
        for i in range(3):
            box(x+.76*s,y+.57*j,z+1.55+.23*i,.08,.97,.055,deck)


def funnel(y,z,fore):
    # Slender oval, raked cap, rolled seams and external steam pipes.
    def section(h,r):
        return [(2.47*r*cos(i*tau/20),y+3.42*r*sin(i*tau/20)-.11*h,z+h)
                for i in range(20)]
    h=12.6 if fore else 12.3
    rows=[section(a,r) for a,r in [(0,1),(h-2.16,.955),(h-2.04,.98),(h-1.88,.98),
                                   (h-.36,.84),(h-.33,.88),(h,.88),(h,.77),(h-1,.73)]]
    for a,b,c in zip(rows,rows[1:],(ash,pale,deck,black,ink,shade,black,ink)):
        join(a,b,c)
    add(rows[-1],ink)
    for a in (2.46,7.21,9.48):
        r=1.014-a*.0042
        join(section(a,r),section(a+.127,r),steel)
    for s in sides:
        for b in (-2.03,1.82):
            rod((s*2.08,y+b,z),(s*1.97,y+b-1.19,z+h-1.49),.137,steel,6)
        if fore:
            for i in range(-2,3):
                b=i*.54
                a=2.397-.118*b*b
                box(s*a,y+b-.69,z+4.12,.122,.38,2.85,deck,dy=-.31)
        else:
            rod((s*1.74,y-2.56,z),(s*1.69,y-3.85,z+h+.23),.129,steel,7)


def destroyer(z):
    # Forward deckhouse on open colonnades.
    box(0,24.36,z,10,21.72,5.84,steel,.79,deck)
    box(0,24.54,z+2.78,13.11,20.21,.22,ash,.62,deck)
    box(0,30.65,11,10.12,9.28,1.28,ash,.88,deck)
    bridge(30.95,12.28,True)
    # Sheltered bridge face, brow and running pipes above the gun deck.
    box(0,35.25,z+2.78,8.31,.59,.22,ash,top=deck)
    for i in range(-3,4):
        rod((i*.92,35.21,z+4.46),(i*.92,35.31,z+4.46),.251,shade,10)
        rod((i*.92,35.31,z+4.46),(i*.92,35.34,z+4.46),.181,glass,10)
    for s in sides:
        box(s*2.54,35.23,z+.12,1.29,.24,1.99,steel,.079)
        box(s*2.54,35.37,z+.19,1.13,.1,1.81,ash,.043)
        post(s*3.77,35.25,z,.103,5.87,shade)
        post(s*.34,35.39,z,.051,5.91,steel,4)
        rail((s*4.12,35.31,z+2.99),(s*.53,35.31,z+2.99))
    for i in range(17):
        h=z+.33*i+.25
        rod((.34,35.4,h),(-.34,35.4,h),.042,ash,4)
    pin=mast(True,23.5,11)
    funnel(18,11,True)
    # The ASROC mount sits between the two uptakes.
    box(0,9.57,z,8,8.04,2.96,steel,.38,deck)
    asroc(10.07,z+2.96)
    box(0,-4.44,z,9.16,20.21,5.84,steel,.68,deck)
    box(0,5.43,z+2.96,7.55,6.13,2.88,steel,.52,deck)
    mast(False,5.59,11)
    funnel(-.38,11,False)
    box(0,-7.8,11,5.78,5.96,3.41,ash,.68,deck)
    director(-7.56,14.41,-1,1.68)
    director(-12.97,11,-1,1.68)
    # Separate raised gun and missile decks with a sheltered working passage.
    box(0,-21.91,z,9.76,14.86,2.94,steel,.52,deck)
    box(0,-38.62,z,8.34,18.62,2.94,ash,.71,deck)
    box(0,-37.45,z+2.72,11.38,22.47,.22,ash,.88,deck)
    circle(0,-25,z+2.953,3.15,.11,shade)
    circle(0,-43.42,z+2.953,3.34,.12,pale)
    for s in sides:
        for i in range(10):
            b=15.42+i*1.92
            post(s*6.31,b,z,.086,2.83,ash,5)
        rail((s*6.41,15,z+3),(s*6.41,34,z+3))
        door(s*5,31.22,z,s)
        vents(s*5,26.2,z+.77,s,4.7)
        lifering(s*6.41,29,z+3.81,s)
        receiver(s,24.52,z+3)
        canisters(s,5.36,8.72,z)
        launch(s,-1.72,z+3.29)
        door(s*4.58,-8.14,z,s)
        vents(s*4.58,-11.57,z+1.13,s,3.62)
        rail((s*2.79,-10.24,14.41),(s*2.79,-5.24,14.41))
        door(s*2.89,-7.12,11,s)
        for a in (-6.02,-9.18):
            post(s*2.94,a,11,.106,3.5,shade)
        box(s*3.64,-13.32,11,.94,1.46,1.24,steel,.09,ash)
        post(s*3.65,-12.26,11,.083,6.79,shade,5,.4)
        door(s*4.88,-20.33,z,s)
        vents(s*4.88,-24.67,z+.72,s,3.57)
        rail((s*4.78,-26.13,z+2.94),(s*4.78,-20.16,z+2.94))
        rail((s*4.44,-13.8,11),(s*4.44,-5.41,11))
        # Short angled bank of three torpedo tubes on the weather deck.
        post(s*5.83,-16.42,z,.65,.74,shade)
        for i in (-1,0,1):
            p=V((s*5.23,-15.11+i*.36,z+1.11+(.44 if not i else 0)))
            a=V((s*1.49,-2.86,0))
            rod(p,p+a,.235,ash,8)
            rod(p+a,p+a*1.044,.255,deck,8)
        companionway(s*5.5,-22,z,3.45,2.94)
        box(s*5.24,-17.59,z+2.74,1.34,3.06,.2,ash,top=deck)
        for b in (-31,-35,-39,-43,-47):
            rod((s*4.16,b,z+.58),(s*5.62,b,z+2.8),.12,steel,4)
        vents(s*4.17,-38.11,z+1,s,3.56)
        door(s*4.17,-45.57,z,s)
        rail((s*5.48,-47.6,z+2.94),(s*5.48,-27.24,z+2.94))
        box(s*3.22,-53.28,z,1.46,3.19,1.23,ash,.12,steel)
    return pin


def aviation(z):
    # Elevated flight deck on exposed transverse frames, with a recessed gallery.
    pad=z+2.88
    box(0,-43.46,z,10.12,23.58,2.62,black,.45,black)
    box(0,-43.55,pad-.26,13.62,23.72,.26,ash,.82,'41474a')
    box(0,-26.32,z,13.95,11.21,2.88,steel,.32,deck)
    box(0,-26.54,pad,9.81,10.56,5.38,ash,.39,deck)
    box(0,-26.54,pad+5.38,10.18,10.97,.23,pale,.49,deck)
    box(0,-31.83,pad,7.76,.31,4.84,ink)
    box(0,-32.03,pad+.05,7.27,.15,4.49,shade)
    for i in range(12):
        box(0,-32.13,pad+.3+i*.366,7.22,.09,.081,steel)
    box(0,-26.54,pad+5.61,3.28,3.86,1.13,steel,.22,deck)
    post(0,-26.54,pad+6.74,.72,.87,shade,10)
    oval(0,-26.54,pad+8.1,.94,.86,.88,steel,12)
    circle(0,-43.57,pad+.02,4.74,.22,white)
    for s in sides:
        stripe(s*5.62,-54.41,pad+.023,s*5.62,-32.37,.13,'d9c887')
        stripe(-5.68,-43.57+s*7.61,pad+.023,5.68,-43.57+s*7.61,.24,white)
        stripe(-s*5.62,-52.42,pad+.025,s*5.62,-34.72,.26,white)
        for j in range(9):
            a=-33.5-2.52*j
            box(s*5.67,a,z,1.36,.14,2.64,shade)
            rod((s*5.13,a,z+.16),(s*6.72,a,z+2.64),.11,shade,4)
            box(s*6.54,a,pad,.39,.45,.094,deck,0,white)
        box(s*4.43,-31.78,pad+3.4,1.01,.77,1.23,steel,.14)
        box(s*4.43,-32.18,pad+3.81,.81,.09,.54,glass)
        box(s*4.91,-26.32,pad+3.08,.18,9.58,.14,shade)
        for a in (-30.61,-28.54,-24.39,-22.18):
            post(s*4.94,a,pad+.18,.084,5.26,steel,6)
            box(s*4.96,a,pad+4.88,.29,.63,.21,pale,0,shade)
        vents(s*4.91,-26.21,pad+3.59,s,2.43)
        door(s*4.91,-23.29,pad,s)
        box(s*3.48,-25.71,pad+5.61,1.56,3.81,1.05,steel,.16,deck)
        vents(s*4.26,-25.68,pad+5.71,s,3.19)
        post(s*2.94,-29.51,pad+5.61,.34,1.31,shade)
        post(s*2.94,-29.51,pad+6.92,.53,.66,pale,10,.76)
        rod((s*4.51,-24.78,pad+10.36),(s*4.51,-29.6,pad+5.62),.029,deck,3)
        vents(s*4.91,-26.35,pad+1.01,s,2.78)
        rail((s*6.77,-31.16,pad),(s*6.77,-21.25,pad))
        rail((s*4.87,-31.41,pad+5.61),(s*4.87,-21.86,pad+5.61))
        post(s*4.51,-24.78,pad+5.61,.101,9.18,steel,5,.29)
        canisters(s,5.94,-30.75,pad)
        post(s*4.76,-30.58,pad+5.61,.19,.95,ash)
        post(s*4.76,-30.58,pad+6.56,.15,.27,orange)
    # The launcher's race is just below flight deck level.
    box(0,-59.23,z,8.12,7.29,1.83,steel,.69,deck)
    circle(0,-59.28,z+1.85,2.92,.15,pale)


def frigate(z):
    box(0,6.07,z,13.98,33.32,2.88,steel,.27,deck)
    box(0,6.51,z+2.88,9.08,31.92,2.62,steel,.68,deck)
    box(0,6.51,z+5.33,9.49,32.15,.17,ash,.58,deck)
    bridge(18.78,11,False)
    pin=mack(-3.17,11)
    box(0,23.06,z,5.8,1.7,2.46,ash,.18,steel)
    circle(0,28.06,z+.019,3.94,.16,'ba5a33')
    asroc(28.06,z)
    for s in sides:
        for a in (1.22,2.98):
            box(s*a,22.46,z+3.68,.96,.28,.72,shade)
            box(s*a,22.61,z+3.74,.81,.08,.57,glass)
        post(s*3.79,22.52,z+2.96,.093,2.49,shade)
        box(s*3.01,23.07,z,1.28,1.61,2.14,steel,.16,pale)
        post(s*4.42,22.73,z,.11,2.86,shade)
        for i in range(9):
            h=z+.24+i*.31
            rod((s*3.91,22.78,h),(s*4.5,22.78,h),.041,ash,4)
    box(0,-15.54,z,8.62,10.44,2.88,steel,.62,deck)
    for s in sides:
        # Raised breakwater, waterway, exposed davits and boat well.
        rod((s*6.79,22.4,z+.26),(s*5.71,42,z+.99),.12,pale,4)
        for b in (25.11,32.7):
            box(s*4.73,b,z+.08,.98,2.12,.83,steel,.12,shade)
        post(s*4.23,36.1,z+.4,.112,4.64,steel,6,.59)
        for t in sides:
            rod((s*4.23,36.1,z+4.81),(s*4.81,36.1+t*2.43,z+.61),.035,deck,3)
        rail((s*6.84,-10,z+2.88),(s*6.84,22.23,z+2.88))
        door(s*4.55,16.29,z+2.88,s)
        door(s*4.55,3.77,z+2.88,s)
        vents(s*4.55,6.98,z+3.68,s,3.54)
        vents(s*4.55,-2.19,z+3.68,s,3.01)
        lifering(s*4.58,14.72,z+4.21,s)
        canisters(s,5.69,9.87,z+2.88)
        receiver(s,-6.74,z+2.88)
        rail((s*4.63,-8.54,11),(s*4.63,14.54,11))
        post(s*4.28,5.38,11,.081,7.71,steel,6,.31)
        canisters(s,3.35,9.85,11)
        box(s*2.83,4.57,11,2.15,4.24,1.27,steel,.21,deck)
        vents(s*3.92,4.61,11.17,s,3.29)
        box(s*3.23,-7.36,11,1.78,2.94,1.54,steel,.21,ash)
        post(s*3.38,-7.42,12.54,.33,.79,shade)
        post(s*3.38,-7.42,13.33,.56,.44,pale,10,.75)
        launch(s,-15.66,z+2.34)
        rail((s*4.11,-20.46,z+2.88),(s*4.11,-10.76,z+2.88))
    aviation(z)
    return pin


def draw(key,z):
    ddg=key=='adams'
    pin=destroyer(z) if ddg else frigate(z)
    y=42.12
    post(0,y,z+.21,2.66,.59,steel,24,.91)
    circle(0,y,z+.82,2.23,.16,shade)
    limits,mounts=[],[]
    def mount(part,y,h,sign,keys):
        x,a,b=part(y,h,sign,limits)
        limits.append(len(base.v))
        mounts.append(dict(base=[0,h,-y],joint=[x,b-h,y-a],
                           keys=[[t,yaw,sign*pitch] for t,yaw,pitch in keys]))
    # Independent inspection loops. The twin rails dip before the return
    # sweep, while the boxed bank stays level through the second turn.
    if ddg:
        mount(gun,y,z+.8,1,[(0,0,0),(3,19,9),(5,19,9),(8,-17,-7),(10,-17,-7),(12,0,0)])
        mount(gun,-25,z+2.94,-1,[(0,0,0),(2,-23,16),(4,-23,16),(9,26,8),(12,0,0)])
        mount(tartar,-43.42,z+2.94,-1,[(0,0,0),(1,0,0),(4,32,11),(6,32,11),(7,32,-2),(10,-21,-17),(12,0,0)])
    else:
        mount(gun,y,z+.8,1,[(0,0,0),(2,-22,-5),(4,-22,-5),(9,27,14),(12,0,0)])
        mount(sparrow,-59.28,z+1.83,-1,[(0,0,0),(4,34,21),(6,34,21),(8,-19,21),(10,-19,9),(12,0,0)])
    bake_recesses(strength=.77,reach=2.74)
    finish(*pin,(limits,mounts))
