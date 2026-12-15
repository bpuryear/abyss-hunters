// node tools/critical121.mjs > docs/evidence/core121/critical.json
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {startEncounter} from '../planner.js'
import {step,order} from '../sim.js'
import {speedLimit} from '../speed-limit.js'
import {recalled} from '../patrol-duty.js'
import {respond} from '../combat-watch.js'
import {encodeBattle,decodeBattle} from '../single-check.js'

function advance(s){
  step(s)
  respond(s)
}

export function fixture121(seed=45,diveAt=225){
  const state=startEncounter(seed,false,0,true,'ocean112','auto')
  if(!state.battle.duty||state.battle.weather!=='Gale')return
  assert.equal(state.battle.duty.mode,'sealed')
  const inputs=[[0,'ocean112',0,'auto']]
  function issue(key,value){
    inputs.push([state.time,key,value])
    order(state,key,value)
  }
  issue('depth',0)
  while(state.time<240){
    advance(state)
    assert.ok(!state.result)
    if(state.time===60&&!recalled(state))issue('speed',0)
    if(state.time===180)issue('speed',16)
    if(state.time===diveAt)issue('depth',38)
  }
  assert.ok(state.battle.secured)
  assert.equal(state.hull,46+(225-diveAt)/4)
  assert.equal(state.targetSpeed,16)
  assert.equal(speedLimit(state).max,state.hull<50?14:28)
  const raw=encodeBattle(state,inputs)
  assert.deepEqual(decodeBattle(raw).state,state)
  return {state,raw}
}

function sample(s){
  return {time:s.time,hull:s.hull,kits:s.repairs,ordered:s.targetSpeed,speed:s.speed,
    limit:speedLimit(s).max,hold:s.battle.plan.seconds,needed:s.goal.hold,
    gap:+(Math.hypot(s.x-s.goal.x,s.y-s.goal.y)-s.goal.radius).toFixed(3)}
}

function trial(raw,plan){
  const {state:s,inputs}=decodeBattle(raw)
  function issue(key,value=null){
    inputs.push([s.time,key,value])
    order(s,key,value)
  }
  if(plan==='stop')issue('speed',0)
  if(plan.startsWith('repair'))issue('repair')
  while(s.time<300)advance(s)
  const after60=sample(s)
  if(plan!=='keep')issue('speed',plan==='repair14'?14:16)
  assert.deepEqual(decodeBattle(encodeBattle(s,inputs)).state,s)
  let firstCredit=null
  while(!s.result){
    advance(s)
    if(s.battle.plan.seconds>0)firstCredit??=s.time
  }
  return {after60,firstCredit,result:s.result,end:sample(s)}
}

function experiment(first=1,last=192){
  const rows=[],plans=['keep','stop','repair14','repair16']
  for(let seed=first;seed<=last;seed++){
    const f=fixture121(seed)
    if(!f)continue
    const row={seed,raw:f.raw,before:sample(f.state)}
    for(const plan of plans)row[plan]=trial(f.raw,plan)
    for(const field of ['time','gap','hold'])assert.equal(row.stop.end[field],row.repair14.end[field])
    assert.equal(row.stop.result,row.repair14.result)
    rows.push(row)
  }
  const wins=Object.fromEntries(plans.map(k=>[k,rows.filter(r=>r[k].result==='win').length]))
  const unique=rows.filter(r=>r.repair16.result==='win'&&plans.slice(0,3).every(k=>r[k].result==='loss')).map(r=>r.seed)
  if(first===1)assert.ok(unique.includes(45))
  return {
    method:'All North Sealed watches in a Gale among '+first+'–'+last+'. Stay on the surface until 03:45, obey the dispatch, order 16 kn at 03:00 and descend to 38 m at 03:45. Fork at 04:00 with hull 46% and 14 kn limit. Keep helm unchanged, stop for 60s then restore 16 kn, or repair for 60s then order 14 or 16 kn. No further orders. Verify journal before each split and after the 05:00 order.',
    key:'Time in seconds. Gap in metres outside the circle. FirstCredit is the first tick of official hold progress. Unique lists departures won only by repair then 16 kn among these four choices.',
    limitation:'Deliberate gale exposure creates a critical hull. The comparison tests recovery from that condition, not how frequently it occurs. No route change or alternate initial helm strategy tested.',
    departures:rows.length,wins,unique,rows
  }
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  console.log(JSON.stringify(process.argv.includes('--holdout')?experiment(193,384):experiment()))
