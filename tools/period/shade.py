"""Bake short-range occlusion into corner colours, one rigid object at a time."""
from math import cos, sin, sqrt
from mathutils import Vector
from mathutils.bvhtree import BVHTree
import numpy as np


def shade(geo, rgba):
    # A mount shades itself. Its shadow cannot be frozen into the deck.
    tree = BVHTree.FromPolygons([p.co for p in geo.vertices],
                                [f.vertices[:] for f in geo.polygons],
                                all_triangles=True)
    count = 24
    pattern = []
    for i in range(count):
        r = sqrt((i+.5)/count)
        a = i*2.399963
        pattern.append((r*cos(a),r*sin(a),sqrt(1-r*r)))
    cache = {}
    light = np.ones(len(geo.loops),dtype='f')
    for i,loop in enumerate(geo.loops):
        normal = geo.corner_normals[i].vector
        key = (loop.vertex_index, normal.to_tuple(4))
        if key not in cache:
            pos = geo.vertices[loop.vertex_index].co + .019*normal
            up = Vector((0,0,1)) if abs(normal.z)<.93 else Vector((1,0,0))
            u = normal.cross(up).normalized()
            v = normal.cross(u)
            hits = 0.
            for x,y,z in pattern:
                ray = x*u+y*v+z*normal
                distance = tree.ray_cast(pos,ray,1.9)[3]
                if distance is not None:
                    hits += 1.-distance/1.9
            # Quantise the falloff to keep the vertex palette compact.
            cache[key] = 1.-.69*round(10*hits/count)/10
        light[i] = cache[key]
    rgba[:,:3] *= light[:,None]
