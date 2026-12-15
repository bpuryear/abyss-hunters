// node tools/variable142.mjs > /tmp/variable142.json
import assert from 'node:assert/strict'
import {drawDeparture} from '../ocean-choice.js'
import {startEncounter} from '../planner.js'
import {order,step} from '../sim.js'
import {pilotOutlook} from '../pilot-outlook.js'
import {recalled} from '../patrol-duty.js'
import {select,staffed} from './north123.mjs'

const initial=0x142c0ffe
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
function run(start,lane,variable){
  const s=structuredClone(start)
  if(!!s.battle.traffic.diverted!==(lane==='outer'))assert.equal(order(s,'divert'),true)
  if(!s.battle.guided)order(s,'guide')
  let commands=0
  function set(kn){
    order(s,'speed',kn)
    assert.equal(s.targetSpeed,kn)
    commands++
  }
  set(variable?20:16)
  while(!s.result&&s.time<s.deadline){
    step(s)
    if(!s.result&&variable&&s.battle.guided&&(s.time-start.time)%5===0){
      const heat=Math.floor(s.battle.drive.heat)
      if(s.targetSpeed===20&&heat>=80)set(16)
      else if(s.targetSpeed===16&&heat<=15)set(20)
    }
  }
  assert.ok(['win','loss'].includes(s.result))
  return {win:s.result==='win',time:s.time,commands,trips:s.battle.drive.trips-start.battle.drive.trips}
}
function aggregate(){
  const total=()=>({wins:0,trips:0,commands:0,maxCommands:0})
  return {count:0,fixed:total(),variable:total(),both:0,neither:0,variableOnly:[],fixedOnly:[],secondsSavedOnJointWins:0}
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
    const fixed=run(s,lane,false),variable=run(s,lane,true)
    stats.count++
    for(const [k,result] of Object.entries({fixed,variable})){
      stats[k].wins+=Number(result.win)
      stats[k].trips+=result.trips
      stats[k].commands+=result.commands
      stats[k].maxCommands=Math.max(stats[k].maxCommands,result.commands)
    }
    if(fixed.win&&variable.win){
      stats.both++
      stats.secondsSavedOnJointWins+=fixed.time-variable.time
    }else if(!fixed.win&&!variable.win)stats.neither++
    else stats[fixed.win?'fixedOnly':'variableOnly'].push({seed,lane,fixed,variable})
  }
}
console.log(JSON.stringify({
  source:'Sealed drawDeparture xorshift32 0x'+initial.toString(16),draws:seeds.length,excludedRecalls:seeds.length-leave.count,
  method:'Auto 16 kn to posted short lane, stop on relief at 01:00. At 03:00 choose earlier 16 kn estimate per departure time, North on ties. Leave now or take pilot and sail at 05:15. Same lane in both speed trials. Fixed orders 16 kn once. Variable starts at 20 kn and checks displayed heat every five seconds while Auto is active. Drop to 16 kn at 80% or above and restore 20 kn at 15% or below. Commands count explicit speed orders from departure, including the first. Positive seconds saved favor variable.',
  limitations:'Scripted relief only. No later route changes. Repeated speed orders assume prompt responses. Both arms use the same departure seeds. No player workload or preference measurement.',
  leave,board
},null,2))
