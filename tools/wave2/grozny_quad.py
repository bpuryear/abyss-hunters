"""Groznyy 179. Four closed cases on a common swivelling carriage, bow +Y.
Top fittings inferred from the 1985 aerial view, noses from a view of hull 121.
"""
from slip import *


def draw(b):
    axis = 2.57

    # Fixed skirt, exposed travelling ring and the narrow cheeks which
    # rise through the slots between the cases to the common axle.
    post(0, 0, 0, 2.63, .16, red, 24)
    post(0, 0, .14, 2.56, .35, steel, 24, .9)
    post(0, 0, .48, 2.35, .09, pale, 24)
    b.train()
    post(0, 0, .54, 2.19, .14, black, 24)
    post(0, 0, .67, 2.27, .17, shade, 24)
    box(0, 0, .79, 4.78, 1.73, .27, steel, .24, deck)
    for x in (-2.2, 0, 2.2):
        loft([ring(x, 0, z, .121, length)
              for z, length in [(.95, 1.57), (axis, .83), (axis+.29, .54)]], shade)
    rod((-3.37, 0, axis), (3.37, 0, axis), .30, deck, 10)

    b.elevate((0, 0, axis))
    for y in (-1.27, 1.27):
        box(0, y, 1.35, 7.63, .32, .32, shade, .07)
    for y in (-2.43, 2.82):
        box(0, y, 3.49, 7.48, .26, .26, steel, top=pale)

    # The circular rear doors sit below the top line of the long shells.
    # Step out at the wide sling and again at the gasket below each nose.
    profile = [
        (-4.93, .70, steel), (-4.90, .79, pale), (-4.83, .79, deck),
        (-4.82, .92, steel), (-4.59, .92, ash), (-2.60, .95, shade),
        (-2.56, 1.04, pale), (-2.19, 1.04, steel), (-2.16, .97, ash),
        (-.45, .97, ash), (.45, .97, ash), (1.22, .97, steel), (1.25, 1.01, ash), (1.38, 1.01, steel),
        (1.41, .97, ash), (3.66, .97, shade), (3.70, 1.03, pale),
        (3.84, 1.03, deck), (3.90, .96, ash), (4.18, .91, ash),
        (4.59, .83, ash), (4.84, .64, ash), (4.97, .43, steel), (5, .26, ash)]
    for x in (-3.3, -1.1, 1.1, 3.3):
        s = 1 if x > 0 else -1
        rows = [[(x+r*cos(tau*i/16), y, axis-r*sin(tau*i/16)) for i in range(16)]
                for y, r, _ in profile]
        add(rows[0][::-1], ash)
        for a, d, (_, _, paint) in zip(rows, rows[1:], profile):
            first=len(b.f)
            join(a, d, paint)
            if paint==ash:b.smooth.update(range(first,len(b.f)))
        add(rows[-1], ash)
        # Shallow end-plate seam and cover fasteners in the closest views.
        rod((x,4.981,axis),(x,5.026,axis),.302,shade,16)
        rod((x,5.026,axis),(x,5.05,axis),.254,ash,16)
        for j in range(4):
            a=tau*(j+.5)/4
            u,v=x+cos(a)*.576,axis+sin(a)*.576
            rod((u,4.81,v),(u,4.93,v),.045,steel,5)
        rod((x,-4.934,axis),(x,-4.953,axis),.496,steel,12)
        rod((x,-4.953,axis),(x,-4.974,axis),.443,ash,12)

        # Hinges and the series of flat, stepped panels visible from above.
        for y, length, width in [(-4.06, 1.08, .85), (-2.44, 1.07, 1.24),
                                 (-.54, 1.96, .92), (1.43, 1.13, 1.12),
                                 (2.86, .89, 1.24)]:
            # Long ribbed inspection strips with low latches and a service walk.
            lid='829196' if y<0 else '929d9f'
            box(x, y, 3.36, width, length+.22, .29, steel, top=ash)
            box(x, y, 3.64, width+.054, length+.28, .07, shade, .11, lid)
            for off in (-.27,.27):
                box(x+off, y, 3.705, .058, length*.89, .044, steel)
            box(x+s*.19, y-length*.4, 3.7, .16, .11, .064, deck)
        if abs(x)<2:
            box(x-s*.62,-.4,3.6,.49,6.66,.14,shade,top=steel)
            for j in range(10):
                box(x-s*.62,-3.4+j*.68,3.74,.45,.06,.04,pale)
            rod((x-s*.34,-3.72,3.78),(x-s*.34,2.95,3.78),.054,ash,5)
            for y in (-3.48,-.34,2.67):
                post(x-s*.37,y,3.69,.054,.12,steel,5)
        box(x, 3.64, 3.48, .35, .78, .29, steel, top=pale)
        rod((x-.43, 3.91, 3.65), (x+.43, 3.91, 3.65), .125, shade, 8)
        for sign in sides:
            box(x+sign*.51, -4.93, axis-.067, .32, .19, .134, shade, top=pale)
            box(x+sign*.91, 3.77, axis-.083, .21, .55, .166, steel, top=pale)
            box(x+sign*.95, 3.91, axis-.044, .17, .095, .088, deck)

        # Only the outer pair have exposed side hardware and grab rails.
        if abs(x) < 2:
            continue
        for y in (-4.17, -3.16, -.48, 1.73, 3.07):
            post(x+s*.74, y, 3.08, .037, .96, steel, 5)
        rod((x+s*.74, -4.17, 4.03), (x+s*.74, 3.07, 4.03), .039, pale, 5)
        for y, length in [(-3.64, 1.15), (-.6, 1.69)]:
            box(x+s*.95, y, axis-.29, .102, length, .58, shade)
            box(x+s*1.01, y, axis-.245, .066, length-.083, .49, ash, top=pale)
            for v in (-.29, .29):
                box(x+s*1.04, y+v*length, axis+.17, .12, .118, .17, steel)
                # Rain marks from the prominent dogs on the access covers.
                add([(x+s*1.046, y+v*length+dy, axis+h)
                     for dy, h in [(-.047,.17), (.013,-.19+v*.13), (.04,.17)]][::s],
                    '958777')
        path = [(-4.53,.87,.21), (-4.37,1,.24), (-4.02,1.04,.48),
                (-3.44,.99,.55), (-3.02,.95,.51), (-2.71,.89,.31)]
        for offset, color in [(0, deck), (.126, steel)]:
            pts = [(x+s*w, y, axis+h+offset) for y, w, h in path]
            for a, d in zip(pts, pts[1:]):
                rod(a, d, .055, color, 5)
