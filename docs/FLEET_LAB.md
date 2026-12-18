# Fleet Lab

Art handoff for [#215](https://github.com/bpuryear/abyss-hunters/issues/215) and [#397](https://github.com/bpuryear/abyss-hunters/issues/397), following [#449](https://github.com/bpuryear/abyss-hunters/pull/449). Build owns the game and merge.

![Kirov in the ship register](evidence/fleet-lab/Kirov.webp)

Run at the repository root with dependencies installed. Open Fleet.html locally in a WebGL 2 browser. The browser check uses Playwright Chromium or the executable in CHROMIUM. Omit --plates for a quicker pass.

```sh
node tools/wave2/fleet-lab.mjs Fleet.html
node --test fleet-timer.test.js fleet-stations.test.js
node tools/wave2/fleet-lab-check.mjs Fleet.html fleet-review --plates
```

Search the register by name, nation or role. Click a hull, orbit by dragging, pan by right dragging and zoom with the wheel. On a narrow screen use the vessel dropdown. Quarter, Beam, Bow and Plan reset the camera. Deck details frames an animated group in Full. Scrub the 12-second loop or switch to Reduced to inspect what drops out. Static hulls have no playback. The recorded year is the scenario setting. Scale comes from the art register.

![Port AK-630 at 2.25 seconds](evidence/fleet-lab/Station.webp)

## What the comparison measures

A full patrol includes sea rendering, simulation and overlays. Existing pose timings only cover a portion of the cost. Fleet Lab isolates a single packed ship, the game's weathering, sky sheen, animation and pennant under repeatable inspection lighting. The station shadow is off during comparison. Both passes use the same fitted quarter view, sampled at matching phases across the loop. Full runs first. Save JSON includes the viewer fingerprint, renderer string, browser, antialias flag, draw counts, submitted triangles, per-frame samples in milliseconds and nearest-rank p95. Files stay local. The renderer string may identify the computer's graphics adapter.

- Recognized hardware uses a 1440 × 900 drawing buffer, 12 warm-up frames and 120 measured frames per level. Browser and driver support varies. Renderer identification is a heuristic.
- GPU queries surround the Three.js render call. Results are polled on later frames. Require both complete runs and `gpuValid: true` to compare. An unsupported timer, invalid value, disjoint event, queue overflow or timeout invalidates that pass. A hidden tab, wrong buffer size or lost context cancels the comparison.
- CPU submit includes pose sampling, renderer submission and query setup. It can include driver stalls. It excludes query polling and says nothing about presentation rate. Software and masked renderers run a shorter 640 × 400 diagnostic with four warm-ups and 24 samples per level. No GPU times are inferred from it.

See the [WebGL 2 extension](https://registry.khronos.org/webgl/extensions/EXT_disjoint_timer_query_webgl2/) and [disjoint event rules](https://registry.khronos.org/OpenGL/extensions/EXT/EXT_disjoint_timer_query.txt).

## Review

[First desktop pass](evidence/fleet-lab/previous.webp) · [Phone layout](evidence/fleet-lab/Essex.webp) · [All 63 geometry checks](evidence/fleet-lab/geometry.json)

Independent review found a 233 px aft margin and an 82 px bow margin on Kirov at 1440 × 900. The revised frustum fit balances those margins at about 64 px at the same initial phase. Close labels previously disappeared over steel. Light backing, local shadows and higher inspection resolution help. Thin railings can still shimmer. Another reviewer caught the need to verify the actual drawing buffer, distinguish failed hardware timers from valid runs and release the station selector during manual orbit.

The browser check verifies the roster, filters, playback, scrub and pixel-identical station return after cancellation. It compares both submitted draw counts against the packed index ranges on every hull. Full includes 128 pennant triangles on 39 ships. Summing one draw of each complete vessel gives 2,353,052 triangles at Full and 1,275,157 at Reduced, a 45.8% reduction across the register. No scene renders the whole register in this test. The E class, Typhoon and U-27 retain over 82% each. Review those silhouettes before cutting distant geometry.

The [deck register](DECK_REGISTER.md) names all modeled groups and adds direct links. The original optional sweep captured the 202 moving stations, five scanners and two lifts at rest. The first pass named 78 stations from existing period studies and game accessors. It left the other 124 numbered. The stowed Kresta mounts were outside that original list. [Drozd and Yumashev](DROZD_GALLERY.md) now contribute eight moving AK-630s. With Rommel, the current art branch has 213 batteries, five scanners and two lifts. The thumbnails show some weak angles, particularly the largely edge-on light guns on LST-1. Orbit to check sights, rails and barrel clearance. These are authored animations, independent of combat decisions.

For the next reduction pass, preserve the [reviewed submarine cues](evidence/eras/subs.md) in calm water and repeat in waves. Keep the E class bridge rim and side bulge, the Typhoon foredeck width and aft sail, and the U-27 tower and rail silhouette. The current pack uses shorter index ranges for distance. This saves submitted triangles without shrinking the shared vertex buffers or the download.

## Verification on the art branch

Viewer fingerprint `c3830482`. Chromium 156 with SwiftShader on Linux completed all 126 hull and detail combinations and exported comparisons for Kirov, Essex, Oscar I, Tribal and Novara. Each export contains two sets of 24 CPU samples, empty GPU arrays and a software renderer reason. Native timer accuracy, full patrol GPU cost and Mac performance remain unverified.

Both builds passed. The offline game's SHA-256 stayed `8073616c10472dfab5490a82c53c7f8dad821260e369755212179257673f7c2c` from #449. All 374 focused checks passed. The full suite passed 2,183 of 2,184. The existing clear East estimate discrepancy in moss-hold.test.js:72 persists.
