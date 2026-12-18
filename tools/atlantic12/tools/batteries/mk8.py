"""4.5-inch Mk 8 Mod 0. Round GRP shield, original long barrel.
Profile and fittings from RN and USN photographs collected at
https://www.navweaps.com/Weapons/WNBR_45-55_mk8.php
"""


from math import sin, cos, tau, acos


def draw(b):
    zinc, grey, light = b.steel, b.ash, b.pale
    shade, dark, black = b.shade, b.deck, b.black
    axis = 2.31

    def skin(a, d, colour, closed=True, curved=True):
        for i in range(0 if closed else 1, len(a)):
            if curved:
                b.smooth.add(len(b.f))
            b.add([a[i-1], a[i], d[i], d[i-1]], colour)

    def bearing(z, r):
        return [(r*cos(i*tau/20), r*sin(i*tau/20), z) for i in range(20)]

    last = bearing(0, 1.53)
    b.add(last[::-1], dark)
    for z, r, c in [(.055,1.53,shade), (.27,1.31,grey), (.31,1.31,zinc),
                    (.31,1.16,shade), (.445,1.16,zinc), (.445,1.08,dark),
                    (.53,1.08,black)]:
        row = bearing(z, r)
        skin(last, row, c, curved=z!=last[0][2])
        last = row
    b.add(last, dark)
    b.train()
    b.post(0,0,.50,1.18,.17,dark,18,1.22)
    b.post(0,0,.65,1.51,.053,black,18)

    # Full cheeks forward, tall back rolling into a nearly flat crown.
    # Station height, half beam, stern, bow. Cut a constant-width opening.
    stations = [
        (.69,1.67,-1.94,2.04), (.79,1.68,-1.95,2.06),
        (1.12,1.72,-1.99,2.05), (1.62,1.74,-2.01,1.99),
        (2.02,1.71,-2.00,1.87), (2.36,1.64,-1.97,1.70),
        (2.67,1.53,-1.91,1.49), (2.94,1.39,-1.81,1.245),
        (3.14,1.21,-1.69,.997), (3.31,1.01,-1.54,.735),
        (3.42,.79,-1.37,.47), (3.46,.63,-1.21,.29)
    ]

    def section(z, w, aft, fore):
        yc = (aft+fore)/2
        length = (fore-aft)/2
        a = acos(.355/w)
        side = [(w*sin(t),yc+length*cos(t),z)
                for t in [tau/2-j*tau/24 for j in range(7)] +
                [tau/4-a*j/6 for j in range(1,7)]]
        return [(-x,y,h) for x,y,h in side[:0:-1]] + side

    def recess(row):
        x,y,z = row[-1]
        return [(u,y-off,z) for u,off in
                [(x,0),(.329,.018),(.311,.195),(-.311,.195),
                 (-.329,.018),(-x,0)]]

    rows = [section(*station) for station in stations]
    b.add(rows[0][::-1],shade)
    b.add(rows[-1],grey)
    for i,(a,d) in enumerate(zip(rows,rows[1:])):
        skin(a,d,zinc if i==0 else grey,False)
        if i<3:
            b.add([a[-1],a[0],d[0],d[-1]],grey)
            continue
        lo, hi = recess(a), recess(d)
        if i==3:
            b.add(lo,zinc)
        for j,c in enumerate((light,shade,black,shade,light)):
            skin(lo[j:j+2],hi[j:j+2],c,False)
        if d is rows[-1]:
            b.add(hi[::-1],shade)
    b.box(0,.158,3.43,.73,.24,.101,grey,.025,light)

    # Retaining clips around the rolled bottom lip.
    for j in range(8):
        t = tau*(j+.5)/8
        def clip(z,w,r):
            return [((1.67+v)*sin(t)+u*cos(t),.05+(2+v)*cos(t)-u*sin(t),z)
                    for u,v in ((-w,-.07),(w,-.07),(w,r),(-w,r))]
        lo, hi = clip(.605,.122,.039),clip(.835,.16,.065)
        skin(lo,hi,grey,curved=False)
        b.add(lo[::-1],shade)
        b.add(hi,light)

    # Downturned outlet on the lower face, just off centre.
    b.box(.49,1.943,1.066,.235,.094,.264,shade,.025)
    b.rod((.49,1.957,1.234),(.49,2.123,1.113),.108,grey,10)
    b.rod((.49,2.12,1.115),(.49,2.135,1.104),.084,b.ink,10)
    b.box(0,2.035,.788,.47,.046,.135,zinc)

    # Aft door, hinges, yellow caution plate, ladder continuing over the crown.
    b.box(0,-1.968,.99,1.05,.193,1.28,zinc,.054)
    b.box(0,-2.068,1.022,.97,.043,1.212,grey)
    for z in (1.16,2.014):
        b.post(.492,-2.081,z,.039,.14,light,6)
    b.box(.293,-2.096,1.21,.236,.019,.34,'daa63b')
    for z in (1.292,1.34,1.388,1.482):
        b.box(.293,-2.108,z,.188,.009,.019,black)
    path = [(-2.182,.92),(-2.182,2.25),(-2.044,2.77),
            (-1.795,3.19),(-1.416,3.48),(-1.12,3.563)]
    for s in (-1,1):
        x = -.168+s*.179
        for (y,z),(v,h) in zip(path,path[1:]):
            b.rod((x,y,z),(x,v,h),.026,dark,5)
        for y,z in (path[0],path[1],path[3]):
            b.rod((x,y,z),(x,y+.248,z),.023,shade,4)
    for y,z in [(-2.182,1.01),(-2.182,1.38),(-2.182,1.75),
                (-2.182,2.12),(-2.115,2.505),*path[2:]]:
        b.rod((-.347,y,z),(.011,y,z),.019,shade,4)
    rail = [(.795*sin(i*tau/12),-.479+.815*cos(i*tau/12),3.555)
            for i in range(1,12)]
    for a,d in zip(rail,rail[1:]):
        b.rod(a,d,.021,shade,4)
    for x,y,z in rail[::2]:
        b.post(x,y,3.29,.026,z-3.29,zinc,5)
    b.post(0,-.56,3.45,.363,.047,light,16,.86)

    b.elevate((0,0,axis))

    # Creased canvas seal, jacket, fume extractor and flared muzzle brake.
    def circle(y,r):
        return [(r*cos(i*tau/16),y,axis-r*sin(i*tau/16)) for i in range(16)]
    # Pale sleeve as seen on HMS Avenger, with a dark muzzle collar.
    sleeve = 'd6d2bb'
    last = circle(.71,.251)
    b.add(last[::-1],black)
    for y,r,c in [
        (1.51,.287,dark),(1.65,.304,'695f55'),(1.73,.265,'938778'),
        (1.81,.275,'776c5d'),(1.96,.164,'a39887'),(1.99,.155,black),
        (2.08,.155,dark),(2.10,.112,black),(2.42,.107,sleeve),
        (3.49,.095,sleeve),(3.53,.138,shade),(3.58,.147,light),
        (4.01,.147,sleeve),(4.067,.132,light),(4.083,.09,black),
        (5.53,.081,sleeve),(5.54,.102,shade),(5.60,.102,sleeve),
        (5.76,.126,black),(5.992,.126,dark),(6.018,.112,shade),
        (6.018,.05715,black),(5.962,.05715,b.ink),(5.59,.05715,'090f14')
    ]:
        row = circle(y,r)
        skin(last,row,c,curved=y!=last[0][1])
        last = row
    b.add(last,'090f14')
