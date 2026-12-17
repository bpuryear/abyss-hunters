"""Round stern, broken sheer, raised pipe walk and twin screw supports."""
from math import ceil, cos, sin, tau

iron, steel, light = '#374146', '#687479', '#98a19e'
red, deck, boot = '#763f36', '#605f57', '#303638'

# Forecastle and raised poop meet vertical breaks at -54 and 30.
# Half sections in metres. Keep the game's 179 x 22 contact footprint.
sections = [
    (-89.5,.075,10.14),(-86,1.67,9.43),(-82,3.45,8.65),(-78,5.1,8.0),
    (-75,6.18,7.6),(-70,7.63,7.6),(-64,9.09,7.6),(-58,10.04,7.6),
    (-54,10.46,7.6),(-49,10.8,3.3),(-42,11,3.3),(-30,11,3.3),
    (-17,11,3.3),(0,11,3.3),(18,11,3.3),(30,11,3.3),
    (44,11,7.5),(55,10.76,7.5),(62,10.14,7.5),(69,9.13,7.5),
    (75,8.04,7.5),(80,6.99,7.5),(84,5.9,7.5),(87,4.49,7.5),
    (88.6,2.94,7.5),(89.3,1.51,7.5),(89.5,.17,7.5)]


def shell(b):
    rows = []
    for z,w,h in sections:
        flare = max(0,(-z-46)/43.5)**2
        run = max(0,(z-46)/43.5)**2
        k = -9.3 + 8.92*run + 1.3*flare
        # Narrow the immersed run early enough to clear both propeller discs.
        m = w*(1-.94*min(1,run*1.45)-.5*flare)
        rows.append([(m*.69,k,z+4.3*flare-5.9*run),
                     (m*.86,k+.22,z+4.1*flare-5.4*run),
                     (m*.96,k+.65,z+3.87*flare-5.1*run),
                     (m,k+.95-.88*run,z+3.64*flare-4.65*run),
                     (w*(.989-.38*run-.29*flare),-.21,z+3.41*flare-3.4*run),
                     (w*(.994-.24*run-.17*flare),.54,z+3.16*flare-2.42*run),
                     (w,3.13,z+1.84*flare),(w,3.3,z+1.78*flare)])
    paint = [red,red,red,'#69352d',boot,'#56646b','#738083']
    def side(s,p):
        return (p[0]*s,*p[1:])
    for i,(a,c) in enumerate(zip(rows,rows[1:])):
        z,w,h = sections[i]
        t,v,k = sections[i+1]
        if z == -54:
            h = 3.3
        if t == 30:
            k = 3.3
        if z == 30:
            h = 7.5
        a,c = list(a),list(c)
        colors = paint
        if h>4:
            a += [(w,h-.15,z),(w,h,z)]
            c += [(v,k-.15,t),(v,k,t)]
            colors = paint+['#637178','#839093']
        b.face(deck if h>4 else '#525955',a[-1],side(-1,a[-1]),side(-1,c[-1]),c[-1])
        b.face(red,a[0],c[0],side(-1,c[0]),side(-1,a[0]))
        for s in [-1,1]:
            for j,col in enumerate(colors):
                p = [side(s,u) for u in (a[j],a[j+1],c[j+1],c[j])]
                b.face(col,*(p if s>0 else [p[0],p[3],p[2],p[1]]),smooth=j not in (4,6,8))
            if not b.fine:
                continue
            def along(f,up,inset=.079):
                return s*(w+(v-w)*f-inset),h+(k-h)*f+up,z+(t-z)*f
            # Side lights and drainage slots follow the actual sheer.
            count = ceil((t-z)/3.7)
            for j in range(count):
                u = (j+.5)/count
                if w>1 and (h>4 or j%2==0):
                    d = .28*count**-1
                    y = -1.15 if h>4 else -.36
                    p = [along(f,r,-.024) for f,r in [(u-d,y),(u-d,y+.25),(u+d,y+.25),(u+d,y)]]
                    b.face(iron,*(p if s>0 else p[::-1]))
                b.tube(steel,along(j/count,0),along(j/count,.94),.044,3)
            for up in [.45,.94]:
                b.tube(light,along(0,up),along(1,up),.039,3)
        if i==0 or i==len(rows)-2:
            r = a if i==0 else c
            for j,col in enumerate(colors):
                p = [r[j],side(-1,r[j]),side(-1,r[j+1]),r[j+1]]
                b.face(col,*(p if i==0 else p[::-1]))
    for z,w,h in [(-54,10.46,7.6),(30,11,7.5)]:
        foot = rows[next(i for i,f in enumerate(sections) if f[0]==z)][-1]
        p = [side(-1,foot),foot,(w,h,z),(-w,h,z)]
        b.face(steel,*(p if z<0 else p[::-1]))


def running_gear(b):
    for s,name in [(-1,'PortScrew'),(1,'StarboardScrew')]:
        x,h,z = 4.15*s,-5.28,79.4
        b.tube(red,(x,h,59),(x,h,z-.39),.25,8)
        for d in [-1,1]:
            b.tube(red,(x,h,77.8),(x+1.7*d,-.15,76.8),.18,5)
        b.tube(iron,(x,h,77.31),(x,h,78.35),.34,8)
        with b.part(name,(x,h,z),'z',s*3,1):
            b.tube('#8d6c41',(x,h,z-.42),(x,h,z+.46),.38,12)
            b.tube('#886237',(x,h,z+.46),(x,h,z+.65),.24,8)
            for j in range(4):
                row = None
                for r,w,rake,pitch in [(.31,.58,0,.12),(.8,.52,-.04,.22),
                        (1.54,.39,.01,.29),(2.01,.26,.12,.19),(2.29,.12,.25,.09),(2.36,.025,.31,.025)]:
                    ring = []
                    for u,v in [(-1,0),(-.46,1),(.53,.83),(1,0),(.48,-.6),(-.49,-.8)]:
                        a = j*tau/4+s*rake+w*u
                        ring.append((x+r*cos(a),h+r*sin(a),z+s*u*pitch+v*(.11-.04*r)))
                    if row:
                        for n in range(6):
                            b.face('#b18a53',row[n-1],ring[n-1],ring[n],row[n],smooth=True)
                    row = ring
                b.face('#ab844c',*ring)
    b.tube(red,(0,-7.3,82),(0,0,82),.48,8)
    b.box(red,0,-8.1,83.4,.68,6.7,4.7,.27,-.35)


def tanker(b):
    shell(b)
    running_gear(b)
    wells(b)
    fittings(b)


def wells(b):
    # Carry the passage uninterrupted across each tank field, then step
    # onto the raised decks. Parallel lines run below the trestles.
    for a,c in [(-54,-29.8),(-17.2,30)]:
        z = (a+c)/2
        b.box(iron,0,6.12,z,2.8,.23,c-a)
        b.box('#807b68',0,6.35,z,2.68,.05,c-a)
        n = round((c-a)/5)
        for s in [-1,1]:
            x = 1.32*s
            b.tube(light,(x,7.43,a),(x,7.43,c),.061,4)
            for j in range(n):
                v = a+(c-a)*(j+.5)/n
                b.tube(steel,(x,3.3,v),(x,7.43,v),.09,4)
                if b.fine:
                    b.tube(steel,(x,5.17,v),(.42*s,6.12,v),.059,3)
                    b.tube(light,(x,6.42,v-1.2),(x,7.43,v-1.2),.042,3)
            for u in [.36,.91]:
                b.tube('#8d8874' if u>.5 else steel,(u*s,4,a),(u*s,4,c),.21,6)
            if b.fine:
                b.tube(steel,(x,6.94,a),(x,6.94,c),.034,3)
                for v in range(round(a+3),round(c),8):
                    b.box(iron,.67*s,3.3,v,1.16,.53,.23)
                    for u in [.36,.91]:
                        b.tube('#41494b',(u*s,4,v),(u*s,4,v+.18),.25,6)
        for v in ([-49] if a < -30 else [23]):
            for s in [-1,1]:
                x = s*6.35
                b.box(iron,x,3.3,v,3.94,.54,4.3,.14)
                b.box('#727977' if v<0 else '#736f61',x,3.84,v,4.1,.21,4.46,.15)
                if b.fine:
                    for i in [-1,1]:
                        b.box(steel,x+i*1.5,4.05,v,.14,.1,4.53)
                    b.box('#9a957f',x,4.05,v,3.99,.05,.09)
    for s in [-1,1]:
        # The forward pumps feed a hose reel. Two groups of expansion
        # trunks and armoured caps sit low beside the midships transfer runs.
        x = 6.3*s
        b.box(steel,x,3.3,-36.9,3.32,.22,2.28,.19)
        b.tube(iron,(x-1.23,4.68,-37),(x+1.23,4.68,-37),.89,10)
        for d in [-1,1]:
            b.box(steel,x+1.45*d,3.5,-37,.18,1.32,1.02)
            b.tube(light,(x+1.19*d,4.68,-37),(x+1.35*d,4.68,-37),1.08,10)
            b.tube(steel,(x+1.35*d,4.68,-37),(x+1.68*d,4.68,-37),.29,7)
        if b.fine:
            for u in range(-3,4):
                b.tube('#42494a',(x+u*.33,4.68,-37),(x+u*.33+.19,4.68,-37),.94,9)
        for z in [-7,6]:
            t = x+(1.16*s if z<0 else -1.45*s)
            b.tube(steel,(t,3.3,z),(t,4.04,z),1.08,10)
            b.tube('#929995',(t,4,z),(t,4.22,z),1.23,10)
            b.tube(iron,(t,4.19,z),(t,4.45,z),.52,8)
            b.tube('#a28b6b',(t,4.44,z),(t,4.58,z),.61,8)
            if b.fine:
                for d in [-1,1]:
                    b.tube(light,(t+d*.82,4.21,z-.3),(t+d*.82,4.21,z+.3),.09,4)
        b.tube(steel,(x,3.3,-2.1),(x,4.61,-2.1),.26,6)
        b.tube(steel,(x,4.55,-2.1),(x,4.55,13),.23,7)
        b.tube(steel,(x,4.55,-2.1),(.91*s,4.55,-2.1),.23,7)
        for z in [-42,13]:
            x = s*7.72
            b.tube('#827c66',(0,4.57,z),(x,4.57,z),.25,7)
            b.tube(steel,(x,3.3,z),(x,4.57,z),.32,7)
            b.tube(iron,(x,4.57,z),(x,5.17,z),.24,6)
            if b.fine:
                b.tube(steel,(x,4.57,z),(x,4.57,z+2.2),.2,6)
                b.tube(steel,(x,4.57,z+2.2),(x,3.3,z+2.2),.22,6)
                b.tube(iron,(x,4.57,z+1),(x,4.57,z+1.2),.31,6)
                b.tube('#9a5941',(x,5.17,z),(x,5.25,z),.38,8)
                for u in [3.8,6.9]:
                    b.tube(iron,(u*s,4.57,z),((u+.25)*s,4.57,z),.34,8)
                    b.box(steel,u*s,3.3,z,.16,1.18,.5)
    for z,s in [(-54,1),(30,-1)]:
        for i in range(5):
            b.box(steel,0,6.4+.23*i,z+s*(1.22-.26*i),2.48,.23,.29)


def fittings(b):
    for s in [-1,1]:
        # Cable leads down into the hawse. Set stock and flukes just
        # proud of the flared shell, clear of the painted strip.
        b.box(iron,s*1.74,8.785,-81.82,.96,.18,1.32,.29)
        b.tube(iron,(s*1.74,8.78,-81.8),(s*2.15,8.23,-77.5),.137,6)
        b.tube(steel,(s*2.15,7.87,-77.5),(s*2.15,8.88,-77.5),.47,8)
        b.tube(iron,(s*2.15,8.73,-77.5),(s*2.15,8.94,-77.5),.58,8)
        b.tube(iron,(s*2.49,5.99,-81.9),(s*3.88,5.99,-81.9),.6,9)
        b.tube(iron,(s*3.79,5.99,-81.94),(s*3.49,3.7,-81.72),.19)
        for d in [-1,1]:
            b.tube(iron,(s*3.49,3.7,-81.72),(s*(3.55+d*.37),4.39,-81.72+d*.98),.2)
        if not b.fine:
            continue
        for z,x,y in [(-74,5,7.6),(-61,8,7.6),(-33,9.4,3.3),(25,9.4,3.3),(72,7,7.5),(81,5.4,7.5)]:
            b.box(iron,x*s,y,z,.75,.14,1.86)
            for d in [-.49,.49]:
                b.tube(steel,(x*s,y+.14,z+d),(x*s,y+.79,z+d),.2,6)
        for v in [-64, -60, 61, 65]:
            x = (5.8 if v<0 else 8.3)*s
            h = 7.6 if v<0 else 7.5
            b.box(steel,x,h,v,1.15,1.03,1.77,.08)
            b.box(light,x,h+1.03,v,1.26,.09,1.84)
            b.box(iron,x+s*.59,h+.72,v,.052,.12,.48)
        for x in [2,5]:
            b.box(steel,s*x,7.5,82,1.2,1.02,1.96,.16)
            b.box(light,s*x,8.52,82,1.26,.09,2.03,.12)
    b.tube(steel,(0,7.5,88.5),(0,12.2,89.2),.067,5)
