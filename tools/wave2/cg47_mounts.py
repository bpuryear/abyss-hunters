"""CG-47 deck mounts. Build in local +Y, then pose about the trunnions."""
from slip import *


def _pose(start, pitch_start, y, z, sign, axis, degrees):
    c, s = cos(radians(degrees)), sin(radians(degrees))
    for i in range(start, len(base.v)):
        x, a, h = base.v[i]
        if i >= pitch_start:
            a, h = a*c - (h-axis)*s, axis + a*s + (h-axis)*c
        base.v[i] = (sign*x, y+sign*a, z+h)
    return (0, y, z+axis)


def _skin(rows, colors, closed=True):
    # Shared vertices along the rounded cheeks and turned profiles.
    prev = None
    for j, row in enumerate(rows):
        ids = range(len(base.v), len(base.v)+len(row))
        base.v.extend(row)
        if prev is not None:
            tint = [v/255 for v in bytes.fromhex(colors[j-1])] + [1.]
            for i in range(0 if closed else 1, len(row)):
                smooth.append(len(base.f))
                base.f.append((prev[i-1], prev[i], ids[i], ids[i-1]))
                base.colors.extend(tint*4)
        prev = ids


def _turned(x, h, profile, n):
    rows = [[(x+r*cos(i*tau/n), a, h-r*sin(i*tau/n)) for i in range(n)]
            for a, r, color in profile]
    _skin(rows, [color for a, r, color in profile[1:]])
    add(rows[-1], ink)


def gun(y, z, sign, limits):
    start = len(base.v)
    axis = 2.16
    post(0, 0, -.04, 1.48, .25, shade, 16, .92)
    post(0, 0, .21, 1.24, .17, black, 16)
    limits.append(len(base.v))
    post(0, 0, .34, 1.29, .14, deck, 16, 1.09)

    # Rolled heel and tapered nose of the early Mk 45 shield.
    rows = []
    for h, w, heel, nose in [
        (.44,1.46,-1.52,1.52), (.52,1.52,-1.59,1.56),
        (.83,1.45,-1.86,1.48), (1.2,1.35,-2.06,1.37),
        (1.59,1.25,-2.19,1.26), (1.94,1.15,-2.24,1.14),
        (2.26,1.05,-2.25,1.03), (2.58,.93,-2.21,.92),
        (2.87,.8,-2.13,.74), (3.05,.67,-2.06,.52),
        (3.14,.56,-2,.29), (3.16,.47,-1.94,.15)
    ]:
        flat = min(.8, .74*w)
        side = [(flat,heel), (flat+.09,heel+.07), ((flat+w)/2+.04,heel+.34),
                (w,-.54)]
        side += [(.31+(w-.31)*cos(t), nose*sin(t)) for t in (0,.48,.91,1.27,pi/2)]
        rows.append([(s*x,a,h) for s in sides for x,a in side[::s]])
    _skin(rows, [shade]+[ash]*(len(rows)-2), False)
    add(rows[0][::-1], shade)
    add(rows[-1], pale)
    for j, (lo, hi) in enumerate(zip(rows, rows[1:])):
        if j < 4:
            add([lo[-1],lo[0],hi[0],hi[-1]], ash)
            continue
        def slot(row):
            _, a, h = row[-1]
            return [(x,a-d,h) for x,d in ((.31,0),(.28,.11),(-.28,.11),(-.31,0))]
        a, b = slot(lo), slot(hi)
        for i, color in enumerate((shade, black, shade)):
            add([a[i],a[i+1],b[i+1],b[i]], color)
        if j == 4:
            add(a[::-1], shade)
        if hi is rows[-1]:
            add(b, shade)

    # Service covers and their dogs lean in with the sides.
    for s in sides:
        k = len(base.v)
        for w, h, d, color in [(1.12,1.28,.05,deck),(1.07,1.22,.068,steel)]:
            def cover(off):
                return [(s*(1.68+off),a,h0) for a,h0,_ in ring(.06,1.28,0,w,h,.09)[::s]]
            join(cover(-.21), cover(d), color)
            add(cover(d), color)
        for h in (.88,1.59):
            box(s*1.76,-.47,h,.08,.11,.17,pale)
        box(s*1.76,.41,1.21,.09,.18,.065,shade)
        for i in range(k,len(base.v)):
            x,a,h = base.v[i]
            base.v[i] = (x-s*(.265*h+.055*a),a,h)
    box(0,1.42,.62,.94,.21,.86,steel,dy=-.25)
    box(0,1.413,1.05,.37,.11,.065,deck)
    rod((0,-2.08,1.42),(0,-2.19,1.42),.18,shade,10)
    rod((0,-2.19,1.42),(0,-2.21,1.42),.135,black,10)

    limits.append(len(base.v))
    _turned(0,axis,[
        (.65,.26,None),(1.12,.274,black),(1.18,.23,deck),(1.24,.25,black),
        (1.32,.214,deck),(1.44,.2,black),(1.47,.213,shade),(1.55,.213,'958b73'),
        (1.57,.17,deck),(2.17,.15,steel),(2.22,.13,shade),(6.54,.103,pale),
        (6.61,.103,deck),(6.63,.09,shade),(6.63,.0635,pale),(6.22,.0635,ink)
    ],12)
    return _pose(start,limits[-1],y,z,sign,axis,18 if sign > 0 else 5)


def launcher(y, z, sign, limits, light_rounds=False):
    start = len(base.v)
    axis = 2.82
    # The low deck plate and narrow neck leave daylight under the arms.
    box(0,0,-.045,4.68,2.92,.29,deck,.42,shade)
    box(0,0,.245,4.53,2.81,.049,shade,.39,steel)
    post(0,0,.29,1.04,.052,black,20)
    limits.append(len(base.v))
    post(0,0,.34,.96,.019,shade,20)
    post(0,0,.359,.94,.101,steel,20)
    post(0,0,.46,.81,1.37,steel,20)
    for h in (.51,1.68):
        post(0,0,h,.84,.07,shade,20)
    box(0,0,1.78,1.62,1.91,1.97,ash,.075,pale)
    box(0,0,3.75,1.65,1.94,.057,steel,.075,pale)
    box(-.28,0,3.81,.72,.97,.042,pale,.07)
    for s in sides:
        # Layered circular cheeks. The outer disc belongs to the moving arm.
        for a,b,r,c in ((.80,.86,.75,steel),(.86,.92,.69,shade),(.92,.98,.61,pale)):
            rod((s*a,0,axis),(s*b,0,axis),r,c,20)
        for a in (-.73,.73):
            box(.79*s,a,1.87,.08,.08,1.8,steel)
        box(s*.58,.955,2.12,.28,.039,1.28,steel)
    # Offset aft ladder with curved returns, shadow gap and rungs.
    for x in (-.03,.41):
        rod((x,-1.13,.5),(x,-1.13,3.73),.032,deck,6)
        rod((x,-1.13,3.73),(x,-1.03,3.87),.032,deck,6)
        rod((x,-1.03,3.87),(x,-.76,3.8),.032,deck,6)
        for h in (.65,1.57,2.19,3.41):
            rod((x,-1.13,h),(x,-.65 if h<1.7 else -.94,h),.027,shade,5)
    for i in range(11):
        h=.63+.285*i
        rod((-.03,-1.13,h),(.41,-1.13,h),.024,shade,5)
    box(-.49,-1.04,2.22,.29,.1,.45,shade,.025)
    box(-.49,-1.06,2.255,.23,.05,.38,steel)
    rod((-.49,-1.07,2.48),(-.49,-1.12,2.48),.055,gold,8)
    limits.append(len(base.v))
    for s in sides:
        x=s*1.46
        rod((s*.96,0,axis),(s*1.32,0,axis),.47,deck,16)
        rod((s*1.06,0,axis),(s*1.19,0,axis),.53,steel,16)
        # One long blade, a square heel and a stepped shoulder. The dark
        # strip runs below the blade. The round hangs below both.
        profile=[(-2.25,-.44),(.19,-.44),(2.98,-.44),(2.98,-.33),(.19,.43),
                 (-1.88,.43),(-1.88,.29),(-2.25,.29)]
        def slab(u):
            return [(x+(u*.64 if a>2 else u),a,axis+h) for a,h in profile]
        loft([slab(-.18),slab(.18)],ash)
        box(x,.19,axis-.435,.367,.026,.86,shade)
        box(x,-.81,axis-.51,.41,2.97,.078,deck)
        box(x,1.51,axis-.50,.31,1.73,.07,shade)
        box(x,-2.08,axis-.52,.47,.4,.95,steel,.046,pale)
        for a,l,h in ((-1.53,.61,.61),(-.65,.47,.39),(-1.09,.17,.25)):
            box(x+s*.189,a,axis-.33,.042,l,h,shade)
            box(x+s*.216,a,axis-.29,.024,l-.06,h-.067,steel)
        for c,b,r,color in ((.18,.24,.108,shade),(.24,.28,.07,pale)):
            rod((x+s*c,0,axis),(x+s*b,0,axis),r,color,10)
        for a in (-1.32,.79):
            box(x,a,axis-.72,.14,.22,.23,black)
        h=axis-.87
        profile=[(-2.13,.145,None),(-2.05,.18,shade),(-1.89,.18,black)]
        if light_rounds:
            profile.extend([(-1.43,.18,steel),(-1.32,.18,'826352'),
                            (1.38,.18,'b7c0bf'),(1.49,.18,'cba455'),
                            (1.57,.18,shade),(1.96,.159,pale),
                            (2.34,.102,white),(2.6,.021,white)])
        else:
            # Cool blue-grey paint reads separately from the shadow strip.
            profile.extend([(-1.46,.18,'597080'),(-1.39,.18,pale),
                            (1.36,.18,'647e90'),(1.43,.18,'ddd9bf'),
                            (1.57,.18,shade),(1.96,.159,'415164'),
                            (2.34,.102,black),(2.6,.021,ink)])
        _turned(x,h,profile,12)
        rod((x,-2.15,h),(x,-2.12,h),.126,ink,12)
        for i in range(4):
            t = (i+.5)*pi/2
            for outline, color in [
                ([(-2.03,.15),(-2.07,.53),(-1.86,.53),(-1.42,.15)],shade),
                ([(-1.33,.15),(-1.33,.32),(.27,.32),(1.16,.15)],deck)
            ]:
                def fin(offset):
                    return [(x+r*cos(t)-offset*sin(t), a, h+r*sin(t)+offset*cos(t))
                            for a,r in outline]
                loft([fin(-.018),fin(.018)],steel if light_rounds else color)
    return _pose(start,limits[-1],y,z,sign,axis,43)
