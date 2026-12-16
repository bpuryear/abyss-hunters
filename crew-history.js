import {bayNames} from './integrity.js'
import {closedAt,seconds,workrooms} from './support.js'

// Change markers belong to recorded samples. A switch takes effect on
// the tick following the order, the same convention as the depth trace.
export function crewChanges(frames){
  const times=[]
  let previous
  for(const {time,crew} of frames){
    if(!crew)continue
    if(!previous||crew.active!==previous.active||crew.rooms.some((water,i)=>
      (water>=closedAt)!==(previous.rooms[i]>=closedAt)||
      (crew.left+crew.progress[i]<seconds[i])!==(previous.left+previous.progress[i]<seconds[i])
    ))times.push(time)
    previous=crew
  }
  return times
}

export function crewRows(crew,lost=false){
  return workrooms.map((name,i)=>{
    const water=crew.rooms[i],closed=water>=closedAt
    const done=crew.progress[i],left=seconds[i]-done,short=left-crew.left
    const status=!left?'Done':lost?'Stopped':crew.active===i?(closed?'Held':'Working'):
      short>0?(closed?'Closed · ':'')+short+'s short':closed?'Closed':done?'Saved':'Ready'
    const percent=water===1?'&lt;1':Math.floor(water/2)
    return `<tr class="${!left?'finished':short>0||closed?'limited':crew.active===i?'working':''}">
      <th scope="row">${name}</th><td>${bayNames[i]} ${percent}%</td>
      <td>${done}s</td><td>${left}s</td><td>${status}</td></tr>`
  }).join('')
}

// The debrief marks the decision before its first tick, so Retry can
// still change the order. Flooding and budget changes belong to the
// sample on which the change became visible.
export function crewOrder(crew,next){
  if(!crew||!next)return
  const advanced=next.progress.findIndex((v,i)=>v>crew.progress[i])
  const job=advanced>=0?advanced:next.active
  if(job!==crew.active)return job
}

export function crewNotes(previous,frame,following){
  const crew=frame.crew
  if(!crew||frame.status==='Lost')return []
  const notes=[]
  const before=previous?.crew,next=following?.crew
  if(before)workrooms.forEach((name,i)=>{
    if(!crew.progress[i]&&crew.active!==i||crew.progress[i]===seconds[i])return
    const wet=crew.rooms[i]>=closedAt
    if(wet&&before.rooms[i]<closedAt&&crew.active===i)notes.push(name+' water hold')
    if(!wet&&before.rooms[i]>=closedAt)notes.push(name+(crew.active===i?' resumed':' reopened'))
    const short=seconds[i]-crew.progress[i]-crew.left
    if(short>0&&before.progress[i]+before.left>=seconds[i])notes.push(name+' now '+short+'s short')
  })
  const job=crewOrder(crew,next)
  if(job>=0)notes.push('Ordered '+workrooms[job])
  else if(job===-1&&following.status!=='Lost')notes.push('Paused '+workrooms[crew.active])
  return notes
}

// The last recorded second precedes any new order issued while paused.
export function crewCaption(frame,state){
  const active=state.battle?.support?.active
  if(frame.time===state.time&&frame.crew&&active!=null&&active!==frame.crew.active){
    return active<0?'Order · Pause support next second':'Order · '+workrooms[active]+' next second'
  }
  return '50% water holds work. Switching keeps time spent.'
}
