# Patrol storage

One manual slot per browser origin. The existing raw JSON key `abyss.1` remains readable. Loading fills absent rescue fields with null for the diversion and zero for the count. An old patrol already returning receives the optional diversion on the next tick. A saved diversion retains progress.

A single-slot overwrite used to leave no fallback. On a distinct save the last valid primary goes to `abyss.1.backup` before writing the new primary. An invalid primary never overwrites a good backup. Resume reads the backup only if the primary is unreadable or fails validation. Recovery keeps storage untouched until the next explicit save. With only one successful save there is no previous checkpoint.

The loader checks the scenario shape, numeric bounds, text, and a 65,536 character limit. Keep rendering text as plain text. This validates structure and does not detect every plausible edit or distinguish valid tampering. The two writes are individually atomic. Concurrent tabs can race. If storage is denied or full, saving returns false. Clearing site data removes both copies. File URLs and private browsing may have temporary or unavailable storage.

Run `node --test save.test.js` for legacy continuation, diversion progress, repeated save, backup recovery, invalid data, denied storage and quota failure. For browser regression, save twice at different clock times, replace the primary with malformed JSON, resume and compare the clock to the first save.

## Linked operation

Both missions share the manual slot and its fallback. Glass Tide saves from 0.3 lack an operation object and keep their original 45-minute deadline. A second-patrol save includes the previous patrol summary, refit choice, two gate positions and closing times, work timer and ferry position in its route. Resume reads those values from the snapshot even if a later patrol has changed the dock record. An earlier build cannot resume the new mission.

The separate `abyss.dock.1` record holds a winning Glass Tide snapshot for departure. The dock decoder rejects unfinished patrols, losses, second missions and out-of-range carryover. A malformed dock record cannot replace or invalidate a manual save. There is no second copy of the dock record.

For regression, finish Glass Tide, choose each refit and save during the passage. Check resumed gate timing, ferry progress and resources. Save tests exercise both refits and recovery across mission boundaries. Schema validation targets malformed state and cannot prove that a plausible record came from a real playthrough.

## North Line

The campaign checkpoint in abyss.line.1 records the strategic board, deployment number, damage model, seed and remaining stores. It advances on a completed patrol or refit. A manual patrol snapshot in abyss.1 additionally preserves pending events, random state, repair work, both compartment models and the public rival. A stale checkpoint displays a warning before resuming. The internal watch prototype is incompatible with the continuous battle schema. Civil saves from 0.3 retain the previous path. Version 0.5 keeps the last distinct valid strategic checkpoint at abyss.line.1.backup. Reopening a board leaves the backup intact. Recovery shows a notice when the board opens. If storage denies a write, progress remains temporary. The manual slot preserves the current route, continuous hold timer and steering mode. A 0.4 patrol lacking the route fields retains its original circle rule until the next deployment. Run node tools/front-continuity.js to compare serialized and uninterrupted simulations.

The 0.6 snapshot includes a seeded crew profile, current leg, hold timer and completion times for both crews. Validation compares the profile to the initial seed and checks elapsed times against completed stops. Patrols already in progress from 0.5 retain the orbit model through their debrief. The next deployment uses the new race. The 0.4 circle regression remains in battle.test.js.

Breakwater writes a campaign record to abyss.breakwater.1 and period campaigns add a dot and region index 0–3. Each stores fleet outcomes, journal, boat and supplies. Active patrol saves still share the manual slot. The campaign record advances when the player refits or finishes a patrol. Earlier patrols prompt before resuming if their board differs. Region records have no backup. Version 4 checks the return point, roster, committed event and partial withdrawal. Regionless original missions retain their own rules.

Version 5 historical saves include one transit entry, route selection and crossing time. Loading recomputes the timetable, location and both passages from the original campaign and patrol seed. Version 4 historical patrols keep their original single exit through completion. The next historical deployment adds traffic. The regionless scenario still uses version 4.

Version 6 historical deployments validate their stored weather class, return circles and traffic against the starting board. Version 5 restores the earlier weather formula and unshifted circles, including a mid-patrol diversion. Version 4 keeps one exit. Newly deployed patrols use the latest rules. Cosmetic wave motion and rain do not add simulation state.

## Single battle 0.35

The first journal row may be [0, "plan", code]. The low bit selects Outer reach. The remaining bits select Standard, Extra hands or Extra stores, in that order. Only integer codes 0–5 are accepted. Apply the plan before reconstructing frame zero. Older journals without a plan retain original timing. Outside 1987 they are labeled Classic timing. The default 1987 run needs no marker. Later orders never rewrite the initial departure. Older builds cannot replay a marked journal.

## Single battle 0.36

A waypoint journal entry contains the tick, "waypoint", and a pair of integer chart coordinates bounded to ±20000. A null payload orders a direct return. Replaying the journal reconstructs the current turn, including whether the boat has started closing on the mark. Hover previews and cancelled edits are local UI state. Earlier builds cannot load a journal containing these orders.

0.38 identifies new Single battles with the offshore journal entry. It retains the departure code and replays accepted card and beat inputs at their simulation seconds. Old departure codes retain the earlier spacing and rules. Replaying the original scene restores its time tier even when the contact moves.

Open ocean uses the ocean opening journal marker. Coastal drill retains offshore. Campaign and older Single saves retain their prior markers. Ship movement, scheduled delays and crew work are reconstructed from the seed and journal. Camera focus and temporary chart zoom remain local to the view. Continue opens the paused chart. Development snapshots between unreleased builds can replay differently if their layout changed.

## Open ocean 0.42

New Open ocean saves use v2 with the `ocean` marker and seed-dependent passage positions. Version 0.41 cannot load v2. Existing v1 Open ocean saves keep their original passages and remain v1 when saved again. Replayed watch logs gain Bergen’s incident reports. Coastal drill still uses v1.

Run `node tools/ocean-legacy42.mjs` from a checkout with Git history through `c99594f` and tar installed. The [audit](evidence/core42/ocean-legacy.json) generated 48 v1 checkpoints across six seeds and both routes. All restored with matching movement and byte-identical journals. All 12 continuations matched their original outcomes and retained v1 after another tick. All 12 fresh v2 saves restored.

## Single battle 0.51

Two tabs could check the same checkpoint, then both report success while one overwrote the other's new save. A simulated storage interleaving reproduced this during backup rotation. Single battle now requests an exclusive Web Lock for the slot before validating the confirmed checkpoint and writing either copy. A busy lock returns immediately. A stale confirmation also fails. A failed **Save and leave** keeps the current session open for retry.

The name of the lock is `abyss.single.1`. An API error does not trigger an unlocked retry. If Web Locks are absent, the earlier synchronous path remains available with its existing cross-tab risk. The guarantee covers cooperating Single battle tabs on the same origin. Other save types and older builds still use their original behavior. The two individual storage writes remain separate. This change does not make them crash-atomic.

### Reproduction

Build with `npm run build` and `npm run offline`. Run each browser test separately. These use Playwright and Chromium on a shared localhost origin. The browser starts with a fresh storage context.

- `node tools/locks51.mjs` exercises lock contention, a stale replacement prompt, retry, backup rotation and the leave path with two documents.
- `RELOAD=1 node tools/practice-repeat50.mjs` compares the original rhythm, stock, log, helm, clock, result and storage across a reload and subsequent practice.
- `PRIOR=../Abyss-0.49.0.html node tools/practice-repeat50.mjs` starts in the older build and loads the current build at the same URL. Copying a downloaded HTML file to another location may change which storage is visible.
- `node tools/legacy51.mjs` reads the pinned 0.41, 0.48 and 0.49 source revisions using Git and Node 22.15+ or 24. An extracted archive lacks Git history. Check the skipped revision count before interpreting this test.

## 0.57 · Civilian activity

Single battle saves keep their existing input packet. During reconstruction the convoy records each ship’s initial public activity and any subsequent changes up to the saved second. Retain at most eight entries per ship. The inspector renders these observations independently of radio messages in the Watch log. A traffic hold can mask another job, so a change timestamp may differ from a radio announcement. Never prefill the inspector from future schedule data.

## 0.58 · Convoy crossing

The single battle slot uses packet version 3 only with an initial `[0,"crossing",code]` row. Code still identifies the repair detail and initial return passage. The civilian lane, stern samples, activity, occupancy and watch log rebuild from the clock and inputs. Versions 1 and 2 retain their earlier layout rules. Earlier releases cannot read a version 3 crossing. A browser opening a different local HTML file may use a separate storage origin.

## Exit labels in 0.170

Single battle journals record a route choice as a number. No journal version changed. In Breakwater fleet snapshots for assignment zero, the loader renames North passage to East exit and Outer reach to West exit in the current goal, first stop, both traffic entries, report and log. Route and schedule checks run on the updated snapshot. Storage changes only on a subsequent save. Run `node --test legacy-exits.test.js` to exercise both directions and invalid schedules.

## Regional hull clearance in 0.172

New regional departures use versions 35–38 with modes ocean172-0 through ocean172-3. Replay and restart retain the saved movement model, including the three-point checks in versions 31–34. New battle starts with the current model. Shared world coordinates, steering orders and report records retain their existing units. No hull samples are written to the journal.
