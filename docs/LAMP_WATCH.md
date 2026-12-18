# Five shuttered lamps in 1943

Art handoff for [#215](https://github.com/bpuryear/abyss-hunters/issues/215) and [#397](https://github.com/bpuryear/abyss-hunters/issues/397), following [#445](https://github.com/bpuryear/abyss-hunters/pull/445). These are the projectors already rigged in [Wartime escorts](WARTIME_ESCORTS.md) and [Convoy 1943](CONVOY_1943.md). All 63 packed ships are unchanged. Build owns combat state and merge.

In **Custom → Coastal drill**, select Tribal, River, Type 1936A or Flower corvette as Transit vessel. Set encounter 4 in Advanced. Launch, follow Transit in Contacts and pause at 00:03. Press P and choose **Lamp test**. The view frames Flower's starboard lamp or the single projector on the other three ships. Keep angle on High to follow the sweep as patrol time runs. The lamp is a local visual test on a visible contact. It makes no detection, navigation or engagement decision. Changing subject to Sable clears the option. Returning to Economy drops the light.

![Tribal, River, Type 1936A and Flower at three seconds in patrol](evidence/lamp-watch/patrol.webp)

[Other end of the sweep](evidence/lamp-watch/turn.webp) · [All five off and on](evidence/lamp-watch/switch.webp) · [Inspection angles](evidence/lamp-watch/study.webp) · [Verification record](evidence/lamp-watch/results.txt)

## What the photographs support

The [HMS Viscount signalman, October 1942, IWM A 13363](https://commons.wikimedia.org/wiki/File:A_signalman_aboard_HMS_VISCOUNT,_October_1942._A13363.jpg) shows a thick pale rim, dark oblique face, side pivots, underhung yoke and cable. The photograph establishes the daylight silhouette. It cannot establish the switch position, brightness or tint. The [Savo Island photograph of Yūbari](https://commons.wikimedia.org/wiki/File:Japanese_cruiser_Yubari_shines_searchlights_during_the_Battle_of_Savo_Island_on_9_August_1942.jpg) informs the soft edges of shafts in darkness only. The common lamp, shutter spacing, travel and warm white are artistic approximations across these ships and navies. No archival images are embedded.

To keep the test distinct from a tactical event, the game puts a small luminous disc between the reflector and the nine real shutter blades with a faint wash over the lips. The mount contributes the existing yaw and elevation. The rack is shared and lazy, up to two extra transparent draws at 96 triangles each when lit. No new shadow pass or patrol raycasts.

In the standalone **Inspect.html**, choose either wing of Flower, switch the lamp off, play or scrub the 12-second cycle, and orbit or zoom. Blue hour adds a tapered mist effect. Day omits it. The builder probes the centre and eight rim directions against the moving hull at 12 Hz, then interpolates a conservative fade using adjacent samples. The 10 m cap sets the length of the displayed haze. It says nothing about signaling range. Thin rigging between samples can still be missed. The study horizon is procedural and separate from patrol water.

## Critique and revisions

A first pass looked like a heater through Flower's dark grille. Review also found that the previous oblique camera could hide the light late in the cycle. The revision whitens the centre, lifts the rim and moves the camera closer to the axis. Brightness still falls away sharply across the shutters. The initial mist mesh had a missing cylinder dimension. Testing only the switch passed with no shaft visible. The capture test now checks thousands of changed pixels away from the lens on each station.

An independent blind comparison preferred the clean sky and clear gun silhouettes of one study, and the water texture of the other. The final study uses quieter waves and restores clearance on both wings. A separate reviewer compared the patrol and inspection captures with the [Cold Waters study](COLD_VISUALS.md). These are internal art reviews only.

| Ship | What reads at patrol scale | Remaining limitation |
| --- | --- | --- |
| Tribal | Foreground rails give scale to the short drum, pale bolted ring and warm shutter gaps. The new sightline clears the pedestal centre. | Mast and mist overlap in projection. The mist casts no volumetric shadow. |
| River | Three-quarter view separates the painted yoke, pivots and foot above the rail. | Angular lockers and high-contrast waves compete with the rim. The game lacks a contact shadow at the foot. |
| Type 1936A | Raised plinth and funnel ladder establish scale. The light picks out the shutter edges against open water. | Visible facets at the base. The shared housing needs a closer German fit reference. |
| Flower | Gun and bulwark give scale. Cool painted steel frames the whiter grille on each side. | The frontal patrol shot hides most of the foot. The port inspection is in the study. |

The cable loop, rounded yoke corners and finer shutter supports visible or suggested by the photo study remain mesh work. No native GPU was exposed. Browser checks used Linux Chromium with SwiftShader and make no hardware frame-rate claim.

## Repeat

With project dependencies, Playwright Core and Chromium available, run from the repository root.

```sh
work=$(mktemp -d)
node --test signal-light.test.js deck-motion.test.js ocean-light.test.js
node tools/wave2/lamp-study.mjs "$work/Inspect.html"
node tools/wave2/lamp-inspect.mjs "$work/Inspect.html" "$work/study"
npm run build
npm run offline
for ship in tribal river z36 flower
do
  MODEL=$ship node tools/wave2/cg47-patrol.mjs dist/Abyss.html "$work/$ship"
done
npm test
```

For the parent comparison use this patrol driver in a separate checkout of 15988fb6 and set BEFORE=1. Compare each saved journal, Quarter and Deck detail at the same viewport and clock. For the second pose, run the same drill to 8.5 seconds before pausing and selecting Lamp test.
