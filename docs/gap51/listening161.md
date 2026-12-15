# Boat sounds · 0.161

**Press U in Open ocean** to monitor the boat while steering. Select Hull to foreground flexing plates, keel contact, pumps and leaks. Drive emphasizes machinery. Water emphasizes wind and wash. Mix restores the usual balance. The arrow moves the panel between sides. Escape or U closes it. The monitor operates on pressure-enabled games and requires no new save version.

## Why this matters

The former soundscape gave depth changes a voice, but prolonged pressure damage could repeat the same impact sound as unrelated hull loss. We compared retaining the generic warning with giving stress and scraping their own changing sounds. The new layer uses the existing boat state and the audio clock. A rising stress load shortens the gap between knocks. Ground contact adds a rough rubbing sound whose pace changes with speed. Very fast time compression can skip brief states between frames. Returning from pause never schedules a backlog.

The four mixes change emphasis, leaving crew and alarm channels independent. A selected group rises to 1.2 times its normal gain while the others fall to 0.27. Captions identify hull condition, stress, leaking bays, pump state, drive speed, depth and clearance. They describe the underlying state, including when audio is muted. They do not transcribe individual waveforms. Radio, crew alerts, current physics and simulation outcomes are unchanged.

## Evidence

[Listen to the stereo render](../evidence/core161/audio/hull.wav) · [Waveform measurements](../evidence/core161/audio/report.json)

| Time | Synthetic input |
|---|---|
| 0–2 seconds | Calm hull |
| 2–8 | Stress rises into damaging pressure |
| 8–12 | Seabed contact |
| 12–14 | Paused, ambient sound reduced |
| 14–16 | Muted |

The 44.1 kHz WAV uses the production mixer with fixed depth and thrust. The abrupt input transitions isolate the sounds. The file is a diagnostic render. It is separate from the gameplay captures.

Run `node tools/audio161.mjs` with Chromium and the Git history containing fdac9f4. At both 30 and 60 updates per second the standard mix matched the earlier calm waveform. At 60 updates per second the RMS difference from the earlier version was 0.01466 under rising pressure and 0.04367 during contact, on a full-scale range of ±1. The largest absolute sample across the four mixes was under 0.402. The final quarter second of mute had zero measured output. These are electrical signal measurements. They cannot establish whether a player recognizes a cue, likes it or finds it tiring.

## Desktop control test

First run `BASELINE=1 BUILD=../Abyss-0.160.0.html node tools/open161.mjs`, then `npm run offline` and `node tools/open161.mjs`. The browser drives the standalone through the public controls with a controlled clock. Compare [the earlier chart](../evidence/core161/ui/baseline/stress.jpg), [the stress display](../evidence/core161/ui/stress.jpg), [left docking](../evidence/core161/ui/left.jpg), [the leak](../evidence/core161/ui/leak.jpg), [pump status](../evidence/core161/ui/pumps.jpg) and [live view](../evidence/core161/ui/live.jpg). The [trace](../evidence/core161/ui/report.json) records clock, depth and stress at matched times.

The first panel covered a chart symbol. The revised panel can switch sides and the chart reserves its footprint for label placement. Symbols still occupy their true positions and can lie underneath. A separate review found the word Live remained visible under translucent dialogs. The panel now hides while a dialog is open. The selected mix returns on closing the dialog.

The synthetic tests and internal visual review leave human listening, hearing accessibility, extended-session fatigue and target Mac performance open.

The initial 1152 × 720 test measured 39 pixels of toolbar overflow. Smaller gaps and button padding brought the 32× control back into view. When the support controls appear on a narrow desktop the test uses the same cycling speed button available to the player. For additional widths set WIDTH and HEIGHT for both runs, give each run its own OUT directory and set REFERENCE to the matching baseline report.json for the second run.
