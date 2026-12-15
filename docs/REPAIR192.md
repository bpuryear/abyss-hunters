# 0.192 · Repair and speed are separate orders

[Patrol UI #2](https://github.com/bpuryear/abyss-hunters/issues/2) calls for forecasts that leave helm orders alone. The earlier Sealed watch panel offered a 16 kn restart in the same click as a repair. Simply hiding it left a second problem. The crew comparison assumed a speed reset after work. Manual modes now forecast the stop until the player issues a speed order. This loses the hypothetical 16 kn finish estimate. The helm reports when its speed control unlocks.

The simulation still honors saved restart orders. An independent code review caught a case where a new compartment fault could hide the cancellation control. The Main deck now keeps cancellation available during a queued repair. Unit tests introduce a fault during an old job, cancel the restart and separately verify old replay outcomes.

## Matched check

At 1440 × 900, the same saved watch opened at 04:00 with two kits. Compare [0.191 Damage](evidence/core192/before/damage.jpg) with [0.192 Damage](evidence/core192/play/damage.jpg). The ordinary repair completed at 05:00. Sable [remained stopped](evidence/core192/play/stopped.jpg) at 05:04. A separate speed click ordered 1 kn and [Sable reached 1 kn](evidence/core192/play/moving.jpg) by 05:08. Both builds already honored the ordinary repair. The change removes the extra order path.

Run after the offline build with `BUILD=../Abyss-0.191.0.html node tools/repair192.mjs` and `node tools/repair192.mjs`. [Before](evidence/core192/before/report.json) and [after](evidence/core192/play/report.json) include journal inputs, clock, control state and accessibility labels. This scripted comparison does not measure human comprehension or Mac performance.
