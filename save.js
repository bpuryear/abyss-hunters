import {validSortie} from './breakwater.js'
import {validRace,newRace,raceHold} from './rival.js'
import {plan,inBand} from './sector.js'
import {validFront} from './campaign.js'
import {condition,openBay,validIntegrity} from './integrity.js'
// Keep the original storage key and read earlier Glass Tide snapshots.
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

function validPrior(prior, seed) {
  return prior && prior.seed === seed && count(prior.time, 2699) && prior.time > 0
    && bounded(prior.hull, 100) && prior.hull > 0 && count(prior.repairs, 2)
    && [0, 6].includes(prior.rescued)
}

// Engines can differ in the last bits of sin/cos when regenerating a route.
// Compare only coordinates with a tolerance. Keep the saved geometry intact.
function sameRoute(stops,expected){
  return Array.isArray(stops)&&stops.length===expected.length&&expected.every((stop,i)=>{
    const saved=stops[i]
    return point(saved)&&Object.keys(saved).length===Object.keys(stop).length&&
      Object.keys(stop).every(key=>key==='x'||key==='y'?
        Math.abs(saved[key]-stop[key])<=1e-10:saved[key]===stop[key])
  })
}

// Version 0.4 patrols keep the original circle and victory rule.
function validRoute(s,b){
  if(b.c.fleet!==undefined)return validSortie(s)
  if(b.drive!==undefined)return false
  if(b.assigned!==undefined||b.traffic!==undefined)return false
  if(b.plan===undefined)return b.guided===undefined&&b.version===undefined&&b.race===undefined&&b.times===undefined
  const p=b.plan, reference=plan(b.c,b.index,b.version)
  if(!p||p.deadline!==reference.deadline||![1,2,3].includes(b.version)||typeof b.guided!=='boolean'||!count(p.leg,reference.stops.length-1)||
      p.type!==reference.type||p.title!==reference.title||
      !sameRoute(p.stops,reference.stops))return false
  if(b.version>=2){
    const times=(values,n)=>Array.isArray(values)&&values.length===n&&values.every((value,i)=>count(value,s.time)&&value>(values[i-1]??0))
    if(!validRace(b.race,p.stops)||b.race.style!==newRace(s.seed).style)return false
    const completed=b.race.seconds===raceHold(b.race,p.stops[b.race.leg])
    if(!times(b.times?.own,p.leg)||!times(b.times?.other,b.race.leg+Number(completed)))return false
    if(!b.sunk&&b.race.seconds>=raceHold(b.race,p.stops[b.race.leg]))return false
  }else if(b.race!==undefined||b.times!==undefined)return false
  const g=p.stops[p.leg]
  return count(p.seconds,g.hold-1)&&(!p.seconds||inBand(g,s.depth))&&
    s.goal?.level===g.level&&Object.keys(g).every(k=>s.goal?.[k]===g[k])
}
function validBattle(s){
  const b=s.battle
  return !s.operation && validFront(b.c) && !b.c.result && b.c.hull>0 &&
    count(b.index,4) && validRoute(s,b) && count(b.ammo,b.c.ammo) &&
    validIntegrity(b.own)&&(b.pumping===undefined||b.pumping===true&&!s.repairing&&condition(b.own).flooding)&&
    (b.priority===undefined||openBay(b.own,b.priority))&&validIntegrity(b.foe)&&count(b.recovery,60)&&typeof b.crewSent==='boolean'&&
    count(b.pending,630)&&(!b.pending||b.pending>s.time)&&count(b.enemyAt,750)&&
    bounded(b.departure,s.time,-100)&&bounded(b.lastOwn,s.time,-100)&&bounded(b.lastFoe,s.time,-100)&&
    count(b.ended,s.time)&&b.sunk===!!b.ended&&label(b.rival)&&
    typeof b.report==='string'&&['contact','sinking'].includes(s.phase)&&
    !s.rescue&&!s.result&&
    (b.c.fleet||s.deadline===(b.plan?.deadline??600)&&s.contacts?.length===1&&s.contacts[0].id==='C04')&& Array.isArray(s.world?.vessels) && s.world.vessels.length===0
}

function validMission(s) {
  if(s.battle!=null)return validBattle(s)
  const op = s.operation
  if (op == null) {
    return s.deadline === 2700 && ['survey','recover','escape'].includes(s.phase)
  }
  if (s.deadline !== 2100 || s.rescue !== null || s.rescued !== 0 || s.pressure !== 0)
    return false
  const {prior, refit, gates, leg, ferryLeg, hold, seconds} = op
  return validPrior(prior, s.seed) && ['rush', 'yard'].includes(refit)
    && count(leg, 2) && ['west','east','escort'][leg] === s.phase && count(ferryLeg, 2)
    && hold === (prior.rescued ? 45 : 60) && count(seconds, hold - 1)
    && s.progress === seconds / hold
    && Array.isArray(gates) && gates.length === 2
    && gates.every(g => zone(g) && count(g.by, 2170) && g.by > 0)
    && gates[0].by < gates[1].by
    && (leg === 2 || ['by','x','y','radius'].every(k => s.goal?.[k] === gates[leg][k]))
}

function valid(s) {
  if (!point(s) || !Number.isSafeInteger(s.seed) || !count(s.rng, 4294967295)) return false
  if (s.rescued !== undefined && !count(s.rescued, 6)) return false
  const r = s.rescue
  if (r != null && !(zone(r) && typeof r.active === 'boolean' && typeof r.ready === 'boolean'
      && count(r.seconds, 90) && r.total === 90 && r.count === 6)) return false
  return validMission(s) && count(s.time, s.deadline)
    && bounded(s.heading, 360) && bounded(s.targetHeading, 360)
    && bounded(s.depth, 220) && bounded(s.targetDepth, 220)
    && bounded(s.speed, 28) && bounded(s.targetSpeed, 28)
    && bounded(s.hull, 100) && bounded(s.storm, 1)
    && count(s.repairs, s.operation?.refit === 'yard' ? 3 : 2) && count(s.repairing, 60)
    && bounded(s.pressure, 100) && bounded(s.progress, 1)
    && [null,'win','loss'].includes(s.result)
    && typeof s.reason === 'string' && typeof s.damage === 'string' && label(s.objective)
    && Array.isArray(s.log) && s.log.length <= 32 && s.log.every(label)
    && Array.isArray(s.contacts) && s.contacts.length <= (s.battle?.traffic?5:4) && s.contacts.every(v=>s.battle?.c?.fleet?point(v)&&bounded(v.speed,50)&&bounded(v.heading,360)&&v.confidence===1:track(v))
    && Array.isArray(s.hazards) && s.hazards.length === 3
    && s.hazards.every(h => zone(h) && bounded(h.limit, 220))
    && zone(s.goal) && (s.battle!=null || validWorld(s.world))
}

// Breakwater snapshots embed the exit in several independent copies. Rename
// only the two historical labels, then validate every field as usual.
function migrateExits(s) {
  const b = s?.battle
  if (b?.index !== 0 || !Array.isArray(b.c?.fleet)) return
  for (const gate of [s.goal, b.plan?.stops?.[0], b.traffic?.main, b.traffic?.alternate]) {
    if (gate?.name === 'North passage') gate.name = 'East exit'
    if (gate?.name === 'Outer reach') gate.name = 'West exit'
  }
  const rename = text => typeof text === 'string'
    ? text.replace(/\bNorth passage\b/g, 'East exit').replace(/\bOuter reach\b/g, 'West exit')
    : text
  if (Array.isArray(s.log)) s.log = s.log.map(rename)
  if (typeof b.report === 'string') b.report = rename(b.report)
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
    migrateExits(state)
    return valid(state) ? state : null
  } catch {
    return null
  }
}

// A dock record is the completed first patrol, independent of the manual slot.
export function decodeDock(raw) {
  const s = decode(raw)
  if (!s || s.operation != null || s.result !== 'win' || s.phase !== 'escape') return null
  s.rescue ??= null
  s.rescued ??= 0
  return validPrior(s, s.seed) && !s.rescue?.active ? s : null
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

// Compare the two original strings, including a damaged primary when the
// player is offered a backup. Read both before allowing a destructive action.
export function patrolSnapshot(storage) {
  try {
    storage ??= globalThis.localStorage
    const current = storage.getItem(primary), prior = storage.getItem(backup)
    const slot = loadPatrol({getItem:key => key === primary ? current : prior})
    return {...slot, current, prior}
  } catch {
    return {unavailable:true}
  }
}

export function unchangedPatrol(expected, storage) {
  try {
    storage ??= globalThis.localStorage
    return !expected.unavailable && storage.getItem(primary) === expected.current &&
      storage.getItem(backup) === expected.prior
  } catch {
    return false
  }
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
