import {clock,hullPercent,resultSheet} from './operations.js'
import {standing,threat,sectors} from './front.js'
import {roster,status} from './breakwater.js'
import {hullState} from './campaign.js'
import {modules} from './integrity.js'
import {regions} from './regions.js'
import {watchReport} from './voyage.js'

const signed=n=>n>0?'+'+n:String(n)
const shift=(from,to)=>signed(from)+' → '+signed(to)

function lineEffects(b,after){
  const before=b.c,push=threat(before)
  const rows=[[sectors[b.index],shift(before.front[b.index],after.front[b.index])]]
  if(push!==b.index)rows.push([sectors[push]+' push',shift(before.front[push],after.front[push])])
  else rows.push(['Push',after.front[push]<before.front[push]?'Lost one step':'Blocked'])
  rows.push(['Balance',shift(standing(before).balance,standing(after).balance)])
  return rows
}

function theatreEffects(b,after){
  const count=after.fleet.slice(0,3).filter(loss=>loss===2).length
  const done=after.fleet[b.index]===2
  const rows=[[roster[b.index].name,done?'Complete':after.result?'Incomplete':'Still open'],
    ['Assignments',count+' of 3 complete']]
  if(!after.result)rows.push(['Spare days',6-after.turn-(3-count)])
  if(b.c.voyage?.route==='tender'&&after.hull){
    rows.push(['Tender return',after.ammo+(after.ammo===1?' torpedo':' torpedoes')+' · '+after.repairs+(after.repairs===1?' kit':' kits')])
  }
  return rows
}

export function campaignResult(s,after,saved){
  const b=s.battle,c=b.c
  const area=regions[c.region]
  const meta=b.assigned?(area?area.name:'Breakwater')+' · '+roster[b.index].title+' · Day '+c.turn:
    'North Line · '+sectors[b.index]+' · Turn '+c.turn
  const cost=[
    ['Patrol time',clock(s.time)+(saved===null?'':b.assigned?' · 1 day':' · 1 turn')],
    ['Hull',hullPercent(c.hull)+' → '+hullPercent(s.hull)],
    ['Sable at exit',hullState(s)],
    ['Repair kits',c.repairs+' → '+s.repairs],
    ['Torpedoes',c.ammo+' → '+b.ammo]
  ]
  if(c.voyage)cost.push(['Approach',(c.voyage.route==='tender'?'Tender':'Direct')+' · '+clock(c.voyage.elapsed)])
  // Only the patrol is conclusive when another tab owns the saved turn.
  if(saved===null)return resultSheet(meta,cost,[['Campaign','Unchanged by this patrol']],'Save conflict')
  const effects=b.assigned?theatreEffects(b,after):lineEffects(b,after)
  if(after.result)effects.push([b.assigned?'Operation':'Campaign',after.result==='win'?'Won':'Lost'])
  else effects.push([b.assigned?'Next day':'Next turn',after.turn+' / '+(b.assigned?5:12)])
  const detail=after.result?after.reason:b.assigned?after.report:''
  return resultSheet(meta,cost,effects,saved?'Confirmed':'This session only')+
    (detail?`<p class="campaignEffect">${detail}</p>`:'')
}

export function patrolNotes(s,after,saved){
  const b=s.battle
  const notes=modules(b.own).filter(m=>m.bad).map(m=>m.name+' · '+m.status)
  if(b.drive)notes.push('Drive cooldowns · '+b.drive.trips)
  if(b.assigned){
    notes.push(...s.contacts.map(v=>v.name+' · '+status(v)))
    if(saved!==null&&b.c.voyage&&after.hull)notes.push('Port · '+hullState(after)+' · '+watchReport(after))
  }else notes.push(b.rival+' · '+(b.sunk?'Sunk':'Survived'))
  return notes
}
