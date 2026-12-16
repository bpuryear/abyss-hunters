# The 1987 Iowa exterior

Art handoff for [surface scale #3](https://github.com/bpuryear/abyss-hunters/issues/3) and [the 1987 theatre #7](https://github.com/bpuryear/abyss-hunters/issues/7). The art team owns the ship. Build owns the orbit, HUD and state. The observation and performance questions in #3 remain open.

## Open and covered launches

Iowa previously carried four identical orange covers. The forward pair remain covered. The two aft launches now have a tapered bow, a shaded floor with timber boards, three benches and a warm rubbing strip. The local game model measures roughly 9.5 m by 2.8 m per boat. These are original scale cues. They stay aboard and have no separate crew, physics or patrol slot.

[Original cover](evidence/capital-deck/launches/before.jpg) · [First open boat](evidence/capital-deck/launches/trial.jpg) · [Revised launch](evidence/capital-deck/launches/final.jpg) · [Both bays](evidence/capital-deck/launches/bays.jpg)

One independent reviewer compared four shuffled pairs of 1440 × 900 game renders. The open boats won the two close views. At normal distance the reviewer valued the orange covers but attributed them to the wrong frame. Count that comparison as inconclusive. The distant pair tied. The reviewer flagged the squared bow and supports that looked detached. The original flat beam ended below the rising bow.

The second pass tightened the shade below each boat, replaced the flat supports with paired sloping cheeks and tapered the bow of the open launch. The darker paint low inside the boat is fixed to its vertices. A second reviewer preferred the revision in three shuffled close comparisons, narrowly on the covered boat. The tops of the supports still read as square from some angles. Neither trial establishes how the details read in motion on a native display.

The 270 m ship stays in one hull draw. Both ranges gained 100 triangles, reaching 19,982 near and 15,666 far. The added vertex buffers cost 10,800 bytes. Both boats retain their seats or canvas when the thin lines drop away. Paired cameras, clocks and scene draw counts match across all five views. The Blender export preserved positions and paint exactly and passed all 49 pennant samples.

[Control](evidence/capital-deck/launches/before.json) · [First trial](evidence/capital-deck/launches/trial.json) · [Final measurements](evidence/capital-deck/launches/final.json) · [Export check](evidence/capital-deck/launches/export.json)

The first three angles use a local camera pivot on the rolling ship. The ordinary and 935 m frames use the normal ship pivot. The control swaps only the boat and stack builder at 0aa9435. Ray checks cover both sides and detail ranges. Use the same display backend for both runs.

```sh
node --test capital-deck.test.js
BAYS=1 BASE=0aa9435 OUT=/tmp/bays-before node tools/capital-study.mjs --before
BAYS=1 PAIR=/tmp/bays-before OUT=/tmp/bays-after node tools/capital-study.mjs
node tools/deck-export.mjs /tmp/bays-model P6
```

## Bridge glazing

The upper windows looked like a solid dark strip in the original 1987 exterior. The revised bridge has 56 recessed panes around two levels, including 11 lower and seven upper front panes. The sill, shaded top edge and posts follow the flared walls. A cool tint fades up into the shade of the overhang. This baked color remains fixed as the camera moves. The game and Blender use the same vertex colors. The 270 × 33 m hull, camera, motion and gameplay state stay unchanged.

![Front and corner crops with the original, first revision and final treatment in each row](evidence/capital-deck/glazing/window-study.jpg)

### Two blind reviews

The first reviewer preferred the recessed design over the previous paint in four of six shuffled pairs. The ordinary and distant views tied. The reviewer pointed out a bright sill and the same hard blue stripe across every pane. Replacing each split pane with a single gradient cut 112 triangles from that trial. The final pass also darkened the sill and lifted the upper posts.

A second reviewer ranked all three treatments in a different random order per view. Both reviews used full 1440 × 900 game renderer frames and the [Cold Waters composition study](COLD_VISUALS.md). The second reviewer also had the [earlier playable comparison](evidence/capital-deck/patrol.jpg). These are internal judgments. There was no matched competitor render.

| View | Preference | What the reviewer saw |
| --- | --- | --- |
| Port quarter, 65 m | Final over stripe over original | Two glazed floors and more natural shade |
| Front, 36 m | Final over stripe over original | Smooth shading replaces the repeated stripe |
| Corner, 34 m | Final over stripe over original | Less distracting sill and clearer change of plane |
| Ordinary, 276 m | Slight edge to original | Stronger dark bands at broadside |
| Quarter, 281 m | Slight edge to original | More contrast with the tower |
| Beam, 935 m | Tie | Haze hides individual panes |

[Wider views, prior left and final right](evidence/capital-deck/glazing/distance.jpg). At ordinary zoom this is a small change. The lights remain muted and the glass does not reflect the moving sky.

### Reproduction

[Baseline](evidence/capital-deck/glazing/before.json) · [First trial](evidence/capital-deck/glazing/stripe.json) · [Final](evidence/capital-deck/glazing/final.json) · [Blender 4.3.2](evidence/capital-deck/glazing/export.json)

All six camera and clock pairs matched and retained the same scene draw counts. Iowa uses one hull draw, 19,882 near and 15,566 distant triangles. Both ranges gained 24 triangles over 5aa6350. Resident attributes increased by 2,592 bytes. The export preserved paint and positions exactly, with maximum normal component error under 0.00039 and 49 pennant samples checked. SwiftShader captures do not establish native frame timing.

The comparison loads the historical hull builder, deck and bridge from the chosen revision. The front and corner views use a local observation point for inspection. The ray test checks recess depth, sight of both sills, overhang normals, post contrast and the color gradient across every front pane.

```sh
BRIDGE=1 BEFORE_DECK=5aa6350 OUT=/tmp/glass-old node tools/capital-study.mjs
BRIDGE=1 PAIR=/tmp/glass-old OUT=/tmp/glass-new node tools/capital-study.mjs
node --test capital-deck.test.js
node tools/deck-export.mjs /tmp/iowa P6
```

## Revision · Turret silhouettes

The first pass omitted the nine barrels, a defining part of the battleship silhouette. **da65465** replaces the three blank covers with two forward and one aft triple silhouettes. The tips use a dark painted spiral. The art branch alone provides static exteriors and named light positions. Standard scheduled traffic still follows its original route.

![Previous covers on the left and revised decks on the right](evidence/capital-deck/revision/deck.jpg)

Compared with [fab9a14](evidence/capital-deck/revision/before.json), all eight [revised views](evidence/capital-deck/revision/after.json) match camera and clock. One blinded reviewer chose the revision in five of six shuffled pairs, winning low beam B, fore A, low bow B, head-on A and quarter aft B. The former version narrowly won the aft close-up B for its visual weight and space around the landing markings. Glazing, contact shadows and separation from the horizon still need work. The Cold Waters manual images serve as composition references only.

The first draft reached 21,986 triangles. Simpler thin rails, broader plank runs and distance culling of small gallery details brought that to 19,858 near and 15,542 far in one hull draw. The nine face checks pass in both ranges. [Blender export](evidence/capital-deck/revision/export.json) preserves all 49 cloth samples. The original evidence below records the earlier pass.

```sh
DECK=1 BEFORE_DECK=fab9a14 OUT=/tmp/p6-former node tools/capital-study.mjs
DECK=1 PAIR=/tmp/p6-former OUT=/tmp/p6-final node tools/capital-study.mjs
```

## Initial pass

At 270 m the old capital ship read as two low blocks with identical windows. Extra paint on that outline would have left it almost unchanged at dusk. The new P6 keeps the 270 × 33 m envelope, lifts the stem, steps the bridge back from its projecting galleries, and breaks the skyline with a lattice mast and two hollow, raked funnels. Four covered launches give the viewer a human scale. A weathered timber deck, paired house stripes and an aft landing square separate the ends. The pennant bends from a fixed edge with the game clock. These are fictional exterior details at the roster dimensions. Deck shelters are stylized. No historical fit, interior or gameplay system is represented by the new fittings.

![Matched desktop player views, original left and replacement right](evidence/capital-deck/patrol.jpg)

Select Coastal drill 5, begin, pause and choose Iowa. At 1440 × 900 in Calm the normal view kept the same 326° readout. In both versions the right panel hides the bow. Photo mode at beam with 200 wheel units back shows the complete silhouette. Quarter with 500 units forward is useful for the bridge but crops the bow and mast tip. Leave Photo and press V. The paused chart JPEG matched at SHA-256 `1abafa8f265d70089b0e6bd7d26517a568abb57d3b08eeb01572eea7d317981e`. This comparison covers a fixed instant. It does not test the full follow-camera route through turns and slowdowns.

![Camera control pairs, original left and replacement right](evidence/capital-deck/orbit.jpg)

## Art review

The first pass improved the skyline but left a broad blank side, flat boat cradles and weak separation against gray water. The second pass adds a bright sheer line, recessed scuppers, draft marks, stair flights, smaller rail sections, shade under bridge wings and shaded launch cradles. The new deck-edge stripe gives the eye a continuous length reference. The full-size source frames use the game renderer. The four detail poses move the inspection camera to local points on the rolling ship.

![Bridge, launches, bow and aft deck](evidence/capital-deck/detail.jpg)

A separate reviewer saw six shuffled 1440 × 900 pairs without source or version labels. The tiered model won ordinary A, quarter A, port B, bridge A, launch bays B and overhead A. This is one internal judgment. The [Cold Waters study](COLD_VISUALS.md) and manual pages 5 and 43 supplied framing references. The low warm horizon compares well. Overlapping ships and the waterfront in those images give stronger context for scale. The small portrait illustrations cannot establish a rendering or motion win.

| Judgment out of five | Prior | Revised | Remaining weakness |
|---|---:|---:|---|
| Apparent scale | 2 | 4 | Bare expanses remain near the ends |
| Silhouette | 2 | 4 | Three deck covers still repeat |
| Materials | 2 | 3 | Flat glazing and obvious facets up close |
| Lighting | 2 | 3 | Weak warm sky reflection, shallow contact shade and a uniform foam line |

## Cost and handoff

[Control](evidence/capital-deck/before.json) uses the builder from 6e6fa74. [Replacement](evidence/capital-deck/after.json) uses a48c409. Both camera runs use the same ocean harness, public track, seed, pose, viewport and clock. The playable pair above uses two standalone builds. All 12 camera poses matched. The ordinary scene stayed at three draws. P6 still costs one draw. Its near vertex buffers take 2,045,952 bytes. The first version had 19,732 triangles. Four-sided fine rail sections helped fit the extra marks, shade and stairs into 18,944.

| Measurement | Prior | Revised |
|---|---:|---:|
| Ship triangles near | 5,864 | 18,944 |
| Ship triangles far | 5,864 | 13,268 |
| Ordinary scene triangles | 187,336 | 200,416 |
| Median frame with readback, ms | 1,333.45 | 1,118.70 |
| Slowest sample, ms | 1,860.40 | 1,768.00 |

The geometry increase is real. The timing difference is inconclusive. These were sequential 12-frame Linux SwiftShader samples in Chromium 156 after three warmups, including synchronous pixel readback at 1440 × 900. Shared load and software rasterization dominate. Hardware frame pacing and Mac performance remain unmeasured.

At 910 m, 935 m and back the detail threshold crosses 1.15 pixels per metre. Retiring fine lines and cloth saves 5,676 triangles. The two 910 m JPEGs matched byte for byte. Reentering the near range samples the current time directly. Only the last 144 vertices need position and normal uploads. The range boundary still needs a moving hardware check for shimmer.

[Blender 4.3.2 export verification](evidence/capital-deck/export.json) checks all 49 samples of the two-second pennant loop against the game mesh. The GLB retains positions and paint exactly, with maximum normal component error below 0.00031. UVs tile every four metres and overlap deliberately. Blender uses +Z up and +Y forward. Game and GLB use +Y up and −Z forward. The game keeps the procedural mesh for its single draw and dynamic finish. The exported paint omits ocean shading and weather.

## Reproduce

Run the standalone commands in each checkout, saving the control artifact from 6e6fa74 first. Use Chromium on PATH via CHROME or /usr/bin/chromium. The last command needs Blender on PATH.

```sh
npm test
npm run build
npm run offline
node tools/standalone.js
BUILD=/tmp/capital-base.html OUT=/tmp/capital-play/base node tools/capital-patrol.mjs
OUT=/tmp/capital-play/final node tools/capital-patrol.mjs
cmp /tmp/capital-play/{base,final}/chart.jpg
BASE=6e6fa74 TIMING=1 OUT=/tmp/capital-old node tools/capital-study.mjs --before
TIMING=1 PAIR=/tmp/capital-old OUT=/tmp/capital-done node tools/capital-study.mjs
cmp /tmp/capital-done/P6-{close,return}.jpg
node tools/deck-export.mjs /tmp/capital-art P6
```

The shared pennant and ocean hook also appear in [#100](https://github.com/bpuryear/abyss-hunters/pull/100) and [#107](https://github.com/bpuryear/abyss-hunters/pull/107). The deck shader and export tool match #107. A local compatibility build at 570e651 with the three art patches and [#112](https://github.com/bpuryear/abyss-hunters/pull/112) passed all 17 naval model tests. Its four Coastal drill JPEGs matched the standalone branch byte for byte. The branch passed all 1,312 tests, production and offline builds, standalone load, sea camera replay, both Breakwater routes and the historical register and Pacific patrol checks. No gameplay route depends on the other art branches.

## Review follow-up · Held poses

With the camera showing an aligned pose, the live frame accumulator could change the cloth even when the ship stayed fixed. The renderer now passes the same displayed fraction used for the ship pose. Run `POSE=1 OUT=/tmp/cloth-pose node tools/capital-study.mjs` to compare all 144 cloth positions and normals at live fractions 0.10 and 0.72 with the displayed fraction held at 1. The check failed on d48984c. The new output matches at the held pose, then changes when the displayed fraction returns to 0.72.
