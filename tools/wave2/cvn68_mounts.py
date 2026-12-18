"""CVN-68's outboard batteries, local +Y trained abeam."""
from slip import *


def _phalanx(limits):
    # Adapted from the Atlantic 12 USS King study, 0a05159a.
    body, edge, light = '94a6ac', 'b6c2c3', 'cdd4d1'
    seam, shadow, iron = '637681', '394b56', '192633'
    ivory, chalk = 'fff3dc', 'fff8ea'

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
        for s in sides:
            for a in sides:
                trim(.614*s,.42+.188*a,.056,.082,.021,edge)
    box(0, 0, .84, 1.8, 1.8, .065, seam, .08, shadow)
    rod((0, 0, .905), (0, 0, 1.01), .81, shadow, 16)

    # The 1986 Saratoga view shows a wide fixed plinth. Only the circular
    # race above it trains. Corner sockets and door catches stay with the deck.
    for s in sides:
        for a in sides:
            post(.795*s,.795*a,.835,.088,.125,body,6)
            add([(.795*s+.064*cos(i*tau/6),.795*a+.064*sin(i*tau/6),.961)
                 for i in range(6)],iron)

    # Tiny handles use open triangular tubes. The ends run into the panels
    # or the adjacent rail, so the end caps would be hidden.
    def bar(a,b,r,color):
        a,b=V(a),V(b)
        axis=(b-a).normalized()
        u=axis.orthogonal().normalized()*r
        v=axis.cross(u)
        offsets=[u*cos(i*tau/3)+v*sin(i*tau/3) for i in range(3)]
        join([a+w for w in offsets],[b+w for w in offsets],color)

    limits.append(len(base.v))
    post(0,0,1,.838,.103,body,16)
    post(0,0,1.103,.84,.032,edge,16)
    box(0,-.294,1.13,1.22,.776,1.59,seam,.055)
    # The small early drum shows between two open cheeks. Its raised hub
    # and diagonal fitting are visible through the bottom of the cradle.
    rod((0,.04,1.773),(0,.54,1.773),.387,shadow,16)
    rod((0,.54,1.773),(0,.588,1.773),.363,edge,16)
    rod((0,.588,1.773),(0,.615,1.773),.309,body,16)
    rod((0,.61,1.773),(0,.726,1.773),.117,seam,10)
    rod((-.131,.72,1.58),(.07,.697,1.87),.093,shadow,8,.68)
    rod((-.131,.72,1.58),(.118,.725,1.52),.077,edge,6,.64)
    for s in sides:
        def cheek(z, outer, fore, aft):
            return [(s*x, y, z) for x, y in [
                (.374, aft), (outer, aft), (outer, fore), (.374, fore)]][::s]
        shell([cheek(*row) for row in [
            (1.125,.674,.811,-.664),(1.51,.728,.729,-.668),
            (2.16,.728,.54,-.668),(2.711,.626,.462,-.58)]],
            [seam,body,'a3b2b7'])
        # Stand-off access doors with clipped corners. Match the changing
        # rake of the casting instead of sinking the covers into the slope.
        def door(z, depth, width, height, slope, offset, vertical):
            def point(y,h,d):
                return (s*(depth+d+slope*h),y-.06,z+h)
            def plate(w,h,d):
                return [point(y,v,d) for y,v,_ in ring(0,0,0,w,h,.055)[::s]]
            add(plate(width+.037,height+.035,.008),shadow)
            shell([plate(width,height,.01),plate(width,height,.04)],[body])
            def grip(t,d):
                return point(offset if vertical else t,t if vertical else 0,d)
            for t in (-.085,.085):
                bar(grip(t,.028),grip(t,.096),.016,seam)
            bar(grip(-.089,.096),grip(.089,.096),.018,edge)
        door(1.32,.701,.514,.32,.14,.118,True)
        door(1.838,.728,.606,.54,0,0,False)
        door(2.418,.678,.848,.382,-.194,.298,True)
        # Open treads on short gussets. The dark gaps matter in profile.
        for z,y in [(1.43,.749),(1.786,.649),(2.142,.55),(2.484,.492)]:
            box(s*.556,y+.091,z,.278,.054,.036,edge)
            for x in (.445,.663):
                bar((s*x,y-.035,z-.063),(s*x,y+.107,z+.016),.026,body)

    # Open mouth around the moving sleeve. A dark rear wall gives depth
    # through the aperture at oblique angles without a painted black muzzle.
    h=2.43
    box(0,.143,2.152,.834,.312,.536,shadow)
    box(0,.315,h-.229,.795,.044,.45,iron)
    for s in sides:
        box(.405*s,.462,h-.24,.05,.372,.494,shadow,top=edge)
    for v in (2.157,2.691):
        box(0,.348,v,.872,.508,.035,seam,top=edge)
    box(0,-.026,2.707,1.25,1.089,.048,body,.061,edge)
    post(0,-.012,2.755,.594,.079,seam,16)

    # The early white cover has a high split line, lifting loops and
    # staggered grabs. No later side optics or heavy barrel shroud.
    profile=[(2.834,.566),(3.984,.566),(4.112,.566),(4.13,.566),(4.277,.547),
             (4.413,.49),(4.53,.4),(4.62,.283),(4.677,.147),(4.696,.035)]
    shell([[(r*cos(i*tau/18),-.012+r*sin(i*tau/18),z)
            for i in range(18)] for z,r in profile],
          [ivory,ivory,'a0a9a6',ivory,ivory,ivory,chalk,chalk,chalk],True)
    for i in range(6):
        a=tau*i/6
        def stud(r,t,z):
            return (r*cos(a)-t*sin(a),-.012+r*sin(a)+t*cos(a),z)
        for t in (-.079,.079):
            bar(stud(.542,t,4.142),stud(.591,t,4.062),.014,edge)
        bar(stud(.591,-.08,4.062),stud(.591,.08,4.062),.015,chalk)
        if i in (0,3):
            for z,offset in [(2.974,.104),(3.352,-.104),(3.668,.104),(3.94,.104)]:
                for t in (-.065,.065):
                    bar(stud(.514,t+offset,z-.031),stud(.607,t+offset,z),.021,edge)
                bar(stud(.607,offset-.067,z),stud(.607,offset+.067,z),.016,ivory)

    limits.append(len(base.v))
    def sleeve(y, end, r, color, taper=1):
        rod((0, y, h), (0, end, h), r, color, 8, taper)
    sleeve(.32, .729, .16, shadow, .83)
    sleeve(.729, .798, .132, seam, .78)
    sleeve(.799, 2.139, .041, iron)
    for i in range(6):
        angle = tau*i/6
        x = .069*cos(angle)
        z = h+.069*sin(angle)
        rod((x, .785, z), (x, 2.2, z), .026, '17212b', 6)
        add([(x+.019*cos(k*tau/6), 2.201, z+.019*sin(k*tau/6))
               for k in reversed(range(6))], '0b141a')
    sleeve(1.437, 1.49, .103, shadow)
    sleeve(2.085, 2.146, .103, iron)
    return .3, h, 0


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
