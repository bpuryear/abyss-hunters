"""Standalone parked aircraft from the same drawings as the carrier deck."""
import sys
from pathlib import Path

sys.path.insert(0,str(Path(__file__).resolve().parent))
from slip import begin,save,smooth
from cvn68_wing import park


for name,kind,length,number in [
        ('F-14A','F14',19.14,101),('A-6E','A6',15.56,502),('E-2C','E2',17.54,601)]:
    begin(name,length)
    park(kind,0,0,0,0,number)
    save(smooth)
    smooth.clear()
