import {clock} from './operations.js'

// The tug is released at the northern anchorage. A berth stop leaves a
// consignment behind if Bergen is still held at the cargo cutoff.
const cargoCutoff=150
const bound=direction=>direction==='south'?'Southbound':'Northbound'
export function shuttleOrder(group,time){
  const [,liner,tug]=group.members
  let trip=group.shuttle
  if(!trip){
    if(time===cargoCutoff&&liner.job==='Port hold')group.cargoPending=true
    if(tug.job!=='At anchor'||tug.speed!==0)return null
  }
  if(trip?.sailing){
    const y=tug.y-group.north
    if(tug.speed!==0||(trip.destination==='south'?y>-1750:y<3420))return trip.destination
  }
  if(!trip||trip.sailing){
    const destination=trip?.destination==='south'?'north':'south'
    const due=Math.ceil((time+360)/60)*60
    const arrival=trip?(trip.cargo?'Cargo delivered':'Arrived')+' at '+trip.destination+' berth':'At north berth'
    group.shuttle={destination,due,departure:due,alongside:time,sailing:false,
      stamp:time,message:'Puffin · '+arrival+'. '+bound(destination)+' '+clock(due)+'.'}
    return 'hold'
  }
  if(group.cargoPending&&trip.destination==='south'&&time>=trip.alongside+60&&
     time+180<trip.departure&&liner.job==='At anchor'&&!liner.speed){
    group.cargoPending=false
    const departure=trip.due+180
    group.shuttle={...trip,cargo:true,departure,stamp:time,
      message:'Puffin takes Bergen’s delayed cargo. Southbound '+clock(departure)+' instead of '+clock(trip.due)+'.'}
  }
  if(time<trip.departure)return 'hold'
  group.shuttle={...trip,sailing:true,stamp:time,message:'Puffin · '+bound(trip.destination)+(trip.cargo?' with Bergen’s cargo.':'.')}
  return trip.destination
}

export function shuttleEvent(group,time){
  return group.shuttle?.stamp===time?group.shuttle.message:''
}
export function shuttleNotice(group){
  const trip=group?.shuttle
  if(!trip)return group?.cargoPending?'Bergen missed cargo cutoff · Awaiting collection':''
  const route=bound(trip.destination)+(trip.sailing?' since ':' ')+clock(trip.departure)
  return trip.cargo?'Bergen’s cargo · '+route+' instead of '+clock(trip.due):route
}
