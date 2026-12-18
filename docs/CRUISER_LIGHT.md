# Painted steel in low sun

In **Custom → Coastal drill**, choose Virginia, California or Long Beach for Transit. Set Advanced encounter 4, launch and follow Transit in Contacts. At **00:03**, pause, press P and compare the beam with Deck detail. Roll around to the lit side. The shaded towers should stay gray against the cool water and the sunlit rail edges should stay warm.

![Virginia underway and on deck, previous above revised](evidence/cruiser-light/virginia.webp)

## What changed

The hull reflected so much blue-green skylight that it blended with the sea. A lighting correction now acts on the cool excess on upright, neutral painted surfaces. A warm key light produces little or no correction. The original material still controls the weathering. This distinction matters for gun housings, number paint and missile bands. Long Beach now keeps its articulated enamel separate from hull-space streaks as the mounts turn.

A second problem was scale. Meter-wide platform shade disappeared as soon as fine plate seams faded. Deck receivers now fade between 0.38 and 1.65 m per pixel. The original height and occlusion map supplies both signals in one lookup. Meshes, pivots, textures and animation channels are unchanged. The shader does more arithmetic and can read the map farther out. Driver cost remains unmeasured.

## Review at play distance

Each linked sheet shows the previous build above the revision. Each view uses the original 1,440-pixel width. The frame counts below measure pixels changed by at least two levels in any RGB channel in rows 160 through 751. They measure the extent of the change, not its quality.

| Ship | Hull triangles, near / Economy | Underway | Deck | Independent assessment |
|---|---:|---:|---:|---|
| [Virginia CGN-38](evidence/cruiser-light/virginia.webp) | 52,962 / 32,138 | 49,209 | 155,656 | The rounded shields, twin arms, fine rails and bands still separate. The deck edge remains a little flat. |
| [California CGN-36](evidence/cruiser-light/california.webp) | 51,998 / 34,284 | 46,267 | 546,643 | Bow number and vertical wear survive the change. The Phalanx barrels and pedestal stand apart. Both radomes still read mint green. The reviewer saw a compressed baseline. Counts use the lossless rerun. |
| [Long Beach CGN-9](evidence/cruiser-light/longbeach.webp) | 70,272 / 38,206 | 49,544 | 229,234 | The ladder, bolts and pivots clarify the scale of the launcher. Its broad panels look freshly painted. The [aft station correction](ASSET_ROADMAP.md#us-nuclear-cruisers) is still pending. |

Two blind internal reviewers saw three shuffled Virginia variants at matched angles. Both preferred the gray to the original turquoise. Neither could separate the extra 52 cm wall probe from the simpler version reliably. It darkened 8,876 broadside pixels and introduced an edge sampling risk, so we dropped it. The first revision still left cyan fittings. Sharing the light correction with neutral enamel and pale markings changed a further 32,150 pixels in Deck detail. A separate reviewer then checked each ship.

Virginia's shaded beam changed 79,362 pixels and its sunward beam 4,320. Extending platform shade alone affected only 151 pixels underway and 5,999 from the quarter. Stronger directional separation is still a priority. See the [Cold Waters study](COLD_VISUALS.md) and [Virginia comparison](VIRGINIA_GALLERY.md). In the [Sea Power reference](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1286220/ss_46e5d526c24acee6682f9ceadb9038ad14605ca3.1920x1080.jpg), stronger shadows separate the upperworks better. Its launcher pose and fit differ. These are internal comparisons against published imagery.

[Damage preview](evidence/cruiser-light/soot.webp) runs Virginia, California, Long Beach from top to bottom. The patrol harness renders the same scene and camera at loss levels 0, 1, 2 and 0 through the material hook. All three ships produced three distinct PNGs and restored the clean frame byte for byte. Heavy soot still obscures fittings and repeats across the hull. The test covers appearance only. No engagement, repair order or campaign damage was simulated.

## Repeat the comparison

Build the offline game with `npm run offline` in separate checkouts of `bb2705e1` and this change. Use the revised patrol tool for both builds. Set OLD and NEW to the absolute paths of the two Abyss.html files.

```sh
for model in virginia california longbeach
do
  CRUISER_LIGHT=1 MODEL="$model" node tools/wave2/cg47-patrol.mjs "$OLD" "prior/$model"
  CRUISER_LIGHT=1 MODEL="$model" node tools/wave2/cg47-patrol.mjs "$NEW" "current/$model"
done
node tools/wave2/cruiser-light.mjs prior/virginia current/virginia Compare.html \
  prior/california current/california prior/longbeach current/longbeach
```

Open Compare.html offline, drag the divider or use the arrow keys on the slider. For seven views of any one ship, pass only its pair of directories and the output path. The viewer accepts the original PNGs or same-name lossless WebP crops. The evidence sheets use display compression. [Checks and hashes](evidence/cruiser-light/checks.txt) use the original captures or lossless crops.

The patrol uses a fixed warm surface key. Neither independent midday light nor a native GPU was available here. Chromium used software WebGL. The disposable fleet preview on main takes the northern submarine version of skySheen. Copy the ABYSS_STEEL and ABYSS_ESCORT_PAINT blocks into that function immediately before ABYSS_NORTHERN. Preserve the northern shoulder mask. The updated deck-cover test catches a missing steel block.

[Virginia’s port battery on the combined fleet](evidence/cruiser-light/underway.webp) stayed in view during seven underway samples, with the moving barrels and shadow visible. The temporary assembly passed 488 checks. The art branch passed 504 focused checks. The full suite passed 2,282 of 2,283, with the existing Moss East forecast mismatch also [recorded on the parent](evidence/virginia-gallery/checks.txt).
