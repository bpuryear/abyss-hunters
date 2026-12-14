## 0.41 · Simulation cost

Linux x86-64, Intel Xeon Platinum 8370C, Node 24.22.3. Median main-thread CPU time from nine timed batches after three warmups per measurement. Seed 1987 with guided sailing and crew orders. The JSON arrays list minimum, median and maximum batch averages in microseconds. The step cost includes amortized scenario creation. The pose variant also records a review frame and samples the public pose every tick.

| Checkout and scene | CPU µs per simulated second | With pose + review, µs | Forecast at 200 s, ms | Forecast at 700 s, ms | Decode at 700 s, ms | Decode 20 s before deadline, ms |
|---|---:|---:|---:|---:|---:|---:|
| 0.38 offshore | 1.94 | 3.06 | 0.086 | — | — | 0.92 |
| 0.41 offshore | 3.91 | 5.64 | 0.163 | — | — | 1.67 |
| 0.40 ocean | 2.78 | 4.68 | 0.924 | 0.485 | 3.37 | 6.21 |
| 0.41 ocean | 4.90 | 6.32 | 1.041 | 0.598 | 4.33 | 9.81 |

The 330 s offshore mission cannot reach 700 s. Ocean runs to 1,320 s. At 200 s the ocean forecast covers 1,120 s compared with offshore’s 130 s. The current ocean checkpoint at 1,300 s cost a median 34.27 ms of elapsed time to replay. Saving also incurs replay for validation. Timings increased even on the unchanged offshore scenario. Shared machine load, JIT, memory management and test order limit attribution. Separate trials on a controlled host are needed. Main-thread CPU excludes worker threads and browser work. No rendering, frame rate, or Mac result is implied.

Reproduce from a checkout containing the benchmark and revision history. Use a fresh temporary directory.

```sh
bench="$PWD/tools/cpu41.mjs"
tmpdir=$(mktemp -d)
for rev in 3e42a08 4d26bba
do
  mkdir "$tmpdir/$rev"
  git archive "$rev" -- '*.js' package.json | tar -x -C "$tmpdir/$rev"
done
(cd "$tmpdir/3e42a08" && node "$bench" offshore)
(cd "$tmpdir/4d26bba" && node "$bench" ocean)
node "$bench" offshore
node "$bench" ocean
```
