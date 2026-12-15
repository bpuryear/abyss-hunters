"""python3 tools/hull-read62.py BEFORE_DIR AFTER_DIR > diagnostics.json

Requires the same paused 1280x720 opening and broadside captures in each
directory. Fixed strips measured on the reference frames omit the sail,
appendages, curved ends and HUD. Recheck alignment if the camera changes.
"""
import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image


def luma(path):
    with Image.open(path) as image:
        if image.size != (1280, 720):
            raise ValueError(f"{path}: expected 1280x720, got {image.size}")
        return np.asarray(image.convert("RGB")) @ [0.2126, 0.7152, 0.0722]


def samples(view):
    # Coordinates in CSS pixels at DPR 1. Approximate top and bottom lines.
    if view == "external":
        x = np.r_[580:655, 718:785]
        top = np.rint(290 + .061 * (x - 580)).astype(int)
        bottom = np.rint(326 + .106 * (x - 580)).astype(int)
    else:
        x = np.r_[510:628, 703:770]
        top = np.full_like(x, 351)
        bottom = np.full_like(x, 397)
    return x, top, bottom


def compare(view, dirs):
    frames = np.stack([luma(d / (view + ".png")) for d in dirs])
    x, top, bottom = samples(view)

    def band(y, offsets):
        return frames[:, y + np.array(offsets)[:, None], x]

    def paired(values):
        before, after = map(float, values)
        return dict(before=round(before, 2), after=round(after, 2),
                    delta=round(after - before, 2))

    # Reuse exactly the same pixels in both captures. Avoid antialiasing
    # within two pixels of the estimated silhouette.
    body = frames[:, top + np.arange(3, min(bottom - top) - 2)[:, None], x]
    p10, p50, p90 = np.percentile(body, [10, 50, 90], axis=(1, 2))
    report = dict(columns=len(x), body_p10=paired(p10), body_median=paired(p50),
                  body_p90=paired(p90), body_p90_minus_p10=paired(p90 - p10),
                  body_mean_absolute_pixel_change=round(float(np.abs(body[1] - body[0]).mean()), 2))
    for edge, y, direction in [('upper', top, 1), ('lower', bottom, -1)]:
        hull = band(y, direction * np.arange(3, 7)).mean(axis=1)
        water = band(y, -direction * np.arange(4, 8)).mean(axis=1)
        gap = hull - water
        report[edge] = dict(
            hull_mean=paired(hull.mean(axis=1)),
            water_mean=paired(water.mean(axis=1)),
            signed_hull_minus_water=paired(gap.mean(axis=1)),
            median_absolute_gap=paired(np.median(abs(gap), axis=1)),
            weak_columns_percent=paired((abs(gap) < 8).mean(axis=1) * 100),
            water_mean_absolute_column_change=round(float(abs(water[1] - water[0]).mean()), 2))
    if view == "external":
        # Small patches inside the lower fin and adjacent open water.
        fin = frames[:, 319:324, 539:545].mean(axis=(1, 2))
        water = frames[:, 319:324, 530:536].mean(axis=(1, 2))
        report["stern"] = dict(fin=paired(fin), water=paired(water),
                               water_minus_fin=paired(water - fin))
    return report


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("before", type=Path)
    parser.add_argument("after", type=Path)
    args = parser.parse_args()
    print(json.dumps(dict(
        before=str(args.before), after=str(args.after),
        units="Rec.709 weighted display RGB luma, 0 to 255. Delta = after minus before.",
        scope="Matched mid-hull bands and a 6 by 5 px stern sample. Weak = absolute gap below 8 luma units, a diagnostic threshold. Check water changes and alignment before attributing differences to lighting.",
        **{view: compare(view, (args.before, args.after)) for view in ("external", "beam")}
    ), indent=2))
