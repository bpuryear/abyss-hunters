"""CVN-68's outboard batteries, local +Y trained abeam."""
from slip import *


def _phalanx(limits,weathered=False):
    # Adapted from the Atlantic 12 USS King study, 0a05159a.
    body, edge, light = '94a6ac', 'b6c2c3', 'cdd4d1'
    seam, shadow, iron = '637681', '394b56', '192633'
    ivory, chalk = 'fff3dc', 'fff8ea'
    if weathered:
        # On the stern pair a narrow worn edge helps separate the cluster
        # from the dark water behind the barrels at low light.
        ivory, chalk, shadow = 'ffe8df', 'fff5ee', '4a5962'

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
        color = '51616a' if weathered and i in (1,2) else '17212b'
        rod((x, .785, z), (x, 2.2, z), .026, color, 6)
        add([(x+.019*cos(k*tau/6), 2.201, z+.019*sin(k*tau/6))
               for k in reversed(range(6))], '0b141a')
    sleeve(1.437, 1.49, .103, shadow)
    sleeve(2.085, 2.146, .103, seam if weathered else iron)
    return .3, h, 0


def _sparrow(limits):
    # Vinson, 6 May 1986. Two smooth-sided banks above a narrow round
    # column. Local +Y faces the breakaway covers, Z is up.
    h=2.48
    post(0,0,0,1.29,.123,shade,18)
    post(0,0,.123,1.31,.038,'b25043',18)
    post(0,0,.161,1.3,.102,steel,18,.96)
    post(0,0,.263,.56,.041,deck,14)
    limits.append(len(base.v))
    post(0,0,.294,.503,.015,steel,16)
    post(0,0,.308,.487,1.542,ash,16)
    post(0,0,.89,.508,.069,steel,16)
    post(0,0,1.75,.494,.088,shade,16)
    box(0,-.09,1.815,.883,1.63,1.055,shade,.16,ash)
    box(0,-.09,2.87,.89,1.66,.055,pale,.163)
    for s in sides:
        box(0,.484*s,1.042,.38,.047,.536,shade)
        box(0,.51*s,1.068,.338,.034,.484,ash)
    rod((-.49,0,h),(.49,0,h),.29,deck,10)

    limits.append(len(base.v))
    for s in sides:
        x=1.23*s
        rod((.45*s,0,h),(.59*s,0,h),.33,steel,10)
        box(x,0,h-.71,1.42,4.02,1.42,ash,.035,pale)
        # Longitudinal top spine, cast transverse keeper and vent cap.
        box(x,0,h+.708,.139,3.85,.067,steel,top=ash)
        box(x,.57,h+.707,1.46,.252,.083,ash,top=pale)
        box(1.95*s,.57,h+.048,.072,.258,.744,ash,top=pale)
        post(x,.57,h+.785,.106,.193,ash,8,1.42)
        post(x,.57,h+.977,.185,.077,pale,8,.86)
        # Small contrasting data plates and banks of horizontal louvers.
        def label(y,z,w,b,d,color):
            add([(s*(1.94+d),y+u,h+z+v) for u,v in
                 [(-w,-b),(w,-b),(w,b),(-w,b)][::s]],color)
        label(-1.51,-.417,.187,.118,.009,'c25846')
        label(-1.087,-.417,.18,.118,.009,'e2e0d5')
        label(-1.087,-.366,.16,.047,.013,'9c3c33')
        for v in (-.4,.211):
            label(-.544,v,.216,.156,.009,steel)
            for i in (-1,0,1):
                label(-.544,v+i*.071,.176,.014,.014,shade)
        for end in sides:
            box(x,2.022*end,h-.726,1.451,.066,1.452,shade)
            # Thin rim with a dark seam around each individual door.
            for a in (-.35,.35):
                for b in (-.35,.35):
                    def face(radius,y):
                        return [(x+a+u*radius,y*end,h+b+v*radius)
                                for u,v in [(1,-1),(-1,-1),(-1,1),(1,1)][::end]]
                    add(face(.345,2.061),'e0ded3' if end>0 else steel)
                    add(face(.314,2.069),deck)
                    if end>0:
                        # Shallow, convex seals. Smooth across the four
                        # cheeks without softening the hard square frame.
                        rings=[face(r,y) for r,y in
                               [(.296,2.073),(.225,2.166),(.084,2.214)]]
                        start=len(base.f)
                        join(rings[0],rings[1],shade)
                        join(rings[1],rings[2],steel)
                        add(rings[2],steel)
                        smooth.extend(range(start,len(base.f)))
                    else:
                        add(face(.288,2.076),ash)
            for u in (-.683,.683):
                for v in (-.36,.36):
                    box(x+u,2.063*end,h+v-.024,.143,.062,.048,pale)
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


def _island_shelf(x,y,z):
    # Small gallery supported from the outer wall below the island bridge.
    box(x-.36,y,z-.264,4.66,4.86,.264,ash,.47,deck)
    for a in (-1.56,0,1.56):
        rod((x-2.6,y+a,z-2.71),(x+1.67,y+a,z-.215),.177,shade,4)
    for a in sides:
        rail((x+1.5,y+a*2.31,z),(x-2.28,y+a*2.31,z),.78)
    rail((x+1.83,y-2.02,z),(x+1.83,y+2.02,z),.78)


def draw(H,L,flight):
    # CVN-68's 1983–84 conversion replaced three Mk 25s with two Mk 29s.
    # The three Phalanx positions follow the 1986 bow and 1987 quarter views.
    limits,mounts=[],[]
    for i,(s,a,artist) in enumerate([
        (-1,86,_phalanx),(-1,-132,_sparrow),(-1,-155,_phalanx),
        (1,102,_sparrow),(1,-13,_phalanx)]):
        if s==1 and artist==_phalanx:
            x,z=33.9,H+5.08
            _island_shelf(x,a,z)
        else:
            z=H-4.9
            x=s*(max(s*flight((a+d)/L,s) for d in range(-4,5))+(4.75 if a==-132 else 3.8))
            _shelf(s,s*x,a,z,4.55)
        circle(x,a,z+.015,1.66 if artist==_phalanx else 2.19,.071,
               'cfb773' if artist==_phalanx else 'b35845')
        start=len(base.v)
        f,h,stow=artist(limits)
        c,r=cos(radians(stow)),sin(radians(stow))
        for j in range(start,len(base.v)):
            u,v,w=base.v[j]
            if j>=limits[-1]:
                v,w=f+(v-f)*c-(w-h)*r,h+(w-h)*c+(v-f)*r
            base.v[j]=(x+s*v,a-s*u,z+w)
        limits.append(len(base.v))
        turn=s*(1 if a>0 else -1)
        yaw,pitch=(27,11) if artist==_phalanx else (19,9)
        offset=(0,.92,.34,1.30,1.18)[i]
        yaw-=i%3*2
        keys=[(0,0,0),(.3+offset,0,0),(2.55+offset,yaw,pitch),
              (4.12+offset,yaw,pitch),(8+offset,-yaw+4,4-pitch if stow else 4),
              (10+offset*.6,-yaw+4,4-pitch if stow else 4),(12,0,0)]
        keys=[(round(t*24)/24,b,e) for t,b,e in keys]
        mounts.append(dict(base=[x,z,-a],joint=[s*f,h,0],side=s,
                           keys=[[t,turn*b,s*e] for t,b,e in keys]))
    return limits,mounts
