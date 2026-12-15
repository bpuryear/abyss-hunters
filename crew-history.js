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

export function crewRows(crew){
  return workrooms.map((name,i)=>{
    const water=crew.rooms[i],closed=water>=closedAt
    const done=crew.progress[i],left=seconds[i]-done,short=left-crew.left
    const status=!left?'Done':crew.active===i?(closed?'Held':'Working'):
      short>0?(closed?'Closed · ':'')+short+'s short':closed?'Closed':done?'Saved':'Ready'
    const percent=water===1?'&lt;1':Math.floor(water/2)
    return `<tr class="${!left?'finished':short>0||closed?'limited':crew.active===i?'working':''}">
      <th scope="row">${name}</th><td>${bayNames[i]} ${percent}%</td>
      <td>${done}s</td><td>${left}s</td><td>${status}</td></tr>`
  }).join('')
}
