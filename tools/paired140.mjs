// node tools/paired140.mjs > /tmp/paired140.json
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {drawDeparture} from '../ocean-choice.js'
import {pilotOutlook} from '../station-review.js'
import {startEncounter} from '../planner.js'
import {order,step} from '../sim.js'
import {recalled} from '../patrol-duty.js'
import {select,staffed,finish} from './north123.mjs'

const check=process.argv.includes('--check')
const fresh=check||process.argv.includes('--fresh')
let state=check?0xb195d0d1:0x140beef
function next(){
  state^=state<<13;state^=state>>>17;state^=state<<5
  return state>>>0
}
const source=fresh?'xorshift32 0x'+state.toString(16):'docs/evidence/core137/holdout.json'
const {pairs,trials,scores}=fresh?{pairs:Array.from({length:128},()=>[0,0]),trials:[]}:JSON.parse(readFileSync(new URL('../'+source,import.meta.url)))
const seeds=pairs.map(([a,b])=>{
  if(fresh)return drawDeparture(true,null,next)
  const draws=[a/3,b/3]
  return drawDeparture(true,null,()=>draws.shift())
})
assert.equal(seeds.length,128)
assert.equal(new Set(seeds).size,128)
const policies=['north','outer','review']
const won=r=>r.result==='win'
function sail(s){
  const branches=Object.fromEntries(policies.map(policy=>[policy,finish(s,policy)]))
  const wins=['north','outer'].filter(lane=>won(branches[lane]))
  return {...branches,wins}
}
const rows=[]
for(const seed of seeds){
  const archived=trials.find(t=>t.seed===seed)
  const s=startEncounter(seed,false,0,true,'ocean112','auto')
  assert.equal(s.battle.duty.mode,'sealed')
  const initial=staffed(s)
  if(!fresh)assert.equal(initial,archived.initial)
  select(s,initial)
  while(s.time<60)step(s)
  if(!fresh)assert.equal(recalled(s),archived.recall)
  if(recalled(s))continue
  order(s,'speed',0)
  while(s.time<180)step(s)
  assert.ok(!s.result&&s.battle.secured)
  const north=pilotOutlook(s,false),outer=pilotOutlook(s,true)
  const best=key=>(north[key]??Infinity)<=(outer[key]??Infinity)?'north':'outer'
  const leave=sail(s) // finish clones its argument on each branch
  if(!fresh)for(const policy of policies){
    for(const key of ['result','time','lane'])assert.equal(leave[policy][key],archived[policy][key],seed+' '+policy+' '+key)
  }
  assert.ok(order(s,'takePilot'),'pilot unavailable at 03:00 on '+seed)
  while(s.time<315&&!s.result)step(s)
  assert.equal(s.time,315)
  assert.ok(!s.result)
  const {main,alternate}=s.battle.traffic
  assert.deepEqual([main.hold,alternate.hold,s.goal.hold],[12,12,12])
  const pilot=sail(s)
  for(const policy of policies)assert.equal(pilot[policy].required,12)
  leave.estimate=leave[best('now')]
  pilot.estimate=pilot[best('later')]
  rows.push({seed,initial,north,outer,leave,pilot})
}
if(!fresh)assert.equal(rows.length,seeds.length-scores.busy.recall)
function compare(wins){
  const groups={gain:[],loss:[],both:[],neither:[]}
  for(const row of rows){
    const a=wins(row.leave,row),b=wins(row.pilot,row)
    groups[a?(b?'both':'loss'):(b?'gain':'neither')].push(row.seed)
  }
  const {gain,loss,both,neither}=groups
  return {leaveWins:both.length+loss.length,pilotWins:both.length+gain.length,
    gain:gain.length,loss:loss.length,both:both.length,neither:neither.length,gains:gain,losses:loss}
}
const summary={
  estimate:compare(arm=>won(arm.estimate)),
  bestFixed:compare(arm=>arm.wins.length>0),
  review:compare(arm=>won(arm.review)),
  stay:compare((arm,row)=>won(arm[row.initial])),
  north:compare(arm=>won(arm.north)),
  outer:compare(arm=>won(arm.outer))
}
console.log(JSON.stringify({source,draws:seeds.length,relief:rows.length,
  method:'Busy draws, relief only. Auto 16 kn to initial short lane, stop at 60 s. Leave at 180 s or take pilot and wait to 315 s. Order 16 kn Auto. Gains are wins only after taking the pilot, losses only after leaving immediately. Estimate takes the earlier clear-water forecast in that column, North if tied. Best fixed is hindsight success on either fixed lane per arm. Stay uses the original short lane. Review uses north123, starting toward the short lane at departure (North on ties), reconsidering only at transfer. No further crew actions.',
  summary,rows},null,2))
