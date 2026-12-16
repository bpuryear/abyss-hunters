# North Atlantic art studio

![Arched iceberg, Rime, Nansen Fjord, pack ice, Snowcap and the Nordlys launch in the Ice Margin route](evidence/art-studio/ice-margin.jpg)

This optional build lets artists check an asset against waves, sky, other vessels and player cameras before proposing it for patrol. The usual Vite and offline game builds stay independent. Only the studio copy of the menu opens the three companions. They keep their own state and leave patrol saves alone.

## Planned expansion

The [effects roadmap](FX_ROADMAP.md) covers fictional torpedo and VLS missile art, underwater trails, atmospheric effects, impact, aftermath and sound. The proposals are separate from the current inventory.

## Build and play

Use Node 24, Blender 4.3.2 on PATH and NumPy and SciPy available to Blender's Python. The iceberg generator imports scipy.ndimage. Run from the repository root.

```sh
npm ci
node tools/art-studio.mjs
```

Open `results/ice/Abyss-Offshore.html` in a WebGL 2 browser. The build also writes the standard offline game at `dist/Abyss.html`. After the first export, use `node tools/art-studio.mjs --reuse` to iterate on cameras or materials without running Blender. Rerun the full build after a generator edit. Move hand-edited files out of results before regenerating them.

| Entry | Play without the game menu | What to try |
|---|---|---|
| Atlantic field guide | `results/crossing/Atlantic-Field-Guide.html` | Compare 19 subjects under field and studio lighting. Drag to orbit. Pause to inspect rigging and silhouettes. |
| Shelf dive | `results/fauna/Shelf-Dive.html` | Pilot the submersible, approach a site and log an observation. Switch between five reef sites and five wildlife studies. |
| Offshore | `results/ice/Offshore.html` | Steer Nordlys through Ice Margin, Strait or Offshore. Changing route resets the run. |

Use W/S for throttle, A/D for helm and X for stop. G steers toward the next stop. Press F when the crew is ready. Use T to change pace, Space to pause, H for a clear view, 0 for the launch and the other number keys for station cameras.

## Handoff

The 48 subjects have editable Blender scenes and GLBs in `results/<folder>/<id>.*`. The [inventory](evidence/art-studio/art-manifest.json) lists the folder, SHA-256 of each GLB, triangle count and animation clips. Twenty-four exports contain clips. The rest include stationary objects and hulls animated by the viewer. A complete set totals 1,143,594 triangles across separate scenes. That figure is an inventory count, with no implication about draw cost. Use the generated `results/art-manifest.json` for your build.

The artwork depicts fictional civilian traffic, aircraft, marine life and scenery for a 1987 setting. Modern photographic analogues inform shapes and surfaces. Period accuracy is uneven, particularly the refrigerated carrier's deck arrangement. The [polar source notes](evidence/art-studio/polar-studies.md) record those limitations. No reference photographs are bundled.

## Visual review

The table links to captures and original internal critiques. Earlier records describe the development builds, including local capture names and rejected experiments. The older convoy comparisons show the proposed models in a patrol prototype. This branch only puts them in the guide. Internal preferences do not establish an advantage over other games.

| Set | Independent evidence | Open issue |
|---|---|---|
| [Atlantic · 16](evidence/art-studio/collection.jpg) | [Working decks](evidence/art-studio/deckreview.md), [coast and aircraft](evidence/art-studio/coastreview.md), [animals](evidence/art-studio/lifereview.md), [bottom](evidence/art-studio/benthicreview.md) | Material repetition and small-scale animation |
| [Convoy · 3](evidence/art-studio/Convoy.jpg) | [Matched beam, quarter and motion pairs](evidence/art-studio/vessels.md) | Dark windows and repetitive foam |
| [Shelf · 10](evidence/art-studio/plates.jpg) | [Wreck and submersible](evidence/art-studio/shelf-hero.md), [reef](evidence/art-studio/shelf-reef.md), [life](evidence/art-studio/shelf-life.md), [jury](evidence/art-studio/shelf-jury.md) | Scale and contrast under haze |
| [Wildlife · 5](evidence/art-studio/Wildlife.jpg) | [Critique](evidence/art-studio/fauna-crit.md), [pairs](evidence/art-studio/fauna-pairs.md), [motion](evidence/art-studio/animated-review.md) | Animation loops and repeated poses |
| [Offshore · 5](evidence/art-studio/Offshore.jpg) | [Lighting trials](evidence/art-studio/vessels.md) | Low sun won only 3 of 10 choices and the raised key won 4. Kept brighter deck lighting. |
| [Strait · 4](evidence/art-studio/Strait.jpg) | [Critique](evidence/art-studio/strait-crit.md), [blind pairs](evidence/art-studio/strait-blind.md) | Fine rigging and distant lettering |
| [Ice Margin · 5](evidence/art-studio/ice-margin.jpg) | [Two review rounds](evidence/art-studio/ice-art-review.md), [geometry and loops](evidence/art-studio/ice-checks.json), [renderer observations](evidence/art-studio/ice-stats.json) | A flat ledge on Berg, visible radial creases on Floe and a uniform haze strip behind Snowcap |

At 1440 × 900 the original [Rime reverse](evidence/art-studio/rime-before.jpg) crowded the stern and funnel. The [new bearing](evidence/art-studio/rime-after.jpg) gives the whole deck room at the same simulated phase. The independent reviewer checked 15 initial views and 15 revised views, then six final frames after the haze adjustment. Berg and Floe scored B. Rime, Nansen Fjord and Snowcap scored B+. Floe still moves as a single group. Wave crests can obscure the low edges.

## Reproduce checks

```sh
npm test
npm run build
node tools/industry/embedded.mjs --ice
node tools/industry/play.mjs --ice
OUT=release node tools/industry/capture.mjs --ice
```

Set CHROME to the Chromium executable if it differs from /usr/bin/chromium. The browser checks use Linux SwiftShader. Run them sequentially to limit contention. The embedded test blocks external requests, checks the menu at three sizes, enters all companion modes and returns to the planner. The play test operates the normal HUD at 960 × 640, checks manual steering, then uses assisted steering for the five transfers and verifies restart. The capture tool records a 1440 × 900 HUD view and three samples per subject, including two 3.1 seconds apart. These checks leave Mac and hardware GPU performance unmeasured.

The [recorded playthrough](evidence/art-studio/ice-play.json) reached [watch complete](evidence/art-studio/complete.jpg) with five successful transfers in 2m 47s of simulation time. Reset restored the first stop. The elapsed wall times include competing software renders.
