"""python3 tools/paint44.py results/fleet43 results/fleet44

Fixed screen regions in the 1280x720 native paused PNGs from fleet44.mjs.
This measures visible tonal spread, including seams, light, rain and aliasing.
It cannot separate material from geometry changes or judge realism.
"""
import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image


def load(path):
    with Image.open(path) as image:
        if image.size != (1280, 720) or image.format != "PNG":
            raise ValueError(f"{path} requires the native 1280x720 PNG")
        return np.asarray(image.convert("RGB"), dtype=float)


def measure(pixels):
    # Rec.709 coefficients on encoded 8-bit RGB, not linear luminance.
    y = pixels @ [0.2126, 0.7152, 0.0722]
    p10, p90 = np.percentile(y, [10, 90])
    return dict(pixels=y.size, median=round(float(np.median(y)), 2),
                variance=round(float(y.var()), 2), sd=round(float(y.std()), 2),
                p90_minus_p10=round(float(p90-p10), 2))


def report(folder):
    beam = load(folder / "G1-beam.png")
    overhead = load(folder / "G2-overhead.png")
    # Below the sheer stripe and above even the highest foreground crest.
    shell = beam[350:368, 300:890]
    # Stay inside each loaded bay, omitting crane towers and stack borders.
    cargo = np.stack([beam[315:337, left:left+86]
                            for left in (510, 641, 771)])
    # Follow the sloped hatch centreline. Leave both gantries, the runners
    # and the outer coamings out. Include internal seams between panels.
    x = np.r_[410:455, 491:550, 570:617, 655:705]
    centre = np.rint(378-.095*(x-400)).astype(int)
    lids = overhead[centre + np.arange(-18, 19)[:, None], x]
    # Reject gross pose changes without filtering paint in either image.
    if (shell[..., 2] > shell[..., 0]+20).mean() < .9 or (
            lids[..., 0] > lids[..., 2]+10).mean() < .7:
        raise ValueError(f"{folder}: check camera and paint against fixed regions")
    # Within each bay only, record contrast across the visible vertical ribs.
    cargo_stats = measure(cargo)
    delta = np.diff(cargo @ [0.2126, 0.7152, 0.0722], axis=2)
    cargo_stats["mean_abs_horizontal_step"] = round(float(np.abs(delta).mean()), 2)
    return dict(folder=folder.name, fjord_shell=measure(shell),
                fjord_containers=cargo_stats, bergen_covers=measure(lids))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("baseline", type=Path)
    parser.add_argument("candidate", type=Path)
    args = parser.parse_args()
    print(json.dumps([report(args.baseline), report(args.candidate)], indent=2))
