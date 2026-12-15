// Optional UI state only. Never change the battle journal or its backup.
// The complete journal distinguishes even same-second saves with new orders.
const primary='abyss.single.1',key=primary+'.inspection'
function member(s,id){
  return s?.single&&typeof id==='string'&&s.battle?.convoy?.members?.some(v=>v.id===id)
}

// Called immediately after a successful save, inside the same write lock.
export function rememberInspection(s,id,storage){
  try{
    storage??=globalThis.localStorage
    // Drop a previous subject even when replacing it runs out of space.
    storage.removeItem(key)
    if(!member(s,id))return
    const raw=storage.getItem(primary)
    if(!raw)return
    const packet=JSON.parse(raw)
    if(!Array.isArray(packet)||packet.length!==5||packet[1]!==s.battle.c.seed||packet[2]!==s.time)return
    storage.setItem(key,JSON.stringify({raw,id}))
  }catch{/* A missing preference must never invalidate a successful save. */}
}

export function restoredInspection(slot,storage){
  if(slot?.recovered||!slot?.raw||!slot.state)return null
  try{
    storage??=globalThis.localStorage
    const saved=JSON.parse(storage.getItem(key))
    if(saved?.raw===slot.raw&&member(slot.state,saved.id))return saved.id
  }catch{/* Continue on the standard chart if storage is unavailable. */}
  return null
}
