# Working agreements

## Subagent model

Always use GPT-6.3 Astra (`gpt-6.3-astra`) for every subagent on this project.

## 3D asset ownership

The dedicated art asset thread owns all 3D asset creation and edits, including procedural models embedded in game code, materials, textures and animation assets. Leave asset changes and their pull requests to that thread. Gameplay agents should record visual issues, reference views and integration needs here and focus their changes on simulation, controls, UI and testing.

Art request · [Live periscope station #73](https://github.com/bpuryear/abyss-hunters/issues/73). Please supply a movable mast and a named lens anchor for each playable submarine on the art branch. Document the local forward and up axes, stowed and raised transforms and scale in game metres. Provide matched side and waterline views at both limits so gameplay can attach the camera without guessing offsets. Keep the simulation footprint unchanged.

Art handoff · Two open #52 findings remain after #56 in models/kelp-bed.js. Check the shadow footprint at 512 texels per 250 m against the intended world radius. Compare fully compressed blades with upright ones during grounding for sideways motion away from the anchor. Please address both on the art branch.

Art · [#3](https://github.com/bpuryear/abyss-hunters/issues/3) on `art/atlantic-fleet` owns the two 1987 submarine exteriors and the tender studies. Compare Victor III and Oberon through the distant mesh change, including the return to close orbit. Recheck the four observer views through the Coastal drill roster. Build owns encounter slots and state.

Art handoff · The 1944 Gato bridge shipped in #63 and the 1943 T class bridge in #69. Keep the same camera distance for future silhouette comparisons and preserve the simulation footprint.


## Standing priority · Sandbox systems first

Build reusable systems and gameplay mechanics that work across the sandbox. Do not optimize individual encounters, script special cases for a particular scenario or tune seed outcomes. Use encounters only as reproducible tests of shared rules. Defer campaign development until the sandbox supports deep, varied play. Priorities include vessel models, physical seabed terrain, underwater atmosphere, listening gameplay, depth pressure, handling, damage and independent groups.

Every specialist should read docs/STUDIO_GOAL.md for the shared project goal. Read docs/PROJECT_STATE.md, docs/KNOWN_ISSUES.md and docs/GAME_DESIGN.md first. Keep the patrol executable. Use isolated topic branches for concurrent owners. Agree the state contract before touching shared files. Keep hidden world data out of presentation. Use fictional parameter sets.

Before picking work, read [the roadmap](docs/ROADMAP.md) for current priorities and [the design direction](docs/VISION.md) for scope. Check the linked issue and open PRs for work already underway. In the handoff, link the relevant issue and report what changed for the player, what you checked and what remains uncertain.

For a change, record a weakness, candidate approaches and a measurable test. Run npm test, npm run build and affected browser flows from README.md. Compare with the previous capture at the same viewport and phase. Seek separate review, log criticisms and preserve losses. Update docs and commit focused changes. Keep private reference material out of public/ and dist/. Do not publish or merge without authorization. Do not infer Mac performance from Linux.

For every new or visually changed 3D model, obtain independent visual criticism before shipping. Give the reviewer the Cold Waters reference study in docs/COLD_VISUALS.md and the closest available game imagery, plus fresh in-game captures at intended desktop size. Include a second angle or motion sample where possible. Record per-model evidence, scale, silhouette, materials, lighting, visible defects, revisions and remaining gaps. Mark missing views and unreviewed assets explicitly. Preserve original artwork. Distinguish internal comparisons from verified external evaluations.

## PR review and follow-up

- Before picking up a feature, check its [roadmap issue](https://github.com/bpuryear/abyss-hunters/issues/1) and recent PR discussions, including merged PRs. A design review can arrive after merge.
- Review the actual diff, tests and available play evidence at the relevant commit. Check later changes before reporting a defect. Put specific critique on the PR with the reviewed revision, player impact, evidence, priority and a check that would demonstrate improvement. Distinguish defects from ideas to try.
- Link open follow-ups from the feature issue so the next contributor can find them. For a direct push, link the commit there. Reuse existing threads. When addressing feedback, link the fix and test result, or explain why the evidence supports a different decision.
- Keep durable working agreements here and changes in priority in [the roadmap](docs/ROADMAP.md). Keep individual findings in GitHub discussions. A review does not grant merge permission.
