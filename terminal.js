import {clock} from './operations.js'

// Separate moorings share a single work crew. Calls occupy [start,end).
// The fixed member order breaks simultaneous arrivals. Append rather than
// mutate so forecasts and earlier presentation frames can share the ledger.
export function berthCall(group,id,at,seconds){
  const calls=group.terminal?.calls??[]
  const start=Math.max(at,calls.at(-1)?.end??at)
  const call={id,at,start,end:start+seconds}
  group.terminal={calls:[...calls,call]}
  return call
}

// Rebook only the unserved tail. Later vessels keep their original
// check-in times and absorb any free time between jobs.
export function extendCall(group,slot,seconds){
  const calls=group.terminal.calls
  const index=calls.indexOf(slot)
  group.terminal={calls:calls.slice(0,index)}
  const extended=berthCall(group,slot.id,slot.at,slot.end-slot.start+seconds)
  for(const next of calls.slice(index+1))
    berthCall(group,next.id,next.at,next.end-next.start)
  return extended
}

export function checkInLiners(group,time){
  for(let i=0;i<2;i++){
    const v=group.members[i]
    if(v.job==='At anchor'&&v.speed===0&&!group.terminal?.calls.some(c=>c.id===v.id))
      berthCall(group,v.id,time,240)
  }
}

export function terminalNotice(group,id,time){
  const calls=group.terminal?.calls
  const index=calls?.findLastIndex(c=>c.id===id)
  if(index==null||index<0)return ''
  const call=calls[index]
  if(time<call.at)return ''
  if(time<call.start){
    const ahead=calls.slice(0,index).filter(c=>c.end>time)
    const names=ahead.map(c=>group.members.find(v=>v.id===c.id).name)
    return 'After '+names.join(', ')+' · Crew starts '+clock(call.start)
  }
  if(time<call.end)return 'North berth · Crew until '+clock(call.end)
  if(id==='G3'&&(group.shuttle?.sailing||group.shuttle?.destination==='north'))return ''
  return 'North berth · Finished '+clock(call.end)
}
