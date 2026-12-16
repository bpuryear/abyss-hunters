# Comparing deck fittings across 89 ships

[Integration #215](https://github.com/bpuryear/abyss-hunters/issues/215) · [Earlier glass and pose work](DECK_GLASS.md) · [Fleet of 130](FRENCH_SUBMARINES.md)

Open **Deck.html** to compare all searchlights and the 48 animated decorative mounts. Filter by ship name, nation, role or year. **Day** shows the surface finish at two seconds. **Dusk**, **Dim** and **Off** hold the animation clock at five seconds. For the moving version, open **Viewer.html**, search for Annapolis, select **Mount** and pause. Try **Turn**, **Auto** and **Power**. Select **Lamp** for the independent light pose.

![Suffren and Novara at full, dim and off at dusk. Annapolis and Peder Skram by day and at dusk with and without power.](evidence/deck130/final.webp)

## Camera review

Two AI reviewers examined the earlier lamp and mount contact sheets. A cable crossed Newport's beam, a mast hid part of St. Laurent's base, and several decks looked alike. I sampled two elevations and twelve rotations per candidate. The first pass changed 15 lamp and 10 mount views on 20 ships. St. Laurent uses the standard angle again. Hamburg looks over the rail. In Compare, both ships use the higher requested elevation. The viewer changes leave the original meshes, rigs, patrol camera, game controls and simulation untouched.

The following sheets pair captures from #272 with the first pass. Each row has the same pose time and lighting. The last column gives the new side, read from the top.

| Sheet | Rows | New |
|---|---|---|
| [Lamps 1](evidence/deck130/lamp-0.jpg) | Suffren, Newport, Whidbey Island, Kresta I, Kresta II | LRLLR |
| [Lamps 2](evidence/deck130/lamp-1.jpg) | Spruance, Brooke, Garcia, Nimitz, Hamburg | LRRLR |
| [Lamps 3](evidence/deck130/lamp-2.jpg) | Type 21, Sovremenny, Novara, Casablanca, Yamato | RLRLL |
| [Mounts 1](evidence/deck130/mount-0.jpg) | Peder Skram, St. Laurent, Annapolis, Hamburg, Spruance | LRLLR |
| [Mounts 2](evidence/deck130/mount-1.jpg) | Brooke, Garcia, Knox, Kresta I, Enterprise | LRRLR |

Two more AI reviewers saw only the shuffled pairs. In table order, their choices were `LRLLR LRRLL RLLLL LRLLR LLRRR` and `LRLLR LRRRL RLLLL RRLLL LLRLR`. They both picked the candidate in 18 comparisons and the original in three. I brought back Hamburg and Novara's original lamp views and Garcia's original mount view. Their backgrounds gave the subject more room.

The remaining four were split. On Nimitz the lamp glass reads better at the cost of some overlap. Peder Skram gains a clear base but still has a busy overhead structure. I kept the Spruance and Kresta I changes to distinguish close relatives. Some angles still share the same props, and the beam can appear to cross walls. The comparison covers one still per candidate. Player preference during motion remains open.

The final viewer has **13 revised lamp views and nine revised mount views on 19 ships**. [Per-view checks](evidence/deck130/checks.csv) cover 548 images. The 460 unchanged frames match #272. Each of the 88 revised frames matched the accepted candidate. All 137 fittings returned to their original dusk image after Dim and Off. The comparison uses WebP bytes in the same Chromium and SwiftShader environment. It measures repeatability, with no hardware timing claim.

[Desktop gallery](evidence/deck130/page.jpg) · [Compact search](evidence/deck130/narrow.jpg)

## Repeat the check

With the [fleet exports and thumbnails](FRENCH_SUBMARINES.md#reproduce) available, run the following from the project root.

```sh
node tools/fleet-viewer/build.mjs
node tools/fleet-viewer/check.mjs
node tools/fleet-viewer/power-cycle.mjs results/deck
node tools/fleet-viewer/check-deck.mjs results/deck
```

The power cycle writes 512 × 320 WebPs and a self-contained results/deck/Deck.html. Optionally pass a viewer file as the second argument to power-cycle.mjs to replay a different build of the same fleet. Each ship must match the register of fitted props. The test checks three distinct dusk images and exact WebP restoration after cycling power. A change in compressed bytes alone does not establish that players can see the difference.

The last command checks the decoded image dimensions, the complete set of images at each setting, search and reset. It also checks horizontal fit at 1,360, 360 and 320 pixels.
