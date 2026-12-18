import {floodRisk} from './support.js'
// One emergency crew assignment per Single battle. Only a fresh incident
// qualifies. Running the pumps voluntarily leaves the emergency choice open.
import {condition,restoration} from './integrity.js'
export const patchBlocked='Patch blocked · flood risk'
export const patchSeconds=30
export const patchWindow=18
export const patchSpeed=4

// Match the current breach only. An older hit must not label a new fault.
export function patchCause(b){
  if(b.incoming?.phase==='hit'&&b.incoming.at===b.lastOwn)return 'Torpedo hit Sable'
  if(b.response?.outcome==='hit'&&b.response.at===b.lastOwn)return 'Depth charges hit Sable'
  return 'Sable'
}

export function patchOffer(s){
  if(!s.single||s.result||s.repairing||!s.repairs||s.battle.patch)return
  const b=s.battle,m=b.own,key=m.latest
  const left=b.lastOwn+patchWindow-s.time
  if(left<=0||!m[key]||b.declined===b.lastOwn)return
  const benefit=m[key]===1?restoration[key]:'reduce leak only'
  const unsafe=floodRisk(s,patchSeconds,false)
  return {key,left,benefit,unsafe}
}
export function patchTerms(s,offer){
  const benefit=s.deadline-s.time<patchSeconds?'past deadline':offer.benefit
  const work=offer.unsafe?'Patch needs '+patchSeconds+'s with pumps off':
    'Patch takes '+patchSeconds+'s · '+patchSpeed+' kn limit · pumps off · '+benefit
  return work+'. Skip or timeout keeps the kit.'
}
export function patchOutcome(key,reason){
  return key[0].toUpperCase()+key.slice(1)+' patch '+reason+' · Kit kept'
}
export function skipPatch(s){
  const offer=patchOffer(s)
  if(!offer)return false
  const b=s.battle
  b.declined=b.lastOwn
  // Derived from accepted inputs. Never infer a skip from a missing patch.
  if(b.career?.war){
    b.patchSkips??=[]
    b.patchSkips.push({time:s.time,incident:b.lastOwn,line:patchOutcome(offer.key,'skipped')})
  }
  return true
}
export function beginPatch(s){
  const offer=patchOffer(s)
  if(!offer||offer.unsafe)return false
  const b=s.battle
  s.repairs--
  delete b.pumping
  delete b.pumpFocus
  delete b.priority
  b.patch={key:offer.key,remaining:patchSeconds}
  return true
}
// At the end of the tick, after flooding. The same state transition runs
// in the projected path without mutating the live crew or consuming RNG.
export function advancePatch(b){
  const p=b.patch
  if(!p?.remaining||--p.remaining)return
  const m=b.own
  if(m[p.key])m[p.key]--
  if(!m[p.key]&&m.latest===p.key)delete m.latest
  const status=condition(m)
  const bay=p.key[0].toUpperCase()+p.key.slice(1)
  const result=(m[p.key]?'Leak reduced in ':'Breach sealed in ')+bay+'.'
  return status.flooding?result+' '+status.summary:result
}
