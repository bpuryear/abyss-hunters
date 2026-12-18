"""RN twin 4.5-inch Mk 6. Bow +Y. Proportions estimated from the RAN
overhead of Vampire and USN 990705-N-5862D-001 (Condell) collected at
https://www.navweaps.com/Weapons/WNBR_45-45_mk5.php
"""
from math import sin, cos, tau


def draw(b):
    grey, light, steel = 'aab9bf', 'c5d0d3', '83959e'
    seam, dark, black = '4e636e', '283741', '111b23'
    axis, pivot = 2.05, 1.15

    def skin(rows, colors, lid):
        b.add(rows[0][::-1], colors[0])
        for a, d, c in zip(rows, rows[1:], colors):
            b.join(a, d, c)
        b.add(rows[-1], lid)

    def race(stations, colors):
        skin([[(r*cos(i*tau/24), r*sin(i*tau/24), z) for i in range(24)]
              for z, r in stations], colors, dark)

    race([(0,1.94), (.07,1.94), (.13,1.83), (.42,1.83), (.46,1.77)],
         ['844d40', seam, steel, dark])
    b.train()
    race([(.43,1.71), (.60,1.71)], [black])

    # Two square cheeks with rolled shoulders. The cutout opens onto
    # the roof, leaving a low sill in front of the rolling shutters.
    rows = []
    for z, inset in [(.55,.045), (.61,0), (1.22,0), (1.305,0),
                     (2.92,0), (3.10,.036), (3.25,.14), (3.35,.30), (3.39,.46)]:
        side = [(1.01,2.66-inset)]
        for x,y,start in [(2.14,2.16,-4), (2.14,-2.34,0)]:
            for i in range(5):
                a = (i+start)*tau/16
                side.append((x+(.50-inset)*cos(a), y-(.50-inset)*sin(a)))
        rows.append([(-x,y,z) for x,y in side]+[(x,y,z) for x,y in side[::-1]])
    b.add(rows[0][::-1], dark)
    for i,(a,d) in enumerate(zip(rows,rows[1:])):
        for j in range(1,len(a)):
            if i:
                b.smooth.add(len(b.f))
            b.add([a[j-1],a[j],d[j],d[j-1]], seam if not i else grey)
        if i < 2:
            b.add([a[-1],a[0],d[0],d[-1]], steel if i else dark)
            continue
        def notch(row, bottom):
            return [(x,y if bottom else .44,z) for x,y,z in (row[-1],row[0])]
        lo, hi = notch(a,i==2), notch(d,False)
        b.add([*lo,*hi[::-1]], steel if i==2 else black)
        for j in (0,1):
            wall = [a[j-1],lo[j],hi[j],d[j-1]]
            b.add((wall[1:] if i==2 else wall)[::1-2*j], seam)
    b.add(rows[-1]+hi, light)

    # Non-slip roof with a pale margin, two rear vents above the doors,
    # side louvers, external conduits and centreline access ladder.
    b.box(0,-1.01,3.38,4.22,2.56,.022,seam,.09)
    for s in (-1,1):
        b.box(s*1.664,1.095,3.38,.89,1.69,.022,seam,.05)
        b.box(s*1.48,-2.858,.61,.982,.052,1.74,seam)
        b.box(s*1.48,-2.89,.63,.917,.05,1.68,grey)
        for z in (.88,1.91):
            b.box(s*1.95,-2.92,z,.151,.071,.087,steel)
        b.rod((s*1.15,-2.935,1.37),(s*1.47,-2.935,1.15),.033,dark)
        b.box(s*1.48,-2.86,2.57,.74,.11,.31,dark)
        b.box(s*1.48,-2.95,2.63,.77,.23,.21,steel,.04,light,-.065)
        b.box(s*2.633,.16,1.88,.074,.99,.54,steel)
        for i in range(4):
            b.box(s*2.67,.16,1.94+i*.121,.065,.88,.044,seam,top=light)
        b.box(s*2.645,.16,.67,.071,1.12,.91,steel)
        b.box(s*2.687,.16,.71,.048,1.04,.83,grey)
        for a,d in [(-2.37,-.39),(.71,2.22)]:
            b.rod((s*2.657,a,1.01),(s*2.657,d,1.01),.025,seam)
        b.post(s*.254,-2.98,.47,.032,2.65,steel,6)
        for z in (.72,2.93):
            b.rod((s*.254,-2.98,z),(s*.254,-2.71,z),.035,steel)
    for i in range(10):
        b.rod((-.267,-2.981,.58+i*.275),(.267,-2.981,.58+i*.275),.03,dark)
    b.post(-.76,-1.62,3.39,.33,.047,steel,12)
    b.post(-.76,-1.62,3.43,.29,.074,grey,12,.83)

    # Light centre arch between the two dark, independent shutter slots.
    b.box(0,.94,2.02,.19,1.35,1.37,grey,top=light)
    b.elevate((0,pivot,axis))
    b.rod((-1.05,pivot,axis),(1.05,pivot,axis),.39,black,12)
    for x in (-.554,.554):
        b.rod((x-.44,pivot,axis),(x+.44,pivot,axis),1.23,dark,24)
        # Pleated canvas gaiter, retaining band, tapered chase, worn lip
        # and recessed bore. Keep both muzzles open in the near mesh.
        profile = [(2.25,.392), (2.43,.414), (2.51,.341), (2.55,.364),
                   (2.67,.299), (2.74,.307), (2.87,.221), (2.91,.216),
                   (2.93,.172), (3.62,.159), (3.65,.136), (5.42,.107),
                   (5.88,.104), (5.89,.117), (5.976,.117), (6,.107),
                   (6,.058), (5.66,.058)]
        skin([[(x+r*cos(i*tau/12), y, axis-r*sin(i*tau/12)) for i in range(12)]
              for y,r in profile],
             [black,'54504a','393936','69635b','47433e','777167',seam,
              steel,steel,grey,'657985',dark,black,dark,light,seam,'0c141a'],
             '05090c')
