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
for script in american coastal north supply service tide regent hecla amur dubna tarawa iwojima newport narvik nordkapp whidbey blackswan bogue u175 fletcher enterprise yamato cavour courbet tegetthoff kortenaer bremen tromp suffren fearless kobben type206 zwaardvis iroquois annapolis stlaurent restigouche protecteur skram juel wielingen hamburg zuiderkruis daphne agosta rubis redoutable jeanne tourville leygues durance castle island hunt hvid agdlek sierra akula clemenceau slava ouragan estienne descubierta belo coutinho cacine gabriel kaiser sliva tarantul osa nanuchka zhuk stenka turya parchim koni kondor frosch polnocny piast nacken vastergotland stockholm norrkoping atle helsinki turunmaa pohjanmaa wodnik p206f
do
  blender -b --factory-startup -t 1 --python-exit-code 1 -P "tools/wave3/$script.py" -- "$out"
done
for script in sub_refit early_refit gallery_refit
do
  blender -b --factory-startup -t 1 --python-exit-code 1 -P "tools/wave3/$script.py" -- "$out" "$out"
done
node tools/wave3/pack-refit.mjs "$out"
node tools/pack-naval.mjs "$out" --yard
blender -b --factory-startup -t 1 --python-exit-code 1 -P tools/wave3/outfit.py -- "$out/props"
blender -b --factory-startup -t 1 --python-exit-code 1 -P tools/wave3/arcade.py -- "$out/props"
mounts='merlin kite skua gannet tern osprey fulmar cormorant'
for script in brass_lamp hood_lamp box_lamp canvas_pod enamel maple $mounts
do
  blender -b --factory-startup -t 1 --python-exit-code 1 -P "tools/wave3/$script.py" -- "$out/props"
done
blender -b --factory-startup -t 1 --python-exit-code 1 -P tools/fleet-viewer/check-overlaps.py -- "$out/props" $mounts
node tools/pack-outfit.mjs "$out/props"
node tools/pack-deck-pair.mjs "$out/props"
node tools/outfit-anchors.mjs
node tools/wave3/check.mjs "$out"
node tools/check-naval.mjs "$out"
