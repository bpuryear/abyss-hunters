import {validFront} from './campaign.js'

const primary = 'abyss.line.1'
const backup = primary + '.backup'

function decode(raw) {
  if (typeof raw !== 'string' || raw.length > 65536) return null
  try {
    const front = JSON.parse(raw)
    return validFront(front) ? front : null
  } catch {
    return null
  }
}

export function readFront(storage) {
  for (const key of [primary, backup]) {
    try {
      const front = decode((storage ?? globalThis.localStorage).getItem(key))
      if (front) return {front, recovered:key === backup}
    } catch {
      // Some browsers deny access to the storage property itself.
    }
  }
  return {front:null, recovered:false}
}

export function writeFront(c, storage) {
  try {
    const raw = JSON.stringify(c)
    if (!decode(raw)) return false
    storage ??= globalThis.localStorage
    const old = storage.getItem(primary)
    // Opening the campaign board can trigger another save of the same turn.
    // Keep the previous checkpoint intact on repeats and during recovery.
    const previous = decode(old)
    if (previous) {
      if (JSON.stringify(previous) === raw) return true
      storage.setItem(backup, old)
    }
    storage.setItem(primary, raw)
    return true
  } catch {
    return false
  }
}
