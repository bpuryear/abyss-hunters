// node tools/budget143.mjs > /tmp/budget143.json
import assert from 'node:assert/strict'
import {drawDeparture} from '../ocean-choice.js'
import {startEncounter} from '../planner.js'
import {order,step} from '../sim.js'
import {pilotOutlook} from '../pilot-outlook.js'
import {recalled} from '../patrol-duty.js'
import {select,staffed} from './north123.mjs'

const interval=process.argv.includes('--tick')?1:5
const initial=0x143c0ffe
let state=initial
function next(){
  state^=state<<13;state^=state>>>17;state^=state<<5
  return state>>>0
}
const seeds=Array.from({length:128},()=>drawDeparture(true,null,next))
assert.equal(new Set(seeds).size,seeds.length)
function advance(s,time){
  while(!s.result&&s.time<time)step(s)
  assert.ok(!s.result&&s.time===time)
}
function run(start,lane,budget){
  const s=structuredClone(start)
  if(!!s.battle.traffic.diverted!==(lane==='outer'))assert.equal(order(s,'divert'),true)
  if(!s.battle.guided)order(s,'guide')
  let commands=0
  function set(kn){
    order(s,'speed',kn)
    assert.equal(s.targetSpeed,kn)
    commands++
  }
  set(budget===1?16:20)
  while(!s.result&&s.time<s.deadline){
    step(s)
    if(!s.result&&commands<budget&&s.battle.guided&&(s.time-start.time)%interval===0){
      const heat=Math.floor(s.battle.drive.heat)
      if(s.targetSpeed===20&&heat>=80)set(16)
      else if(s.targetSpeed===16&&heat<=15)set(20)
    }
  }
  assert.ok(commands<=budget)
  assert.ok(['win','loss'].includes(s.result))
  return {win:s.result==='win',time:s.time,commands,trips:s.battle.drive.trips-start.battle.drive.trips}
}
const policies={fixed:1,oneBurst:2,twoBursts:4,unlimited:Infinity}
function aggregate(){
  const totals={}
  for(const name of Object.keys(policies)){
    totals[name]={wins:0,trips:0,commands:0,maxCommands:0,gainsVsFixed:[],lossesVsFixed:[],gainsVsPrior:[],lossesVsPrior:[]}
  }
  return {count:0,totals,changed:[]}
}
const leave=aggregate(),board=aggregate()
for(const seed of seeds){
  const s=startEncounter(seed,false,0,true,'ocean112','auto')
  assert.equal(s.battle.duty.mode,'sealed')
  select(s,staffed(s))
  advance(s,60)
  if(recalled(s))continue
  order(s,'speed',0)
  advance(s,180)
  const north=pilotOutlook(s,false),outer=pilotOutlook(s,true)
  for(const [key,stats] of [['now',leave],['later',board]]){
    const lane=(north[key]??Infinity)<=(outer[key]??Infinity)?'north':'outer'
    if(key==='later'){
      assert.equal(order(s,'takePilot'),true)
      advance(s,315)
      assert.equal(s.battle.duty.boarding,'aboard')
    }
    stats.count++
    const results={}
    let prior
    for(const [k,budget] of Object.entries(policies)){
      const result=results[k]=run(s,lane,budget)
      const row=stats.totals[k]
      row.wins+=Number(result.win)
      row.trips+=result.trips
      row.commands+=result.commands
      row.maxCommands=Math.max(row.maxCommands,result.commands)
      if(result.win!==results.fixed.win)row[result.win?'gainsVsFixed':'lossesVsFixed'].push(seed)
      if(prior&&result.win!==prior.win)row[result.win?'gainsVsPrior':'lossesVsPrior'].push(seed)
      prior=result
    }
    if(Object.values(results).some(v=>v.win!==results.fixed.win)){
      const finishes=Object.fromEntries(Object.entries(results).map(([k,v])=>[k,v.win?v.time:null]))
      stats.changed.push({seed,lane,finishes})
    }
  }
}
assert.equal(leave.count,board.count)
console.log(JSON.stringify({
  source:'Sealed drawDeparture xorshift32 0x'+initial.toString(16),draws:seeds.length,excludedRecalls:seeds.length-leave.count,
  method:'Auto 16 kn to posted short lane, stop on relief at 01:00. At 03:00 choose earlier 16 kn estimate per departure time, North on ties. Leave now or take pilot and sail at 05:15. Same lane for all four policies in each arm. Fixed orders 16 kn once. Variable starts at 20 kn and checks displayed heat every '+interval+' simulated second(s) while Auto is active. Drop to 16 kn at 80% or above and restore 20 kn at 15% or below. Commands count explicit speed orders from departure, including the first. One and two bursts stop issuing orders at 2 and 4 commands respectively. Unlimited cycles until Auto disengages. Prior compares each policy against the preceding one in this sequence. Finishes are seconds, null for losses.',
  limitations:'Scripted relief only. No later route changes. Repeated speed orders assume prompt responses. Both arms use the same departure seeds. No player workload or preference measurement.',
  leave,board
},null,2))
