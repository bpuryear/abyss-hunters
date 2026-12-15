"""Read fixed regions of the paired 1440 by 900 departure JPEGs with Pillow."""
from pathlib import Path
import json
from PIL import Image, ImageStat

folder = Path('docs/evidence/core181')
regions = {
    'upper water': (80, 180, 260, 240),
    'shaft field': (380, 100, 1050, 225),
    'hull shoulder': (525, 405, 670, 425),
    'keel': (610, 464, 725, 478),
    'water below': (610, 516, 725, 530)
}
stats = {}
for version in ('before', 'play'):
    with Image.open(folder / version / 'initial.jpg') as image:
        assert image.size == (1440, 900)
        stats[version] = {}
        for name, box in regions.items():
            sample = image.crop(box)
            light = ImageStat.Stat(sample.convert('L'))
            stats[version][name] = dict(
                rgb=[round(c, 2) for c in ImageStat.Stat(sample).mean],
                luma=round(light.mean[0], 2),
                spread=round(light.stddev[0], 2))
print(json.dumps(stats, indent=2))
