# USS Long Beach CGN-9 · Two levels above the flight deck

![Phalanx forward view at the three-second pause](evidence/long-beach/forward.webp)

In **Custom → Coastal drill**, choose Long Beach for Transit and set Advanced encounter 4. Launch, follow Transit from Contacts and pause at 00:03. Press **P**, choose **Phalanx aft** or **Phalanx forward**, then **Keep angle** and resume. Watch the two guns train in opposite directions and the shadows move across the platforms. Switching boats clears both options.

## Reading the photographs

The previous pair stood 9.19 m to either side, both 52 m aft. The US Navy [beam photograph](https://commons.wikimedia.org/wiki/File:USS_Long_Beach_(CGN-9)_stbd_beam_view.jpg) and [overhead photograph](https://commons.wikimedia.org/wiki/File:Overhead_view_of_USS_Long_Beach_(CGN-9),_circa_1990.jpg) are both dated 21 June 1989 in the metadata. The first shows two aft-facing barrels at different heights. The second places the domes in line between the armored launcher boxes and the lattice mast.

In the 2,840 px beam view, stern and bow lie near x 76 and 2,634. Mapping the dome centers at 630 and 711 onto a 219.8 m hull gives about 62 and 55 m aft of midships. The overhead projects them nearer 69 and 64 m. Perspective, camera elevation and foreshortening matter here. The modeled bases are estimates anchored to the deck breaks, launcher lids and mast legs. Allow several meters of uncertainty. This is a late Cold War interpretation. The precise fit for a 1987 patrol remains unverified.

| Station | Aft of center | Above water | Photo |
|---|---:|---:|---|
| 5 | 64.50 m | 14.10 m | [Phalanx aft](evidence/long-beach/aft.webp) |
| 6 | 57.80 m | 19.03 m | [Phalanx forward](evidence/long-beach/forward.webp) |

The mast now stands 50.5 m aft. The four-tube racks stand outboard. Both guns begin facing aft, using their own rotation and elevation keys over 12 seconds. The two side-tagged guns remain Mk 30s. The game and two inspection tools now select the centerline pair correctly. The same six stations animate. These changes leave targeting, firing, damage decisions and contact rules to the game.

## Art review

| Revision | Full / reduced triangles | Result |
|---|---:|---|
| [Previous beam pair](evidence/long-beach/old.webp) | 70,272 / 38,206 | Incorrect placement and mast overlap if the guns moved alone. |
| [First stepped rebuild](evidence/long-beach/steps.webp) | 71,924 / 38,630 | Correct silhouette. The lower plate lacked support, the ladder opening was awkward, and the forward camera cut off the lower cabinet. |
| [Supported tiers with new raft banks](evidence/long-beach/rebuilt.webp) | 73,628 / 42,318 | Added mast feet, clipped dark apron, [ladder brackets and grabs](evidence/long-beach/ladder.webp), three rows of five cases per side, a lighter barrel edge and wider forward framing. |
| [Optimized patrol](evidence/long-beach/underway.webp) | 73,628 / 37,406 | Dropped small fittings on the forward launcher arms at range using the existing cruiser cutoff. The full mesh gained 4.8% over the parent. The reduced mesh lost 2.1%. |

A blind internal reviewer ranked the three silhouettes against both photographs. The supported tiers won, then the first rebuild, then the old beam pair. The boat arrangement and broad bare walls remain the largest misses. The ladder and raft supports are interpretations. At low sun the lower barrel can still blend into the waves. The [Cold Waters study](COLD_VISUALS.md) and [Sea Power CGN-38 comparison](VIRGINIA_GALLERY.md) informed the scale and lighting review. The comparison ship is another class.

Ten full-detail PNGs matched byte for byte across the last optimization. The [Economy crops](evidence/long-beach/rails.webp) show the heavier version above the lighter one. Of the 1440 × 592 image strip, 549 pixels changed, all around the forward launchers. Tests check both ends of their rails, the two training rings, visible muzzle direction and lift, the return pose and all 30 raft cases at both detail levels.

## Verify

Use a full checkout with dependencies, Node 24 and Blender 4.3.2. For the last command, put the prior animated GLB from 8e53c77b in /tmp/prior. The comparison preserves the hand-rotated view and clip position across switches.

```sh
mkdir -p /tmp/cgn9/animated
blender -b --factory-startup --python-exit-code 1 -P tools/wave2/cruisers.py -- /tmp/cgn9 longbeach
node tools/pack-naval.mjs /tmp/cgn9 longbeach
blender -b --factory-startup --python-exit-code 1 -P tools/wave2/animate.py -- /tmp/cgn9 /tmp/cgn9/animated longbeach
node tools/wave2/check.mjs /tmp/cgn9/animated longbeach
blender -b --factory-startup --python-exit-code 1 -P tools/wave2/cg47-clearance.py -- /tmp/cgn9 longbeach
node tools/eastern-parity.mjs /tmp/cgn9 longbeach
node --test longbeach-gallery.test.js cg47.test.js mk10.test.js deck-cover.test.js fleet-stations.test.js
npm run offline
CRUISER_LIGHT=1 MODEL=longbeach node tools/wave2/cg47-patrol.mjs dist/Abyss.html /tmp/cgn9/patrol
LIVE_PHALANX=Port MODEL=longbeach node tools/wave2/cg47-patrol.mjs dist/Abyss.html /tmp/cgn9/aft
LIVE_PHALANX=Starboard MODEL=longbeach node tools/wave2/cg47-patrol.mjs dist/Abyss.html /tmp/cgn9/forward
node tools/wave2/frigate-inspect.mjs /tmp/cgn9/animated/longbeach.glb /tmp/prior/longbeach.glb /tmp/Compare.html longbeach
```

## Evidence on 4d20d909

[Checks, hashes, motion samples and CPU timings](evidence/long-beach/checks.txt) include a clean rebuild of all three nuclear cruisers. The packed fleet and deck map regenerated identically. Blender found no interference outside bearing tolerances across 289 frames. Peak position disagreement in the runtime parity check was below 0.005 mm. A single 2,160-frame Node run put the 95th percentile of the animation update near 0.174 ms on both versions. Browser checks used Chromium software WebGL at 1440 × 900. Native GPU cost remains unmeasured.

Both packaged Photo views matched the paused and underway captures exactly after the distance optimization. Each kept the selected gun in frame through 00:09, refreshed the shadow as the ship moved and cleared both camera options on switching subjects. The independent Phalanx viewer passed both station selections, motion and a round trip through Virginia. The offline GLB comparison passed pose scrubbing, model swaps after manual orbit and playback resume.

The four new tests fail on 8e53c77b and pass here. Production and offline builds passed with 508 focused checks. The full suite passed 2,286 of 2,287. The same Moss East forecast mismatch is [recorded on the parent](evidence/cruiser-light/checks.txt).

A [disposable fleet assembly](evidence/long-beach/main.webp) on a231fb8d passed 492 checks and the forward camera patrol. Build should carry the [lighting blocks](CRUISER_LIGHT.md), updated station fingerprint, cover and hull together. This preview left main untouched.
