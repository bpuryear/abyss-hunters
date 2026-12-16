# The 1987 Iowa exterior

Art handoff for [surface scale #3](https://github.com/bpuryear/abyss-hunters/issues/3) and [the 1987 theatre #7](https://github.com/bpuryear/abyss-hunters/issues/7). The art team owns the ship. Build owns the orbit, HUD and state. The observation and performance questions in #3 remain open.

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
