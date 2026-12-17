"""blender -b --python-exit-code 1 -P tools/dithmarschen/build.py -- OUTPUT"""
from pathlib import Path
import sys

sys.dont_write_bytecode = True
here = Path(__file__).resolve().parent
sys.path[:0] = [str(here), str(here.parent/'period')]
from yard import build
from tanker import tanker
from aft import aft
from wheelhouse import wheelhouse
from ordnance import ordnance
from rigging import rigging

folder = Path(sys.argv[sys.argv.index('--')+1]).resolve()
folder.mkdir(parents=True,exist_ok=True)
for fine in [True, False]:
    build(folder, fine, 'Dithmarschen', 'North Sea grey', [tanker, aft, wheelhouse, ordnance, rigging], 215)
