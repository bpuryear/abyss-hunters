"""Read paired in-game captures. Brightness is not a quality score."""
import json
from pathlib import Path
from PIL import Image, ImageChops

def compare(root):
    reports = [json.loads((root / version / 'report.json').read_text()) for version in ('before','play')]
    assert all(r['passed'] and not r['errors'] for r in reports)
    for name in ('broadside','turn','stern','returned'):
        a,b = [r[name] for r in reports]
        assert all(a[key] == b[key] for key in ('clock','helm','range','angle','paused'))
        # Leave HUD margins out. JPEG blocks and particles can influence counts.
        images = [Image.open(root / version / (name+'.jpg')).crop((0,110,1440,640)).convert('L') for version in ('before','play')]
        delta = ImageChops.difference(*images)
        mask = delta.point(lambda p: 255 if p>=8 else 0)
        changed = mask.histogram()[255]
        if root.name == 'wide' and name in ('turn', 'stern'):
            assert changed > 50, 'No visible wash in '+name
        print(root.name,name,changed,mask.getbbox())

folder = Path('docs/evidence/core189')
compare(folder)
compare(folder/'wide')
