"""Hull, after house, searchlight and underwater gear for the early Take fit."""
from math import cos, sin, tau, ceil

steel, pale, shadow = '#72787b', '#959b9e', '#434b50'
deck, soot, red = '#775442', '#22272b', '#75362e'

# z, deck half breadth, sheer. The rounded forecastle break is abaft
# the forward pair of singles. Retain the original transom and raked bow.
frames = [
    (-50,.066,5.85),(-48,.83,5.58),(-45,1.74,5.19),(-41,2.56,4.77),
    (-37,3.17,4.45),(-33,3.59,4.45),(-28,3.99,4.45),(-23,4.27,4.45),
    (-19,4.46,4.45),(-14,4.6,4.45),(-13.28,4.64,4.19),(-12.6,4.67,3.18),
    (-11.8,4.69,2.66),(-11,4.7,2.55),(-6,4.7,2.55),(2,4.7,2.55),
    (14,4.7,2.55),(21,4.55,2.55),(29,4.25,2.55),(34,3.97,2.55),
    (39,3.68,2.55),(44,3.28,2.55),(47,2.95,2.55),(49,2.56,2.55),
    (49.75,2.12,2.55),(50,1.53,2.55)
]


def hull(b):
    rows = []
    for z,w,h in frames:
        bow = max(0,(-z-23)/27)**2.6
        tail = max(0,(z-16)/34)**2
        k = -3.33+2.57*min(1,tail*1.45)+.32*bow
        m = w*(1-.91*tail)
        rows.append([(m*.45,k,z+2.76*bow-9.7*tail**2),
                     (m*.72,k+.13,z+2.67*bow-7.9*tail**2),
                     (m*.88,k+.34,z+2.55*bow-6.6*tail**2),
                     (w*(.97-.41*tail),k+.83-.38*tail,z+2.26*bow-4.2*tail**2),
                     (w*(.996-.16*tail),-.16,z+1.93*bow-1.24*tail**2),
                     (w*(.997-.11*tail),.26,z+1.84*bow-.64*tail**2),
                     (w*(.999-.03*tail),h*.6,z+.71*bow-.16*tail),
                     (w,h-.136,z+.04*bow), (w,h,z)])
    colors = [red,red,red,'#65322e',soot,steel,steel,'#868e90']

    def side(s,p):
        return s*p[0],p[1],p[2]

    for i in range(1,len(rows)):
        a,c = rows[i-1],rows[i]
        z,w,h = frames[i-1]
        t,v,k = frames[i]
        b.face(red,side(-1,a[0]),a[0],c[0],side(-1,c[0]))
        strip = deck if -37 <= z < -14 or 16 <= z < 39 else '#505559'
        b.face(strip,a[-1],side(-1,a[-1]),side(-1,c[-1]),c[-1])
        for s in [-1,1]:
            for j,paint in enumerate(colors):
                points = [side(s,p) for p in (a[j],a[j+1],c[j+1],c[j])]
                b.face(paint,*(points if s>0 else points[::-1]),smooth=j not in (4,7))
            if not b.fine:
                continue
            # Stanchions follow the actual sheer. The lower cable is finer.
            n = ceil((t-z)/2.48)
            for j in range(n):
                f = j/n
                y = h+f*(k-h)
                x = s*(w+f*(v-w)-.07)
                u = z+f*(t-z)
                b.tube(steel,(x,y,u),(x,y+.84,u),.036,3)
            for height in [.42,.84]:
                b.tube(pale,(s*(w-.07),h+height,z),(s*(v-.07),k+height,t),.023,3)
            if -37 <= z < -14 or 21 <= z < 44:
                for j in range(n):
                    f = (j+.5)/n
                    if (i+j)%6==0:
                        continue
                    x = s*(w+f*(v-w))
                    p = (x,h-.91,z+f*(t-z))
                    b.tube(soot,(x-s*.057,p[1],p[2]),(x+s*.034,p[1],p[2]),.137,7)
    for s in [-1,1]:
        line = rows[0 if s<0 else -1]
        for j,paint in enumerate(colors):
            a,c = line[j],line[j+1]
            b.face(paint,side(-s,a),side(s,a),side(s,c),side(-s,c))
    forecastle(b)
    aft(b)
    stations(b)
    underwater(b)


def forecastle(b):
    # Raised single 25 mm triple mount, supported on a cut-back deckhouse.
    b.box(steel,0,4.45,-24.3,3.13,2.02,4.02,.42)
    b.box(shadow,0,6.47,-24.7,4.63,.13,4.76,.75)
    b.box(steel,0,6.6,-24.7,4.7,.08,4.8,.79)
    b.tube(shadow,(0,4.45,-33.5),(0,4.49,-33.5),2.43,16)
    b.tube(steel,(0,5.8,-49.7),(0,8.68,-49.7),.058)
    for s in [-1,1]:
        x = s*1.21
        b.tube(shadow,(x,4.83,-41.7),(x,5.69,-41.7),.42,8)
        b.tube(pale,(x,5.65,-41.7),(x,5.83,-41.7),.51,8)
        b.tube(soot,(x,5.13,-41.7),(.71*s,5.42,-46.4),.091)
        b.box(steel,s*3.4,4.36,-14.42,1.71,.09,1.76,.22)
        if not b.fine:
            continue
        b.tube(soot,(1.26*s,4.32,-45.8),(1.67*s,4.32,-45.8),.39,10)
        b.tube(shadow,(1.59*s,4.33,-45.8),(1.84*s,3.08,-45.41),.13)
        b.tube(soot,(1.65*s,3.11,-45.94),(2.02*s,3.11,-44.98),.13)
        for d in [-1,1]:
            b.tube(soot,((1.84+.17*d)*s,3.11,-45.45+.46*d),
                   ((1.84+.22*d)*s,3.57,-45.45+.54*d),.144)
        for z in [-38.1,-29.5]:
            b.box(shadow,s*2.24,4.45,z,.48,.22,1.44)
            for u in [z-.37,z+.37]:
                b.tube(steel,(s*2.24,4.65,u),(s*2.24,5.24,u),.157)
                b.tube(pale,(s*2.24,5.24,u),(s*2.24,5.33,u),.21)
        for z in [-25.9,-24.6,-23.3]:
            b.tube(shadow,(1.52*s,5.81,z),(1.64*s,5.81,z),.15,8)
            b.tube(steel,(1.55*s,5.76,z),(2.3*s,6.49,z),.086,3)
        for z in [-20,-18,-16]:
            b.tube(shadow,(2.21*s,4.46,z),(3.81*s,4.46,z),.027,3)


def aft(b):
    # Two levels of the after deckhouse. A searchlight sits ahead of the
    # short mainmast. No late-war ladder array on this early fit.
    b.box(steel,0,2.55,21,3.89,2.34,8.7,.46)
    b.box(shadow,0,4.89,21,4.54,.16,8.95,.52)
    b.box(steel,0,5.05,21,4.62,.07,9,.61)
    b.tube(shadow,(0,5.12,17.79),(0,5.64,17.79),.25,8)
    with b.part('Searchlight',(0,5.64,17.79),'y',.81,1):
        b.tube(steel,(0,5.64,17.79),(0,5.85,17.79),.37,10)
        for s in [-1,1]:
            x = s*.6
            b.tube(steel,(0,5.82,17.79),(x,5.97,17.79),.088)
            b.tube(pale,(x,5.97,17.79),(x,6.59,17.79),.081)
        b.tube(steel,(0,6.57,18.23),(0,6.57,17.34),.54,12)
        b.tube(soot,(0,6.57,17.34),(0,6.57,17.24),.59,12)
        b.tube('#a6b6b9',(0,6.57,17.24),(0,6.57,17.21),.49,12)
    b.tube(steel,(0,5.12,19.36),(0,12.96,19.78),.147,7)
    b.tube(soot,(0,12.96,19.78),(0,13.63,19.81),.084)
    b.tube(steel,(-2.43,11.62,19.71),(2.43,11.62,19.71),.086)
    b.tube(steel,(0,2.55,49.72),(0,5.7,49.72),.065)
    for s in [-1,1]:
        b.tube(steel,(1.06*s,5.12,19.78),(0,10.97,19.69),.096)
        b.tube(shadow,(.28*s,19.14,-11.08),(.28*s,13.04,19.78),.027,3)
        b.tube(shadow,(1.93*s,17.86,-11.24),(1.92*s,11.62,19.71),.019,3)
        # Depth-charge rails and transverse drums.
        x = 1.17*s
        for d in [-1,1]:
            b.box(steel,x+d*.32,2.55,45.81,.096,.41,7.67)
        for j in range(6):
            z = 42.63+j*.8
            b.tube('#444d49',(x-.37,2.99,z),(x+.37,2.99,z),.325,8)
            if b.fine:
                for a in [-.27,.27]:
                    b.tube(shadow,(x+a,2.99,z),(x+a+.059,2.99,z),.351,8)
        if not b.fine:
            continue
        for z in [26.7,28.1,36.86,38.32]:
            b.tube(shadow,(2.79*s,2.55,z),(2.79*s,3.15,z),.37,7)
            b.tube(steel,(2.79*s,2.98,z),(3.32*s,3.47,z),.23,7)
        for z in [17.6,20.7,22.1,23.5]:
            b.tube(soot,(s*1.89,4.23,z),(s*1.99,4.23,z),.146,8)
        b.box(pale,1.96*s,2.76,19.06,.11,1.91,.82)
        b.tube(steel,(1.96*s,4.31,18.8),(2.12*s,4.31,18.8),.13)
        b.tube(pale,(1.82*s,2.55,26.76),(1.82*s,5.32,25.37),.052,3)
        for i in range(9):
            b.box(steel,1.34*s,2.58+i*.29,26.71-i*.15,.84,.074,.29)
        b.tube(shadow,(2.42*s,11.62,19.71),(1.56*s,5.12,18.39),.033,3)
        b.tube(steel,(0,10.11,19.62),(2.42*s,11.62,19.71),.06,3)


def underwater(b):
    # Twin shafts, mirrored blade skew and a single centreline rudder.
    blade = None
    for y,z,w,l in [(-3.17,44.68,.103,2.38),(-2.93,44.37,.174,2.81),
                     (-1.17,44.08,.196,3.07),(-.47,44.04,.16,3.06)]:
        level = [(x*w,y,z+l*k) for x,k in [(0,0),(.81,.054),(1,.23),(.71,.49),
                                           (.13,1),(-.13,1),(-.71,.49),(-1,.23),(-.81,.054)]]
        if blade:
            for i in range(9):
                b.face(red,blade[i-1],level[i-1],level[i],blade[i])
        else:
            b.face(red,*level)
        blade = level
    b.face(red,*reversed(blade))
    b.tube('#632f27',(0,-1.83,45.2),(0,.1,45.2),.22,8)
    for s in [-1,1]:
        x = s*1.84
        b.tube(red,(x,-2.05,31),(x,-2.05,41.73),.166,8)
        for d in [-1,1]:
            b.tube(red,(x,-2.05,40.63),(x+s*d*.84,-.18,39.87),.113,6)
        b.tube(shadow,(x,-2.05,40.32),(x,-2.05,40.88),.241,8)
        b.tube(red,(s*3.77,-2.89,-14),(s*4,-2.72,17),.123,4)
        name = 'PortScrew' if s<0 else 'StarboardScrew'
        with b.part(name,(x,-2.05,42),'z',s*4,1):
            def at(r,a,z):
                return (x+r*cos(a),-2.05+r*sin(a),42+z)
            row = None
            for z,r in [(-.29,.2),(-.13,.29),(.18,.26),(.37,.16),(.42,.073)]:
                nxt = [at(r,k*tau/12,z) for k in range(12)]
                if row:
                    for k in range(12):
                        b.face('#896b44',row[k-1],row[k],nxt[k],nxt[k-1],smooth=True)
                else:
                    b.face('#604b34',*reversed(nxt))
                row = nxt
            b.face('#b59364',*row)
            for blade in range(3):
                a = blade*tau/3
                row = None
                for r,w,sweep,pitch in [(.21,.54,0,.071),(.31,.58,-.02,.11),(.45,.6,-.06,.15),
                        (.72,.49,-.03,.17),(.87,.44,.031,.16),(.99,.35,.095,.128),(1.14,.22,.18,.083),(1.22,.077,.24,.03)]:
                    shape = [(-1,0),(-.69,.8),(0,1),(.68,.64),(1,0),(.6,-.42),(0,-.72),(-.66,-.48)]
                    nxt = [at(r,a+s*sweep+u*w,.045+s*pitch*u+v*(.069-.046*r)) for u,v in shape]
                    if row:
                        for k in range(8):
                            b.face('#b69460' if k < 5 else '#95734b',
                                   row[k-1],nxt[k-1],nxt[k],row[k],smooth=True)
                    row = nxt
                for k in range(8):
                    b.face('#c4a06a',row[k-1],at(1.23,a+.28*s,.045),row[k])


def stations(b):
    # Rounded traverses around both main mounts in the June plan. Keep a
    # gap on each side for access. Narrow kick plates surround the AA decks.
    def wall(x,z,y,r,h,count,openings):
        def p(i,delta,up):
            angle = (i+.5)*tau/count
            return x+(r+delta)*cos(angle), y+up, z+(r+delta)*sin(angle)
        for i in range(count):
            if i in openings:
                continue
            j = i+1
            b.face(steel,p(i,0,0),p(i,0,h),p(j,0,h),p(j,0,0))
            b.face(shadow,p(i,-.07,h),p(i,-.07,0),p(j,-.07,0),p(j,-.07,h))
            b.face(pale,p(i,0,h),p(i,-.07,h),p(j,-.07,h),p(j,0,h))
            if b.fine:
                b.tube(steel,p(i,-.18,0),p(i,-.04,h),.057,3)
    wall(0,-33.5,4.45,2.89,.44,8,{1,2})
    wall(0,32.4,2.55,2.82,.47,8,{5,6})
    wall(0,-24.7,6.68,2.26,.26,12,{2,3})
    wall(0,22.1,5.12,2.12,.26,12,{8,9})
    for s in [-1,1]:
        wall(2.57*s,4.85,4.95,1.99,.24,12,{5,6} if s>0 else {0,11})
        if not b.fine:
            continue
        # Drain gratings, ammo lockers and ladder rungs on the after house.
        for z in [17.8,22.6,24.6]:
            b.box(shadow,2.01*s,2.88,z,.16,.89,1.1)
            for k in range(4):
                b.box(steel,2.12*s,2.93+k*.21,z,.12,.112,.96)
        for x in [-.23,.23]:
            b.tube(steel,(2.21*s,2.55,4.85+x),(2.21*s,4.72,4.85+x),.047,4)
        for i in range(8):
            y = 2.79+i*.25
            b.tube(pale,(2.21*s,y,4.62),(2.21*s,y,5.08),.03,3)
        for z in [27.72,36.34,-28.4]:
            y = 4.45 if z<0 else 2.55
            b.box(shadow,s*1.42,y,z,1.03,.17,.78)
            b.box(steel,s*1.42,y+.17,z,.89,.65,.61)
            b.box(pale,s*1.42,y+.82,z,.95,.08,.68)
        for z in [9.09,13.82]:
            # Long life floats slung against the second casing.
            for x in [2.53,3.59]:
                b.tube('#a99675',(s*x,3.12,z-1.39),(s*x,3.12,z+1.39),.119)
            for d in [-1,1]:
                b.tube('#a99675',(s*2.53,3.12,z+1.39*d),(s*3.59,3.12,z+1.39*d),.119)
                b.box(shadow,s*3.06,2.55,z+.95*d,1.21,.55,.18)
            b.box('#725b43',s*3.06,2.98,z,.99,.09,2.72)
            for i in range(-2,3):
                b.box('#ae926b',s*3.06,3.07,z+i*.49,.99,.06,.135)
        for z in [-30.1,-31.8,-33.5,-35.2,-36.9,29.38,30.9,32.42,33.94,35.46]:
            y = 4.45 if z < 0 else 2.55
            b.box('#957754',s*1.47,y,z,2.93,.015,.027)
