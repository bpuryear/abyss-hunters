"""Dithmarschen bridge island. Levels follow the class profile in ship metres."""
from math import cos, sin, tau


def wheelhouse(yard):
    box, tube, face = yard.box, yard.tube, yard.face
    paint, rail, deck = '#a1abaa', '#bdc2bd', '#626765'
    frame, shade = '#778180', '#4b5556'
    glass, dark = '#26393f', '#292e30'

    def slab(y, z, w, length, cut):
        box(frame, 0, y-.23, z, w, .21, length, cut)
        box(deck, 0, y-.03, z, w-.06, .03, length-.06, cut)

    def port(x, y, z, nx, nz):
        # Face the outside of each bulkhead.
        if yard.fine:
            face(glass, *((x+.22*nz*cos(i*tau/8), y+.22*sin(i*tau/8),
                           z-.22*nx*cos(i*tau/8)) for i in range(8)))

    def rails(y, path):
        for x, z in path:
            tube(frame, (x, y, z), (x, y+.95, z), .04, 3)
        for (x, z), (u, v) in zip(path, path[1:]):
            for h in (.46, .95):
                tube(rail, (x, y+h, z), (u, y+h, v), .031, 3)

    # The lower tiers rise clear of the oil lines. Galleries step back
    # from the forward face beneath the overhanging navigation bridge.
    box(paint, 0, 3.3, -23.5, 19.2, 4.98, 12.6, .54)
    slab(8.45, -23.5, 19.66, 12.96, .57)
    box('#8d9998', 0, 8.45, -23.55, 13.6, 2.18, 12, .5)
    slab(10.8, -23.55, 16.75, 12.76, .58)
    box(frame, 0, 10.8, -24.6, 12.56, 2.32, 10.6, .8)
    slab(13.3, -24.1, 21.48, 12.9, 1.02)
    # Wheelhouse, slant corner lights and chart room.
    box(paint, 0, 13.3, -26.95, 10.46, 2.63, 6.9, 1.06)
    box(paint, 0, 13.3, -21.36, 7.56, 2.63, 4.5, .38)
    slab(16.15, -24.78, 11.16, 11.92, 1.14)
    for i in range(-4, 5):
        x = i*.92
        face(glass, (x+.4,14.55,-30.422), (x-.4,14.55,-30.422),
             (x-.4,15.59,-30.422), (x+.4,15.59,-30.422))
    if yard.fine:
        box(shade, 0, 15.69, -30.51, 8.52, .1, .41)
        box(frame, 0, 5.74, -23.5, 19.32, .13, 12.72, .54)
        for i in range(-4, 5):
            for y in (4.9, 7.33):
                port(i*1.93, y, -29.82, 0, -1)
                if i:
                    port(i*1.93, y, -17.18, 0, 1)

    # Open compass deck, canvas screens and the light awning frame.
    box(paint, 0, 16.15, -30.02, 10, 1, .14)
    tube(frame, (0,16.15,-25.18), (0,22.3,-25.18), .072, 4)
    for z in (-29.6, -19.7):
        tube(frame, (-4.91,19.07,z), (4.91,19.07,z), .058, 3)
    if yard.fine:
        tube(frame, (0,13.3,-17.84), (0,14.25,-17.84), .04, 3)
        for h in (.46, .95):
            tube(rail, (-3.2,13.3+h,-17.84), (3.2,13.3+h,-17.84), .031, 3)
        rails(16.15, [(-2.51,-19.75),(0,-19.75),(2.51,-19.75)])
    for s in (-1, 1):
        for z in (-29.6, -19.7):
            tube(frame, (4.91*s,16.15,z), (4.91*s,19.11,z), .064, 4)
        tube(frame, (4.91*s,19.07,-29.6), (4.91*s,19.07,-19.7), .06, 3)
        box(paint, 4.92*s, 16.15, -27, .14, 1, 6.02)
        for z in (-28.76,-27.62,-26.48,-25.34,-24.2):
            x = 5.25*s
            face(glass, (x,14.55,z+.45*s), (x,14.55,z-.45*s),
                 (x,15.59,z-.45*s), (x,15.59,z+.45*s))
        face(glass, *((s*x,y,z) for x,y,z in [
            (4.25,14.55,-30.36), (5.19,14.55,-29.42),
            (5.19,15.59,-29.42), (4.25,15.59,-30.36)][::-s]))
        # Projecting wing screens and two stanchions under each gallery.
        box(paint, s*7.34, 13.3, -30.33, 4.85, 1.06, .15)
        box(paint, s*10.52, 13.3, -26.6, .16, .96, 5.72)
        corner = [(s*9.69,13.3,-30.33), (s*10.54,13.3,-29.41),
                  (s*10.54,14.26,-29.41), (s*9.69,14.36,-30.33)]
        face(paint, *corner[::-s])
        face(frame, *((x-s*.07,y,z+.07) for x,y,z in corner[::s]))
        tube(rail, corner[2], corner[3], .056, 4)
        for z in (-28.56, -24.4, -20.24):
            tube(paint, (s*8.08,8.45,z), (s*8.08,13.1,z), .12, 4)
        if yard.fine:
            for y in (4.9,7.33):
                for z in (-28.4,-26.6,-24.8,-23,-21.2,-19.4):
                    port(s*9.62, y, z, s, 0)
            for y, x in ((9.94,6.82),(12.27,6.3)):
                for z in (-28.7,-27,-25.3,-23.6,-21.9):
                    port(s*x, y, z, s, 0)
            for z in (-22.6,-21.34,-20.08):
                port(s*3.8, 14.82, z, s, 0)
            for x, y, z in ((9.6,5.99,-18.52),(6.8,8.58,-18.9),(6.28,10.93,-20.23)):
                box(shade, s*x, y, z, .1, 1.84, .82)
                box(paint, s*(x+.06), y, z-.87, .09, 1.84, .8)
            for z in (-28.56,-24.4,-20.24):
                tube(frame, (s*8.07,11.58,z), (s*10.39,13.1,z), .085, 4)
            rails(8.45, [(s*9.6,z) for z in (-29.2,-26,-23,-20,-17.8)])
            rails(10.8, [(s*8.19,z) for z in (-29.2,-26,-23,-20,-17.9)])
            rails(13.3, [(s*10.52,-23.73),(s*10.52,-21),(s*10.52,-18.82),
                         (s*9.57,-17.84),(s*6.48,-17.84),(s*3.2,-17.84)])
            rails(16.15, [(s*4.92,-24),(s*4.92,-21.5),(s*4.92,-19.75),(s*3.49,-19.75)])
            # Ladders mounted outside the aft lips.
            for x, z, y, h in ((8.19,-16.89,3.3,5.15),(3,-18.63,13.3,2.85)):
                for u in (-.32,.32):
                    tube(rail, (s*x+u,y,z), (s*x+u,y+h+.86,z), .046, 3)
                    for level in (y+.35, y+h-.12):
                        tube(frame, (s*x+u,level,z-.53), (s*x+u,level,z), .045, 3)
                for i in range(1, round(h/.32)+1):
                    tube(frame, (s*x-.32,y+i*.32,z), (s*x+.32,y+i*.32,z), .046, 3)
            box(shade, s*10.6, 13.47, -28.87, .26, .57, .94)
            box('#486d57' if s>0 else '#824535', s*10.75, 13.56, -28.87, .1, .34, .59)
            tube(paint, (s*3,16.15,-28.9), (s*3,17.6,-28.9), .115, 5)
            tube(shade, (s*3,17.6,-28.65), (s*3,17.6,-29.21), .29, 8)
            tube('#d6d2b9', (s*3,17.6,-29.2), (s*3,17.6,-29.24), .23, 8)

        # Outboard single mount. The shield, trunnions and controls train together.
        x, y, z = s*8.65, 13.3, -26.6
        tube(shade, (x,y,z), (x,y+.16,z), .79, 8)
        with yard.part('StarboardLight' if s>0 else 'PortLight', (x,y,z), 'y', .46*s, 1):
            tube(frame, (x,y+.14,z), (x,y+1.25,z), .22, 6)
            box(shade, x, y+1.16, z, 1.22, .34, .41)
            tube(dark, (x+s*.38,y+1.36,z), (x+s*2.61,y+2.08,z), .068, 5)
            for d in (-1,1):
                box(paint, x+s*.48, y+.66, z+d*.48, .096, 1.21, .66)
                if yard.fine:
                    box(frame, x, y+.94, z+d*.25, .49, .54, .12)
                    u, v, w = x-s*.23, y+1.14, z+d*.46
                    tube(shade, (u,v,z), (u,v,w), .057, 4)
                    rim = [(u+.21*cos(i*tau/8),v+.21*sin(i*tau/8),w) for i in range(8)]
                    for i in range(8):
                        tube(dark, rim[i-1], rim[i], .035, 3)
                    tube(frame, rim[0], rim[4], .03, 3)
                    tube(frame, rim[2], rim[6], .03, 3)
                    tube(dark, rim[2], (u,v+.21,w+d*.125), .038, 4)
            if yard.fine:
                box(frame, x-s*.34, y+.54, z, .84, .11, .23)
                box(shade, x-s*.79, y+.62, z, .48, .085, .49)
                tube(frame, (x+s*.41,y+1.37,z), (x+s*1.28,y+1.65,z), .106, 6)
                tube(dark, (x+s*2.46,y+2.03,z), (x+s*2.67,y+2.1,z), .103, 6)
