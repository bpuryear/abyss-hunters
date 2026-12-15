"""Read canvas-only PNGs captured by foam102.mjs at its defaults (requires Pillow).
Pixel brightness proxies for clutter and streak contrast, not a motion quality score.
"""
import argparse
import json
import math
from pathlib import Path

from PIL import Image


def regions(tags):
    x, y = tags["G3"]
    ring = [(x+i, y+j) for i in range(-26, 27) for j in range(-26, 27)
            if 8**2 <= i*i+j*j <= 26**2]
    remote = [(i, j) for i in range(470, 520) for j in range(60, 110)]
    # Axis observed on the baseline. Exclude the stern, compare both side strips.
    x, y = tags["G1"]
    streak, sides = [], []
    for i in range(-55, 0):
        for j in range(-36, 1):
            along = (-2*i-j)/math.sqrt(5)
            across = abs(i-2*j)/math.sqrt(5)
            if 25 <= along <= 51:
                if across <= 4:
                    streak.append((x+i, y+j))
                elif 7 <= across <= 11:
                    sides.append((x+i, y+j))
    return dict(puffin=ring, remote=remote, fjord=streak, flanks=sides)


def stats(image, points, threshold):
    # Rec. 709 weights on encoded RGB, nearest-rank percentiles.
    values = sorted((2126*r+7152*g+722*b)/10000
                    for r, g, b in map(image.getpixel, points))
    n = len(values)
    return {"pixels": n, "mean": round(sum(values)/n, 2),
            "p95": round(values[math.ceil(.95*n)-1], 2),
            "p99": round(values[math.ceil(.99*n)-1], 2),
            f"ge{threshold}": sum(v >= threshold for v in values)}


def measure(folder):
    run = json.loads((folder/"motion.json").read_text())
    if (run["seed"] != 371 or run["time"] != 186 or run["issues"] or run["errors"]
            or run["viewport"] != {"width": 1280, "height": 720}
            or [s["elapsed"] for s in run["steps"]] != [0, 10]):
        raise ValueError(f"{folder}: need a clean default foam102.mjs capture")
    frames = {}
    for s in run["steps"]:
        elapsed = s["elapsed"]
        tags = {t["id"]: (t["projected"]["x"], t["projected"]["y"]) for t in s["tags"]}
        speeds = {t["id"]: t["world"]["speed"] for t in s["tags"]}
        if (tags["G3"] != (516, 330) or tags["G1"] != (824+elapsed, 365+6*(elapsed//10))
                or speeds["G3"] != 0 or speeds["G1"] != 9 or s["locked"] != "true"
                or s["clock"] != ("03:06" if elapsed == 0 else "03:16")):
            raise ValueError(f"{folder}: unexpected camera, time or ships")
        with Image.open(folder/f"sea-{elapsed}.png") as image:
            if image.size != (1280, 509):
                raise ValueError(f"{folder}: unexpected crop")
            rgb = image.convert("RGB")
            metrics = {k: stats(rgb, points, 140 if k in ("fjord", "flanks") else 100)
                       for k, points in regions(tags).items()}
        metrics["fjord"]["p95AboveFlanks"] = round(metrics["fjord"]["p95"]-metrics["flanks"]["p95"], 2)
        frames[s["clock"]] = metrics
    return {"sha256": run["sha256"], "chromium": run["chromium"], "frames": frames}


def delta(before, after):
    if isinstance(before, dict):
        return {k: delta(v, after[k]) for k, v in before.items() if k != "pixels"}
    return round(after-before, 2)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("baseline", type=Path)
    parser.add_argument("candidate", type=Path, nargs="?")
    args = parser.parse_args()
    baseline = measure(args.baseline)
    result = {"baseline": baseline}
    if args.candidate:
        candidate = measure(args.candidate)
        if candidate["chromium"] != baseline["chromium"]:
            parser.error("Chromium versions differ")
        result.update(candidate=candidate, change=delta(baseline["frames"], candidate["frames"]))
    print(json.dumps(result, indent=2))
