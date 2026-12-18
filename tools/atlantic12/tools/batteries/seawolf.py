"""GWS-25 Sea Wolf, six canisters in two banks on a common cradle."""


def draw(b):
    shell, edge, lid = 'a3b1b8', 'ced6d6', 'bac6cc'
    shadow, seam, steel = '5f737f', '334751', '8396a0'
    axis = 2.12
    sides = (-1, 1)

    # Flared pedestal, fixed flange and roller path.
    b.post(0, 0, 0, .78, .09, steel, 16)
    b.post(0, 0, .09, .72, .37, shell, 16, .56)
    b.post(0, 0, .46, .405, .15, shadow, 12)
    b.train()
    b.post(0, 0, .61, .44, .12, steel, 12)
    b.box(0, 0, .73, .84, 1.04, 1.4, shell, .095, dy=0, t=.78)
    b.rod((-.48, 0, axis), (.48, 0, axis), .31, shadow, 12)

    b.elevate((0, 0, axis))
    for s in sides:
        b.box(s*.448, 0, axis-1.105, .078, 2.03, 2.21, steel)
        b.box(s*.92, 0, axis-1.165, .98, 1.9, .07, steel)
        b.box(s*.92, 0, axis+1.095, .98, 1.9, .07, lid)
        for y in (-.85, .72):
            b.box(s*1.375, y, axis-1.12, .095, .135, 2.25, steel)
            b.box(s*1.424, y, axis-1.12, .034, .067, 2.25, edge)
    # Drive and inspection cabinet between the muzzles.
    b.box(0, .772, axis-1.07, .86, .59, 2.13, shell, .058)
    b.box(0, 1.061, axis-.48, .68, .096, .96, lid)
    for z in (-.32, .32):
        b.box(-.333, 1.11, axis+z-.04, .09, .054, .08, edge)
    for i in range(4):
        b.box(0, 1.112, axis-.19+i*.124, .204, .015, .083, shadow)
    b.box(0, -.772, axis-.96, .84, .54, 1.92, shell, .08)

    def prism(x, z, width, profile, color):
        # Counterclockwise YZ outline viewed from starboard.
        b.loft([[(x+s*width/2, y, z+h) for y, h in profile]
                for s in sides], color)

    for s in sides:
        x = s*.913
        for row in (-1, 0, 1):
            z = axis + row*.738
            b.box(x, -.091, z-.354, .849, 2.402, .708, shell, top=lid)
            # The seam folds back down both cheeks to the hinge pins.
            prism(x, z, .854, [(.938, -.036), (1.478, -.074),
                                (1.478, .074), (.938, .036)], seam)
            for sign in sides:
                shape = [(.916, .026), (1.49, .071), (1.326, .358),
                         (1.103, .358), (.916, .083)]
                prism(x, z, .866, [(y, sign*h) for y,h in shape[::sign]],
                      lid if sign > 0 else shell)
                for face in sides:
                    b.rod((x+face*.425, .946, z+sign*.066),
                          (x+face*.473, .946, z+sign*.066), .056, steel, 6)
                b.box(s*1.39, .72, z+sign*.322-.038, .135, .195, .076, lid)
            b.box(x, 1.478, z+.089, .215, .056, .034, edge)
            # Rear exhaust closures, stiffening ribs and locking dog.
            b.box(x, -1.314, z-.344, .831, .079, .688, shadow)
            b.box(x, -1.365, z-.316, .782, .061, .632, shell)
            for sign in sides:
                b.rod((x, -1.408, z), (x+sign*.359, -1.408, z+.262),
                      .027, lid, 4)
            b.box(x, -1.421, z-.071, .171, .067, .142, steel)
            # Access panel and warning plates on the exposed side.
            b.box(s*1.343, -.061, z-.242, .031, 1.04, .484, lid)
            color = ('ba5842', 'e1b65d', 'b76a54')[row+1]
            w, h = (.79, .355) if row == 0 else (.478, .12)
            b.box(s*1.362, -.061, z-h/2, .013, w, h, color)
            for i in sides:
                for j in sides:
                    b.add([(s*1.363, -.061+i*.47+u*s, z+j*.202+v)
                           for u, v in [(-.016, -.016), (.016, -.016),
                                        (.016, .016), (-.016, .016)]], shadow)
