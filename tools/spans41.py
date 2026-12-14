"""Measure visible paint in the paused 0.41 Broadside PNGs from framing41.mjs."""

import argparse
from pathlib import Path

import numpy as np
from PIL import Image


def endpoints(path, width, vessel):
    with Image.open(path) as image:
        if image.size != (width, width * 9 // 16) or image.format != "PNG":
            raise ValueError(f"{path} requires the original {width}-wide 16:9 PNG")
        # The vertical search band scales with width at this fixed aspect ratio.
        top, bottom = (.27, .304) if vessel == "Sable" else (.25, .31)
        band = image.crop((0, int(top * width), width, int(bottom * width)))
        r, g, b = np.asarray(band.convert("RGB"), dtype=np.int16).transpose(2, 0, 1)

    if vessel == "G1":
        paint = (r < 24) & (g > 32) & (b > 45) & (g - r > 26) & (b - g > 14)
    elif vessel == "G2":
        paint = (r < 24) & (g > 37) & (b > 32) & (g - r > 26) & (g > b)
    elif vessel == "G3":
        paint = (r > 41) & (g < 50) & (r > g * 1.55) & (r > b * 1.55)
    else:
        paint = b < 54
    columns = np.flatnonzero(paint.sum(axis=0) >= 3)
    if not columns.size:
        raise ValueError(f"No matching hull paint in {path}. Inspect the image and thresholds.")
    return int(columns[0]), int(columns[-1])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("root", type=Path, help="OUT directory from framing41.mjs")
    root = parser.parse_args().root
    for width in (1280, 1920):
        for vessel in ("G1", "G2", "G3", "Sable"):
            path = root / str(width) / f"{vessel}-beam.png"
            left, right = endpoints(path, width, vessel)
            span = right - left + 1
            print(width, vessel, left, right, span, round(100 * span / width, 2))


if __name__ == "__main__":
    main()
