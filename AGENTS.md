# Working agreements

## 3D asset ownership

The dedicated art asset thread owns all 3D asset creation and edits, including procedural models embedded in game code, materials, textures and animation assets. Leave asset changes and their pull requests to that thread. Gameplay agents should record visual issues, reference views and integration needs here and focus their changes on simulation, controls, UI and testing.

Art handoff · The 1944 Gato bridge shipped in #63. The 1943 T class still uses the shared tower on main. Check the two silhouettes at the same camera distance in beam and quarter views, including a turn and a low view beneath the bridge. Preserve the simulation footprint.

## Standing priority · Sandbox systems first

Build reusable systems and gameplay mechanics that work across the sandbox. Do not optimize individual encounters, script special cases for a particular scenario or tune seed outcomes. Use encounters only as reproducible tests of shared rules. Defer campaign development until the sandbox supports deep, varied play. Priorities include vessel models, physical seabed terrain, underwater atmosphere, listening gameplay, depth pressure, handling, damage and independent groups.

Every specialist should read docs/STUDIO_GOAL.md for the shared project goal. Read docs/PROJECT_STATE.md, docs/KNOWN_ISSUES.md and docs/GAME_DESIGN.md first. Keep the patrol executable. Use isolated topic branches for concurrent owners. Agree the state contract before touching shared files. Keep hidden world data out of presentation. Use fictional parameter sets.

For a change, record a weakness, candidate approaches and a measurable test. Run npm test, npm run build and affected browser flows from README.md. Compare with the previous capture at the same viewport and phase. Seek separate review, log criticisms and preserve losses. Update docs and commit focused changes. Keep private reference material out of public/ and dist/. Do not publish or merge without authorization. Do not infer Mac performance from Linux.

For every new or visually changed 3D model, obtain independent visual criticism before shipping. Give the reviewer the Cold Waters reference study in docs/COLD_VISUALS.md and the closest available game imagery, plus fresh in-game captures at intended desktop size. Include a second angle or motion sample where possible. Record per-model evidence, scale, silhouette, materials, lighting, visible defects, revisions and remaining gaps. Mark missing views and unreviewed assets explicitly. Preserve original artwork. Distinguish internal comparisons from verified external evaluations.
