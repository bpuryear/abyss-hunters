"""Fictional patrol round. All dimensions are artistic scene units."""
from math import cos, sin, tau


SEAM = 0x172328
RUBBER = 0x293335
PAINT = 0x526667
TEAL = 0x415655
RIM = 0x889692
BRASS = 0xB89866
GOLD = 0xEAB147
INK = 0xDFD9B9


def radial(angle, point):
    x, y, z = point
    c, s = cos(angle), sin(angle)
    return (x*c + z*s, y, z*c - x*s)


def loft(mesh, angle, sections):
    """Connect counterclockwise outlines, from root to tip."""
    previous = None
    for points, colors in sections:
        ring = [radial(angle, p) for p in points]
        if previous is None:
            mesh.face(ring[::-1], SEAM)
        else:
            for j, color in enumerate(colors):
                mesh.face([previous[j-1], previous[j], ring[j], ring[j-1]], color)
        previous = ring
    mesh.face(ring, colors[-1])


def fin(mesh, angle):
    # Chamfered leading edge, trailing flap and a recessed dark hinge line.
    def outline(z, aft, front, w):
        hinge = aft + .132
        return [(x, y, z) for x, y in (
            (-w*.24, aft), (w*.24, aft), (w*.67, hinge-.02), (w*.67, hinge),
            (w, hinge+.026), (w, front-.108), (w*.45, front-.025), (0, front),
            (-w*.45, front-.025), (-w, front-.108), (-w, hinge+.026),
            (-w*.67, hinge), (-w*.67, hinge-.02))]

    def coat(side, edge, flap):
        return [flap, SEAM, flap, SEAM, edge, side, edge,
                RIM, RIM, edge, side, edge, SEAM]

    loft(mesh, angle, [
        (outline(.105, -3.052, -2.004, .056), None),
        (outline(.25, -3.056, -2.141, .047), coat(TEAL, PAINT, SEAM)),
        (outline(.472, -3.028, -2.509, .031), coat(PAINT, RIM, TEAL)),
        (outline(.497, -3.024, -2.55, .029), coat(BRASS, GOLD, TEAL)),
        (outline(.52, -3.019, -2.589, .028), coat(TEAL, PAINT, SEAM)),
        (outline(.532, -3.008, -2.612, .021), coat(RIM, RIM, RIM)),
    ])


def propulsor(rotor):
    rotor.lathe([
        (-3.42, 0, SEAM), (-3.417, .031, SEAM), (-3.41, .035, BRASS),
        (-3.39, .057, BRASS), (-3.337, .082, 0x907046),
        (-3.305, .087, BRASS), (-3.165, .089, BRASS),
        (-3.154, .085, SEAM), (-3.154, 0, SEAM),
    ], steps=16)
    # Five sculpted bronze petals. The lighter edge catches the chase light.
    sections = []
    for z, x, w, slope in (
        (.068, 0, .038, .044), (.133, -.017, .067, .05),
        (.204, -.01, .085, .039), (.258, .025, .073, .023),
        (.283, .063, .04, .013), (.29, .079, .013, .004),
    ):
        points = [((x+w*u)*.9, -3.239+slope*u+v*.77, z*.89) for u, v in (
            (-1, 0), (-.32, -.013), (.88, -.005), (1, 0),
            (.35, .012), (-.9, .006))]
        sections.append((points, [0x997B53, 0x83613F, 0x997549, 0xC6AB7C, 0xA48658, 0x70523A]))
    for i in range(5):
        loft(rotor, tau*i/5, sections)


def markings(mesh, side):
    """Ivory lot stencil and service card, wrapped over the cylinder."""
    def strip(y, z, length, height, color, radius=.293):
        def point(y, z):
            return (side*radius*cos(z/.29), origin + side*y, radius*sin(z/.29))
        quad = [point(y, z), point(y+length, z),
                point(y+length, z+height), point(y, z+height)]
        mesh.face(quad, color)

    # Offsets from each stencil center keep the lettering readable on port.
    origin = -1.22  # Lot 27
    for z in (-.081, -.016, .049):
        strip(-.152, z, .126, .032, INK)
    strip(-.152, -.049, .035, .033, INK)
    strip(-.061, .016, .035, .033, INK)
    strip(.022, .049, .129, .032, INK)
    strip(.116, .016, .035, .033, INK)
    strip(.088, -.081, .035, .097, INK)

    origin = -.736
    for z in (-.08, -.04, 0, .04):
        strip(-.2, z, .4, .04, SEAM)
    for i, length in enumerate((.32, .21, .246)):
        strip(-.161, .034-i*.046, length, .018, RIM, .295)
    origin = 1.506
    for y in (-.116, -.024, .068):
        strip(y, -.052, .047, .104, TEAL, .296)


def build(shell, rotor):
    # Split the color boundaries over short spans
    # to keep the broad reflection continuous across painted bands.
    shell.lathe([
        (-3.179, 0, SEAM), (-3.179, .074, SEAM), (-3.131, .079, SEAM),
        (-3.128, .102, BRASS), (-3.108, .115, RIM), (-3.051, .127, TEAL),
        (-2.81, .161, TEAL), (-2.41, .218, PAINT), (-2.16, .257, TEAL),
        (-2.058, .265, SEAM), (-2.039, .265, SEAM), (-2.032, .274, RIM),
        (-1.927, .28, PAINT), (-1.919, .28, GOLD), (-1.772, .286, GOLD),
        (-1.766, .286, TEAL), (-1.707, .288, TEAL), (-1.702, .288, BRASS),
        (-1.67, .289, BRASS), (-1.665, .289, TEAL), (-1.582, .29, TEAL),
        (-.383, .29, TEAL), (-.375, .288, SEAM), (-.35, .288, SEAM),
        (-.34, .29, RIM), (-.32, .29, PAINT), (1.072, .29, PAINT),
        (1.08, .288, SEAM), (1.11, .288, SEAM), (1.118, .29, RIM),
        (1.15, .29, TEAL), (2.509, .29, TEAL), (2.515, .29, GOLD),
        (2.798, .29, GOLD), (2.804, .29, PAINT), (2.92, .29, PAINT),
        (2.931, .29, BRASS), (2.963, .29, BRASS), (2.972, .284, SEAM),
        (3.004, .284, SEAM), (3.016, .29, RUBBER), (3.221, .286, RUBBER),
        (3.363, .269, RUBBER), (3.48, .233, RUBBER), (3.562, .186, RUBBER),
        (3.613, .13, RUBBER), (3.642, .067, RUBBER), (3.65, 0, RUBBER),
    ], steps=28)
    for i in range(4):
        fin(shell, tau*i/4)
    for side in (1, -1):
        markings(shell, side)
    # Recessed brass plugs at the rear collar.
    for i in range(8):
        a = tau*(i+.5)/8
        def at(r):
            return radial(a, (0, -1.531, r))
        shell.rod(at(.275), at(.293), .043, SEAM, steps=6)
        shell.rod(at(.292), at(.297), .027, BRASS, steps=5)
    propulsor(rotor)
