"""blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/fleet-contact.py -- models/naval.json [--report]

Check triangle intersections at each mount interface. A lost contact means
the full mesh intersects but its distant index prefix has no intersection.
This cannot prove attachment of enclosed parts or detect excessive penetration.
"""
import argparse
import base64
import gzip
import json
import sys
from math import radians

import numpy as np
from mathutils import Matrix
from mathutils.bvhtree import BVHTree


def decode(asset):
    data = gzip.decompress(base64.b64decode(asset['data']))
    n = asset['vertices']
    points = np.frombuffer(data, '<f4', 3*n).reshape(n, 3)
    faces = np.frombuffer(data, '<u4' if n > 65535 else '<u2', offset=24*n)
    return points, faces.reshape(asset['triangles'], 3)


def poses(part, frames):
    if frames:
        for frame in range(289):
            second = frame / 24
            if 'keys' not in part:
                yield second * part['turns'] * 30, 0
                continue
            keys = part['keys']
            for (a,x,y),(b,u,v) in zip(keys, keys[1:]):
                if second <= b:
                    t = (second-a)/(b-a)
                    k = t*t*(3-2*t)
                    yield x + (u-x)*k, y + (v-y)*k
                    break
        return
    if 'keys' in part:
        yield from dict.fromkeys((yaw, pitch) for _, yaw, pitch in part['keys'])
    else:
        for second in (0, 1, 2, 4):
            yield second * part['turns'] * 30, 0


def rotate(points, pivot, axis, degrees):
    rotation = np.array(Matrix.Rotation(radians(degrees), 3, axis))
    return (points - pivot) @ rotation.T + pivot


def trees(points, faces, distant):
    vertices = points.tolist()
    return [BVHTree.FromPolygons(vertices, triangles.tolist(), all_triangles=True)
            for triangles in (faces, faces[:distant])]


def check(name, asset, parts, frames, seams):
    points, faces = decode(asset)
    # Each rigid group owns whole triangles. Group zero includes fixed pedestals.
    groups = np.zeros(len(points), dtype=int)
    for i, part in enumerate(parts):
        for j, (a, b) in enumerate(zip(part['range'], part['range'][1:])):
            assert 0 <= a < b <= len(points) and not groups[a:b].any()
            groups[a:b] = 2*i + j + 1
    owners = groups[faces]
    assert np.all(owners == owners[:, :1]), name

    def geometry(group, vertices, start=0):
        mask = owners[:, 0] == group
        return trees(vertices, faces[mask] - start, mask[:asset['distant']].sum())

    hull = geometry(0, points)
    # BVH overlap can miss coplanar caps. Probe the centre and four points
    # inside each cap's inradius, relative to the training pivot (metres).
    bearings = {}
    if name == 'perry':
        bearings = {0: ('Perry Mk 75', .21, .90),
                    len(asset['batteries']) + 1: ('Perry surface scanner', 0, .22)}
    elif name == 'essex' and parts:
        # cvtwin.py stacks a .101 m flange and .245 m drum below the
        # yaw seam. These four twins precede the open port mounts.
        assert len(parts) == 16 and all(p['base'][0] == 15 for p in parts[:4])
        bearings = {i: (f'Hornet twin {i+1}', .346, 1.65) for i in range(4)}
    for i, part in enumerate(parts):
        start, split, *end = part['range']
        base = np.array(part['base'])
        if i in bearings:
            bearing, height, r = bearings[i]
            probes = [base + (x, height, z) for x, z in
                      ((0, 0), (r, 0), (-r, 0), (0, r), (0, -r))]
        for yaw, pitch in poses(part, frames):
            label = f"{name} {part['base']} yaw={yaw} pitch={pitch}"
            train = geometry(2*i+1, rotate(points[start:split], base, 'Y', yaw), start)
            if i in bearings:
                for tier, fixed, moving in zip(('full', 'distant'), hull, train):
                    distances = (tree.find_nearest(p)[3] for tree in (fixed, moving) for p in probes)
                    worst = max(float('inf') if d is None else d for d in distances)
                    seams.setdefault((bearing, tier), []).append(worst)
            yield label + (' hull/train' if end else ' hull/scanner'), hull, train
            if end:
                barrel = rotate(points[split:end[0]], base + part['joint'],
                                'Z' if part.get('side') else 'X', pitch)
                elevated = geometry(2*i+2, rotate(barrel, base, 'Y', yaw), split)
                yield label + ' train/barrel', train, elevated


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('fleet')
    parser.add_argument('--report', action='store_true', help='allow legacy losses')
    parser.add_argument('--frames', action='store_true', help='sample the 12-second loop at 24 fps')
    args = parser.parse_args(sys.argv[sys.argv.index('--')+1:])
    with open(args.fleet) as source:
        fleet = json.load(source)
    mounts = samples = contacts = losses = 0
    seams = {}
    for name, asset in fleet.items():
        parts = asset.get('batteries', []) + asset.get('scanners', [])
        tender = name in ('emory', 'yellowstone')
        if tender:
            assert len(asset.get('scanners', [])) == 1 and not asset.get('batteries'), name
        if not parts:
            continue
        mounts += len(parts)
        retained = 0
        for label, left, right in check(name, asset, parts, args.frames, seams):
            samples += 1
            full, distant = (len(a.overlap(b)) for a, b in zip(left, right))
            contacts += bool(full)
            retained += bool(full and distant)
            if not full or not distant:
                losses += bool(full)
                print('LOSS' if full else 'NO FULL CONTACT', label, full, distant)
        if tender:
            # A missing full-detail seat would otherwise escape the loss count.
            expected = 289 if args.frames else 4
            print(f'{name} hull/scanner contact at both tiers: {retained}/{expected}')
            assert args.report or retained == expected, f'{name} scanner detached'
    print(f'{mounts} mounts, {samples} interface samples, {contacts} full contacts, {losses} losses')
    failures = 0
    for (bearing, tier), distances in seams.items():
        missed = sum(d > .0001 for d in distances)
        failures += missed
        print(f'{bearing} {tier} seam: {missed}/{len(distances)} poses outside 0.1 mm, '
              f'max error {max(distances)*1000:.4f} mm')
    assert args.report or not failures, 'bearing seam open'
    if args.frames:
        assert samples == 289 * sum(2*len(a.get('batteries', [])) + len(a.get('scanners', []))
                                    for a in fleet.values())
    assert contacts, 'No full contacts tested'
    assert args.report or not losses, 'Distant mesh lost mount contact'


if __name__ == '__main__':
    main()
