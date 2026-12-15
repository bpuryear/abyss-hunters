# Depth forecast · 0.169

Choose Open ocean and press Y or click Profile under the depth control. Use the chart or exterior view. Pause, order a dive and compare the new forecast with the previous one. Hover over the plot or focus it and use Left, Right, Home and End to read individual seconds. Press Y to hide the plot. The helm and simulation remain live.

Mint shows the bottom of the boat. Ochre marks the shallowest seabed sampled at the bow, centre and stern. The dashed line marks where hull stress starts. The plot adds the simulated five metres below the helm depth to both the boat and its pressure limit. Deep water outside the scale is labelled. The initial cursor marks the first minimum clearance. The warning shows the earliest projected grounding, shore stop or pressure overload.

The chart and profile use the same movement forecast. The profile runs to six minutes, the patrol deadline or a forecast interruption. Later decisions and events can change it. It is available in the four regional sandboxes. Older charts without terrain keep their original helm.

## Visual check

The 1987 hull used to extend about three metres beyond the simulated keel. The regional renderer now measures each hull once, preserves its surface draft and blends to the keel reference over the first 16 m of a dive. A static vertex comparison at the first grounding with manual helm, seed 1987 and a 195 m order measured a 4 cm gap in Iceland and 10 cm overlap in Norway. Wave motion was excluded. The three samples span 70 m and the 1987 model spans 85 m. Steep terrain can still intersect the hull.

## Reproduction

Run npm test, npm run build and npm run offline, then run the following from the project root.

```sh
node tools/ahead169.mjs
WIDTH=1152 OUT=docs/evidence/core169/small node tools/ahead169.mjs
PROFILE=1 OUT=docs/evidence/core169/regions node tools/regions164.mjs
OUT=docs/evidence/core169/seek node tools/seek168.mjs
node tools/standalone.js
```

[Earlier helm](evidence/core169/before/ordered.jpg) · [Dive order](evidence/core169/play/ordered.jpg) · [Underway](evidence/core169/play/underway.jpg)

## What changed in play

On the Norwegian Sea start, order 220 m while paused. The earlier helm flagged a seabed limit. The new graph also shows that the dive intersects the seabed in 74 seconds and continued pressure on the bottom puts the boat at risk of loss in 236 seconds. At 00:30 the boat is at 68 m and the warning moves to 44 seconds ahead. The uninterrupted simulation reached both predicted times. This is one deterministic test, with an unchanged order and no player intervention.

On short displays the graph replaces the space used by the hull illustration and part of the log. At 1280 × 720 the exterior side panel needs scrolling to see the entire Select a contact button. Close it to restore both. Opening the profile also changes the chart area, so the default fit may cover a wider distance. The camera toggle now reads Auto camera and the chart zoom control reads Close-up. The ruler still describes the displayed scale. Legacy route names persist in older patrols and saved records.

No new competitor footage was available for this pass. See [the existing comparison](REFERENCES.md) for the sources and their limits. This release measures forecast agreement and layout. It has no blinded preference score or target Mac performance result.
