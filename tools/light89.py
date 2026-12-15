"""Descriptive luma samples in matched 960x540 renderer frames. Needs Pillow."""
from pathlib import Path
from statistics import mean
from PIL import Image
import sys

def sample(image, box):
    # Mean luma, not linear radiance, in 8-bit sRGB display units.
    rgb=image.crop(box).convert('RGB')
    pixels=rgb.get_flattened_data() if hasattr(rgb,'get_flattened_data') else rgb.getdata()
    return mean(.2126*r+.7152*g+.0722*b for r,g,b in pixels)

for path in sys.argv[1:]:
    image=Image.open(Path(path))
    assert image.size==(960,540)
    stern=sample(image,(253,261,282,269))
    aft=sample(image,(210,261,239,269))
    keel=sample(image,(432,311,469,318))
    below=sample(image,(432,331,469,338))
    sky=sample(image,(80,55,880,155))
    print(Path(path).parent.name,Path(path).stem,dict(zip(
        ['stern','water aft','stern difference','keel','water below','keel difference','upper water'],
        [round(n,2) for n in (stern,aft,abs(stern-aft),keel,below,abs(keel-below),sky)])))
