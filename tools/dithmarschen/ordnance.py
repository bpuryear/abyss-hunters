"""Interpretive wartime battery. Mount coordinates use +Z downrange."""
from math import cos, sin, tau


def ordnance(yard):
    fine = yard.fine
    plate, rim, deck = '929d9e', 'a7b1ad', '626765'
    steel, iron, black = '798382', '434c4e', '191f22'

    def point(u, h, v):
        return x + c*u + s*v, y + h, z + c*v - s*u

    def box(color, u, h, v, w, height, length):
        if s:
            w, length = length, w
        yard.box(color, *point(u, h, v), w, height, length)

    def rod(color, a, b, radius, n=6):
        yard.tube(color, point(*a), point(*b), radius, n)

    def barrel(height, slope, sections, n):
        # End the profile inside the bore so the crown has a visible thickness.
        previous = None
        for depth, radius, color in sections:
            ring = [point(radius*cos(t), height+slope*depth+radius*sin(t), depth)
                    for t in (tau*i/n for i in range(n))]
            if previous:
                for i in range(n):
                    yard.face(color, previous[i-1], previous[i], ring[i], ring[i-1])
            previous = ring
        yard.face(black, *ring)

    def shield():
        # Two folded cheeks flank the vertical slot. The rear stays open.
        outline = [(.32, 1.31), (1.77, 1.12), (2.45, .43),
                   (2.34, -1.57), (.32, -1.32)]
        for sign in (-1, 1):
            def skin(width, inset):
                return [point(sign*width, h-inset, v-inset) for h, v in outline]

            outer = skin(1.69, 0)
            inner = skin(1.63, .045)
            lip = skin(.38, 0)
            lining = skin(.38, .045)

            def panel(color, *vertices):
                yard.face(color, *(vertices if sign > 0 else reversed(vertices)))

            panel(plate, *reversed(outer))
            panel(deck, *inner)
            for i in range(1, 4):
                panel(rim if i == 3 else plate, lip[i-1], outer[i-1], outer[i], lip[i])
                panel(deck, inner[i-1], lining[i-1], lining[i], inner[i])
                panel(steel, lining[i-1], lip[i-1], lip[i], lining[i])
            for i in (4, 0):
                panel(steel, outer[i], inner[i], inner[i-1], outer[i-1])
            panel(steel, lip[3], outer[3], inner[3], lining[3])
            panel(steel, lip[0], lining[0], inner[0], outer[0])
            if fine:
                # Sight ports, rain lips and side stiffeners.
                box(iron, sign*.96, 1.58, 1.151, .47, .125, .062)
                box(rim, sign*.96, 1.708, 1.16, .55, .056, .16)
                for v in (-.91, .42):
                    box(steel, sign*1.69, .34, v, .052, 1.94, .066)
        for i in (2, 3):
            a, b = outline[i-1], outline[i]
            yard.face(rim if i == 3 else plate, point(-.38, *a), point(.38, *a),
                      point(.38, *b), point(-.38, *b))
            yard.face(deck, point(-.38, b[0]-.045, b[1]-.045),
                      point(.38, b[0]-.045, b[1]-.045),
                      point(.38, a[0]-.045, a[1]-.045),
                      point(-.38, a[0]-.045, a[1]-.045))
        box(iron, 0, .34, .95, .81, 1.46, .18)

    def main_gun():
        rod(deck, (0, 0, 0), (0, .19, 0), 1.58, 16)
        with yard.part(name, (x, y, z), 'y', -.19 if c > 0 else .26, 1):
            rod(steel, (0, .18, 0), (0, 1.07, 0), .63, 10)
            shield()
            barrel(1.39, .047, [
                (.3, .289, None), (2.32, .222, steel), (2.37, .183, rim),
                (6.02, .137, iron), (6.02, .075, rim), (5.64, .075, black)
            ], 12)
            box(steel, 0, .96, -.21, .73, .77, 1.51)
            box(iron, 0, 1.07, -1.115, .58, .62, .33)
            if fine:
                rod(iron, (0, .18, 0), (0, .29, 0), 1.17, 12)
                rod(rim, (0, 1.38, -1.26), (0, 1.38, -1.32), .204, 8)
                rod(black, (0, 1.38, -1.31), (0, 1.38, -1.34), .128, 8)
                box(steel, 0, 1.105, -1.77, .41, .068, 1.04)
                for sign in (-1, 1):
                    box(steel, sign*.46, .62, -.07, .21, .96, 1.09)
                    rod(iron, (sign*.18, 1.72, -.66), (sign*.18, 1.83, .91), .106)
                    rod(steel, (sign*.5, 1.19, -.32), (sign*.68, 1.19, -.32), .26, 8)
                    box(plate, sign*.67, 1.15, -.49, .079, .08, .35)
                    rod(iron, (sign*.66, 1.19, -.65), (sign*.82, 1.19, -.65), .045, 4)
                    box(deck, sign*.91, .66, -1.01, .43, .084, .4)
                    rod(iron, (sign*.91, .7, -1.01), (sign*.47, .61, -.29), .065, 4)

    def tub():
        n = 20

        def ring(radius, height):
            return [point(radius*cos(t), height, radius*sin(t))
                    for t in (tau*i/n for i in range(n))]

        base, top = ring(1.8, 0), ring(1.8, 1.02)
        lip, floor = ring(1.71, 1.02), ring(1.71, .065)
        yard.face(deck, *reversed(floor))
        for i in range(n):
            yard.face(plate, base[i-1], top[i-1], top[i], base[i])
            yard.face(rim, top[i-1], lip[i-1], lip[i], top[i])
            yard.face(steel, lip[i-1], floor[i-1], floor[i], lip[i])
            if fine and i % 2 == 0:
                yard.tube(steel, base[i], top[i], .049, 3)

    def flak(heavy):
        if heavy:
            tub()
            if fine:
                for sign in (-1, 1):
                    box(steel, sign*.81, .067, -.79, .42, .58, .56)
                    box(plate, sign*.81, .647, -.79, .45, .055, .59)
        radius = .54 if heavy else .34
        rod(deck, (0, 0, 0), (0, .17, 0), radius, 10)
        with yard.part(name, (x, y, z), 'y', .46*s, 1 if heavy else 2):
            rod(steel, (0, .16, 0), (0, 1.27, 0), radius*.53, 8)
            length = 2.51 if heavy else 1.54
            size = .079 if heavy else .056
            box(iron, 0, 1.17, -.17, .32, .39, .95)
            barrel(1.39, .33, [
                (.08, size*1.6, None), (.74, size*1.23, steel),
                (length-.12, size*.8, iron), (length, size*1.28, iron),
                (length, size*.49, rim), (length-.1, size*.49, black)
            ], 7)
            if fine:
                # A narrow spoked laying wheel and curved operator grips
                # break up the rectangular receiver at close camera range.
                if heavy:
                    rod(steel, (-.1, 1.1, -.33), (-.43, 1.1, -.33), .056)
                    def wheel(angle):
                        return (-.43, 1.1+.245*cos(angle), -.33+.245*sin(angle))
                    for i in range(10):
                        edge = wheel(i*tau/10)
                        rod(iron, wheel((i-1)*tau/10), edge, .034, 4)
                        if i%5 == 0:
                            rod(steel, (-.43, 1.1, -.33), edge, .025, 3)
                    rod(iron, wheel(0), (-.55, 1.345, -.33), .041, 5)
                box(steel, -.23, 1.36, -.16, .22, .41, .35)
                for sign in (-1, 1):
                    box(steel, .2*sign, .92, 0, .11, .56, .37)
                    rod(plate, (.19*sign, 1.34, 0), (.29*sign, 1.34, 0), .139)
                    rod(iron, (.12*sign, 1.3, -.53), (.23*sign, 1.21, -.83), .04, 4)
                box(deck, 0, .79, -.83, .43, .096, .44)
                rod(steel, (0, .84, -.83), (0, .52, 0), .067)


    for name, x, y, z, c, s in [
        ('ForeGun', 0, 7.6, -70, -1, 0),
        ('PortGun', -3, 7.5, 73, 1, 0),
        ('StarboardGun', 3, 7.5, 73, 1, 0)
    ]:
        main_gun()
    for side, s in [('Port', -1), ('Starboard', 1)]:
        c = 0
        name, x, y, z = side+'Flak', 8.3*s, 7.5, 34
        flak(True)
        name, x, y, z = side+'Bow', 6.9*s, 7.6, -58
        flak(False)
