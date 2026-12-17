"""blender -b --python-exit-code 1 -P tools/matsu/clearance.py -- OUTPUT"""
from math import hypot
from pathlib import Path
import sys

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from period.clearance import check_pair


NAMES = ('ForeGun', 'AftGun', 'AAFore', 'AAAft', 'AAPort', 'AAStarboard',
         'Searchlight', 'PortScrew', 'StarboardScrew')


def joint(name, part, body):
    if name.endswith('Screw'):
        return (all(.129 <= v.y <= .291 and hypot(v.x, v.z) <= .291 for v in part)
                and all(.269 <= v.y <= 11.001 and hypot(v.x, v.z) <= .167 for v in body))
    if name == 'Searchlight':
        return (all(-.001 <= v.z <= .211 and hypot(v.x, v.y) <= .371 for v in part)
                and all(-.521 <= v.z <= .001 and hypot(v.x, v.y) <= .251 for v in body))
    if name.startswith('AA'):
        return (all(.179 <= v.z <= .741 and hypot(v.x, v.y) <= .571 for v in part)
                and all(-.001 <= v.z <= .191 and hypot(v.x, v.y) <= .881 for v in body))
    return (all(.359 <= v.z <= .561 and hypot(v.x, v.y) <= 1.201 for v in part)
            and all(-.001 <= v.z <= .361 and hypot(v.x, v.y) <= .861 for v in body))


check_pair('Matsu', NAMES, joint)
