"""Shared drawing tools. Work in metres, bow +Y, waterline Z=0."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'atlantic12'/'tools'))
import us_escorts as base
from us_escorts import *

def begin(key,length):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    base.out=Path(sys.argv[sys.argv.index('--')+1]).resolve()
    base.out.mkdir(parents=True,exist_ok=True)
    base.name=key
    base.L=length/2
    base.v,base.f,base.colors=[],[],[]
    # Do not carry the previous vessel's rig through a batch export.
    base.P=False
    base.smooth=set()
    base.limits,base.pivots,base.mounts,base.scanners=[],[],[],[]
    random.seed(key)
