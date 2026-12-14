# Project Abyss • Glass Tide

An original single-player submarine patrol set in the North Atlantic in October 1987. Recover a lost survey recorder before the rival crew files its claim. One mission, roughly 32 simulated minutes on a successful direct run. Fictional parameters throughout.

## Play

Use a current desktop browser with WebGL2 and audio enabled. Node 22.12+ or 24 and npm are required for development.

```sh
npm ci
npm run dev -- --port 3000
```

Open http://localhost:3000 and select Patrol orders or New patrol. Use T to cycle 1–32× and Space to pause for orders. Click the chart to steer, drag to pan and scroll to zoom. V toggles the orbit view. Drag there to rotate. Esc opens settings, restart and the single local save slot. Continue from the same browser and origin. Avoid private browsing for saves.

Sable starts underway. Enter the gold circle, then set course to the recorder when the watch pauses. Slow at 1.1 km, recover the log and set a new course, speed and depth for the return. Keep an eye on the depth numbers in the hatched areas. [Full rules](docs/GAME_DESIGN.md).

## Reproduce

- Run `npm test` for mission and state regressions, `npm run bench` for seeded outcomes and `npm run bench -- --trace` for rival decisions.
- Run `npm run build` for the static site, then `npm run offline` for a self-contained dist/Abyss.html. Serve dist over HTTP if local pages or local storage are restricted. The standalone build inlines the library and font notices.
- With the development server running, use `node tools/patrol.js` and `node tools/capture.js`. Override CHROME with an installed Chromium executable and URL with the exact test page. Results go to results/. On macOS a typical path is /Applications/Google Chrome.app/Contents/MacOS/Google Chrome.
- [Current evidence](docs/PLAYTESTS.md) • [Known issues](docs/KNOWN_ISSUES.md) • [Project state](docs/PROJECT_STATE.md)

Original procedural models and synthesis. Title illustration generated for this project with OpenAI image generation. Three.js (MIT), Lucide (ISC and MIT), Libre Franklin, Libre Baskerville and IBM Plex Mono (OFL). Review distribution licensing before commercial release.

## 0.3 • Watch station

Click a contact in the register or on the chart to select it. Click water to steer. The compass supports dragging on wider screens. All layouts have calibrated tapes with fine adjustment keys. Green shows current values and amber shows orders. Use the time buttons or T. Click the log heading for the full watch log. On narrow screens, swipe the orders area horizontally for contacts and reports. Service record keeps the last ten local patrol outcomes.

See [title](docs/evidence/v3/title.png), [chart](docs/evidence/v3/patrol.png), [external view](docs/evidence/v3/deep.png) and [design rationale](docs/ART_DIRECTION.md). Use node tools/layout.js for responsive checks. Run node tools/standalone.js after the offline build to exercise the packaged file without external assets.

## Optional rescue

After the recorder is aboard, choose **Divert to rescue** or return directly. Diverting sets an initial bearing and pauses for orders. Turn slowly, correct the heading and accelerate once aligned. Stop in the rescue area, wait for Wren to be on station and stay outside its 150 m circle. Surface for 90 seconds. On completion, order depth, course and speed to reach rendezvous. Both routes share the 45-minute deadline. The green prediction covers six minutes under current orders, with one dot per minute. It only checks charted banks.

Economy graphics is optional and reduces the external rendering resolution and mesh density. The default uses full detail. Save validation keeps the previous distinct manual checkpoint for fallback. See [save behavior](docs/SAVES.md).

With the server running, use `RESCUE=1 node tools/patrol.js` for the rescue branch, `node tools/save-recovery.js` for backup recovery and `node tools/sea-profile.js` for the dedicated Vite rendering test. Headless logic exercises use `node tools/return-risk.js` and `node tools/continuity.js`.
