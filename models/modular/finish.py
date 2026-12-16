"""Object-local painting UVs and a reversible cosmetic dent for the transport."""
from collections import defaultdict
from math import sqrt


def _charts(mesh):
    # Join neighbours on the same side of a box projection. Keep caps and
    # separate pieces apart, even on the very crowded bridge and cargo decks.
    points = [v.co[:] for v in mesh.vertices]
    corners = [loop.vertex_index for loop in mesh.loops]
    groups = defaultdict(list)
    for poly in mesh.polygons:
        n = poly.normal
        axis = max(range(3), key=lambda i: abs(n[i]))
        groups[axis, 1 if n[axis] > 0 else -1].append(poly)

    for (axis, sign), faces in groups.items():
        u, v = (axis + 1) % 3, (axis + 2) % 3
        neighbours = defaultdict(list)
        for face in faces:
            for edge in face.edge_keys:
                neighbours[edge].append(face)

        seen = set()
        for face in faces:
            if face.index in seen:
                continue
            stack = [face]
            chart = []
            while stack:
                f = stack.pop()
                if f.index in seen:
                    continue
                seen.add(f.index)
                for edge in f.edge_keys:
                    if len(neighbours[edge]) == 2:
                        stack.extend(neighbours[edge])
                for loop in f.loop_indices:
                    p = points[corners[loop]]
                    chart.append((loop, sign * p[u], p[v]))
            yield chart


def _unwrap(mesh):
    # Pack in horizontal shelves. Long hull sides retain metre proportions
    # and smaller fittings receive the same texel density within each part.
    charts = []
    for chart in _charts(mesh):
        _, xs, ys = zip(*chart)
        x0, y0 = min(xs), min(ys)
        w, h = max(xs) - x0, max(ys) - y0
        if h > w:
            chart = [(i, y, -x) for i, x, y in chart]
            x0, y0 = y0, -max(xs)
            w, h = h, w
        charts.append((w, h, x0, y0, chart))

    charts.sort(key=lambda r: (-r[1], -r[0]))
    width = max(max(c[0] for c in charts), sqrt(sum(w*h for w, h, *_ in charts)))
    pad = width / 1024
    x = y = row = 0
    coords = [0.] * (2 * len(mesh.loops))
    for w, h, x0, y0, chart in charts:
        if x and x + w > width:
            y += row + 2*pad
            x = row = 0
        for i, a, b in chart:
            coords[2*i] = x + pad + (a - x0)
            coords[2*i+1] = y + pad + (b - y0)
        x += w + 2*pad
        row = max(row, h)
    span = max(width, y + row) + 2*pad
    uv = mesh.uv_layers.get('UVMap') or mesh.uv_layers.new(name='UVMap', do_init=False)
    uv.uv.foreach_set('vector', [c/span for c in coords])


def _dent(obj):
    # Midships on starboard. Both low and high station grids include the
    # 2 m row. A broad tapered falloff reaches both adjacent coarse stations
    # but ends before the deck lip, scuppers and painted draft marks.
    if not obj.data.shape_keys:
        obj.shape_key_add(name='Basis', from_mix=False)
    keys = obj.data.shape_keys.key_blocks
    dent = keys.get('Dent') or obj.shape_key_add(name='Dent', from_mix=False)
    weights = {}
    for i, vertex in enumerate(obj.data.vertices):
        x, y, z = vertex.co
        if x < 11.8 or z >= 4.25:
            continue
        offset = y - 10
        r2 = (offset/8)**2 + ((z - 2 - .06*offset)/2.4)**2
        if r2 < 1:
            weights[i] = (1 - r2)**2
    # The three exports share stations and weights through the entire crease.
    peak = max(weights.values())
    for i, weight in weights.items():
        dent.data[i].co.x = obj.data.vertices[i].co.x - 1.2 * weight / peak


def finish(obj, lod):
    """Finish a generated mesh before export, without edit mode or operators."""
    if lod not in (0, 1, 2):
        raise ValueError('Expected transport LOD 0, 1 or 2')
    _unwrap(obj.data)
    if obj.name == 'Hull':
        _dent(obj)
