import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {startEncounter} from '../planner.js'
import {step,order} from '../sim.js'
import {filingIssue} from '../cargo.js'
import {play} from './return-crew.mjs'

// Open the brief at 05:30. Commit before learning the cargo outcome.
// The reactive policy sees only whether Kelda is waiting at this moment.
const decisionAt=Number(process.env.DECIDE??330)
assert.ok(Number.isInteger(decisionAt)&&decisionAt>=180&&decisionAt<360)
function departure(seed){
  const s=startEncounter(seed,false,2,true,'kelda155','auto')
  while(!s.result&&s.time<decisionAt)step(s)
  assert.equal(s.time,decisionAt)
  const b=s.battle
  assert.ok(!s.result&&b.guided&&!b.traffic.diverted&&b.support.left===30)
  const state=b.cargo.state
  assert.ok(['Inbound','Waiting','Resumed'].includes(state))
  const reactive=state==='Waiting'?'original':'arrival'
  function finish(watch){
    const run=structuredClone(s),boat=run.battle,cargo=boat.cargo
    if(watch){
      assert.ok(order(run,'arrivalWatch'))
      assert.equal(boat.support.left,0)
      assert.equal(cargo.watchAt,decisionAt)
    }
    while(!run.result&&!['Delivered','Diverted'].includes(cargo.state))step(run)
    assert.ok(!run.result)
    const secured=!!boat.secured,file=!filingIssue(run)
    assert.equal(secured,watch&&cargo.state==='Delivered')
    assert.equal(file,!watch&&cargo.state==='Diverted')
    const result=play(run,file)
    if(result.end==='credit')assert.ok(secured||file)
    return {cargo:cargo.state,at:run.time,secured,file,...result}
  }
  const original=finish(false),arrival=finish(true)
  assert.equal(original.cargo,arrival.cargo)
  assert.equal(original.at,arrival.at)
  return {seed,state,reactive,original,arrival}
}

const used=new Set()
for(const file of ['core147/paired','core147/fresh','core147/reserve','core149/pairs','core150/routes150','core151/paired','core151/holdout','core154/decisions','core154/holdout']){
  const data=JSON.parse(readFileSync(new URL('../docs/evidence/'+file+'.json',import.meta.url)))
  for(const r of data.runs??data.rows)used.add(r.seed)
}
let seed=process.argv.includes('--holdout')?0x155beef:0x155babe
const rows=[]
for(let i=0;i<64;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  assert.ok(!used.has(seed))
  used.add(seed)
  rows.push(departure(seed))
}
const summary={decisionAt,starts:rows.length,pairs:{}}
for(const r of rows){
  const key=r.original.end+'/'+r.arrival.end
  summary.pairs[key]=(summary.pairs[key]??0)+1
}
for(const mode of ['original','arrival','reactive']){
  const choice=r=>mode==='reactive'?r.reactive:mode
  const ends=rows.map(r=>r[choice(r)].end)
  summary[mode]={accepted:rows.filter(r=>choice(r)==='arrival').length}
  for(const k of ['credit','home','timeout','lost'])summary[mode][k]=ends.filter(e=>e===k).length
}
console.log(JSON.stringify({summary,rows}))
