# Deck register

Art handoff for [#215](https://github.com/bpuryear/abyss-hunters/issues/215) and [#397](https://github.com/bpuryear/abyss-hunters/issues/397) after [#450](https://github.com/bpuryear/abyss-hunters/pull/450). This expands [Fleet Lab](FLEET_LAB.md) outside the game bundle. Build owns live equipment state and merge.

![The two forward Mk 26 rails on Kidd](evidence/deck-register/Kidd.webp)

Open DeckRegister.html and choose a photograph to enter the corresponding ship and position in Fleet.html. Keep both files together. The equipment filter shows the number of positions across the entire register. The ship count includes active year, role and text filters. For example, choose **Mk 26** to find six positions across three ships. Each ship opens at its first match. The deck selector still gives access to the rest of the ship.

```sh
node tools/wave2/fleet-lab.mjs Fleet.html
node tools/wave2/fleet-lab-check.mjs Fleet.html fleet-review --plates
node tools/wave2/fleet-register.mjs fleet-review/plates DeckRegister.html
node --test fleet-stations.test.js fleet-timer.test.js
```

## How to read the labels

Three independent reviews traced previously anonymous groups to the Blender sources under tools/wave2 and compared their gallery views. A recount of the original index gives 47 US and UK Cold War positions, 22 Soviet positions and 55 wartime positions. The first US and UK summary undercounted its own rows by two. These 124 identifications join 78 existing named positions, five scanners and two lifts. Location follows the model axes. Numbers are one-based in the ship's inspection order.

| Group | Source and visual cross-check | Limits |
| --- | --- | --- |
| US | [Kidd](KIDD.md), [CG-47](CG47.md), [nuclear](NUCLEAR_CRUISERS.md) and [guided cruisers](GUIDED_CRUISERS.md), [steam escorts](STEAM_ESCORTS.md). The two separate loaded rails on [Kidd, DN-SC-88-09212](https://upload.wikimedia.org/wikipedia/commons/a/aa/USS_Kidd_%28DDG-993%29.jpg) informed the higher camera. Compare kidd_mounts.py and cg47.py. | Early CG-47 fit and the Knox stern are interpretations of nearby dates. |
| UK | [Royal Navy studies](RN_ESCORTS.md), royal.py and ariadne.py identify the aft Sea Cat on Amazon and Ariadne. [Phone result](evidence/deck-register/Amazon.webp). | Bristol and Amazon light battery variants are estimates. |
| USSR | [Kirov](KIROV.md), orlan_mounts.py and the [1986 stern](https://commons.wikimedia.org/wiki/File:Battlecruiser_Kirov_aft_section_1986.jpg) show two stepped AK-100s. Compare grozny_mounts.py, [Kynda](KYNDA.md), [Kresta](KRESTA.md) and [Kiev](KIEV.md). | [Project 58](https://russianships.info/eng/warships/project_58.htm) lists different missiles over time. The closed cases support the SM-70 launcher designation alone. |
| 1943 | [Escorts](WARTIME_ESCORTS.md), [convoy](CONVOY_1943.md), [boats](ATLANTIC_BOATS.md), tribal43.py and narvik_guns.py. The third Tribal station is the 4-inch twin. Its neighbors are 4.7-inch twins. | The z36 key represents a Type 1936A study of Z25. Light batteries are reconstructed. |
| 1944 | [Carriers](PACIFIC_CARRIERS.md), [support](PACIFIC_SUPPORT.md), [boats](PACIFIC_BOATS.md), hornet.py, ao59.py, lst340.py and pacguns.py. Essex represents Hornet CV-12. | Pargo's yard photos show empty cradles. I-36 uses sister-ship evidence. The oiler inventory lacks a date and LST-340 uses class evidence. |

Labels describe the modeled fittings. They do not certify a particular day's configuration. The order test covers the label and base of each packed group. Review the plate index and check the source whenever an export changes the digest. Changed group counts fall back to numbered stations.

## Critique and checks

The default oblique view overlapped both Mk 26 rails and hid part of Amazon's launcher behind a pole. We tested nine directions on ten cases, then checked narrower choices on the problem views. Nineteen starting views changed. One reviewer saw [eight anonymous pairs](evidence/deck-register/blind.webp). The preferred sides from the top were right, left, right, left, left, right, tie and left. Seven favored the revision. Tribal's port 20 mm still disappeared against the tub in both versions. A [lower follow-up](evidence/deck-register/angles.webp) put the tube above the rim. This last choice has no second blind score. The still review covers the start of the clip. Rotation can still bring other fittings into view.

All 376 focused checks passed. The full suite passed 2,185 of 2,186 with the existing Moss clear East estimate failure at moss-hold.test.js:72. Build and offline packaging passed. The offline game matches #450 byte for byte. Linux Chromium used SwiftShader. No hardware GPU timing or Mac performance claim follows from the comparison.

Viewer `2fff53a1` rendered both detail ranges for all 63 vessels and reproduced [the prior geometry record](evidence/fleet-lab/geometry.json) exactly. The offline check exercised the equipment filter at desktop and phone size, captured all 209 positions and exported five software comparisons. A separate offline browser pass decoded all thumbnails, compared 209 fragment URLs with the plate index and followed one to [Tribal's port Oerlikon](evidence/deck-register/Tribal.webp). This used intercepted localhost URLs in Chromium. Local file policy can vary by browser.
