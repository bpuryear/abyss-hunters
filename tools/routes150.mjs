import {inside} from '../battle.js'
import {startEncounter} from '../planner.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import {supportState} from '../support.js'
import {patchOffer} from '../patch.js'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
// Adapt crew149's repair routine by suppressing 16 kn restarts on station. Start interventions only once Kelda diverts.
const legacy=process.argv.includes('--legacy')
function play(base,file){
  const s=structuredClone(base),b=s.battle
  let orders=0,held=0
  function issue(key,value){
    assert.ok(order(s,key,value)||key==='repair'&&s.repairing||key==='speed'&&s.targetSpeed===value)
    orders++
  }
  issue(file?'fileDiversion':'withdraw')
  let restart=false
  while(!s.result&&s.time<s.deadline){
    if(b.own.water>0&&b.support.active<0&&supportState(s,2).available)issue('support',2)
    if(restart&&!s.repairing){
      if(!legacy&&inside(s))held++
      else issue('speed',16)
      restart=false
    }
    if(s.time-b.lastOwn>=5&&!s.repairing&&!b.patch?.remaining){
      const offer=patchOffer(s)
      if(offer&&!offer.unsafe)issue('patch')
      else if((b.own.drive||b.own.helm||b.own.trim)&&s.repairs&&s.deadline-s.time>=60){
        issue('repair')
        restart=true
      }
    }
    step(s)
    respond(s)
  }
  assert.ok(s.result)
  return {end:s.result==='win'?'credit':b.returned?'home':s.hull?'timeout':'lost',time:s.time,orders,held}
}
function route(seed,outer){
  const s=startEncounter(seed,outer,2,true,'kelda147','auto')
  const b=s.battle
  assert.equal(b.traffic.diverted,outer)
  assert.ok(b.guided)
  while(!s.result&&!['Delivered','Diverted'].includes(b.cargo.state))step(s)
  const row={cargo:b.cargo.state,at:s.time}
  if(row.cargo==='Diverted'){
    assert.ok(!s.result)
    row.file=play(s,true)
    row.withdraw=play(s,false)
  }
  return row
}
const previous=new Set(['paired','fresh','reserve'].flatMap(file=>
  JSON.parse(readFileSync(new URL('../docs/evidence/core147/'+file+'.json',import.meta.url))).runs.map(r=>r.seed)))
let seed=0x150affe
const rows=[]
for(let i=0;i<128;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  assert.ok(!previous.has(seed))
  rows.push({seed,north:route(seed,false),outer:route(seed,true)})
}
function counts(keys){
  const totals={}
  for(const key of keys)totals[key]=(totals[key]||0)+1
  return totals
}
function timing(seconds){
  if(!seconds.length)return null
  seconds.sort((a,b)=>a-b)
  const mid=Math.floor(seconds.length/2)
  return {min:seconds[0],median:(seconds[mid]+seconds[seconds.length-1-mid])/2,max:seconds.at(-1)}
}
function outcomes(runs){
  return {
    diversions:runs.length,
    heldRestarts:runs.reduce((sum,r)=>sum+r.file.held+r.withdraw.held,0),
    at:timing(runs.map(r=>r.at)),
    fileWithdraw:counts(runs.map(r=>r.file.end+'/'+r.withdraw.end)),
    fileCreditTime:timing(runs.filter(r=>r.file.end==='credit').map(r=>r.file.time)),
    withdrawHomeTime:timing(runs.filter(r=>r.withdraw.end==='home').map(r=>r.withdraw.time))
  }
}
const paired=rows.filter(r=>r.north.file&&r.outer.file)
const summary={
  restartInside:legacy,
  starts:rows.length,
  northOuterCargo:counts(rows.map(r=>r.north.cargo+'/'+r.outer.cargo)),
  north:outcomes(rows.map(r=>r.north).filter(r=>r.file)),
  outer:outcomes(rows.map(r=>r.outer).filter(r=>r.file)),
  common:{
    count:paired.length,
    sameTime:paired.filter(r=>r.north.at===r.outer.at).length,
    northOuterFile:counts(paired.map(r=>r.north.file.end+'/'+r.outer.file.end)),
    northOuterWithdraw:counts(paired.map(r=>r.north.withdraw.end+'/'+r.outer.withdraw.end)),
    outerMinusNorthCreditTime:timing(paired.filter(r=>r.north.file.end==='credit'&&r.outer.file.end==='credit').map(r=>r.outer.file.time-r.north.file.time))
  }
}
console.log(JSON.stringify({summary,rows}))
