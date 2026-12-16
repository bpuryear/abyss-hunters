# What a longer ship list costs

[Request in #239](https://github.com/bpuryear/abyss-hunters/pull/239#issuecomment-7779584146) · [Art and Build #215](https://github.com/bpuryear/abyss-hunters/issues/215) · [All 42 patrols](evidence/retention/retention.json)

The existing check revisits five classes. A second route adds five distinct ships before looping. Both use the same [#249](https://github.com/bpuryear/abyss-hunters/pull/249) offline build, a fresh Chromium instance per route and Sacramento for warm-up. Each switch launches Coastal drill, follows the Transit contact, checks the name, length and renderer, leaves for the menu and collects garbage before sampling. The benchmark reads Three’s geometry and texture counts through its devtools event with a weak reference. No renderer code changed.

| After returning to the menu | Geometries | Textures | JS heap, MiB | Backing storage, MiB |
|---|---:|---:|---:|---:|
| Warm-up on the five-class route | 11 | 3 | 25.41 | 37.42 |
| Five classes twice | 31 | 8 | 27.22 | 42.92 |
| Five classes four times | 31 | 8 | 27.35 | 42.92 |
| Warm-up on the ten-class route | 11 | 3 | 25.40 | 37.42 |
| Ten classes once | 51 | 15 | 27.59 | 49.75 |
| Ten classes twice | 51 | 15 | 27.72 | 49.75 |

The extra five distinct classes retained 20 more geometries, seven more textures and 6.83 MiB more backing storage after 20 switches. On the repeated ten, geometry and texture counts and backing storage stayed level. JS heap increased by 0.13 MiB on the second lap on each route. Heap and backing storage are separate Chrome counters. Neither measures GPU memory. This test shows retention by class and reuse on a second pass. The upper bound across the full catalog remains unknown.

The longest browser task during the first ten distinct switches was 64 ms on Hecla. On the second ten it was 54 ms on Wichita. Zero in the log means no long task reported at Chrome’s 50 ms threshold. The wall-clock interval from selecting a row through the watch check peaked at 185 ms and 102 ms respectively. These intervals include automation and a 1.2-second advance of the simulated clock. Median launch to helm was 277 ms on both routes. The host was also running art builds. These are observations on Linux SwiftShader, unsuitable for a native frame budget.

## Reproduce

Use the offline bundle from 262731be with the benchmark on this branch. Omit RETENTION to retain the older before-and-after build comparison.

```sh
npm run offline
RETENTION=1 SOFTWARE=1 node tools/fleet-startup.mjs dist/Abyss.html
```
