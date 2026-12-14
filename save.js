// Keep the original raw JSON slot readable by earlier builds.
const primary = 'abyss.1'
const backup = primary + '.backup'
const bounded = (n, max, min = 0) => Number.isFinite(n) && n >= min && n <= max
const count = (n, max) => Number.isInteger(n) && bounded(n, max)
const point = p => p && bounded(p.x, 100000, -100000) && bounded(p.y, 100000, -100000)
const label = value => typeof value === 'string' && value.length > 0
const zone = p => point(p) && bounded(p.radius, 10000, 1) && label(p.name)
const track = v => point(v) && /^C0[1-4]$/.test(v.id) && typeof v.id === 'string'
  && label(v.name) && ['ship', 'sub'].includes(v.kind)
  && bounded(v.confidence, 1) && bounded(v.heading, 360) && bounded(v.depth, 220)

function validWorld(world) {
  if (!world || !zone(world.cache)) return false
  const {vessels, ai} = world
  const decision = d => d && ['survey', 'race', 'claim', 'withdraw'].includes(d.state)
    && point(d.goal) && bounded(d.confidence, 1)
  return Array.isArray(vessels) && vessels.length === 4
    && vessels.every((v,i) => track(v) && v.id === 'C0' + (i+1)
      && v.kind === (i === 3 ? 'sub' : 'ship') && bounded(v.speed, 50))
    && decision(ai) && Array.isArray(ai.history) && ai.history.length <= 64
    && ai.history.every(d => decision(d) && count(d.time, 2700))
    && (ai.state !== 'claim' || ai.history.length > 0)
}

function valid(s) {
  if (!point(s) || !Number.isSafeInteger(s.seed) || !count(s.rng, 4294967295)) return false
  if (s.rescued !== undefined && !count(s.rescued, 6)) return false
  const r = s.rescue
  if (r != null && !(zone(r) && typeof r.active === 'boolean' && typeof r.ready === 'boolean'
      && count(r.seconds, 90) && r.total === 90 && r.count === 6)) return false
  return s.deadline === 2700 && count(s.time, s.deadline)
    && bounded(s.heading, 360) && bounded(s.targetHeading, 360)
    && bounded(s.depth, 220) && bounded(s.targetDepth, 220)
    && bounded(s.speed, 28) && bounded(s.targetSpeed, 28)
    && bounded(s.hull, 100) && bounded(s.storm, 1)
    && count(s.repairs, 2) && count(s.repairing, 60)
    && bounded(s.pressure, 100) && bounded(s.progress, 1)
    && ['survey','recover','escape'].includes(s.phase) && [null,'win','loss'].includes(s.result)
    && typeof s.reason === 'string' && typeof s.damage === 'string' && label(s.objective)
    && Array.isArray(s.log) && s.log.length <= 32 && s.log.every(label)
    && Array.isArray(s.contacts) && s.contacts.length <= 4 && s.contacts.every(track)
    && Array.isArray(s.hazards) && s.hazards.length === 3
    && s.hazards.every(h => zone(h) && bounded(h.limit, 220))
    && zone(s.goal) && validWorld(s.world)
}

function decode(raw) {
  if (typeof raw !== 'string' || raw.length > 65536) return null
  try {
    const state = JSON.parse(raw, (key, value) => {
      if (['__proto__', 'prototype', 'constructor'].includes(key)
        || (typeof value === 'string' && (value.length > 512 || /[<>&\x00-\x1f]/.test(value))))
        throw new Error('Invalid save text')
      return value
    })
    return valid(state) ? state : null
  } catch {
    return null
  }
}

export function loadPatrol(storage) {
  for (const key of [primary, backup]) {
    try {
      const state = decode((storage ?? globalThis.localStorage).getItem(key))
      if (state) {
        state.rescue ??= null
        state.rescued ??= 0
        return {state, recovered: key === backup}
      }
    } catch {
      // A restricted browser may throw even when reading the storage property.
    }
  }
  return {state:null, recovered:false}
}

export function savePatrol(state, storage) {
  try {
    storage ??= globalThis.localStorage
    const raw = JSON.stringify(state)
    if (!decode(raw)) return false
    const old = storage.getItem(primary)
    if (old === raw) return true
    // Write in this order so a quota error never removes the last good patrol.
    if (decode(old)) storage.setItem(backup, old)
    storage.setItem(primary, raw)
    return true
  } catch {
    return false
  }
}
