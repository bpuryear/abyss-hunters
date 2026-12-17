"""Bake short-range occlusion into the yard's static per-corner sRGB paint."""
from math import cos, sin, sqrt, pi
from mathutils import Vector, geometry
from mathutils.bvhtree import BVHTree


def bake(base, radius=2.4, samples=24):
    # A repeatable cosine-weighted hemisphere. Moving parts stay outside the
    # tree so the lift and boats can travel without leaving an imprint.
    rays = []
    for i in range(samples):
        a = pi * (3 - sqrt(5)) * i
        t = (i + .5) / samples
        rays.append(Vector((sqrt(t)*cos(a), sqrt(t)*sin(a), sqrt(1-t))))
    verts = list(map(Vector, base.v))
    tree = BVHTree.FromPolygons(verts, base.f)
    up = Vector((0, 0, 1))
    corner = 0
    for face in base.f:
        points = [verts[i] for i in face]
        start = corner
        corner += len(points)
        center = sum(points, Vector()) / len(points)
        # Avoid stretching shade gradients along the sheer or flight deck.
        if center.z < 0 or any((p-center).length > 6 for p in points):
            continue
        n = geometry.normal(points)
        if not n.length_squared:
            continue
        rotate = up.rotation_difference(n)
        directions = [rotate @ v for v in rays]
        for j, p in enumerate(points):
            origin = p.lerp(center, .035) + n * .022
            weight = 0
            for ray in directions:
                distance = tree.ray_cast(origin, ray, radius)[3]
                if distance is not None and distance > .018:
                    weight += 1 - distance / radius
            shade = 1 - round(weight * 24 / samples) / 50
            off = 4 * (start + j)
            for k in range(off, off+3):
                base.colors[k] *= shade
    assert 4 * corner == len(base.colors)


def waterline_fade(base, strength):
    """Shade the lower edge of both topsides in the last 16-point hull strip."""
    # The deck closes the section at face 0. The two spans between the
    # sheer strake and boot stripe have opposite winding.
    start = len(base.colors) - 16 * 4 * 4
    for face, corners in ((2, (1, 2)), (14, (0, 3))):
        for corner in corners:
            i = start + 4 * (4 * face + corner)
            for channel in range(3):
                base.colors[i + channel] *= strength


def soft_patch(base, x, y, z, w, length, center, edge):
    """Opaque paint over a flat deck. Feather to its local colour at the rim."""
    rim = [(x+w*cos(i*pi/8), y+length*sin(i*pi/8), z) for i in range(16)]
    for i, p in enumerate(rim):
        base.add([(x,y,z), rim[i-1], p], edge)
        base.colors[-12:-9] = [int(center[j:j+2], 16)/255 for j in (0,2,4)]
