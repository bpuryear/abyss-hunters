"""python3 tools/water-metrics49.py results/water49

Measure 1280 x 720 Fjord and Bergen live HUD screenshots (Pillow, NumPy, SciPy).
Use Fjord-economy-0.png, Fjord-economy-1.png, etc. for successive frames
at the same cadence. Never compare different quality modes or skipped ticks.
Camera motion, moving crests, rain and foam all affect these measurements.
"""

import argparse
import json
import re
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import label

# Half-open rectangle below the hull, right of the inset and above orbit help.
CROP = (368, 352, 1264, 506)


def read_water(path):
    with Image.open(path) as image:
        if image.size != (1280, 720) or image.format != "PNG":
            raise ValueError(f"{path} needs the 1280 x 720 live HUD layout")
        left, top, right, bottom = CROP
        rgb = np.asarray(image.convert("RGB"))[top:bottom, left:right]
        return rgb @ [0.2126, 0.7152, 0.0722]


def spatial(y):
    # A 480px drawing buffer expanded to 1280px spans about seven screen
    # pixels per source pixel. Count small bright islands up to ~3 such pixels.
    ids, _ = label(y >= 140, structure=np.ones((3, 3)))
    areas = np.bincount(ids.ravel())
    edge = np.unique(np.r_[ids[0], ids[-1], ids[:, 0], ids[:, -1]])
    areas[edge] = 0
    small = areas[1:][(areas[1:] > 0) & (areas[1:] <= 20)]
    p10, p90 = np.percentile(y, [10, 90])
    # Complement global contrast with one-pixel detail in both directions.
    step = sum(np.abs(np.diff(y, axis=i)).mean() for i in (0, 1)) / 2
    return dict(islands=len(small), island_pixels=int(small.sum()),
                bright_pct=float((y >= 140).mean()*100), mean=float(y.mean()),
                contrast_p90_p10=float(p90-p10), mean_abs_step=float(step))


def temporal(prev, y):
    change = np.abs(y-prev)
    return dict(mean_abs_delta=float(change.mean()),
                p95_abs_delta=float(np.percentile(change, 95)),
                changed_over_64_pct=float((change > 64).mean()*100))


def average(rows):
    if not rows:
        return None
    return {k: round(sum(row[k] for row in rows)/len(rows), 4) for k in rows[0]}


def series(folder, name, files):
    manifest = folder / (name + ".json")
    times = {}
    if manifest.exists():
        for item in json.loads(manifest.read_text()).get("samples", []):
            times[item["file"]] = item["ms"]
    intervals = set()
    previous = None
    frames, pairs = {}, {}
    for index, path in sorted(files):
        y = read_water(path)
        frames[path.name] = spatial(y)
        if previous is not None and previous[0] >= 0 and index == previous[0]+1:
            if times:
                intervals.add(times[path.name] - times[previous[2]])
            pairs[f"{previous[0]}-{index}"] = temporal(previous[1], y)
        previous = index, y, path.name
    if len(intervals) > 1 or any(ms <= 0 for ms in intervals):
        raise ValueError(f"{name}: frame intervals differ or are not positive")
    return dict(interval_ms=next(iter(intervals), None), frame_mean=average(list(frames.values())),
                pair_mean=average(list(pairs.values())), frames=frames, pairs=pairs)


def report(folder):
    groups = {}
    for path in sorted(folder.glob("*.png")):
        if not path.stem.startswith(("Fjord", "Bergen")):
            continue
        match = re.fullmatch(r"(.+?)[_-](\d+)", path.stem)
        name, index = (match[1], int(match[2])) if match else (path.stem, -1)
        groups.setdefault(name, []).append((index, path))
    if not groups:
        raise ValueError(f"No Fjord*.png or Bergen*.png in {folder}")
    return dict(folder=folder.name, crop_xyxy_exclusive=CROP,
                units="Rec.709 luma on encoded RGB 0–255",
                islands="8-connected, luma >= 140, 1–20 px, excluding crop edge",
                notes="Motion and rain included. Inspect contrast and detail alongside temporal changes.",
                series={name: series(folder, name, files) for name, files in groups.items()})


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder", type=Path)
    args = parser.parse_args()
    print(json.dumps(report(args.folder), indent=2))
