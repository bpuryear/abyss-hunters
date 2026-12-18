"""D23 after launcher, positive Y points astern before placing the rig."""
from math import cos, sin, tau
import sys

from royal_names import _stroke, _glyphs


def _warning(surface):
    # Sub-millimetre binary grid keeps tiny paint strokes planar through
    # Blender normal recalculation at the ship origin and at the joint.
    def project(x,y):
        return tuple(round(v*1024)/1024 for v in surface(x,y))

    # The same painted stroke method as the pennant number. Only the
    # heading is large enough to read. Break the smaller lines into words.
    glyphs = {**_glyphs,
              'G': [[(6,8),(4,10),(1,10),(0,8),(0,2),(1,0),(6,0),(6,5),(4,5)]],
              'E': [[(6,10),(0,10),(0,0),(6,0)],[(0,5),(5,5)]]}
    red = '8e302a'
    for i,letter in enumerate('DANGER'):
        for path in glyphs[letter]:
            _stroke(path,.95,lambda p:project((i*9+p.x-25.5)*.006,.148+.005*p.y),red)
    for i,widths in enumerate(((.134,.08,.056),(.065,.12),(.12,.089,.092),(.095,.124))):
        left = -(sum(widths)+.014*(len(widths)-1))*.5
        for w in widths:
            _stroke([(left,.091-i*.068),(left+w,.091-i*.068)],.011,
                    lambda p:project(p.x,p.y),red)
            left += w+.014


def _beam(b,s,h):
    # A narrow fairing caps the high end of a deep, arched plate girder.
    x = s*1.55
    grey, light, seam, dark = '94a6ae', 'b6c5ca', '51626b', '283943'
    # Cross sections run from the aft cap to the rounded point.
    last = None
    for y,w,lo,hi in [(-1.32,.247,.123,.687),(-1.12,.273,.123,.78),
                      (-.69,.273,.123,.868),(-.25,.273,.123,.922),
                      (.17,.273,.123,.938),(.61,.273,.123,.923),
                      (.93,.273,.123,.87),(1.21,.273,.126,.783),
                      (1.38,.236,.18,.731),(1.62,.158,.326,.651),
                      (1.815,.09,.454,.605),(1.905,.037,.511,.572),
                      (1.929,.012,.534,.555)]:
        k = min(w*.41,(hi-lo)*.29)
        rim = [(x+dx,y,h+dz) for dx,dz in
               [(-w,lo+k),(-w,hi-k),(k-w,hi),(w-k,hi),
                (w,hi-k),(w,lo+k),(w-k,lo),(k-w,lo)]]
        if not last:
            b.add(rim[::-1],grey)
        else:
            b.join(last,rim,[grey,grey,light,light,light,grey,grey,seam])
        last = rim
    b.add(last,light)
    # Removable covers on the outboard face. Keep the dark rebate visible.
    for y,w in ((-.997,.48),(-.384,.674),(.376,.71),(.969,.364)):
        b.box(x+s*.28,y,h+.201,.029,w,.411,seam)
        b.box(x+s*.3,y,h+.216,.019,w-.031,.381,grey)
        for t in (-1,1):
            b.box(x+s*.319,y+t*w*.33,h+.197,.028,.084,.028,light)
    for y in (-.79,.35):
        b.rod((x+s*.268,y,h+.73),(x+s*.294,y,h+.73),.071,light,10)
        b.rod((x+s*.294,y,h+.73),(x+s*.297,y,h+.73),.055,dark,10)
        b.box(x+s*.301,y,h+.722,.013,.12,.013,grey)
    b.box(x,.018,h+.082,.249,2.37,.09,dark)
    for y in (-.75,.08,.97):
        b.box(x,y,h+.084,.354,.197,.084,seam)
    for y in (-.76,.85):
        b.box(x,y,h+.031,.102,.116,.071,dark)


def draw(b):
    h = 3.18
    b.post(0,0,0,2.25,.11,'445661',24)
    b.post(0,0,.11,2.12,.10,'18282e',24)
    b.train()
    plinth(b)
    # Collar, slewing drum and broad hood. The instrument covers are
    # fixed to the drum, so their orientation follows the train axis alone.
    for z,r,end,t,paint in [
        (.285,1.01,.79,.955,'8499a3'),(.79,.965,.84,1,'4e636e'),
        (.84,.987,.93,.96,'bac7cb'),(.93,.948,1.1,.97,'a4b4bc'),
        (1.10,.92,2.18,1,'95a7ac'),(1.37,.932,1.413,1,'6e858d')]:
        b.post(0,0,z,r,end-z,paint,24,t)
    hood = [(-.67,1.87),(.67,1.87),(.908,2.15),(.908,3.201),
            (.841,3.565),(.69,3.78),(.472,3.95),(.251,4.023),
            (0,4.047),(-.251,4.023),(-.472,3.95),(-.69,3.78),
            (-.841,3.565),(-.908,3.201),(-.908,2.15)]
    a,c = [[(w,y,z) for y,z in hood] for w in (-.859,.859)]
    b.add(a[::-1],'899ea9')
    b.add(c,'899ea9')
    for i in range(len(a)):
        b.add([a[i-1],a[i],c[i],c[i-1]],'9badb4' if i<5 or i>12 else 'afbdc1')
    b.box(0,.917,2.255,.447,.022,.51,'576973')
    b.box(0,.934,2.273,.413,.019,.474,'e4e5dc')
    _warning(lambda u,v:(-u,.95,2.48+v))
    for s in (-1,1):
        b.rod((s*.845,0,h),(s*.944,0,h),.472,'5d747d',16)
        b.rod((s*.942,0,h),(s*.993,0,h),.386,'283840',16)
        b.box(s*.424,.912,2.287,.056,.024,.817,'859aa4')
    b.elevate((0,0,h))
    for s in (-1,1):
        b.rod((s*.949,0,h),(s*1.134,0,h),.299,'677f89',16)
        b.rod((s*1.125,0,h),(s*1.266,0,h),.337,'97aab2',16)
        b.box(s*1.21,0,h+.015,.21,.628,.623,'9aabb4',.054)
        _beam(b,s,h)
        # Optional inspection exports. The patrol build uses the pale pair.
        if '--dart-empty' not in sys.argv:
            store(b,s*1.55,3.03,'--dart-display' in sys.argv)


def plinth(b):
    grey, light, edge = '95a5ad', 'aebdc3', 'c4cfd2'
    shade, seam, black = '657b86', '445661', '15222b'
    b.post(0, 0, .21, 2.18, .09, shade, 24, .985)
    for s in (-1, 1):
        x = 1.55*s
        b.box(x, 0, .294, 1.05, 1.87, .104, shade, .16, t=.965)
        b.box(x, 0, .398, 1.01, 1.82, .786, grey, .105)
        b.box(x, 0, .945, 1.036, 1.846, .023, shade, .118)
        b.box(x, 0, .968, 1.035, 1.845, .027, light, .117)
        b.box(x, 0, 1.173, 1.054, 1.864, .063, light, .064, edge)

        # Barrel-shaped door with a cast cheek plate at each end.
        arch = [(-.51, 1.225), (.51, 1.225), (.51, 1.26),
                (.39, 1.364), (.22, 1.436), (0, 1.465),
                (-.22, 1.436), (-.39, 1.364), (-.51, 1.26)]

        def lid(start, end, paint, scale=1):
            a, c = [[(x+u*scale, y, 1.225+(z-1.225)*scale)
                     for u, z in arch] for y in (start, end)]
            b.add(a, paint)
            b.add(c[::-1], paint)
            for i in range(len(a)):
                if paint == black and i >= 3:
                    b.smooth.add(len(b.f))
                b.add([a[i-1], c[i-1], c[i], a[i]], paint)

        lid(-.88, .88, black)
        for d in (-1, 1):
            y = .893*d
            lid(y-.032, y+.032, grey, 1.028)
            # Swing links on the outside face with recessed pivot bosses.
            profile = [(.632, .70), (.708, .652), (.762, .70),
                       (.864, 1.266), (.573, 1.236)]
            a, c = [[(s*r, d*v, z) for v, z in profile][::s*d]
                    for r in (2.052, 2.105)]
            b.add(a[::-1], shade)
            b.add(c, light)
            for i in range(len(a)):
                b.add([a[i-1], a[i], c[i], c[i-1]], grey)
            b.rod((s*2.04, .704*d, .731), (s*2.132, .704*d, .731), .086, shade, 8)
            b.rod((s*2.131, .704*d, .731), (s*2.157, .704*d, .731), .047, light, 6)
            b.rod((s*2.077, .62*d, 1.223), (s*2.077, .81*d, 1.223), .052, shade, 6)

        for u in (-.157, .157):
            b.box(x+u, 1.036, .426, .043, .048, .852, black)
            for z in (.426, 1.235):
                b.box(x+u, .965, z, .043, .158, .043, black)
        for z in (.56, .807, 1.054):
            b.box(x, 1.036, z, .306, .036, .031, black)

        # Five rows of red lettering on the enamel flash-door warning.
        def mark(r, z, width, height, paint, offset=0):
            b.add([(s*r, offset+i*width, z+j*height) for i, j in
                   [(-.5,-.5), (.5,-.5), (.5,.5), (-.5,.5)]][::s], paint)

        mark(2.058, .704, .419, .448, shade)
        mark(2.061, .704, .391, .424, 'efeee5')
        _warning(lambda u,v:(2.065*s,s*u,.686+v))


def store(b, x, z, display):
    """Sea Dart with booster attached. The intake points along local +Y."""
    shell, wing, alloy = 'e4e6df', 'ced7d8', '94a4ac'
    dark, steel, bore = '202837', '546472', '101a23'
    # The 1975 Navy Days display and the pale Cardiff telemetry example
    # have different boosters and nose markings. Both are visual studies.
    booster = dark if display else wing
    spike = '763448'
    if display:
        shell = spike = 'b73734'

    # Trace the exhaust recess, outer skin and annular intake in one pass.
    # Each colour belongs to the strip ending at that station.
    profile = [
        (-1.19, .081, bore), (-1.26, .113, dark), (-1.26, .145, steel),
        (-1.13, .145, alloy), (-1.07, .191, steel), (-.59, .191, booster),
        (-.568, .191, wing), (-.52, .191, dark), (-.47, .153, steel),
        (-.32, .153, dark), (-.26, .187, wing), (.029, .187, shell),
        (.073, .187, '744638'), (2.29, .185, shell), (2.46, .17, wing),
        (2.504, .167, shell if display else 'ca9949'), (2.86, .141, shell), (2.89, .135, shell),
        (2.89, .11, wing), (2.815, .098, dark), (2.815, .08, bore),
        (2.905, .078, steel), (3.12, .004, spike)
    ]
    n = 12
    last = None
    for y, r, paint in profile:
        rim = range(len(b.v), len(b.v)+n)
        b.v.extend((x+r*cos(i*tau/n), y, z-r*sin(i*tau/n)) for i in range(n))
        rgba = [v/255 for v in bytes.fromhex(paint)] + [1.]
        if last is None:
            b.f.append(tuple(reversed(rim)))
            b.colors.extend(rgba*n)
        else:
            # Weld the curved strips across paint breaks. Keep end faces flat.
            if y != b.v[last[0]][1]:
                b.smooth.update(range(len(b.f), len(b.f)+n))
            b.f.extend((last[i-1], last[i], rim[i], rim[i-1]) for i in range(n))
            b.colors.extend(rgba*4*n)
        last = rim
    b.f.append(tuple(last))
    b.colors.extend(rgba*n)

    def blade(angle, outline, width, paint, edge):
        # Outline runs up the trailing edge, then forward along the tip.
        c, s = cos(angle), sin(angle)
        a, d = [[(x+r*c-w*s, y, z+r*s+w*c) for y, r in outline]
                for w in (-width, width)]
        b.add(a[::-1], paint)
        b.add(d, paint)
        for j in range(len(a)):
            b.add([a[j-1], a[j], d[j], d[j-1]], edge)

    for i in range(4):
        a = i*tau/4
        # Raised longitudinal strips and four pointed intake fairings.
        blade(a, [(.55,.174), (.602,.199), (1.48,.199), (1.55,.174)],
              .041, shell if display else bore, alloy)
        blade(a, [(2.54,.147), (2.73,.171), (2.995,.136), (2.85,.113)],
              .016, shell, alloy)
        a += tau/8
        blade(a, [(.12,.165), (.29,.39), (.45,.378), (1.32,.168)],
              .012, shell, wing)
        blade(a, [(-.24,.17), (-.19,.31), (-.12,.318), (-.095,.17)],
              .01, wing, alloy)
        blade(a, [(-1.03,.17), (-1.03,.401), (-.78,.401), (-.73,.17)],
              .011, wing, alloy)
        blade(a, [(-1.24,.13), (-1.21,.237), (-1.126,.237), (-1.09,.13)],
              .009, alloy, steel)
