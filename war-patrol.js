import {campaignStamp} from './captain-calendar.js'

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
  sweep:{title:'Free patrol',brief:'Search the Norwegian Sea. You may engage either listed enemy vessel or break contact and return.'}
}
export function availableOrders(sunk,first){
  const follow=first?.exit&&first.sighting?.id==='C05'
  return ['wolf',follow?'pursuit':'raider','sweep'].filter(key=>!sunk.includes(warOrders[key].id))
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
  return {chart,...(sighting?{sighting:{...sighting}}:{}),stamp:campaignStamp(s,true),mission:s.battle.career.mission,heavySpent:s.battle.career.heavySpent,sunk,damaged,time:s.time,exit:s.result==='win'?s.goal.name:null,hull:s.hull}
}
export const displacement=ids=>[...new Set(ids)].reduce((sum,id)=>sum+targets[id].tonnes,0)
export const tourOver=reports=>reports.length===2||reports.some(r=>!r.exit)||reports.flatMap(r=>r.sunk).length===2

export function warInventory(b){
  return `${b.ammo} torpedo${b.ammo===1?'':'es'} · ${b.vlsSpent?'VLS spent':'1 VLS'} · Heavy upgrade ${b.career.heavySpent?'spent':'available'}`
}
