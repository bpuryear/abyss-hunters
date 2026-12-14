# Patrol storage

One manual slot per browser origin. The existing raw JSON key `abyss.1` remains readable. Loading fills absent rescue fields with null for the diversion and zero for the count. An old patrol already returning receives the optional diversion on the next tick. A saved diversion retains progress.

A single-slot overwrite used to leave no fallback. On a distinct save the last valid primary goes to `abyss.1.backup` before writing the new primary. An invalid primary never overwrites a good backup. Resume reads the backup only if the primary is unreadable or fails validation. Recovery keeps storage untouched until the next explicit save. With only one successful save there is no previous checkpoint.

The loader checks the scenario shape, numeric bounds, text, and a 65,536 character limit. Keep rendering text as plain text. This validates structure and does not detect every plausible edit or distinguish valid tampering. The two writes are individually atomic. Concurrent tabs can race. If storage is denied or full, saving returns false. Clearing site data removes both copies. File URLs and private browsing may have temporary or unavailable storage.

Run `node --test save.test.js` for legacy continuation, diversion progress, repeated save, backup recovery, invalid data, denied storage and quota failure. For browser regression, save twice at different clock times, replace the primary with malformed JSON, resume and compare the clock to the first save.
