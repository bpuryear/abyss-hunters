"""Shuffle pairs for internal still review. Give reviewers only the PNG paths."""
from pathlib import Path
from secrets import randbelow
from shutil import copyfile
import sys

baseline, revision, out = map(Path, sys.argv[1:])
out.mkdir(exist_ok=False)
order = [baseline, revision]
if randbelow(2):
    order.reverse()
for tag, source in zip("AB", order):
    for elapsed in (0, 10):
        copyfile(source / f"sea-{elapsed}.png", out / f"{tag}-{elapsed}.png")
    print(tag, source)
