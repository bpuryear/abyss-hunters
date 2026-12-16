#!/usr/bin/env bash
# Run one Chromium instance at a time. Keep the machine idle during the trial.
set -euo pipefail
out=${1:-results/patrol-timing}
mode=${2:---smoke}
case "$mode" in
  --smoke) timing=(--warmup=5 --seconds=12) ;;
  --hardware) timing=(--warmup=60 --seconds=300) ;;
  *) echo "Expected --smoke or --hardware. Use desktop-perf.mjs separately for --target." >&2; exit 2 ;;
esac
for view in chart external; do
  dir="$out/$view"
  mkdir -p "$dir"
  for run in visible1 hidden1 hidden2 visible2; do
    # Bash 3.2 treats an empty array as unset under nounset.
    flags=("$mode" --view="$view" "${timing[@]}")
    if [[ $run == hidden* ]]; then flags+=(--hideHud); fi
    node tools/desktop-perf.mjs "${flags[@]}" \
      --capture="$dir/$run.jpg" --out="$dir/$run.json"
  done
  node tools/score154.mjs "$dir" --hud > "$dir/score.json"
done
