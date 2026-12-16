import {berthCall,checkInLiners,extendCall} from './terminal.js'
import {clock} from './operations.js'

// The tug is released at the northern anchorage. A berth stop leaves a
// consignment behind if Bergen is still held at the cargo cutoff.
const cargoCutoff=150
const bound=direction=>direction==='south'?'Southbound':'Northbound'
export function shuttleOrder(group,time){
  const [,liner,tug]=group.members
  checkInLiners(group,time)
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
    const service=destination==='south'?berthCall(group,tug.id,time,120):null
    const departure=Math.max(due,service?.end??0)
    const delay=departure>due?'Crew busy. Southbound '+clock(departure)+' instead of '+clock(due):bound(destination)+' '+clock(due)
    if(trip?.cargo)group.cargoDeliveredAt=time
    const delivery=trip?.cargo?{delivered:true,cargoAt:trip.cargoAt}:{}
    trip={destination,due,departure,alongside:time,sailing:false,...delivery,
      stamp:time,message:'Puffin · '+arrival+'. '+delay+'.'}
    group.shuttle=trip
  }
  // Only accept a transfer at the start of the tug's turn. A late
  // consignment stays with the terminal for the next southbound visit.
  if(group.cargoPending&&trip.destination==='south'){
    const calls=group.terminal.calls
    const slot=calls.findLast(c=>c.id===tug.id)
    if(time===slot.start&&calls.some(c=>c.id===liner.id&&c.end<=time)){
      group.cargoPending=false
      const loading=extendCall(group,slot,180)
      const departure=Math.max(trip.due,loading.end)
      const changed=departure!==trip.departure?' instead of '+clock(trip.departure):''
      group.shuttle={...trip,cargo:true,cargoAt:time,cargoReadyAt:loading.end,priorDeparture:trip.departure,departure,stamp:time,
        message:'Puffin takes Bergen’s delayed cargo. Southbound '+clock(departure)+changed+'.'}
      return 'hold'
    }
  }
  if(time<trip.departure)return 'hold'
  group.shuttle={...trip,delivered:false,sailing:true,stamp:time,message:'Puffin · '+bound(trip.destination)+(trip.cargo?' with Bergen’s cargo.':'.')}
  return trip.destination
}

export function shuttleEvent(group,time){
  return group.shuttle?.stamp===time?group.shuttle.message:''
}
export function shuttleNotice(group){
  const trip=group?.shuttle
  if(!trip)return ''
  const route=bound(trip.destination)+(trip.sailing?' since ':' ')+clock(trip.departure)
  return route+(trip.departure>trip.due?' · Original '+clock(trip.due):'')
}

// The public handoff belongs to both ships and outlasts the tug's round trip.
export function cargoNotice(group,time){
  const trip=group.shuttle
  const label='Bergen cargo → Puffin · '
  if(group.cargoPending)return 'Bergen cargo waiting since '+clock(cargoCutoff)
  if(group.cargoDeliveredAt!=null)return 'Bergen cargo · Delivered '+clock(group.cargoDeliveredAt)
  if(!trip?.cargo)return ''
  const loaded=trip.sailing||time>=trip.cargoReadyAt
  const status=loaded?'Loaded '+clock(trip.cargoReadyAt):'Loading '+clock(trip.cargoAt)
  const change=trip.departure>trip.priorDeparture?
    '\nPuffin departure '+clock(trip.priorDeparture)+' → '+clock(trip.departure):''
  return label+status+change
}
