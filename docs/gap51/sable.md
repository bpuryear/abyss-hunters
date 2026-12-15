# A closer look at Sable

[Original stern](../evidence/core130/old/stern.jpg) · [First revision](../evidence/core130/first/stern.jpg) · [Final stern](../evidence/core130/new/stern.jpg)

The [closer camera](framing.md) exposed a flat circular end and square fins. This pass changes the detailed player model in the 1987 setting. Sable now has a swept outline, beveled fin tips, a recessed tail fairing and a more finely sampled hull. The fittings are original fictional artwork. They remain static and have no effect on the boat's movement.

## What gets better on screen?

Three independent AI readers saw lettered pairs at 1280 × 720, with order reversed for one reader. All read the Cold Waters manual image notes. The reference image on page 6 shows a cropped silhouette. It supports a composition comparison only.

| View | First revision against 0.129 | Final capture |
|---|---|---|
| [Opening](../evidence/core130/old/opening.jpg) | Three slight preferences for the revision. The tail separates better at play size. | [HUD on](../evidence/core130/new/opening.jpg) |
| [Bow](../evidence/core130/old/bow.jpg) | Three ties. The smoother surface was hard to see in shadow. | [Forward view](../evidence/core130/new/bow.jpg) |
| [Beam](../evidence/core130/old/beam.jpg) | Three preferences for the new tapered outline. | [Broadside](../evidence/core130/new/beam.jpg) |
| Stern | Three preferences for the revision. All three criticized the yellow-green rim. | [Cooler trim](../evidence/core130/new/stern.jpg) |

The votes apply to the first revision. The final pass darkened the rim, made the interior supports more visible and restored the original vertical bounds. The lower bow still loses detail in shadow. The [underway view](../evidence/core130/new/sail4.jpg) still provides few clues about the scale of the boat.

## What the mesh measurements mean

We compared the generated skin with its own intended mathematical curves. The numbers measure how closely straight edges follow those curves. They cannot establish resemblance to a particular real vessel.

| Measure | [Previous](../evidence/core130/profile/old.json) | [Final](../evidence/core130/profile/new.json) |
|---|---:|---:|
| Peak sampled bow deviation | 125.59 mm | 26.06 mm |
| Peak sampled aft deviation | 140.01 mm | 41.81 mm |
| Midsection radial error | 24.08 mm | 10.71 mm |
| Triangles | 2,186 | 4,002 |
| Meshes | 1 | 1 |

The local triangle allowance for this model rose from 2,200 to 4,096. Length remains 85 m, hull diameter 10 m and width across fins 13.5 m. The final bounds match in all axes. The 36 standard fleet models compared byte for byte on position, normal and color attributes with 0.129.

## Reproduce

Run `node tools/profile130.mjs` to sample the current mesh. The baseline option requires Git history. Build the offline game and run `node tools/angle130.mjs` for the [final capture log](../evidence/core130/new/live.json). BASELINE=1 selects the previous offline artifact for [the comparison](../evidence/core130/old/live.json). Run `node tools/slider130.mjs` to build and test the eight-view slider.

## What remains visible

A fourth AI reader reviewed the final stern, bow, opening and running frames. The cooler trim draws less attention. The rim and fins still show angular edges at close range. Contact shadows where the fins meet the hull are weak and the deck shows faint stair steps. None of these stills establishes visual parity with a reference game. Test contact shading on the same mesh and a moving shot before spending more triangles.

## Performance cost remains uncertain

Four High exterior checks at 1440 × 900 ran for 12 seconds each on Linux Chromium with SwiftShader, without warmup. In run order the mean animation callback rates were [3.32 on 0.130](../evidence/core130/perf.json), [2.71 on 0.129](../evidence/core130/pair0.json), [2.48 on 0.130](../evidence/core130/pair1.json) and [2.47 on 0.129](../evidence/core130/pair2.json). The samples are short, slow and variable. They establish neither a speed benefit nor a reliable cost. An M2 hardware run remains outstanding.

Use `node tools/score130.mjs` to verify the capture hashes and matching settings against the [comparison log](../evidence/core130/score.json). For another sample run `node tools/desktop-perf.mjs --smoke --view=external --seconds=12` with the corresponding offline build.
