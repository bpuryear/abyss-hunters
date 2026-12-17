"""blender -b --python-exit-code 1 -P tools/dithmarschen/clearance.py -- OUTPUT"""
from math import hypot
from pathlib import Path
import sys

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from period.clearance import check_pair


NAMES = ('ForeGun', 'PortGun', 'StarboardGun', 'PortFlak', 'StarboardFlak',
         'PortBow', 'StarboardBow', 'PortLight', 'StarboardLight', 'Derrick',
         'PortScrew', 'StarboardScrew')


def joint(name, part, body):
    if name.endswith('Screw'):
        # The forward cap of the hub cuts 3 cm into the shaft.
        return (all(.419 <= v.y <= .421 and hypot(v.x, v.z) <= .381 for v in part)
                and all(.389 <= v.y <= 20.401 and hypot(v.x, v.z) <= .251 for v in body))
    if name == 'Derrick':
        return (all(-.001 <= v.z <= .231 and hypot(v.x, v.y) <= .981 for v in part)
                and all(-.251 <= v.z <= .021 and hypot(v.x, v.y) <= .831 for v in body))
    if name.endswith('Light'):
        bottom, height, post, top, base = .14, 1.25, .22, .16, .79
    elif name.endswith('Gun'):
        # Either the pedestal or the wider fine-detail rotating rim.
        post = all(.179 <= v.z <= 1.071 and hypot(v.x, v.y) <= .631 for v in part)
        rim = all(.179 <= v.z <= .291 and hypot(v.x, v.y) <= 1.171 for v in part)
        return (post or rim) and all(-.001 <= v.z <= .191 and hypot(v.x, v.y) <= 1.581
                                     for v in body)
    else:
        base = .54 if name.endswith('Flak') else .34
        bottom, height, post, top = .16, 1.27, base*.53, .17
    return (all(bottom-.001 <= v.z <= height+.001 and hypot(v.x, v.y) <= post+.001 for v in part)
            and all(-.001 <= v.z <= top+.001 and hypot(v.x, v.y) <= base+.001 for v in body))


check_pair('Dithmarschen', NAMES, joint)
