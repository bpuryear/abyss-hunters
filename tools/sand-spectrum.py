"""Matched Norwegian shelf captures only. Directional concentration is advisory.
Angles are normals to image-space crests, clockwise from +x modulo 180°.
Requires numpy and Pillow. Pass sand-overhead.jpg, edge-overhead.jpg or
oblique.jpg from tools/sand-views.mjs or tools/shelf217.mjs.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image


def measure(y, periods, off_axis=False):
    h, w = y.shape
    win = np.outer(np.hanning(h), np.hanning(w))
    tapered = (y - np.average(y, weights=win)) * win
    power = abs(np.fft.fft2(tapered))**2 / (np.sum(win**2) * y.size)
    fx, fy = np.meshgrid(np.fft.fftfreq(w), np.fft.fftfreq(h))
    freq = np.hypot(fx, fy)
    angles = np.degrees(np.arctan2(fy, fx)) % 180
    keep = (freq >= 1 / periods[1]) & (freq <= 1 / periods[0])
    if off_axis:  # sensitivity test for block edges
        keep &= abs((angles + 45) % 90 - 45) > 5
    p, a = power[keep], angles[keep]
    if not p.sum():
        raise ValueError("No power in band")
    axial = abs(np.average(np.exp(2j * np.radians(a)), weights=p))
    sectors = np.bincount(a.astype(int) % 180, weights=p, minlength=180)
    share = np.convolve(np.r_[sectors, sectors[:19]], np.ones(20), 'valid').max() / p.sum()
    k = p.argmax()
    print(f'max20° {share:.1%}   axial {axial:.3f}   RMS {p.sum()**0.5:.3f}   '
          f'peak {1/freq[keep][k]:.1f}px @ {a[k]:.1f}°')


for file in sys.argv[1:]:
    name = Path(file).stem
    with Image.open(file) as im:
        if im.size != (1440, 900) or name not in ('oblique', 'sand-overhead', 'edge-overhead'):
            raise ValueError(f'Unsupported capture {file}')
        rgb = np.asarray(im.convert('RGB'), float)
    if name == 'oblique':  # above bow, excluding fish and HUD
        rgb, periods = rgb[245:408, 1184:1432], (3, 7)
    else:
        periods = (35, 120)
    print(file, periods)
    luma = rgb @ [.299, .587, .114]
    print('  luma    ', end='')
    measure(luma, periods)
    print('  off-axis', end=' ')
    measure(luma, periods, True)
    print('  green   ', end='')
    measure(rgb[..., 1], periods)
    print('  inset   ', end='')
    measure(luma[16:-16, 16:-16], periods)
