// Compare two navigation policies on the same chart, with no other player input.
// The control assignment differs, so control outcomes are not a difficulty rating.
import assert from 'node:assert/strict'
import {startEncounter} from '../planner.js'
import {step,order} from '../sim.js'

const modes=['crossing','relief','recall']
const policies=['straight','wait']
const seeds=Array.from({length:96},(_,i)=>i+1)
const position=({x,y})=>[x,y]
function opening(s){
  return {boat:position(s),heading:s.heading,speed:s.speed,ordered:s.targetSpeed,
    weather:s.battle.weather,deadline:s.deadline,goal:s.goal,
    contacts:s.contacts.map(position),convoy:s.battle.convoy.members.map(position),
    main:s.battle.traffic.main,alternate:s.battle.traffic.alternate}
}
function trial(s,mode,policy){
  const {x,y}=s
  if(policy==='wait')order(s,'speed',0)
  const checkpoints=[]
  while(!s.result){
    step(s)
    assert.ok(s.time<=s.deadline)
    if(s.time===60||s.time===180)checkpoints.push([s.x,s.y,s.storm])
    if(s.time===180){
      if(mode!=='crossing'){
        const inside=Math.hypot(s.x-x,s.y-y)<=900
        assert.equal(s.battle.secured===180,mode==='relief'?inside:!inside)
      }
      if(policy==='wait'&&!s.result)order(s,'speed',16)
    }
  }
  assert.equal(checkpoints.length,2)
  return {checkpoints,pass:!!s.battle.secured,win:s.result==='win',end:s.time}
}
const rows=seeds.map(seed=>{
  const row={seed}
  let control
  for(const policy of policies){
    row[policy]={}
    let track
    for(const mode of modes){
      const s=startEncounter(seed,true,0,true,mode,'auto')
      assert.equal(s.battle.duty?.mode,mode==='crossing'?undefined:mode)
      assert.ok(s.battle.guided&&s.targetSpeed===16)
      control??=structuredClone(opening(s))
      assert.deepEqual(opening(s),control,'Departure mismatch on seed '+seed)
      const {checkpoints,...result}=trial(s,mode,policy)
      track??=checkpoints
      assert.deepEqual(checkpoints,track,'Position or weather changed at 60 or 180 s on seed '+seed)
      row[policy][mode]=result
    }
  }
  return row
})
function compare(a,b){
  const count=field=>rows.filter(row=>field(row)).length
  return Object.fromEntries(['pass','win'].map(field=>[field,{
    firstOnly:count(r=>a(r)[field]&&!b(r)[field]),
    secondOnly:count(r=>!a(r)[field]&&b(r)[field]),
    both:count(r=>a(r)[field]&&b(r)[field]),
    neither:count(r=>!a(r)[field]&&!b(r)[field])
  }]))
}
const totals=[],pairs=[]
for(const policy of policies){
  for(const [i,mode] of modes.entries()){
    const results=rows.map(r=>r[policy][mode])
    totals.push({policy,mode,passed:results.filter(r=>r.pass).length,won:results.filter(r=>r.win).length})
    for(const other of modes.slice(i+1))
      pairs.push({policy,first:mode,second:other,...compare(r=>r[policy][mode],r=>r[policy][other])})
  }
}
const byMode=modes.map(mode=>({mode,first:'straight',second:'wait',...compare(r=>r.straight[mode],r=>r.wait[mode])}))
console.log(JSON.stringify({seeds:[1,96],trials:seeds.length*modes.length*policies.length,
  matched:'Initial positions, routes, weather and helm. Boat position and storm at 60 and 180 s for each policy.',
  inputs:'Outer reach, automatic helm. Straight keeps 16 kn. Wait orders zero at 0 s and 16 kn after the 180 s check if still active.',
  pass:'First assignment completed by the end of the run',win:'Final voyage won',totals,pairs,byMode,rows},null,2))
