# Late Cold War deck weapons

The [next pass](DECK_PATINA.md) revises six profiles, adds a third foundation and bakes shading into all eight designs.

The earlier close views relied on thick enamel bands, faceted pods and repeated circular markings. For this pass, the handholds, gun openings, service doors, seats and sensor profiles carry the silhouette. Each fitting uses two linked moving meshes over a fixed steel foundation. The [class register](evidence/period-mounts/roster.csv) records positions, deck support, costs and animation checks.

![Earlier studies and revised patrol views](evidence/period-mounts/comparison.webp)

## Where to look

In the 1987 **Coastal drill**, set encounter 5 in the advanced options and select a **Transit vessel** below. Launch, follow Transit in Contacts and switch to exterior view. Press **P** and select **Mount**. Home returns to Sable. The separate viewer offers **Mount → Flyby** and **Lamp → Dusk → Flyby**. These controls show a passing test cue. Patrols use the existing idle animations. The integration for a live event remains [with Build](TERN.md#integration-for-build).

| Study | Example class | Crossings | Pair triangles | Visual cues |
|---|---|---:|---:|---|
| Merlin | Oliver Hazard Perry, Knox | 16 | 1,812 | Off-white upright radome, offset cabinets, dark rotary cluster |
| Kite | Sovremenny | 6 | 1,580 | Low curved hood, narrow shroud and recessed shutter |
| Skua | Kashin | 5 | 1,704 | Sloping twin gunhouse, inset service hatch and rain streaks |
| Gannet | Suffren, Georges Leygues | 9 | 1,976 | Exposed single, vinyl seat, sight and side bin |
| Tern | Stockholm | 5 | 1,412 | Folded shield, canvas opening, roof grab rails |
| Osprey | Type 42, Pohjanmaa | 6 | 1,752 | Slim open twin, hoop sight, shoulder rests |
| Fulmar | Iroquois | 9 | 2,092 | Open hand wheels, seats and low two-part shield |
| Cormorant | Tromp | 2 | 1,998 | Open reflector, offset sensor and exposed frame |

The 58 entries are optional crossings. Scheduled Invincible and Iowa use Merlin. Scheduled Krivak I uses Skua. Their checks include deck contact, moving clearance, the idle loop, condition and distance changes. The four older crossings with canvas-covered equipment retain one rotation axis. Only their foundations changed. No patrol scheduling, save format, combat logic or hull mesh changed.

## What the photographs establish

These are compressed visual studies for the game. The equipment, number of mounts, deck location and refit year on each historical hull still need ship-by-ship confirmation. The photo sources below were inspected from the project reference cache. They are undated. Reference images are excluded from the game.

* The [FFG-23 view](https://raw.githubusercontent.com/dwhiffing/fury/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/nato/us/navy/frigrates/image3.jpg) and [FF-1063 profile](https://raw.githubusercontent.com/dwhiffing/fury/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/nato/us/navy/frigrates/image2.jpg) show pale domes aft. The [dated escort comparison](MERLIN.md#which-ships-carried-it) identifies the FF-1063 view as 1991. Its 1987 appearance remains provisional. The previous automated placements were on the bridge wings. Perry now uses a supported position above the aft hangar and Knox a lower centerline position abaft the landing markings. Existing molded detail elsewhere on these hulls remains approximate.
* Compare [Sovremenny](https://raw.githubusercontent.com/dwhiffing/fury/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/warsaw/su/navy/destroyers/image1.jpeg) with [Kashin](https://raw.githubusercontent.com/dwhiffing/fury/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/warsaw/su/navy/destroyers/image3.jpg). Small rounded shoulder fittings and the larger enclosed twin silhouette should read differently. Kashin’s new miniature borrows the latter profile at reduced scale.
* The [Suffren sister ship](EUROPEAN_SHIPS.md) and [Georges Leygues class comparison](FRENCH_SURFACE.md) help with superstructure context. They do not establish a specific light-gun installation. The French open single, British open twin, older shielded guns and Dutch sensor arrangement are period interpretations. Stockholm and Pohjanmaa now use different secondary silhouettes. Neither represents the ships’ entire main battery.

Additional equipment close-ups were unavailable. See also the [Atlantic hull references](evidence/atlantic12/sources.md), [second group of ships](evidence/wave2/sources.md) and [Baltic limitations](BALTIC_NORTH.md#reference-limits). The [Cold Waters study](COLD_VISUALS.md) informed composition. No direct competitive win is claimed.

## Criticism and changes

* A bright single muzzle beat the previous Kite on both ships in all six blinded AI rankings for readability. It still looked too futuristic. The team discarded that version and changed the selection criterion to period appearance.
* Independent reviewers compared the fresh patrol images with the earlier models. The Soviet housings now separate the two classes. The open sights and seats give scale against the deck rails. The same wear ring repeated across the fleet. The final finish uses chipped paint and irregular scuffs sampled in deck coordinates. Fifteen light mounts use a smaller drum and a correspondingly smaller contact shadow.
* Knox’s initial compact shot missed the control strip clearance by about 4 pixels. The camera now pulls back on tall models. Perry’s angle changed again to clear the foreground stays. A rail can still cross the bottom of Kashin’s base, fine sights can blend into the background and Stockholm’s braced support looks heavy.
* Reviewing 67 tilt samples exposed an intersecting equipment bracket, a shield opening and two sensor supports. After correction, five designs show zero surface intersections. The other three retain contacts at the Merlin front socket, Cormorant side pivots and Fulmar pins. [The reports](evidence/period-mounts/checks.json) include their counts.

## Verification

[Eight final patrol views](evidence/period-mounts/families.webp) show Knox and Sovremenny, Kashin and Suffren, Stockholm and Type 42, then Iroquois and Tromp. The [58-ship contact sheet](evidence/period-mounts/viewer-first.webp) and the companion 20-second motion reel predate the last changes to deck wear and camera framing. The reel plays at twice normal speed.

* The integrated test build combined the art with main at `bb550247`. All 2,328 tests passed. The build and standalone game completed with a bundle size warning.
* Initial patrols covered [13 compact](evidence/period-mounts/first-compact.json) and [nine wide](evidence/period-mounts/first-wide.json) views. The final game passed [nine 960 × 600 checks](evidence/period-mounts/final-compact.json) and [two 1440 × 900 checks](evidence/period-mounts/final-wide.json) including condition changes on Perry and Knox. The smallest final margins were 21.6 and 85.6 pixels respectively.
* The [viewer run](evidence/period-mounts/viewer.json) covered 174 vessels, 62 mounted entries and eight flybys. The Blender fleet has 909 animated parts. The [2,799 sampled comparisons](evidence/period-mounts/poses.json) differed from the game matrices by at most 0.00000214 per element. The 58 GLB loops passed at all 288 frames and the closing pose.
* Near geometry changed by −521 to +1,068 triangles per affected crossing. Distant triangle totals and near and distant draw counts held across all 174 entries. Browser checks used SwiftShader. The [hardware probe](evidence/period-mounts/native.json) found no native WebGL 2 adapter, so frame time on a physical GPU remains unverified.

## Reproduce

Use a complete checkout with project dependencies, Chromium and Blender 4.3.2 on PATH. The rebuild regenerates the local fleet assets. Run the hardware probe separately on a machine with native WebGL 2.

```sh
mkdir -p results
sh tools/eras/rebuild.sh
export FLEET_MODELS="$PWD/tools/atlantic12/models"
npm test
npm run build
npm run offline
node tools/deck-contact.mjs > results/contact.csv
node tools/check-naval.mjs "$FLEET_MODELS" > results/metrics.json
node tools/fleet-scorecard.mjs results/metrics.json > results/cost.csv
node tools/fleet-mounts.mjs results/rigs
node tools/fleet-viewer/thumbs.mjs
node tools/fleet-viewer/build.mjs
node tools/fleet-viewer/fittings.mjs results/gallery
node tools/fleet-viewer/check.mjs
blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/fleet-viewer/assemble.py
node tools/fleet-viewer/check-poses.mjs
blender -b --factory-startup -t 1 --python-exit-code 1 -P tools/fleet-viewer/check-overlaps.py -- "$FLEET_MODELS/props" merlin kite skua gannet tern osprey fulmar cormorant
TRACK_CHECK=1 OUT=results/small node tools/mount-patrol.mjs perry knox sovremenny kashin suffren stockholm type42 iroquois tromp
WIDE=1 TRACK_CHECK=1 CONDITION=1 OUT=results/wide node tools/mount-patrol.mjs perry knox
node tools/fleet-gpu.mjs perry knox
```
