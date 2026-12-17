# What did this patrol change?

[Owner direction #352](https://github.com/bpuryear/abyss-hunters/issues/352) moves new commands from civilian errands to wartime patrols. A pickup radius was enough to establish a transfer. Range alone cannot establish who a contact is or what happened to it. Keep earlier journals faithful to their recorded assignments.

These observations come from manuals, developer notes and official screenshots. The proposed checks below still need play evidence.

## Orders and consequences

The [Cold Waters premise](https://store.steampowered.com/app/541210/Cold_Waters/) puts Iceland at risk while the escort picture remains uncertain. A [dated dispatch](https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/541210/ss_e091b84dba03a690474eed19a5637d00bc2352ce.600x338.jpg?t=1731022734) separates situation and objective. A [news report](https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/541210/ss_e54bbc1ec52abbd283b8b6e2b6f9132e6044f5ed.600x338.jpg?t=1731022734) shows the wider front.

The [Operations Manual v1.07](https://store.steampowered.com/manual/541210) explains blocked exits and reports contacts, damage and remaining weapons on p. 6. Priority targets affect the war and port work consumes time on pp. 46–47. Tracks age, lost territory can cost future coverage and orders remain available at sea on pp. 49–50. Revealing undetected vessels in a report could spoil an ongoing patrol in Abyss.

## What earns credit?

[Silent Hunter III](https://store.steampowered.com/manual/15210) links objectives and enemy losses to renown and charges time for repairs on printed p. 7. Players review patrols and awards on p. 10. The recognition guide warns about friendly and neutral traffic on p. 17. The log records date, class and tonnage on p. 27. These pages establish no fixed conversion from tonnage to renown.

UBOAT describes [misleading flags and diplomatic consequences](https://steamcommunity.com/games/494840/announcements/detail/3003312530683479554) in B129 diary 5. [Preview 5](https://steamcommunity.com/games/494840/announcements/detail/3040472934166217402) fixed a tooltip that disclosed nationality. [2022.1 patch 9](https://steamcommunity.com/games/494840/announcements/detail/3380541000926925828) distinguishes patrol area and campaign totals. [Patch 14](https://steamcommunity.com/games/494840/announcements/detail/3458229997598645838) documents reputation for helping an ally. [2025.1](https://steamcommunity.com/games/494840/announcements/detail/517448731263502628) includes warships in GRT achievements. Combining merchant gross register tonnage and warship displacement obscures the units. Keep separate totals in Abyss.

## Darkness and legibility

[Sea Power](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1286220/ss_43806259937f2820e2266d74c49fb54e197fafb5.600x338.jpg?t=1797431434) sets a charcoal silhouette against an ash-grey horizon. Cold Waters keeps [narrow highlights on wave crests](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/541210/ss_4a77d000676aaed590d811f923f6686bcfbd953c.600x338.jpg?t=1731022734), confines [orange to fire and reflections](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/541210/ss_7d8fda69ded208f7f26cbfbfbe621286b15c4603.600x338.jpg?t=1731022734) and separates the [submerged hull and wake](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/541210/ss_46c95327b1b01be82fc93994546a817faf43e4c4.600x338.jpg?t=1731022734) with diffuse light overhead. Uniform darkening risks losing both the wake and instrument text.

## Proposed player checks

- [#352 · First minute](https://github.com/bpuryear/abyss-hunters/issues/352) Give a fresh player 60 seconds to identify the stakes, choose an assigned or independent patrol and issue a helm order. Repeat for hostile shipping and submarine orders. Record wrong turns and any civilian errand offered.
- [#352 · Evidence](https://github.com/bpuryear/abyss-hunters/issues/352) Try a dated sighting, provisional claim and later review. Inspect chart, tooltips and log for premature identity disclosure. Reload before confirmation and repeat the report. Require zero credit for proximity, uncertainty or neutral losses and exactly one entry per confirmed hostile loss. Preserve corrections.
- [#223 · Next departure](https://github.com/bpuryear/abyss-hunters/issues/223) Compare a confirmed loss with a return without a kill from the same save. Ask what escaped, what repairs cost, what happened independently and why the next orders changed. Verify each answer against the journal after reload.
- [#8 · Blind comparison](https://github.com/bpuryear/abyss-hunters/issues/8) Vary the order of earlier and revised captures at laptop and desktop sizes. Match seed, camera and time. Ask readers to locate the order in operations, trace the hull and wake at sea and read the confirmed tally on return. Record errors and tone judgments separately.

## The decision before launch

A second research pass for [#22](https://github.com/bpuryear/abyss-hunters/issues/22) looked at the interval between seeing a contact and accepting the consequences of firing.

- [Cold Waters, pp. 21, 23–24](https://store.steampowered.com/manual/541210) shows changes in map detail as information improves or decays. A premature identification can cost time. The [Sea Power early access manual, 18 November 2024, pp. 13, 23](https://store.steampowered.com/manual/1286220) pairs shape with color and narrows possible identities as information arrives. In Abyss, test whether a player can tell an old report from a current one. Our first build still draws contacts from a fictional deck and labels them immediately. The separate questions of position and identity remain open.
- [Silent Hunter III, pp. 16–19](https://store.steampowered.com/manual/15210) separates selecting a tube, reading its status, firing and following the weapon on a timer. [UBOAT 2024.1 Preview 16](https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/?appid=494840&count=1&enddate=1719158436) puts common problems and corrective hints at the launch lever. Keep the selected contact, preparation time, reserve and reason for withholding fire together. Test changing the selected contact during preparation, letting a report expire, standing down and resuming mid-order. None should trigger a launch.
- [Cold Waters, pp. 7–8, 16, 19, 51](https://store.steampowered.com/manual/541210) documents optional event cameras, independent sound controls and a cavitation warning conveyed through voice, log and icon. In Abyss, compare preparation, ready, launch, impact and incoming damage with sound on and off. Ask which boat was hit and whether the captain retained control. Treat first-person listening tests separately from checking that the code emitted a cue.

The proposed design uses fictional times and effects. Each patrol replenishes ordinary rounds. A single heavy upgrade must last through the operation. Spending it early can prevent a counterstrike and leaves only ordinary shots for the next patrol. Ask a second player to replay with the opposite choice and explain the cost. No genre win follows from these source reviews.

## First wartime build

[Orders](evidence/war-patrol/1440-brief.jpg) → [reported contact](evidence/war-patrol/1440-contacts.jpg) → [crew preparation](evidence/war-patrol/1440-prep.jpg) → [launch](evidence/war-patrol/1440-launch.jpg) → [restored outcome](evidence/war-patrol/1440-resumed.jpg).

New Royal Navy commands begin on 18 June 1984. Hunt Petrel, intercept Kelda or choose free patrol. Reports expire in three simulated minutes. The selected ship can change while the crew works. An order stays with its original contact, and expiry cancels preparation even if the same vessel is reported again on that tick. Choosing a single round takes four simulated seconds. The heavy option needs 24 seconds and consumes the operation's sole upgrade upon launch. Either can be stood down without spending a round. A surviving opponent can retaliate after 90 seconds. An early return remains available. Legacy journals retain their civilian assignments.

The [port check](evidence/war-patrol/1920-port.jpg) used a deterministic input journal through the penultimate tick, then entered Faslane in Chromium after 13m 16s. The report awarded Petrel's fictional 3,200 tonnes, survived reload and led to a second departure against Kelda with Petrel absent and the heavy upgrade spent. Two ordinary hits on Kelda add 8,400 tonnes. A damaged contact alone earns zero. These are authored naval displacement values. No historical vessel specifications are implied.

Reproduce from the project root with Node 24, Chromium and the project dependencies installed.

```sh
npm run build && npm run offline
npm test -- --test-concurrency=5
OUT=results/war-patrol node tools/war-patrol.mjs
OUT=results/war-patrol node tools/war-return.mjs
```

The [browser record](evidence/war-patrol/report.json) lists the offline file hash, viewport, text and save hashes. Compare the two runs and use the same input journal for regressions. The return check covers the port transition separately.

**Open risks** · Combat effects are deterministic. A surviving enemy responds to the first shot on a fixed schedule. Contact reports use a deck, and there is no independent verification delay for claims. Each day starts with a serviced boat. Damage and full refit costs still need campaign continuity. The operation ends after two patrols, command loss or elimination of both threats. The first palette pass covers the title, commission, orders and port screens. Underwater lighting, human listening, sustained hardware performance and blind comparisons remain open.

**Regression result** · All 1,749 automated tests passed. Chromium at 1440 × 900 with 120% UI and 1920 × 1080 with 100% UI recorded the same journal. At 00:12 the player cancelled heavy preparation and retained all six rounds. Single launches at 00:16 and 00:56 produced damage at 00:52 and a confirmed sinking at 01:32. The paused Orders view and stored journal survived reload at each size. The initial browser attempt exposed a mismatch between the encounter seed and campaign seed in the save validator. The corrected validator compares the campaign seed, with both days covered by regression tests.

**Independent first use** · An Astra player at 1920 × 1080 used four sonar reports, selected Petrel, launched the heavy round at 01:12 and sank her at 01:48. The player called the hunt procedural. “6 aboard” sounded like the enemy's crew count. The Bergen berth notice interrupted preparation. “Observing AI” broke the tone and “Objective complete” obscured the need to return. The revised build identifies Sable's torpedo count, keeps routine convoy updates in the log during preparation and flight, and names the return exit on a visible sinking. A separate browser replay used Next Event during heavy preparation and reached launch readiness at 01:12 without stopping for the berth notice. The final rerun covered 54 focused tests and the browser checks. The camera wording still needs a fresh independent read.
