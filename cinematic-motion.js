// Each shot moves between two offsets from its orbit preset.
// Poses are azimuth, elevation (radians), and orbit distance multiplier.
const close = [.135, -.068, .93]
const shots = {
  Departure: [7, [.21, .035, 1.17], [-.14, -.075, .99], .032],
  Sable: [5, [-.13, .052, 1.06], [.14, -.018, .96], -.022],
  Contact: [7, [-.24, .044, 1.16], close, .04],
  Impact: [5, close, [.27, .034, 1.13], -.018],
  Aftermath: [5, [.18, -.02, 1.02], [-.1, .095, 1.18], .022],
  Return: [3, [-.13, .042, 1.12], [0, 0, 1], .014],
  'Sable hit': [5, [-.11, .006, .96], [.16, .074, 1.14], -.023]
}

// Elapsed is shot-local simulation time in seconds. Ease to rest at both
// ends, including the continuous quarter view from Contact through Impact.
export function cinematicMotion(title, elapsed = 0) {
  if (!Object.hasOwn(shots, title)) return {azimuth: 0, elevation: 0, zoom: 1}
  const [duration, start, end, lift] = shots[title]
  const t = Math.max(0, Math.min(1, elapsed / duration))
  const u = t * t * (3 - 2 * t)
  const mix = i => (1 - u) * start[i] + u * end[i]
  return {
    azimuth: mix(0),
    elevation: mix(1) + 4 * lift * u * (1 - u),
    zoom: mix(2)
  }
}
