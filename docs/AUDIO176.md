# Regional patrol audio · 0.176

The [14-second dive](evidence/core176/dive.mp4) pairs the 0.175 Norway gameplay recording with a new offline render of the production stereo mixer. The dive starts at 01:12. Listen for first contact a second in, then the transition from scraping to ascent at six seconds. The original [mix](evidence/core176/before/dive.wav) and the [revised mix](evidence/core176/play/dive.wav) use the same recorded orders and a fixed random seed. This is a clock-matched demonstration. The browser did not record picture and sound simultaneously.

## Why the cues changed

The regional interface supplies a fresh filtered view every frame. The mixer mistook each view for a new patrol, suppressing depth changes and repeating the first scrape. Both sound trackers now use the stable pressure record shared by successive frames. They still reset on a new patrol or a rewind. The game continues to pass only the public view to the mixer.

First contact gets a short knock. Sliding friction follows speed and varies in texture. A stationary grounded boat does not produce a continuous scrape. Pausing and resuming an existing grounding does not replay the impact. Normal pause keeps quiet ambience. Hiding the tab now requests silence directly because animation frames may stop.

U opens the sound monitor. Zero volume has its own label and the title screen audio button opens the volume slider at zero. The monitor distinguishes [a gap under one metre](evidence/core176/monitor/approach.jpg) from [grounding](evidence/core176/monitor/contact.jpg).

## Measurements

The [baseline](evidence/core176/before/report.json) and [current](evidence/core176/play/report.json) stereo renders use Chromium OfflineAudioContext at 44.1 kHz. Four seconds of preroll settle the continuous sounds. At 60 updates per second, the first measurable difference from the control with grounding suppressed occurred at 1.007 s. Removing a cue also changes the sequence of random samples available to later creaks, so the difference during recovery cannot isolate friction alone.

An independent agent compared anonymous waveform pairs for the previous and [first revised](evidence/core176/first/dive.wav) mixes. The first revision reduced rhythmic repetition but left a weak initial transient. A second revision added a short higher-frequency impact. The energy change in the 1–4 kHz band rose from 0.10 to 1.91 dB across the contact boundary, measured using adjacent 50 ms stereo windows and a rectangular Fourier transform. The peak during ongoing scraping dropped from 0.473 in the original to 0.396 in the final render. The comparison measures signal changes. Human listening quality remains unverified.

The [previous standalone](evidence/core176/beforeMix/report.json) kept playing after a simulated visibility change stopped animation frames. Its post-limiter peak was 0.282. The [current standalone](evidence/core176/mix/report.json) also checks volume, pause and resume. These checks use a wall-clock browser and a software visibility event. Actual device output, operating-system background behavior and Safari are untested.

## Reproduction

Run npm test, npm run build and npm run offline, then use these commands in the repository with Chromium and FFmpeg installed. The baseline render needs the git history of release 076f85a. The archived source includes the finished clip.

```sh
BASELINE=1 node tools/dive176.mjs
node tools/dive176.mjs
MONITOR=1 OUT=docs/evidence/core176/monitor node tools/silt175.mjs
node tools/mix176.mjs
node tools/standalone.js
ffmpeg -i docs/evidence/core175/motion/dive.mp4 -i docs/evidence/core176/play/dive.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags faststart /tmp/dive176.mp4
```
