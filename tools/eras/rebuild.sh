#!/bin/sh
# Run from the checkout root with Blender 4.3.2 and npm dependencies installed.
set -eu
out=tools/atlantic12/models
for script in tools/atlantic12/tools/*.py
do
  blender -b --factory-startup -t 1 --python-exit-code 1 -P "$script"
done
for script in adriatic iceboats oceanescorts pacific tenders vintage
do
  blender -b --factory-startup -t 1 --python-exit-code 1 -P "tools/eras/$script.py" -- "$out"
done
for script in decks cruisers northern escorts inshore
do
  blender -b --factory-startup -t 1 --python-exit-code 1 -P "tools/wave2/$script.py" -- "$out"
done
blender -b --factory-startup -t 1 --python-exit-code 1 -P tools/wave2/animate.py -- "$out" "$out/animated"
cp "$out/animated/pennant.json" models/pennant.json
node tools/pack-naval.mjs "$out"
node tools/wave2/check.mjs "$out/animated"
node tools/check-naval.mjs "$out"
