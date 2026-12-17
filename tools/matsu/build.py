"""blender -b --python-exit-code 1 -P tools/matsu/build.py -- OUTPUT"""
from pathlib import Path
import sys

sys.dont_write_bytecode = True
here = Path(__file__).resolve().parent
sys.path[:0] = [str(here), str(here.parent/'period')]
from yard import build
from antiair import antiair
from battery import battery
from bridge import bridge
from hull import hull
from stacks import stacks

folder = Path(sys.argv[sys.argv.index('--')+1]).resolve()
folder.mkdir(parents=True,exist_ok=True)
for fine in [True, False]:
    build(folder, fine, 'Matsu', 'Kure grey and linoleum', [hull, bridge, stacks, battery, antiair], 120)
