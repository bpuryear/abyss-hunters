import {measureTool} from './chart-measure.js'

// Optional chart state belongs to one exact journal per slot.
const primary='abyss.single.1',key=primary+'.inspection'
function member(s,id){
  return s?.single&&typeof id==='string'&&s.battle?.convoy?.members?.some(v=>v.id===id)
}

export function inspectionSnapshot(storage){
  try{return (storage??globalThis.localStorage).getItem(key)}
  catch{return undefined}
}

// Keep one generation, even when repeatedly saving the same journal.
// Never let an unrotated primary annotation stand in for a recovered one.
function previousChart(snapshot,prior){
  if(!prior)return
  try{
    const saved=JSON.parse(snapshot)
    const old=saved?.backup?.raw===prior?saved.backup:saved
    if(old?.raw===prior)return {raw:prior,id:old.id,points:old.points}
  }catch{/* Malformed annotations must not block a fresh save. */}
}

// Called immediately after a successful save, inside the same write lock.
export function rememberInspection(s,id,storage,points){
  try{
    storage??=globalThis.localStorage
    // Remove stale points even when an identical journal is saved again.
    // Some storage adapters can overwrite a key but cannot remove it.
    const snapshot=storage.getItem(key)
    if(snapshot!==null){
      try{storage.removeItem(key)}catch{/* Verify below. */}
      if(storage.getItem(key)!==null)storage.setItem(key,'')
    }
    const line=measureTool()
    if(s?.single&&s.battle?.reports166)line.restore(points)
    const subject=member(s,id)?id:null
    const raw=storage.getItem(primary),prior=storage.getItem(primary+'.backup')
    const annotated=subject||line.completed.length
    const current=annotated?{raw,id:subject,points:line.completed}:{}
    // A re-saved recovery may put an identical journal in both slots.
    const backup=raw===prior?(annotated?current:undefined):previousChart(snapshot,prior)
    if(!annotated&&!backup)return !points?.length&&!storage.getItem(key)
    if(!raw)return false
    const packet=JSON.parse(raw)
    if(!Array.isArray(packet)||packet.length!==5||packet[1]!==s.battle.c.seed||packet[2]!==s.time)return false
    let value=JSON.stringify({...current,backup})
    try{storage.setItem(key,value)}
    catch{
      if(!backup)return false
      if(!annotated)return !points?.length&&!storage.getItem(key)
      value=JSON.stringify(current)
      storage.setItem(key,value)
    }
    return storage.getItem(key)===value&&(!points?.length||!!line.completed.length)
  }catch{return false}
}

export function restoredChart(slot,snapshot){
  const line=measureTool()
  let id=null
  if(slot?.raw&&slot.state){
    try{
      const data=JSON.parse(snapshot)
      const saved=slot.recovered?data?.backup:data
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
