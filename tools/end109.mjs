// From the game root run node tools/end109.mjs > end109.json
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
const [{crewDrill},{order,step},{respond,assignWatch}]=await Promise.all(
  ['single-check.js','sim.js','combat-watch.js'].map(x=>import(resolve(x))))
const initial=crewDrill().state
const plans=['quartersThenWorkshop','stores','pumpNow','automaticPump','idle']
function play(plan){
  const {state:s}=crewDrill()
  assert.deepEqual(s,initial)
  const snapshots=[]
  const b=s.battle
  function sample(tag){
    snapshots.push({time:s.time,tag,water:b.own.water,rooms:b.own.rooms.slice(),kits:s.repairs,pumping:!!b.pumping,
      watch:b.watchJob??'hold',active:b.support.active,left:b.support.left,progress:b.support.progress.slice()})
  }
  sample('start')
  if(plan==='quartersThenWorkshop')assert.ok(order(s,'support',1))
  if(plan==='stores')assert.ok(order(s,'support',2))
  if(plan==='automaticPump')assert.ok(assignWatch(s,'pump'))
  else if(plan!=='idle')assert.ok(order(s,'pump'))
  const incidents=[]
  let spent=0,gained=0,automaticAt=null
  while(!s.result){
    const kits=s.repairs,active=b.support.active,watch=b.watchJob,time=s.time
    if(plan==='quartersThenWorkshop'&&time===198)assert.ok(order(s,'support',0))
    step(s)
    respond(s)
    assert.equal(s.time,time+1)
    assert.ok(s.time<=s.deadline)
    if(watch==='pump'&&b.watchJob==='hold')automaticAt=s.time
    if(kits<s.repairs)gained+=s.repairs-kits
    if(kits>s.repairs)spent+=kits-s.repairs
    const incident=b.lastOwn===s.time
    if(incident)incidents.push(s.time)
    if(s.result||incident||kits!==s.repairs||active!==b.support.active||[198,213,240,243].includes(s.time))
      sample(s.result?'end':incident?'incident':active!==b.support.active?'crew change':'sample')
  }
  return {plan,result:s.result,reason:s.reason,time:s.time,incidents,automaticAt,spent,gained,kits:s.repairs,water:b.own.water,snapshots}
}
const trials=plans.map(play)
console.log(JSON.stringify({method:'Coastal encounter 1. Restore the same Workshop hold at 183 seconds. Both job switches start pumps immediately. Resume Workshop at 198 after Quarters. Controls keep Workshop with immediate pump, a one-shot automatic pump at the next incident, or no new order. No player intervention thereafter. Time in seconds. Water out of 600. Rooms in order Drive, Helm, Trim. Job indices Workshop 0, Quarters 1, Stores 2 and idle -1.',deadline:initial.deadline,trials},null,2))
