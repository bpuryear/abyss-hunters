# Convoy bow waves

![Fjord, Bergen and Puffin before and after at the same camera position](evidence/bow-foam/compare.jpg)

In **Open ocean**, open **Convoy**, choose Fjord, Bergen or Puffin and select **Follow**. Use Balanced quality. For a closer look, press P, select Quarter and drag toward the bow. Keep the angle and resume. Watch the moving line where the sea meets the front of the hull.

## What changed

The original water shader painted the brightest foam along the sides of a ship. Sometimes it left the red forward hull completely clear of the sea. More white in the same band would also have thickened the conspicuous ring around Puffin. Instead, two tapered strips rise through the water, throw spray at the shoulder and fade aft. The painted strip loses intensity as the wave grows. The ship meshes, schedules, handling and saves are unchanged.

The effect uses only the selected, moving, undamaged 1987 civilian above water. It follows the detailed ship selection and requires the dense water grid. Economy gameplay, low adaptive resolutions, group views and underwater cameras skip it. Photo mode can request the detailed model independently of the gameplay setting.

Both shoulders and 920 small spray triangles share a single transparent draw. The GPU samples the same eight waves, chart transform, weather and time as the water mesh. The model's yaw rotates its footprint. Height comes from the water, so the boat's heave is never added twice. At a fifth of the hull length from the stem the measured half-widths are about 10.3 m on the liners and 4.7 m on the tug. The shader approximates the forward sections with two smooth curves. This is a visual fit to the meshes.

## Review

The [Cold Waters study](COLD_VISUALS.md) informed silhouette and scale checks. The [Sea Power surface reference](SEA_VISUALS.md) supplied a qualitative comparison for localized spray and contact shadows. Neither provides comparable moving footage.

A first reviewer inspected 15 matched pairs. The initial raised strip helped Fjord, but faded short of the stem. Bergen showed a smooth second arc. Puffin lost its white halo. A second pass let the local slope lift the crest and moved the droplets aft. Some drops then looked oversized. The final pass narrowed them, extended the forward edge on the liners and decoupled texture phase from instantaneous speed. Multiplying the entire elapsed time by current speed made the texture move forward during braking. A constant texture drift avoids this reversal. Height, opacity and droplet travel still vary with speed.

Two other reviewers received randomized A/B pairs with the version labels hidden. One looked at full frames and the other inspected the waterline closely. Each preferred the revised view in 13 pairs, tied two and preferred the original in zero. These are two internal agent reviews of the same stills. They do not measure player preference or establish a win over another game.

| Subject | Revised side in beam, quarter, forward, forward +4 s, live | Full frame | Close review | Remaining weakness |
| --- | --- | --- | --- | --- |
| Fjord · 148 m | B A A A B | B A A A B | B A A A B | Much of the beam-view crest can pass behind foreground water. |
| Bergen · 148 m | B A B B B | B A B B B | B A B B B | Some peaks still repeat. Droplets can appear too round against dark paint. |
| Puffin · 42 m | A A A B A | tie A A B tie | tie A A B tie | The effect is hard to see in the live view and when the swell masks the bow. |

## Cost and verification

The geometry has 4,190 vertices and 3,480 indexed triangles. Its two attribute buffers and index buffer total 104,680 bytes. Geometry is created on first use and reused across ship changes. The 0.219 offline file grew by 4,297 bytes, from 7,843,802 to 7,848,099. The GPU still evaluates swell at each new vertex. Native GPU timing, first-use shader compilation and frame pacing on Apple silicon remain unmeasured.

The blinded stills came from 0.218. The [original](evidence/bow-foam/before.json) and [revised](evidence/bow-foam/after.json) 0.219 runs used the same controls on top of `0877747`. All 24 photo-mode images reproduced byte for byte across versions. Differences in the six live images were confined to the upper-right Convoy tab. Each run reported unchanged player orders and zero browser errors. A separate reviewer checked the 0.219 captures and sampled both liners in motion. Neither crest visibly detached or reset in the samples. The tug has only two time samples.

Linux Chromium 156 used SwiftShader. All 1,118 Node tests passed. The production build and standalone check succeeded without an external runtime request.

## Reproduce

Use Node 24 and Chromium. Supply an offline build of the parent revision as BEFORE. The normal run covers all three ships in a 1440 × 900 viewport using only the player controls. It checks pause, subject, time, orders and browser errors. The optional film run hides the instruments during capture and takes 64 timed samples of a single four-second pass. The sample rate is independent of real-time frame rate.

```sh
npm ci
npm test -- --test-concurrency=3
npm run build
npm run offline
node tools/standalone.js
BUILD="$BEFORE" OUT=results/bow-before node tools/bow-play.mjs
OUT=results/bow-after node tools/bow-play.mjs
FILM=1 SHIP=Fjord OUT=results/film-fjord node tools/bow-play.mjs
FILM=1 SHIP=Bergen OUT=results/film-bergen node tools/bow-play.mjs
```
