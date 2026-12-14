"""python3 tools/contact43.py results/contact42 [results/contact43]

Sample lossless captures from contact43.mjs. This measures visible brightness
at the hull boundary including passing crests, not foam coverage or quality.
"""
import json
from itertools import groupby
from pathlib import Path
from statistics import median
import sys

import numpy as np
from PIL import Image


def measure(path):
    with Image.open(path) as image:
        if image.size != (1280, 720) or image.format != "PNG":
            raise ValueError(f'{path}: expected 1280x720 PNG')
        r, g, b = np.array(image.convert('RGB'), dtype=float).transpose(2, 0, 1)
    # Match Bergen's green flank in the lower hull band as in spans41.
    paint = ((r < 24) & (g > 37) & (b > 32) & (g-r > 26) & (g > b))[320:396]
    xs = np.flatnonzero(paint.sum(axis=0) >= 3)
    if not 620 <= len(xs) <= 760 or np.max(np.diff(xs)) > 12:
        raise ValueError(f'{path}: unexpected hull mask ({len(xs)} columns)')
    xs = xs[int(len(xs)*.1):int(len(xs)*.9)]
    ys = 395 - np.argmax(paint[::-1, xs], axis=0)
    if ys.max() == 395:
        raise ValueError(f'{path}: clipped hull mask')
    luma = .2126*r + .7152*g + .0722*b

    def band(offset):
        pixels = luma[ys[:, None] + np.arange(offset, offset+3), xs[:, None]]
        bright = pixels.max(axis=1) > 145
        mask = np.zeros(1280, dtype=bool)
        mask[xs] = bright
        longest = max((len(list(run)) for on, run in groupby(mask) if on), default=0)
        return dict(bright_pct=round(float(bright.mean())*100, 2), longest_px=longest,
                    median_luma=round(float(np.median(pixels)), 1))

    return dict(file=path.name, columns=len(xs), contact=band(1), nearby=band(10))


def report(folder):
    manifest = json.loads((folder / 'manifest.json').read_text())
    frames = []
    for i, sample in enumerate(manifest['samples']):
        if sample != dict(subject='Bergen', time=f'00:0{i}', pose='beam',
                          speed='9.0 kn', file=f'bergen-{i}.png'):
            raise ValueError(f'{folder}: invalid sample {sample}')
        frames.append(measure(folder / sample['file']))
    if len(frames) != 3:
        raise ValueError(f'{folder}: expected 3 samples')
    return dict(sha256=manifest['sha256'], frames=frames,
                median_contact_pct=median(f['contact']['bright_pct'] for f in frames),
                median_nearby_pct=median(f['nearby']['bright_pct'] for f in frames))


if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    print(json.dumps([report(Path(folder)) for folder in sys.argv[1:]], indent=2))
