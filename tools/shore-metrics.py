"""Compare the two instrumented captures. Requires Pillow and NumPy."""
import json
import sys
from pathlib import Path
import numpy as np
from PIL import Image

before, after = map(Path, sys.argv[1:])
reports = [json.loads((d / 'report.json').read_text()) for d in (before, after)]
assert all(not r['errors'] for r in reports)
assert reports[0]['viewport'] == reports[1]['viewport']
assert reports[0]['browser'] == reports[1]['browser']
stats = {}
for a, b in zip(*(r['runs'] for r in reports), strict=True):
    key = a['id'] + '-' + a['angle']
    for field in a.keys() - {'modes'}:
        assert a[field] == b[field], (key, field)
    def pixels(folder, mode):
        return np.asarray(Image.open(folder / f'{key}-{mode}.png').convert('RGB'))
    mask = pixels(before, 'coverage')
    assert np.array_equal(mask, pixels(after, 'coverage')), key
    r, g, blue = mask.transpose(2, 0, 1)
    land = (r >= 120) & (g < 16) & (blue < 16)
    sea = (g >= 120) & (r < 16) & (blue < 16)
    sky = (blue > 240) & (r < 16) & (g < 16)
    x = np.where(land.any(0) & sea.any(0))[0]
    bottom = len(r) - 1 - land[::-1, x].argmax(0)
    top = sea[:, x].argmax(0)
    gaps = sum(int(sky[i+1:j, col].sum()) for col, i, j in zip(x, bottom, top))
    row = stats[key] = dict(shoreColumns=len(x), skyPixelsBetween=gaps)
    # In a clear sector, look for a sudden horizontal edge at the horizon.
    # Align columns to the grid edge and take a median to suppress rain.
    clear = np.where(~land.any(0) & sea.any(0))[0]
    start = sea[:, clear].argmax(0)
    valid = (start >= 48) & (start + 16 < len(r))
    clear, start = clear[valid], start[valid]
    if len(clear) >= 100:
        row['openColumns'] = len(clear)
        for label, folder in [('before', before), ('after', after)]:
            patch = pixels(folder, 'normal')[start[:, None] + np.arange(-48, 16), clear[:, None]]
            profile = np.median(patch @ [.2126,.7152,.0722], axis=0)
            row[label+'Peak4px'] = round(float(np.abs(profile[4:] - profile[:-4]).max()), 2)
    if not len(x):
        continue
    # Compare strips only where every sampled pixel is water.
    near, far = np.arange(32, 48), np.arange(2, 6)
    valid = (top > bottom) & (top - bottom <= 3) & sea[top[:, None] + np.r_[near, far], x[:, None]].all(1)
    x, top = x[valid], top[valid]
    row['sampleColumns'] = len(x)
    if len(x):
        for label, folder in [('before', before), ('after', after)]:
            rgb = pixels(folder, 'normal')
            def luma(offset):
                return (rgb[top[:, None] + offset, x[:, None]] @ [.2126,.7152,.0722]).mean(1)
            row[label] = round(float(np.median(luma(far) - luma(near))), 2)
print(json.dumps(stats, indent=2))
