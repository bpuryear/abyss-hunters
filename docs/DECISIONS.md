# Runtime selection

First priority is an executable patrol with reproducible input and instant access on Mac. These are engineering judgments pending device trials.

* Unreal offers excellent material, ocean, asset and Insights tooling. Editor size, build time and commercial license review weigh against a first build here.
* Unity offers Metal, C# jobs, Profiler, batch mode and mature asset import. Editor activation and proprietary terms add friction.
* Godot offers MIT licensing, native macOS, a profiler, headless tests and practical glTF import. Strong native fallback if browser GPU or audio budgets fail. Ocean work still requires custom shaders.
* Three.js (MIT) with browser WebGL2, Web Audio and plain ES modules wins for this slice. Node can exercise exactly the same fixed-step logic, Chromium can capture frames, and Vite builds static assets. Modern Apple Silicon browsers are intended targets. No editor dependency. Use procedural vessels, local camera coordinates, typed buffer geometry and browser profiling. Tradeoffs include browser memory limits, variable driver support and limited GPU timing. Reassess after measuring on M2.

No remote deployment or branch merge authorized. Use local topic commits and validate before establishing local main.
