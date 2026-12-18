"""Spruance lattice towers and late Cold War search antennas. Bow is +Y."""
from math import cos, sin, radians, pi

# Bearing centres, heights above the weather deck and turns per 12 seconds.
FORE = (20.7, 28.9, -2)
MAIN = (-6.86, 19.55, -1)


def _yard(b, y, z, span, upper):
    """Half span measured to tips. Lower yards pick up the existing long wires."""
    b.box(0, y, z-.22, 2*span, 1.24, .28, b.black, .23, b.deck)
    b.box(0, y, z-.34, 4.35, 3.33, .42, b.black, .73, b.deck)
    for s in b.sides:
        x = s*span
        b.rod((s*.92, y, z-2.75), (x*.94, y, z-.2), .16, b.black, 4)
        b.rod((s*1.25, y, z-1.58), (x*.6, y, z-.21), .098, b.deck, 3)
        # Guardrail and outboard whips.
        for t in (.34, .53, .72, .91):
            b.post(t*x, y+.48, z, .055, .95, b.black, 3)
        b.rod((x*.31, y+.48, z+.91), (x*.94, y+.48, z+.91), .059, b.black, 3)
        h = 3.23 if (upper and s>0) else 1.94
        b.post(x*.92, y, z, .145, .51, b.deck, 5)
        b.post(x*.92, y, z+.51, .093, h, b.shade, 4, .55)
        b.post(x*.92, y, z+.51+h, .088, .21, b.white, 4)
        if not upper:
            for j in range(3):
                b.post(x*(.4+.08*j),y-.52,z,.049,1.52-.22*j,b.deck,3)
            b.post(x*.65, y, z, .16, .57, b.black, 5)
            b.post(x*.65, y, z+.57, .074, 2.09, b.ash, 4, .55)
            b.rod((x*.98, y, z), (x*.98, y-.06, z-1.11), .046, b.black, 3)


def _tower(b, fore):
    y, base, w = (21, 11.53, 2.56) if fore else (-11.47, 9.47, 2.21)
    z = b.Z + base
    def corner(i, j, h):
        return (i*(w-(w-.71)*h/15), y-.13*h+j*(1.64-.061*h), z+h)

    # The lower lattice is painted grey. The soot-black section starts at
    # the first cross member and carries the signal yards and electronic gear.
    for i in b.sides:
        for j in b.sides:
            for lo, hi, color in [(0, 2.9, b.steel), (2.9, 15, b.black)]:
                b.rod(corner(i,j,lo), corner(i,j,hi), .245-.006*lo, color, 5, .78)
            for k, (lo, hi) in enumerate(((0,2.9),(2.9,5.8),(5.8,9),(9,12),(12,15))):
                color = b.steel if k < 1 else '35434a'
                a, c = (lo, hi) if k%2 else (hi, lo)
                b.rod(corner(i,j,a), corner(j,-i,c), .111, color, 4)
                b.rod(corner(i,j,hi), corner(j,-i,hi), .11, color, 3)
                if k in (0,2):
                    b.rod(corner(i,j,c), corner(j,-i,a), .083, color, 3)
    b.post(0, y-1.54, z+9, .49, 6.06, b.black, 7, .8)
    if fore:
        _yard(b, y-1.16, b.Z+20.47, 8.12, False)
    else:
        # Short railed gallery with wire spreaders, below the single broad yard.
        zy = b.Z+18.58
        b.box(0,y-.56,zy-.32,5.52,4.48,.38,b.black,.55,b.deck)
        b.rod((-5.87,y-1.16,zy),(5.87,y-1.16,zy),.094,b.black,4)
        for side in b.sides:
            x = side*2.63
            for j in (-2,-1,0,1):
                b.post(x,y+j,zy,.06,1,b.black,3)
            b.rod((x,y-2,zy+.96),(x,y+1,zy+.96),.071,b.black,3)
            b.rod(corner(side,-1,7.98),(side*5.81,y-1.16,zy),.077,b.deck,3)
    _yard(b, y-1.95, z+15, 6.67 if fore else 5.31, True)

    # One white radome on the forward shelf, clear of the yard above.
    if fore:
        yy = y+3.16
        shelf = z+5.1
        b.box(0, yy-1.47, shelf, 4.18, 6.23, .34, b.black, .86, b.deck)
        for side in b.sides:
            b.rod(corner(side,1,3), (side*1.53,yy+.89,shelf+.01), .158, b.black, 4)
            for j in (-1,0,1):
                b.post(side*1.96, yy+j, shelf+.34, .055, .93, b.black, 3)
            b.rod((side*1.96,yy-1,shelf+1.27), (side*1.96,yy+1,shelf+1.27), .056,b.black,3)
        r = 1.49
        b.post(0, yy, shelf+.34, r*.94, .57, b.deck, 10)
        b.oval(0, yy, shelf+.74+r*.78, r,r,r, b.white, 12)
        # Dish projects from the forward side of the lower yard.
        y0 = y+1.38
        b.rod((0,y-1.56,z+10.73),(0,y0,z+10.73),.29,b.black,6)
        b.rod((0,y0,z+10.73),(0,y0+.41,z+10.83),.38,b.shade,10,2.75)
        b.rod((0,y0+.41,z+10.83),(0,y0+.45,z+10.84),1.01,b.ash,10)
        b.rod((0,y0+.45,z+10.84),(0,y0+1.07,z+10.98),.115,b.deck,5)

    cy, height, _ = FORE if fore else MAIN
    if fore:
        # Offset the truck aft of the surface scanner's swept cylinder.
        b.box(0,19.37,z+15,2.42,5.64,.29,b.black,.46,b.deck)
        b.rod((0,18.6,z+12.4),(0,16.85,z+15),.19,b.black,5)
        b.post(0,17.05,z+15.29,.29,6.63,b.black,6,.42)
        for h, r in ((16.78,.81),(18.51,.55),(20.62,.42)):
            b.post(0,17.05,z+h,r,.16,b.black,6)
        b.post(0,17.05,z+21.92,.105,1.23,b.ash,4)
        foot = z+15.08
    else:
        # Mainmast truck and basket. The reflector rotates on a shelf
        # forward of this tower, below the long upper yard.
        b.post(0,y-1.95,z+15,.39,5.85,b.black,7,.65)
        b.post(0,y-1.95,z+20.19,1.08,.19,b.deck,8)
        for i in range(8):
            a = radians(i*45)
            b.post(cos(a),y-1.95+sin(a),z+20.36,.071,.91,b.black,3)
            b.rod((cos(a),y-1.95+sin(a),z+21.27),
                  (cos(a+pi/4),y-1.95+sin(a+pi/4),z+21.27),.065,b.deck,3)
        foot = b.Z+18.6
        b.box(0,cy-2.15,foot-.27,3.97,7.26,.27,b.black,.62,b.deck)
        for side in b.sides:
            # Two lattice bays on the overhang, meeting the raked tower.
            toe = corner(side,1,2.84)
            knee = (side*1.74,cy+.26,z+6.02)
            head = (side*1.66,cy+.77,foot-.12)
            mid = corner(side,1,6.02)
            b.rod(toe,knee,.17,b.black,5)
            b.rod(knee,head,.16,b.black,5)
            b.rod(mid,knee,.14,b.black,4)
            b.rod(mid,head,.12,b.deck,4)
            b.rod(knee,corner(side,1,9),.12,b.deck,4)
            b.rod(knee,(-head[0],head[1],head[2]),.098,b.deck,4)
            if side>0:
                b.rod(knee,(-knee[0],knee[1],knee[2]),.14,b.black,4)
            for j in range(4):
                b.post(side*1.89,cy+.66-j,foot,.053,.88,b.deck,3)
            b.rod((side*1.89,cy+.66,foot+.86),(side*1.89,cy-2.34,foot+.86),.056,b.deck,3)
    b.post(0,cy,foot,.82,b.Z+height-.26-foot,b.black,8,.66)
    b.post(0,cy,b.Z+height-.26,.74,.26,b.shade,8)


def static(b):
    _tower(b, True)
    _tower(b, False)


def _antenna(b, station):
    y, h, _ = station
    z = b.Z + h
    fore = station == FORE
    angle = radians(36 if fore else -37)
    def point(u,v,w):
        return (u*cos(angle)-v*sin(angle), y+u*sin(angle)+v*cos(angle), z+w)
    def spar(a,c,r,color,n=3):
        b.rod(point(*a),point(*c),r,color,n)

    b.post(0,y,z,.54,.57,b.black,8)
    if fore:
        # Narrow slotted-waveguide array with rear stiffener and drive.
        for side in b.sides:
            spar((0,-.39,.51),(side*1.64,0,.88),.14,b.black,4)
        spar((-2.37,0,.91),(2.37,0,.91),.32,b.shade,4)
        spar((-2.34,.22,.91),(2.34,.22,.91),.154,b.pale,4)
        return

    # Air search reflector. Open ribs bend back at the top and bottom.
    # Clipped ends, rear triangular truss and projecting feed retain depth
    # even when viewed nearly along the aperture.
    profile = ((.29,1.01),(-.26,1.74),(-.45,2.51),(-.32,3.29),(.1,4.03))
    for k,(v,w) in enumerate(profile):
        extent = 2.48 if k in (0,4) else 3.24
        spar((-extent,v,w),(extent,v,w),.136 if extent<3 else .092,b.deck,4)
    for i in range(-4,5):
        u = i*.81
        rows = profile[1:-1] if abs(i)==4 else profile
        for (v,w),(v1,w1) in zip(rows,rows[1:]):
            spar((u,v,w),(u,v1,w1),.101 if i%2==0 else .068,b.shade)
    spar((-2.43,-1.08,2.51),(2.43,-1.08,2.51),.14,b.black,4)
    for s in b.sides:
        for j in (0,4):
            v,w = profile[j]
            spar((s*2.43,v,w),(s*3.24,*profile[1 if j==0 else 3]),.13,b.deck,4)
            for x in (0,2.43):
                spar((s*x,-1.08,2.51),(s*x,v,w),.097,b.black)
            spar((s*2.43,v,w),(0,1.65,2.36),.081,b.shade)
        spar((0,0,.48),(s*2.43,.29,1.01),.162,b.black,4)
        spar((0,0,.48),(s*1.62,-1.08,2.51),.144,b.black,4)
        spar((s*2.43,-1.08,2.51),(s*3.24,-.45,2.51),.111,b.black)
    spar((0,1.32,2.36),(0,1.79,2.36),.32,b.ash,6)


def moving(b, add):
    for station in (FORE, MAIN):
        y, h, turns = station
        add(0,y,b.Z+h,turns,lambda station=station: _antenna(b,station))
