"""CVN-68's outboard batteries, local +Y trained abeam."""
from slip import *


def _phalanx(limits):
    # Adapted from the Atlantic 12 USS King study, 0a05159a.
    body, edge, light = '94a6ac', 'b6c2c3', 'cdd4d1'
    seam, shadow, iron = '637681', '394b56', '192633'
    ivory, chalk = 'e5e5db', 'f4f3e9'

    def shell(rows, colors, blend=False):
        add(rows[0][::-1], colors[0])
        for lo, hi, color in zip(rows, rows[1:], colors):
            for i in range(len(lo)):
                if blend:
                    smooth.append(len(base.f))
                add([lo[i-1], lo[i], hi[i], hi[i-1]], color)
        add(rows[-1], colors[-1])

    # Cabinet with recessed access covers, corner posts and keeper plates.
    box(0, 0, 0, 1.8, 1.8, .09, seam, .07)
    box(0, 0, .09, 1.74, 1.74, .75, body, .08)
    for x in (-.824, .824):
        for y in (-.824, .824):
            rod((x, y, .07), (x, y, .87), .071, edge, 7)
    for i in range(4):
        def trim(a, z, width, height, depth, color):
            x, y = [(0, 1), (1, 0), (0, -1), (-1, 0)][i]
            add([(x*(.87+depth)+y*u, y*(.87+depth)-x*u, v)
                   for u, v in [(a+width/2, z), (a-width/2, z),
                                (a-width/2, z+height), (a+width/2, z+height)]], color)
        trim(0, .125, 1.52, .68, .005, shadow)
        trim(0, .145, 1.48, .64, .01, body)
        trim(0, .164, 1.45, .6, .014, body)
        trim(0, .43, .204, .072, .018, seam)
        trim(0, .482, .15, .014, .022, light)
    box(0, 0, .84, 1.8, 1.8, .065, seam, .08, shadow)
    rod((0, 0, .905), (0, 0, 1.01), .81, shadow, 16)

    limits.append(len(base.v))
    box(0, 0, 1, 1.76, 1.72, .16, body, .12, edge)
    box(0, 0, 1.16, 1.53, 1.45, .42, seam, .06)
    box(0, -.27, 1.58, 1.28, .91, .82, body)
    # Two rising shoulders with the small early drum between them.
    rod((0, .15, 2), (0, .76, 2), .315, shadow, 12)
    rod((0, .76, 2), (0, .802, 2), .294, body, 12)
    rod((0, .8, 2), (0, .89, 2), .127, seam, 8, .8)
    box(0, .68, 1.575, .42, .32, .27, edge, .04, dy=.07, t=.8)
    for s in (-1, 1):
        def cheek(z, outer, fore, aft):
            return [(s*x, y, z) for x, y in [
                (.327, aft), (outer, aft), (outer, fore), (.327, fore)]][::s]
        shell([cheek(*row) for row in [
            (1.155, .758, .81, -.752), (1.59, .758, .81, -.752),
            (2.15, .737, .552, -.748), (2.41, .672, .44, -.66)]],
            [body, 'a3b2b7', edge])
        # Dark sloping edging and the exposed diagonal steps on USS King.
        rod((s*.35,.83,1.58),(s*.35,.448,2.38),.038,shadow,5)
        rod((s*.732,.83,1.58),(s*.655,.448,2.38),.036,seam,5)
        # Steps along the inclined forward faces.
        for z, y in [(1.68, .787), (2.02, .63), (2.36, .486)]:
            box(.514*s, y, z, .298, .181, .034, edge)
        box(.757*s, -.24, 1.228, .024, .741, .279, seam)
        box(.771*s, -.24, 1.25, .02, .69, .234, body)
    box(0, -.055, 2.41, 1.338, 1.198, .044, shadow, .05)
    box(0, -.055, 2.454, 1.354, 1.224, .518, body, .055, dy=.058, t=.88)
    box(0, .012, 2.972, 1.192, 1.096, .06, edge, .049)
    box(0, .56, 2.461, .91, .094, .485, shadow)
    box(0, .604, 2.491, .747, .036, .383, iron)
    for s in (-1, 1):
        box(s*.535, .508, 2.706, .159, .203, .152, edge, .024)
        rod((s*.535, .603, 2.782), (s*.535, .64, 2.782), .061, seam, 8)
    # The radome is part of the rotating body. Fine bands suggest the
    # removable cover and the break under the rounded cap.
    profile = [(3.03, .55), (3.082, .55), (3.082, .518),
               (4.16, .518), (4.173, .518), (4.306, .501),
               (4.433, .449), (4.541, .366), (4.623, .259),
               (4.677, .134), (4.696, .044)]
    shell([[(r*cos(i*tau/14), -.012+r*sin(i*tau/14), z)
            for i in range(14)] for z, r in profile],
          [seam, light, ivory, light, ivory, ivory, ivory, chalk, chalk, chalk], True)

    limits.append(len(base.v))
    def sleeve(y, end, r, color, taper=1):
        rod((0, y, 2.66), (0, end, 2.66), r, color, 8, taper)
    sleeve(.32, .729, .16, shadow, .83)
    sleeve(.729, .798, .132, seam, .78)
    sleeve(.799, 2.139, .041, iron)
    for i in range(6):
        angle = tau*i/6
        x = .069*cos(angle)
        z = 2.66+.069*sin(angle)
        rod((x, .785, z), (x, 2.2, z), .026, '293844', 6)
        add([(x+.019*cos(k*tau/6), 2.201, z+.019*sin(k*tau/6))
               for k in reversed(range(6))], '0b141a')
    sleeve(1.437, 1.49, .103, shadow)
    sleeve(2.085, 2.146, .103, iron)
    return .3, 2.66, 0


def _sparrow(limits):
    # Mk 29. The two four-cell packs elevate on a common transverse shaft.
    h = 2.48
    post(0,0,0,1.26,.17,steel,12,.93)
    post(0,0,.17,1.01,.14,black,12)
    limits.append(len(base.v))
    post(0,0,.30,1.07,.16,ash,12)
    box(0,0,.46,.9,1.92,2.27,steel,.1,pale,t=.75)
    for s in sides:
        box(0,.87*s,.75,.52,.15,1.27,shade,dy=-.14*s)
        box(0,.9*s,.79,.46,.13,1.18,ash,dy=-.13*s)
    rod((-.49,0,h),(.49,0,h),.29,deck,10)

    limits.append(len(base.v))
    for s in sides:
        x = 1.23*s
        rod((.45*s,0,h),(.59*s,0,h),.33,steel,10)
        box(x,0,h-.705,1.42,4.05,1.41,ash,.04,pale)
        for y in (-1.81,-.64,.64,1.81):
            box(x,y,h-.735,1.48,.093,1.47,steel,top=ash)
        for a in (-.35,.35):
            box(x+a,0,h+.705,.056,4.03,.056,steel)
            box(1.94*s,0,h+a,.093,4,.06,steel)
        for end in sides:
            box(x,2.055*end,h-.73,1.46,.085,1.46,shade)
            for a in (-.35,.35):
                for b in (-.35,.35):
                    # Recessed seals and pale end doors with small centre markings.
                    for size,offset,color in ((.664,2.10,black),(.593,2.109,ash if end>0 else steel),
                                              (.165,2.118,shade)):
                        add([(x+a+i*size/2,offset*end,h+b+j*size/2)
                             for i,j in ((1,-1),(-1,-1),(-1,1),(1,1))[::end]],color)
    return 0,h,12


def _shelf(s,x,y,z,l):
    # The diagonal outer cheeks step back to deep webs below the gallery.
    def outline(h,edge,cut):
        return [(s*a,y+b,z+h) for a,b in [
            (14,-l),(edge-cut,-l),(edge,-l+cut),(edge,l-cut),(edge-cut,l),(14,l)]][::s]
    loft([outline(-3.89,x-3,1.2),outline(-1.57,x+2.44,1.52),
          outline(-.31,x+2.44,1.52)],shade)
    loft([outline(-.31,x+2.51,1.52),outline(0,x+2.51,1.52)],ash,deck)
    for d in (-l+2,0,l-2):
        def web(offset):
            return [(s*u,y+d+offset,z+v) for u,v in [
                (x-8,-3.69),(x+2.39,-1.48),(x-3.8,-4.79),(x-8,-4.79)]][::s]
        loft([web(-.16),web(.16)],deck)
        rod((s*(x-3.8),y+d,z-4.79),(s*(x+2.39),y+d,z-1.48),.17,steel,4)
    a=s*(x+2.47)
    # Open outboard rail with a low kick plate beneath the firing arcs.
    box(a,y,z,.11,2*l-3.14,.17,steel)
    for i in range(7):
        post(a,y+(l-1.6)*(i/3-1),z,.047,.77,ash,4)
    for sign in sides:
        b=y+sign*(l-.09)
        rail((s*(x+.88),b,z),(s*(x-4.3),b,z),.77)
        for h in (.42,.76):
            rod((a,y+sign*(l-1.6),z+h),(s*(x+.88),b,z+h),.046,ash,4)
        box(s*(x-2.8),y+sign*(l-.8),z,.71,.84,1.16,steel,.05,pale)
        box(s*(x-2.43),y+sign*(l-.8),z+.12,.06,.71,.94,shade)
        box(s*(x-2.39),y+sign*(l-.8),z+.16,.04,.65,.86,ash)
    for h in (.42,.76):
        rod((a,y-l+1.6,z+h),(a,y+l-1.6,z+h),.046,ash,4)


def draw(H,L,flight):
    limits,mounts = [],[]
    z=H-4.9
    for s,y,artists in [(-1,83,(_phalanx,_sparrow)),(-1,-65,(_phalanx,)),
                        (1,102,(_sparrow,)),(1,-124,(_sparrow,_phalanx))]:
        stations=[y+3.5,y-3.5] if len(artists)==2 else [y]
        x=s*(max(s*flight((a+d)/L,s) for a in stations for d in range(-4,5))+3.8)
        _shelf(s,s*x,y,z,4.55+abs(y-stations[0]))
        for a,artist in zip(stations,artists):
            circle(x,a,z+.015,2.19,.071,"cfb773")
            start=len(base.v)
            f,h,stow=artist(limits)
            c,r=cos(radians(stow)),sin(radians(stow))
            for i in range(start,len(base.v)):
                u,v,w=base.v[i]
                if i>=limits[-1]:
                    v,w=f+(v-f)*c-(w-h)*r,h+(w-h)*c+(v-f)*r
                base.v[i]=(x+s*v,a-s*u,z+w)
            limits.append(len(base.v))
            turn=s*(1 if a>0 else -1)
            yaw,pitch=(27,11) if artist==_phalanx else (19,9)
            # Stagger the readiness sweep. The two mounts on one shelf
            # must not start, stop and reverse together.
            i=len(mounts)
            offset=(0,.92,.34,1.30,.53,1.18)[i]
            yaw-=i%3*2
            keys=[(0,0,0),(.3+offset,0,0),(2.55+offset,yaw,pitch),
                  (4.12+offset,yaw,pitch),(8+offset,-yaw+4,4-pitch if stow else 4),
                  (10+offset*.6,-yaw+4,4-pitch if stow else 4),(12,0,0)]
            keys=[(round(t*24)/24,b,e) for t,b,e in keys]
            mounts.append(dict(base=[x,z,-a],joint=[s*f,h,0],side=s,
                               keys=[[t,turn*b,s*e] for t,b,e in keys]))
    return limits,mounts
