"""USS Kidd's two end batteries and staggered beam Phalanx stations."""
from slip import base
from cg47_mounts import gun, launcher
from cvn68_mounts import _phalanx


def draw(fore_gun, fore_rail, aft_rail, aft_gun, aa):
    limits, mounts = [], []

    def sweep(sign, delay, yaw, pitch, back, lift):
        # Delays are whole frames at 24 fps. All return to rest at 12 s.
        d = delay / 24
        keys = [(0, 0, 0)]
        if delay:
            keys.append((d, 0, 0))
        keys.extend([(3.25+d, yaw, pitch), (4.5+d, yaw, pitch),
                     (8+d, back, lift), (9.5+d, back, lift), (12, 0, 0)])
        return [[t, a, sign*e] for t, a, e in keys]

    def battery(artist, station, sign, *motion):
        y, z = station
        x, a, h = artist(y, z, sign, limits)
        limits.append(len(base.v))
        mounts.append(dict(base=[0, z, -y], joint=[x, h-z, y-a],
                           keys=sweep(sign, *motion)))

    battery(gun, fore_gun, 1, 0, 19, 9, -17, -7)
    battery(launcher, fore_rail, 1, 9, -26, 8, 22, -8)
    battery(launcher, aft_rail, -1, 4, 25, -8, -17, 6)
    battery(gun, aft_gun, -1, 15, -17, 14, 19, 7)

    for x, y, z in aa:
        s = 1 if x > 0 else -1
        start = len(base.v)
        f, h, _ = _phalanx(limits)  # Level at rest, trained along local +Y.
        for i in range(start, len(base.v)):
            u, v, w = base.v[i]
            base.v[i] = (x+s*v, y-s*u, z+w)
        limits.append(len(base.v))
        motion = (6, 27, 11, -23, 4) if s > 0 else (18, -24, 13, 21, 3)
        mounts.append(dict(base=[x, z, -y], joint=[s*f, h, 0], side=s,
                           keys=sweep(s, *motion)))
    return limits, mounts
