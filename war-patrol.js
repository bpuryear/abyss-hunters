import {holdingFire} from './escort-response.js'
import {speedLimit} from './speed-limit.js'
import {bayNames,openBay,waterReadout} from './integrity.js'
import {campaignStamp,nextMorning,readyAt} from './captain-calendar.js'

// Fictional displacement figures for these two naval contacts, in tonnes.
// Reports are derived from the simulated engagement, never from saved totals.
export const targets={
  C04:{name:'Petrel',type:'attack submarine',tonnes:3200},
  C05:{name:'Kelda',type:'naval transport',tonnes:8400}
}
export const warOrders={
  wolf:{id:'C04',title:'Hunt Petrel',brief:'An enemy attack submarine is hunting the reinforcement convoy. Sink Petrel before returning to Faslane.'},
  raider:{id:'C05',title:'Intercept Kelda',brief:'Enemy naval transport Kelda is carrying reinforcements to the front. Sink her and return to Faslane.'},
  pursuit:{id:'C05',title:'Pursue Kelda',brief:'Your sighting replaced Intercept Kelda with this pursuit. Fleet has reacquired the transport. The track expires three minutes after departure. Sink Kelda and return to Faslane.'},
  sweep:{title:'Free patrol',brief:'Return at will.'}
}
// Public departure roster only. A listed vessel still needs a current report.
export function patrolTargets({sunk,service}){
  return Object.keys(targets).filter(id=>!sunk.includes(id)&&!service?.repairs.includes(id))
}
export function optionalTargetLine(ids){
  if(!ids.length)return 'No listed targets · Weapons cannot fire'
  return (ids.length===1?'Optional target · ':'Optional targets · ')+ids.map(id=>targets[id].name).join(' or ')
}
export function availableOrders(sunk,first){
  const follow=first?.exit&&first.sighting?.id==='C05'
  const listed=patrolTargets({sunk,service:first?.service})
  return ['wolf',follow?'pursuit':'raider','sweep'].filter(key=>!warOrders[key].id||listed.includes(warOrders[key].id))
}
// Fictional overnight service. Use the yard's existing hull and kit rates.
// Ordinary torpedoes and Heavy are campaign stores. VLS has its own reload.
export const vlsReloadHours=2
export function yardWork({kits,points,faults,reload},bays=[]){
  const jobs=[['Inspection',7200]]
  if(points)jobs.push(['hull repairs',readyAt({time:0,yard:{points,kits:0}})])
  if(kits)jobs.push(['replace '+kits+' repair kit'+(kits===1?'':'s'),readyAt({time:0,yard:{points:0,kits}})])
  if(faults)jobs.push([bays.length?bays.join(' and ')+' repairs':'system repairs',faults*10800])
  if(reload)jobs.push(['reload VLS',vlsReloadHours*3600])
  return jobs
}

function servicePlan(s,damaged,sunk){
  const b=s.battle,c=b.career
  if(c.second||c.legacyStores||!Object.hasOwn(b,'incoming')||s.result!=='win')return
  const kits=2-s.repairs,points=100-s.hull
  const faults=b.own.drive+b.own.helm+b.own.trim
  const seconds=yardWork({kits,points,faults,reload:b.vlsSpent}).reduce((sum,[,time])=>sum+time,0)
  const delay=Math.max(0,s.time+seconds-nextMorning)
  return {ammo:b.ammo,stock:[...b.wake.stock],card:b.wake.card,kits,points,faults,
    reload:!!b.vlsSpent,seconds,delay,repairs:[...damaged],sunk:[...sunk],heavy:c.heavySpent,
    mission:c.mission,returnAt:s.time,arrived:b.convoy.arrivedAt??null}
}

// Rebuild public events for the debrief. A patch may predate another
// hit, and a hit alone does not establish why Sable was lost.
function damageRecord(s){
  if(!s.result)return {}
  const {incoming,response,patch}=s.battle
  const incidents=[]
  if(response?.outcome==='hit')incidents.push({at:response.at,line:'Depth charges hit Sable'})
  if(incoming?.phase==='hit')incidents.push({at:incoming.at,line:'Torpedo hit Sable'})
  if(patch?.finished&&patch.result)
    incidents.push({at:patch.finished,line:patch.result.split('.')[0]})
  const loss=s.result==='loss'&&!s.hull&&s.reason?.startsWith('Sable was lost. ')
    ?s.reason.slice('Sable was lost. '.length):''
  return {...(incidents.length?{incidents:incidents.sort((a,b)=>a.at-b.at)}:{}),...(loss?{loss}:{})}
}

export function warReport(s){
  const sunk=[],damaged=[]
  for(const v of s.contacts){
    if(!Object.hasOwn(targets,v.id)||!v.loss||s.battle.career.sunk.includes(v.id))continue
    if(v.loss===2)sunk.push(v.id)
    else damaged.push(v.id)
  }
  // The journal owns the return position. Never derive it from the next assignment.
  const chart={region:s.battle.relief164,index:s.battle.index,x:s.goal.x,y:s.goal.y}
  const sighting=s.battle.career.sighting
  const service=servicePlan(s,damaged,sunk)
  // A final return has no yard plan. Reconstruct the boat's condition
  // independently and keep it out of the next journal's service checksum.
  const {own,pumping}=s.battle
  const repairBays=s.result==='win'?bayNames.filter((_,i)=>openBay(own,i)):[]
  const damage=damageRecord(s)
  if(repairBays.length||s.result==='win'&&own.water){
    damage.repairBays=repairBays
    const {trend,level}=waterReadout(own,s.repairing,pumping)
    const limit=speedLimit(s)
    damage.atReturn={trend,level,pumping:!!pumping,cap:limit.cause?limit.max:null}
  }
  return {chart,...damage,...(service?{service}:{}),...(sighting?{sighting:{...sighting}}:{}),stamp:campaignStamp(s,true),mission:s.battle.career.mission,heavySpent:s.battle.career.heavySpent,sunk,damaged,time:s.time,exit:s.result==='win'?s.goal.name:null,hull:s.hull}
}
export const displacement=ids=>[...new Set(ids)].reduce((sum,id)=>sum+targets[id].tonnes,0)
export const warPatrolLimit=2
export const tourOver=reports=>reports.length>=warPatrolLimit||reports[0]?.service?.delay>=nextMorning||reports.some(r=>!r.exit)||reports.flatMap(r=>r.sunk).length===2

export function heavyStore(spent,ammo){
  if(spent)return 'Heavy upgrade spent'
  return ammo===0?'Heavy unused · Needs 1 torpedo':'Heavy upgrade available'
}

export const vlsStock=b=>b.vlsSpent?'0 VLS rounds':'1 VLS round'

// Use the public roster, never the inspected hull or the hidden loss state.
// Older journals can exclude Kelda even when she is still afloat.
export function vlsRule(b,remaining,subject='Kelda'){
  if(holdingFire(b))return 'Hold fire'
  if(remaining.includes('C05'))return 'Kelda only'
  if(b.career.sunk.includes('C05'))return subject+' sunk'
  if(b.career.service?.repairs.includes('C05'))return subject+' under repair'
  return 'No eligible target'
}

export function vlsLimit(b,remaining){
  if(b.vlsSpent||!remaining)return ''
  return ' ('+vlsRule(b,remaining)+')'
}

export function warInventory(b,planning=false,remaining){
  const vls=vlsStock(b)+vlsLimit(b,remaining)
  let heavy=heavyStore(b.career.heavySpent,b.ammo)
  if((holdingFire(b)||remaining?.length===0)&&!b.career.heavySpent)heavy='Heavy upgrade retained'
  else if(planning&&b.ammo&&!b.career.heavySpent){
    heavy=patrolTargets(b.career).length?
      'Weapons → Heavy · '+(b.career.second?'1 upgrade left':'1 launch across both patrols'):
      'Heavy unused · No eligible target'
  }
  return `${b.ammo} torpedo${b.ammo===1?'':'es'} · ${vls} · ${heavy}`
}
