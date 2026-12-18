"""Early rounded Mk 45 shield. Metres, zero elevation along local +Y."""
from math import sin, cos, tau


def draw(b):
    light, grey, lip = b.ash, b.steel, b.pale
    shadow, dark, rubber = b.shade, b.deck, b.black
    axis = 2.159

    def skin(a, d, color, closed=True, smooth=True):
        for i in range(0 if closed else 1, len(a)):
            if smooth:
                b.smooth.add(len(b.f))
            b.add([a[i-1], a[i], d[i], d[i-1]], color)

    # Flared deck ring, bearing race and rotating bolster
    b.post(0, 0, 0, 1.43, .035, dark, 16)
    b.post(0, 0, .035, 1.41, .174, shadow, 16, .95)
    b.post(0, 0, .209, 1.34, .026, grey, 16)
    b.post(0, 0, .235, 1.16, .118, rubber, 20)
    b.train()
    b.post(0, 0, .304, 1.22, .158, dark, 20, 1.16)
    b.box(0, -1.31, .29, 1.19, .58, .19, grey, .07)

    # Horizontal sections. The aft face bows out, then rolls under at the heel.
    # z, half beam, back, nose at slot, half-width of aft flat
    sections = [
        (.44, 1.46, -1.51, 1.50, .75),
        (.48, 1.51, -1.56, 1.55, .78),
        (.54, 1.52, -1.61, 1.55, .80),
        (.77, 1.46, -1.82, 1.50, .82),
        (1.13, 1.37, -2.04, 1.39, .83),
        (1.60, 1.25, -2.19, 1.25, .84),
        (1.89, 1.17, -2.24, 1.15, .83),
        (2.16, 1.09, -2.25, 1.07, .80),
        (2.43, .99, -2.23, .995, .76),
        (2.67, .89, -2.19, .89, .70),
        (2.89, .78, -2.12, .72, .64),
        (3.05, .67, -2.06, .515, .53),
        (3.135, .57, -2.00, .304, .44),
        (3.161, .47, -1.94, .15, .36),
    ]
    slot = .307
    rows = []
    for z, w, rear, nose, flat in sections:
        edge = min(w-.03, flat+.115)
        mid = min(.12, nose-.35)
        arc = [(slot+(w-slot)*cos(t), mid+(nose-mid)*sin(t))
               for t in (0, .4, .8, 1.2, tau/4)]
        side = [(flat,rear), (edge,rear+.066), (edge+.52*(w-edge),rear+.30),
                (w,-.54)] + arc
        row = [(s*x,y,z) for s in (-1,1) for x,y in side[::s]]
        if rows:
            skin(rows[-1], row, shadow if z == .48 else light, False)
        rows.append(row)
    b.add(rows[0][::-1], shadow)
    b.add(rows[-1], light)
    for i, (lo, hi) in enumerate(zip(rows, rows[1:])):
        if i < 5:
            b.add([lo[-1],lo[0],hi[0],hi[-1]], light)
            continue
        # Return the cheek edges into a shadowed trough for the sliding shield.
        def trough(row):
            x,y,z = row[-1]
            return [(s*u,y-off,z) for s,u,off in
                    ((1,x,0),(1,.287,.025),(1,.28,.135),
                     (-1,.28,.135),(-1,.287,.025),(-1,x,0))]
        a,d = trough(lo), trough(hi)
        for j,c in enumerate((lip,shadow,rubber,shadow,lip)):
            skin(a[j:j+2], d[j:j+2], c, False)
        if i == 5:
            b.add(a, shadow)
        if i == len(rows)-2:
            b.add(d[::-1], shadow)

    # Port and starboard access covers conform to the tumblehome.
    def outline(w,h,k):
        return [(-w+k,-h),(w-k,-h),(w,-h+k),(w,h-k),
                (w-k,h),(-w+k,h),(-w,h-k),(-w,-h+k)]
    for s in (-1,1):
        def flank(y,z,offset):
            return (s*(1.674-.26*z-.045*y+offset), y, z)
        def cover(w,h,off):
            return [flank(.165+u-.067*v,1.27+v,off)
                    for u,v in outline(w,h,.075)[::s]]
        rim = cover(.601,.655,.020)
        face = cover(.587,.640,.034)
        skin(cover(.601,.655,-.235),rim,grey,smooth=False)
        skin(rim,face,dark,smooth=False)
        b.add(face, grey)
        for z in (.89,1.63):
            b.rod(flank(-.435,z-.075,.06),flank(-.435,z+.075,.06),.032,lip,5)
        for y,z in ((.53,1.14),(-.98,.68),(-1.34,1.53)):
            a = flank(y,z,.029 if y>0 else -.36)
            d = flank(y,z,.085 if y>0 else (-.14 if z<1 else -.1))
            b.rod(a,d,.057,shadow,6,.73)
            b.rod(d, (d[0]+s*.018,d[1]-.088,z),.021,lip,4)

    # Front service plate with captive fasteners and recessed grip.
    for w,h,off,c in ((.52,.5,.012,dark),(.497,.476,.038,grey)):
        plate = [(x,1.43-.293*v+off,1.045+v)
                 for x,v in outline(w,h,.073)[::-1]]
        skin([(x,y-.12,z) for x,y,z in plate],plate,shadow,smooth=False)
        b.add(plate,c)
    for s in (-1,1):
        for v in (-.39,-.135,.135,.39):
            y = 1.468-.293*v
            b.rod((s*.43,y-.01,1.045+v),(s*.43,y+.017,1.045+v),.027,lip,5)
    b.box(0,1.414,1.083,.37,.105,.081,dark)
    b.box(0,1.445,1.14,.385,.091,.032,lip)
    # Aft circular inspection port
    for r,y,d,c in ((.177,-2.08,-2.166,shadow),(.143,-2.161,-2.18,rubber),
                    (.075,-2.17,-2.19,dark)):
        b.rod((0,y,1.346),(0,d,1.346),r,c,12)

    b.elevate((0,0,axis))
    # Continuous turned profile, flexible seal, keeper bands and dark bore.
    def section(y,r):
        return [(r*cos(i*tau/16), y, axis-r*sin(i*tau/16)) for i in range(16)]
    last = section(.66,.277)
    for y,r,c in [
        (1.1,.276,rubber),(1.14,.251,dark),(1.20,.236,rubber),
        (1.26,.25,dark),(1.31,.219,rubber),(1.44,.202,rubber),
        (1.47,.215,shadow),(1.55,.215,'948669'),(1.56,.173,dark),
        (2.16,.151,grey),(2.2,.15,lip),(2.23,.132,shadow),
        (5.94,.108,lip),(6.55,.102,light),(6.611,.102,dark),
        (6.629,.086,shadow),(6.629,.0635,lip),(6.57,.0635,rubber),
        (6.16,.0635,b.ink)
    ]:
        ring = section(y,r)
        skin(last,ring,c,smooth=y!=last[0][1])
        last = ring
    b.add(last,b.ink)
