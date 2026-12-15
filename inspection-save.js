import {measureTool} from './chart-measure.js'

// Optional chart state belongs to one exact journal, never to its backup.
const primary='abyss.single.1',key=primary+'.inspection'
function member(s,id){
  return s?.single&&typeof id==='string'&&s.battle?.convoy?.members?.some(v=>v.id===id)
}

export function inspectionSnapshot(storage){
  try{return (storage??globalThis.localStorage).getItem(key)}
  catch{return undefined}
}

// Called immediately after a successful save, inside the same write lock.
export function rememberInspection(s,id,storage,points){
  try{
    storage??=globalThis.localStorage
    // Remove stale points even when an identical journal is saved again.
    // Some storage adapters can overwrite a key but cannot remove it.
    if(storage.getItem(key)!==null){
      try{storage.removeItem(key)}catch{/* Verify below. */}
      if(storage.getItem(key)!==null)storage.setItem(key,'')
    }
    const line=measureTool()
    if(s?.single&&s.battle?.reports166)line.restore(points)
    const subject=member(s,id)?id:null
    if(!subject&&!line.completed.length)return !points?.length&&!storage.getItem(key)
    const raw=storage.getItem(primary)
    if(!raw)return false
    const packet=JSON.parse(raw)
    if(!Array.isArray(packet)||packet.length!==5||packet[1]!==s.battle.c.seed||packet[2]!==s.time)return false
    const value=JSON.stringify({raw,id:subject,points:line.completed})
    storage.setItem(key,value)
    return storage.getItem(key)===value&&(!points?.length||!!line.completed.length)
  }catch{return false}
}

export function restoredChart(slot,snapshot){
  const line=measureTool()
  let id=null
  if(slot?.raw&&slot.state&&!slot.recovered){
    try{
      const saved=JSON.parse(snapshot)
      if(saved?.raw===slot.raw){
        if(member(slot.state,saved.id))id=saved.id
        if(slot.state.single&&slot.state.battle?.reports166)line.restore(saved.points)
      }
    }catch{/* Unreadable annotations leave the battle intact. */}
  }
  return {id,points:line.completed,label:line.label}
}

export function restoredInspection(slot,storage){
  return restoredChart(slot,inspectionSnapshot(storage)).id
}
