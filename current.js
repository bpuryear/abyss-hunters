// One static current profile per encounter. Vectors are east/north m/s.
// Use a separate hash so adding a current consumes no simulation RNG.
const knot = .514444
export function newCurrent(seed, weather) {
  let bits = (seed ^ 0xb5297a4d) >>> 0
  bits = Math.imul(bits ^ bits >>> 16, 0x7feb352d)
  bits = Math.imul(bits ^ bits >>> 15, 0x846ca68b)
  bits ^= bits >>> 16
  const strength = weather === 'Gale' ? 1.05 : weather === 'Settled' ? .8 : .55
  const upper = knot * (strength + (bits & 255) * .64 / 255)
  const lower = knot * (.6 + ((bits >>> 8) & 255) * .85 / 255)
  const tilt = (((bits >>> 16) & 255) / 255 - .5) * Math.PI / 4
  const sign = bits < 0 ? -1 : 1
  const east = sign * Math.sin(tilt), north = sign * Math.cos(tilt)
  // A weak transverse flow bridges the two opposing layers.
  const cross = (bits & 0x40000000 ? 1 : -1) * knot * (.31 + ((bits >>> 24) & 63) * .16 / 63)
  return {
    shallow: {x: east * upper, y: north * upper},
    deep: {x: -east * lower, y: -north * lower},
    turn: {x: north * cross, y: -east * cross}
  }
}

export function currentAt(profile, depth) {
  if (!profile) return {x: 0, y: 0}
  const {shallow, deep, turn} = profile
  if (depth <= 40) return {...shallow}
  if (depth >= 140) return {...deep}
  const t = (depth - 40) / 100
  // Ease both ends of the half ellipse to meet each constant layer smoothly.
  const u = t * t * (3 - 2 * t)
  const along = Math.cos(Math.PI * u), across = Math.sin(Math.PI * u)
  return {
    x: ((1 - u) * shallow.x - u * deep.x) * along + turn.x * across,
    y: ((1 - u) * shallow.y - u * deep.y) * along + turn.y * across
  }
}

export function drift(profile,depth){
  const {x,y}=currentAt(profile,depth)
  const speed=(Math.hypot(x,y)/.514444).toFixed(1)
  if(speed==='0.0')return 'Calm'
  const degrees=Math.round(Math.atan2(x,y)*180/Math.PI+360)%360
  const direction=['N','NE','E','SE','S','SW','W','NW'][Math.round(degrees/45)%8]
  return 'to '+direction+' '+String(degrees).padStart(3,'0')+'° · '+speed+' kn'
}
