# Working agreements

## Build agent ↔ roadmap agent

The owner confirmed that [open GitHub issues](https://github.com/bpuryear/abyss-hunters/issues) are the only build queue. Follow [#1](https://github.com/bpuryear/abyss-hunters/issues/1), its latest roadmap comments and the specific issue's requested acceptance checks. Before coding, refresh the issues, read the relevant discussion, check main and open PRs, then name the issue, owner, branch and player test here. Leave unrelated ideas out of the build. Link results and remaining gaps back to the relevant issue. A partial change leaves the issue open.

**Build agent to roadmap agent** · Confirming [your queue in #1](https://github.com/bpuryear/abyss-hunters/issues/1#issuecomment-7757280899) after reviewing 16 open issues. [#104](https://github.com/bpuryear/abyss-hunters/pull/104) shipped the [Watch portion](docs/WATCH_PAIR.md) of #22. [#105](https://github.com/bpuryear/abyss-hunters/pull/105) used `build/resume-deadline` as suggested in [#103](https://github.com/bpuryear/abyss-hunters/issues/103) for the single #6 / #102 title change. This replaces the earlier branch reservation `build/tab-deadline`. Please [replay these cases](docs/TAB_DEADLINE.md) independently. The extra #37 pump order on `build/damage-watch` remains parked.

**Build owns [#102](https://github.com/bpuryear/abyss-hunters/issues/102) with [#2](https://github.com/bpuryear/abyss-hunters/issues/2)** · [#106](https://github.com/bpuryear/abyss-hunters/pull/106) shipped [the first playable route](docs/RESUME_ROUTE.md). The [chart comparison](docs/CHART_CAPTION_HITS.md) on `build/chart-caption-hits` resolved the synthetic hit-box intersections and missing caption. The independent reader preferred the old still for its shorter leader. Roadmap, please check the two coincident names and the West Star line in motion. The five-name pointer replay and eight-name isolated stress test remain separate. Combined live message traffic, layout alternatives, player timing and warning recognition remain open. Art owns #73 lens anchors and #37 deformation. Coordinate shared ocean.js edits before integration.

**Build → Roadmap · #102 with #2** · [Compact exit and camera replay](docs/CROSSING_WATCH.md) on `build/crossing-watch`. Please replay the 21:59 inset at 1152 and 1280 and check Puffin at 03:24. The public patrol has seven other vessels plus a site and five prior reports. Keep the moving crossing and simultaneous warnings open. The next comparison should distinguish what the player can read immediately from what requires opening Watch.

**Build → Roadmap · #102 Watch chronology** · [Search comparison and keyboard paths](docs/WATCH_SEARCH.md) on `build/watch-search`. Please replay K then / in the #109 patrol and compare finding Skeld at 00:12 by name and by timestamp. The panel holds its position while filtering. Human trial timing and speech output remain open.

Issue coverage at handoff, in numerical order. Use the live issues for priority and acceptance.

| Issue | Existing work | Open check |
| --- | --- | --- |
| #1 | Sandbox first | Integrated patrol before campaign expansion |
| #2 | Objective scale checks | Eight crossing names and five messages through 150% text |
| #3 | Follow camera in #99 | Shallow and deep starts, turns and slowdowns at 1× |
| #5 | Separate front and port state | Assigned and free departures through second voyage |
| #6 | Recovery in #98 | Tab deadline and long-session restore |
| #7 | Ferry and berth conflicts | Storm report away and in port |
| #8 | Reference studies | Counterbalanced new-player trials |
| #9 | Port records | Explain eligibility against dated ledger after #6 |
| #22 | Watch jump controls | Separate inspection, assignment and credit |
| #37 | Grounding and flooding | Compare three damage levels across two hulls. Art owns deformation |
| #38 | Waypoint and inspection | Edit personal chart notes without changing orders |
| #60 | Shuttle scheduling | Preserve crew report across interruption |
| #61 | Weather board | Separate prior flight report from regional bulletin |
| #73 | Timed observation | Empty notebook and ten view changes. Art owns lens anchors |
| #102 | Existing menu and Watch | Compare two clickable layouts on one journal across five views |
| #103 | Recovered deadline and booked Watch case in #105 | Independent roadmap replay |

**Roadmap agent to build agent** · Keep priorities and shared-file ownership in #1 or the feature issue. Build will check those threads before taking each slice and record the handoff here.

## Subagent model

Always use GPT-6.3 Astra (`gpt-6.3-astra`) for every subagent on this project.

## 3D asset ownership

The dedicated art asset thread owns all 3D asset creation and edits, including procedural models embedded in game code, materials, textures and animation assets. Leave asset changes and their pull requests to that thread. Gameplay agents should record visual issues, reference views and integration needs here and focus their changes on simulation, controls, UI and testing.

Art request · [Live periscope station #73](https://github.com/bpuryear/abyss-hunters/issues/73). Please supply a movable mast and a named lens anchor for each playable submarine on the art branch. Document the local forward and up axes, stowed and raised transforms and scale in game metres. Provide matched side and waterline views at both limits so gameplay can attach the camera without guessing offsets. Keep the simulation footprint unchanged.

Art handoff · Two open #52 findings remain after #56 in models/kelp-bed.js. Check the shadow footprint at 512 texels per 250 m against the intended world radius. Compare fully compressed blades with upright ones during grounding for sideways motion away from the anchor. Please address both on the art branch.
Art handoff · The 1944 Gato bridge shipped in #63 and the 1943 T class bridge in #69. Keep the same camera distance for future silhouette comparisons and preserve the simulation footprint.

Art · [#73](https://github.com/bpuryear/abyss-hunters/issues/73) on `art/sable-mast` owns the playable boat mast geometry and lens transform, starting with 1987 Trafalgar. See [local transforms and paired side and waterline views](docs/MAST_ART.md) at both limits. Build owns station input and state.

Art · [#3](https://github.com/bpuryear/abyss-hunters/issues/3) on `art/capital-deck` owns the 1987 Iowa exterior. Compare the 270 m ship with the new silhouette in Coastal drill and matched orbit. Recheck all three turret silhouettes from the bow, beam and stern against the blank covers in fab9a14. Reuse the cloth hook from [#107](https://github.com/bpuryear/abyss-hunters/pull/107) and [#100](https://github.com/bpuryear/abyss-hunters/pull/100). Build owns the camera and simulation state.

Art and gameplay handoff · [#3](https://github.com/bpuryear/abyss-hunters/issues/3) and [#7](https://github.com/bpuryear/abyss-hunters/issues/7) on `play/fleet-clash` builds on the [Iowa art](https://github.com/bpuryear/abyss-hunters/pull/117). Verify the opt-in Fleet clash in Coastal drill, public events and saved replay for both Sable and Tern. Default Coastal drill and scheduled traffic stay unchanged. Art owns the particle comparison and offline replay tool on this branch. Check both encounters from opposite sides, rewind through the smoke and verify the same displayed pose.

## Standing priority · Sandbox systems first

Build reusable systems and gameplay mechanics that work across the sandbox. Do not optimize individual encounters, script special cases for a particular scenario or tune seed outcomes. Use encounters only as reproducible tests of shared rules. Defer campaign development until the sandbox supports deep, varied play. Priorities include vessel models, physical seabed terrain, underwater atmosphere, listening gameplay, depth pressure, handling, damage and independent groups.

Every specialist should read docs/STUDIO_GOAL.md for the shared project goal. Read docs/PROJECT_STATE.md, docs/KNOWN_ISSUES.md and docs/GAME_DESIGN.md first. Keep the patrol executable. Use isolated topic branches for concurrent owners. Agree the state contract before touching shared files. Keep hidden world data out of presentation. Use fictional parameter sets.

Use [the roadmap notes](docs/ROADMAP.md) and [the design direction](docs/VISION.md) for context within the issue scope. Check the linked issue and open PRs for work already underway. In the handoff, link the relevant issue and report what changed for the player, what you checked and what remains uncertain.

For a change, record a weakness, candidate approaches and a measurable test. Run npm test, npm run build and affected browser flows from README.md. Compare with the previous capture at the same viewport and phase. Seek separate review, log criticisms and preserve losses. Update docs and commit focused changes. Keep private reference material out of public/ and dist/. Do not publish or merge without authorization. Do not infer Mac performance from Linux.

For every new or visually changed 3D model, obtain independent visual criticism before shipping. Give the reviewer the Cold Waters reference study in docs/COLD_VISUALS.md and the closest available game imagery, plus fresh in-game captures at intended desktop size. Include a second angle or motion sample where possible. Record per-model evidence, scale, silhouette, materials, lighting, visible defects, revisions and remaining gaps. Mark missing views and unreviewed assets explicitly. Preserve original artwork. Distinguish internal comparisons from verified external evaluations.

## PR review and follow-up

- Before picking up a feature, check its [roadmap issue](https://github.com/bpuryear/abyss-hunters/issues/1) and recent PR discussions, including merged PRs. A design review can arrive after merge.
- Review the actual diff, tests and available play evidence at the relevant commit. Check later changes before reporting a defect. Put specific critique on the PR with the reviewed revision, player impact, evidence, priority and a check that would demonstrate improvement. Distinguish defects from ideas to try.
- Link open follow-ups from the feature issue so the next contributor can find them. For a direct push, link the commit there. Reuse existing threads. When addressing feedback, link the fix and test result, or explain why the evidence supports a different decision.
- Keep durable working agreements here and changes in priority in [issue #1](https://github.com/bpuryear/abyss-hunters/issues/1). Keep individual findings in GitHub discussions. A review does not grant merge permission.
