"""Compare matched in-game chart-free regions. JPEG luma is a proxy, not a perceptual score."""
import json
from pathlib import Path
from PIL import Image, ImageStat, ImageChops, ImageFilter

root = Path('docs/evidence/core188')
stats = {}
for version in ('before', 'trial', 'play'):
    report = json.loads((root / version / 'report.json').read_text())
    assert report['passed'] and not report['errors']
    stats[version] = {}
    for name, angle, clock in [('orbit', '316°', '00:00'), ('advanced', '315°', '00:08')]:
        frame = report[name]
        assert frame['angle'] == angle and frame['clock'].startswith(clock)
        with Image.open(root / version / (name + '.jpg')) as image:
            assert image.size == (1440, 900)
            # Below the keel and between the instruments.
            patch = image.crop((640, 600, 1010, 855)).convert('L')
            residual = ImageChops.difference(patch, patch.filter(ImageFilter.GaussianBlur(3)))
            stats[version][name] = {
                'meanLuma': round(ImageStat.Stat(patch).mean[0], 3),
                'lumaSD': round(ImageStat.Stat(patch).stddev[0], 3),
                'meanAbsDetail': round(ImageStat.Stat(residual).mean[0], 3)
            }
print(json.dumps(stats, indent=2))
