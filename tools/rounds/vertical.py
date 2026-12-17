"""Fictional chase round. Blender +Y points toward the nose."""
from math import cos, pi, sin


IVORY = 0xCBC9B7
ASH = 0xAFB2A7
GREY = 0x88918B
EDGE = 0x788487
OXIDE = 0xAC4830
INK = 0x313C42


def fuselage(shell):
    # Start inside the black lip. Paired rings keep joints crisp between
    # the broad, subtly different tones of the painted sections.
    shell.lathe([
        (-3.24, 0, 0x15191C), (-3.24, .13, 0x171D20),
        (-3.39, .186, 0x392F2A), (-3.42, .193, 0x554944),
        (-3.42, .213, 0x675D51), (-3.406, .221, 0x665E58),
        (-3.27, .237, INK), (-3.25, .238, 0x21282C),
        (-3.245, .259, GREY), (-3.225, .266, ASH),
        (-2.93, .288, 0x84877E), (-2.19, .30, 0xAEB3A7),
        (-2.16, .30, EDGE), (-2.147, .30, EDGE),
        (-2.135, .30, ASH), (-2.02, .30, IVORY),
        (-2.01, .30, OXIDE), (-1.88, .30, 0x993926),
        (-1.87, .30, IVORY), (-1.82, .30, IVORY),
        (-1.81, .30, OXIDE), (-1.78, .30, OXIDE),
        (-1.77, .30, IVORY), (-.49, .30, 0xADB3AB),
        (-.48, .30, EDGE), (-.465, .30, EDGE),
        (-.455, .30, ASH), (.53, .30, 0xB4B6A6),
        (.545, .30, EDGE), (.557, .30, EDGE),
        (.57, .30, IVORY), (1.98, .30, 0xD4D1BF),
        (1.99, .30, INK), (2.01, .30, INK),
        (2.02, .30, ASH), (2.22, .297, IVORY),
        (2.23, .297, OXIDE), (2.38, .293, 0xA74232),
        (2.39, .293, IVORY), (2.55, .286, IVORY),
        (2.565, .285, EDGE), (2.59, .284, 0x1E292E),
        (2.73, .272, INK), (2.98, .239, 0x39474E),
        (3.23, .184, 0x3B484E), (3.46, .106, 0x444D51),
        (3.61, .039, 0x545D5E), (3.65, 0, EDGE),
    ], steps=28)


def blade(mesh, angle, height, sections):
    """Loft a clipped wing with a pale leading bevel and darker trailing edge."""
    # Fractions run from the trailing edge towards the front.
    outline = [(0, .12), (.16, .54), (.22, .61), (.72, 1),
               (.93, .6), (1, 0), (.73, -.86), (.16, -.46), (0, -.12)]
    # Mirror both the bevels and their paint while keeping faces outward.
    up = 1 if cos(angle) > 0 else -1

    def face(points, color):
        mesh.face(points[::up], color)

    previous = None
    for span, back, front, thickness, paint in sections:
        ring = [(span*cos(angle) - up*thickness*z*sin(angle),
                 back + (front-back)*u,
                 height + span*sin(angle) + up*thickness*z*cos(angle))
                for u, z in outline]
        if previous is None:
            face(ring, EDGE)
        else:
            colors = (GREY, EDGE, paint, paint, ASH, GREY, GREY, EDGE, INK)
            for i, color in enumerate(colors):
                j = (i+1) % len(ring)
                face([previous[i], ring[i], ring[j], previous[j]], color)
        previous = ring
    face(previous[::-1], EDGE)


def markings(shell, angle, direction):
    # The serial follows the curve of the shoulder. Both sides read upright.
    def stroke(u0, u1, low, high, width, paint=INK):
        def point(u, v):
            a = angle + direction*v/.3
            return .304*cos(a), 1.25 + direction*u, .304*sin(a)

        # Short chord segments stay above the skin at grazing angles.
        steps = 1 + int((high-low)/.07)
        for i in range(steps):
            u = u0 + (u1-u0)*i/steps
            v = low + (high-low)*i/steps
            w = u + (u1-u0)/steps
            t = v + (high-low)/steps
            shell.face([point(u, v), point(u+width, v),
                        point(w+width, t), point(w, t)], paint)

    stroke(-.17, -.17, .052, .088, .139)
    stroke(-.131, -.074, -.087, .052, .043)
    stroke(.083, .083, -.087, .088, .038)
    stroke(.003, .003, -.044, -.012, .08)
    stroke(.121, .121, -.044, -.012, .032)
    stroke(.003, .04, -.012, .088, .038)
    for v, w in [(.059, .17), (.015, .108), (-.017, .155), (-.05, .14)]:
        stroke(-.46, -.46, v, v+.017, w, EDGE)
    stroke(.305, .352, -.049, .072, .029, OXIDE)
    stroke(.428, .381, -.049, .072, .029, OXIDE)
    stroke(.344, .344, -.049, -.025, .074, OXIDE)


def build(shell, port, starboard):
    fuselage(shell)
    for direction, angle, wing in [(1, 0, starboard), (-1, pi, port)]:
        markings(shell, angle + direction*.57, direction)
        # Flattened fixed shoulders overlap the animated roots.
        blade(shell, angle, .04, [
            (.235, -.89, .54, .109, ASH),
            (.325, -.46, .375, .075, GREY),
            (.36, -.31, .31, .053, ASH),
        ])
        blade(wing, angle, .04, [
            (.245, -.12, .349, .041, IVORY),
            (.475, -.295, .274, .039, ASH),
            (1.18, -.691, -.171, .029, IVORY),
            (1.29, -.753, -.24, .027, OXIDE),
            (1.415, -.823, -.319, .024, IVORY),
            (1.45, -.821, -.396, .021, ASH),
        ])
        for tilt in [-.68, .68]:
            blade(shell, angle+tilt, 0, [
                (.24, -3.205, -2.19, .055, GREY),
                (.341, -3.218, -2.32, .045, GREY),
                (.688, -3.264, -2.765, .025, EDGE),
                (.754, -3.272, -2.85, .02, INK),
            ])

    # Dorsal plate and slashes picked out against the pale back.
    shell.box((0, -1.107, .296), (.148, .59, .015), EDGE)
    shell.box((0, -1.107, .303), (.127, .558, .008), ASH)
    for i in range(5):
        shell.box((0, -1.31 + i*.057, .307), (.094, .027, .004), INK)
