import {validFront} from './campaign.js'

const primary = 'abyss.line.1'
const backup = primary + '.backup'

function decode(raw,north=true) {
  if (typeof raw !== 'string' || raw.length > 65536) return null
  try {
    const front = JSON.parse(raw)
    return validFront(front)&&(!north||!('fleet' in front)) ? front : null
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

export function writeFront(c, storage, expected) {
  try {
    const raw = JSON.stringify(c)
    if (!decode(raw)) return false
    storage ??= globalThis.localStorage
    const old = storage.getItem(primary)
    if(expected!==undefined&&old!==expected)return false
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

// Track the exact stored bytes separately from the mutable, playable turn.
// A temporary turn (quota or denied storage) survives reopening in this tab.
export function campaignSlot(create, {key=primary, accepts=()=>true, storage}={}){
  const north=key===primary
  let active
  const db=()=>storage??globalThis.localStorage
  function snapshot(){
    try{
      const raw=db().getItem(key)
      const turn=decode(raw,north)
      const prior=north&&!turn?db().getItem(backup):null
      if(active&&active.raw===raw&&active.prior===prior)return active
      if(turn&&accepts(turn))return {raw,prior,turn,saved:true}
      const previous=decode(prior)
      return {raw,prior,turn:previous??create(),saved:false,recovered:!!previous}
    }catch{
      return {turn:active?.turn??create(),saved:false}
    }
  }
  function same(a,b){
    return !!a&&a.raw===b.raw&&a.prior===b.prior
  }
  // Previewing a manual save must never refresh an active board's write guard.
  function preview(){
    const expected=snapshot()
    return {turn:expected.turn,adopt(){
      if(!same(expected,snapshot()))return false
      active=expected
      return true
    }}
  }
  function load(){
    active=snapshot()
    return active.turn
  }
  function changed(){
    const latest=snapshot()
    return latest.raw!==undefined&&!same(active,latest)
  }
  // null means a competing edit. false means local-only progress.
  function save(turn){
    const latest=snapshot()
    if(latest.raw!==undefined&&!same(active,latest))return null
    try{
      const next=JSON.stringify(turn)
      if(!decode(next,north)||!accepts(turn))return false
      const raw=active?.raw
      active={...active,turn,saved:false}
      if(latest.raw===undefined)return false
      if(next!==raw&&JSON.stringify(decode(raw,north))!==next){
        if(north){
          if(!writeFront(turn,db(),raw))return changed()?null:false
        }else{
          if(db().getItem(key)!==raw)return null
          db().setItem(key,next)
        }
        active.raw=next
        active.prior=null
      }
      active.saved=true
      active.recovered=false
    }catch{return false}
    return true
  }
  function open(){
    load()
    const recovered=!!active.recovered
    if((active.raw===null&&active.prior===null)||recovered){
      if(save(active.turn)===null)load()
    }
    return {turn:active.turn,saved:active.saved,recovered}
  }
  return {load,open,preview,save,changed}
}
