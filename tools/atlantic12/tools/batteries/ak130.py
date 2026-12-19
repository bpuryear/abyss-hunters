"""Original AK-130 fleet miniature. Visual studies from Wikimedia Commons:
AK-130 - Bystryy.JPG and AK-130 on destroyer «Nastoychivyy» in Baltiysk,
2008 (1) and (2). All proportions are inferred for the game camera.
"""
from math import cos, sin, tau, sqrt


def draw(b):
    box, post, face, rod = b.box, b.post, b.face, b.rod
    paint, ridge, seam, dark = '929fa6', 'b2bdbe', '53616a', '253039'
    sides = (-1, 1)

    def wire(a, end, r=.028, c=ridge):
        rod(a, end, r, c, 3, cap=False)

    def path(points, r=.028, c=ridge):
        for a, end in zip(points, points[1:]):
            wire(a, end, r, c)

    post(0, 0, 0, 3.68, .18, seam, 20, .97)
    post(0, 0, .17, 3.45, .35, '67747b', 20)
    post(0, 0, .49, 3.52, .13, dark, 20)
    b.train()
    post(0, 0, .61, 3.64, .11, ridge, 20)
    box(0, 3.11, .65, 2.94, 1.07, .09, seam, top='727e83')

    # Sliced dome. The cheek plates bulge forward, leaving a deep
    # rectangular cutout through the crown for the moving drum.
    def arc(x, t):
        r = sqrt(3.65**2 - x*x)
        y = r*cos(t)
        if y > 0:
            y = min(y, .46+2.46*cos(t-.39))
        return (x, y, .72+1.18*r*sin(t))

    def section(x):
        return [arc(x, i*tau/28) for i in range(15)]

    widths = [1.43, 2.14, 2.7, 3.13, 3.43, 3.60, 3.65]
    for s in sides:
        def panel(points, c):
            face(points[::s], c)
        first = section(s*widths[0])
        panel(first[::-1], seam)
        for k, (u, v) in enumerate(zip(widths, widths[1:])):
            a, d = section(s*u), section(s*v)
            for i in range(14):
                c = '7a878f' if i < 3 and k == 0 else paint
                if i in (6, 7, 8):
                    c = '99a5a9'
                if v == widths[-1]:
                    b.curved([a[i], a[i+1], d[i]][::s], c)
                else:
                    b.curved([a[i], a[i+1], d[i+1], d[i]][::s], c)
            if v < widths[-1]:
                panel([a[-1], a[0], d[0], d[-1]], seam)
            else:
                panel([a[-1], a[0], d[0]], seam)
        # Raised edge, and nine grab irons turning onto the roof.
        path(first[:8], .038)
        for j in range(9):
            t = .067+j*.16
            p, q = [arc(s*x, t) for x in (1.55, 2.02)]
            def lift(pt):
                x, y, z = pt
                return (x, y+.17*cos(t), z+.17*sin(t))
            path([p, lift(p), lift(q), q], .024)
        # Cylindrical access scuttle, hinge straps and small inspection plate.
        x, y, z = s*3.47, .12, 1.74
        hatch = [(x, y+.44*cos(i*tau/12), z+.44*sin(i*tau/12)
                  + (.42 if i <= 6 else -.42)) for i in range(12)]
        b.loft([[(u+s*(d-.23*(w-z)), v, w) for u,v,w in hatch][::s]
                for d in (-.42, .149, .19)], ['71808a', ridge], '9da9ad')
        for h in (1.29, 2.19):
            box(s*(3.57-.23*(h-z)), .55, h, .28, .27, .105, ridge)
            box(s*(3.65-.23*(h-z)), -.24, h, .14, .22, .08, seam)
        rod((3*s,-1.14,1.47),(3.52*s,-1.14,1.47),.375,seam,10)
        rod((3.51*s,-1.14,1.47),(3.55*s,-1.14,1.47),.345,paint,10)
        # Horizontal plate joint continuing around the back of the dome.
        path([(s*(x+.012), y-.012, z) for x,y,z in
              (section(w)[11] for w in (0, *widths))], .018, '77848b')
        for j in range(4):
            y = -.14 + j*.126
            panel([(s*3.622,y,1.17),(s*3.652,y+.058,.80+.04*(j%3)),
                   (s*3.622,y+.086,1.17)], '847d73')
        # Fore platform safety chain and rail
        wire((s*1.31,3.52,.72),(s*1.31,3.52,1.81),.04)
        path([(0,3.52,1.75), (s*.16,3.52,1.68), (s*.29,3.52,1.37), (s*.44,3.52,1.19),
              (s*.72,3.52,1.08), (s*1.01,3.52,1.15), (s*1.17,3.52,1.34), (s*1.31,3.52,1.72),
              (s*1.68,3.25,1.76), (s*1.92,2.84,2.14)])
        for j in range(4):
            box(s*(.15+j*.35),3.29,.744,.2,.4,.012,seam)
    wire((-1.4,3.52,1),(1.4,3.52,1),.04)
    b.loft([section(x)[7:] for x in (-1.43, 0, 1.43)], paint)
    box(0, .34, .72, 2.88, .8, 3.54, dark)
    # Asymmetric raised blister with a scalloped brow and hooded optic
    sight=len(b.vs)
    post(2.31, 1.03, .72, .92, 4.07, paint, 18, .9)
    rod((1.89,1.09,4.76),(2.73,1.09,4.76),.34,seam,10)
    rod((1.96,1.09,4.76),(2.66,1.09,4.76),.36,paint,10)
    box(2.31,1.44,4.79,.46,.06,.17,'213540')
    for i in range(8):
        x = 1.51+i*.20
        def brow(q):
            return (q, 1.06+sqrt(.85**2-(q-2.31)**2),4.8)
        p,q = brow(x),brow(x+.2)
        face([p,q,(*q[:2],4.29+.66*(q[0]-2.31)**2),
              (*p[:2],4.29+.66*(p[0]-2.31)**2)],ridge)
    for i in range(sight,len(b.vs)):
        x,y,z=b.vs[i]
        b.vs[i]=(x,y,z-.36*(z-.72)/4.07)
    for j in range(5):
        z = 1.05+.42*j
        path([(3.07,1.32,z),(3.26,1.32,z),(3.26,1.62,z),(2.91,1.62,z)])
    # Powder staining under the embrasure
    for j in range(11):
        x = -1.28+j*.244
        face([(x,.749,1.53),(x+.115,.749,1.53),(x+.07,.749,.84+.09*(j%5))],
             '39444a')
    height = 2.69
    b.elevate((0, .91, height))
    rod((-1.41,.91,height),(1.41,.91,height),1.88,'707e86',24)
    for s in sides:
        rod((s*1.25,.91,height),(s*1.39,.91,height),1.90,seam,18)
        x = s*.703

        def tube(z, profile, colors, n=12):
            b.loft([[(x+r*cos(i*tau/n),y,z-r*sin(i*tau/n))
                     for i in range(n)] for y,r in profile], colors, caps=False, rounded=True)

        box(x,2.69,1.89,1.15,1.24,1.38,'79878e',.21)
        tube(height-.64, [(2.55,.35),(3.87,.35),(3.94,.25),(4.35,.23),
                          (4.42,.17)], [seam,ridge,paint,seam], 9)
        rod((x,4.41,height-.64),(x,4.45,height-.64),.17,'67747e',9)
        # Continuous outer contour and recessed bore, with clean rim wear.
        tube(height, [(2.44,.55),(3.77,.55),(3.86,.46),(3.87,.40),
                      (5.28,.39),(5.32,.41),(5.46,.41),(5.49,.29),
                      (7.04,.206),(7.14,.218),(7.2,.206),(9.37,.163),
                      (9.42,.186),(9.61,.185),(9.65,.163),(9.65,.104),
                      (9.52,.103),(8.70,.10)],
             ['738089',ridge,seam,paint,ridge,'738088',seam,
              '88969e',ridge,seam,'87949a',ridge,seam,'6f787c',
              '515959','212a2e','10181c'])
        rod((x,8.67,height),(x,8.73,height),.11,'0c1216',12)
        # Long narrow external conduit and its hanging loop
        path([(x,2.56,3.19),(x,3.22,3.29),(x,3.59,3.31),(x,3.9,3.28),
              (x,4.66,3.19),(x,5.23,3.17),(x,5.51,3.12),(x,5.7,3.035),
              (x,5.92,2.99),(x,6.46,2.97),(x,7.14,2.97),(x,7.45,2.955),
              (x,9.25,2.915),(x,9.39,2.9),(x,9.48,2.81)],.066, seam)
        path([(x+s*.38,5.32,2.72),(x+s*.37,5.52,2.48),(x+s*.36,5.81,2.32),(x+s*.29,6.11,2.25),
              (x+s*.23,6.42,2.25),(x+s*.13,6.76,2.32),
              (x,7.1,2.48)],.069,dark)
