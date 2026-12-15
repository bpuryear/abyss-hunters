// Compare every recorded frame with retry, including reports that have expired.
// Patrols run independently in one Node process. No wall-clock performance claim.
import {strict as assert} from 'node:assert'
import {mkdir,writeFile} from 'node:fs/promises'
import {startEncounter} from '../planner.js'
import {record,retryAt,decodeBattle,encodeBattle} from '../single-check.js'
import {reviewFrame} from '../review.js'
import {respond} from '../combat-watch.js'
import {step,order} from '../sim.js'
const out=process.env.OUT||'docs/evidence/core167'
const runs=[]
for(let region=0;region<4;region++)for(const seed of [1,2,4,5,7,1987]){
  const mode=(process.env.FOOTPRINT?'ocean172-':'ocean166-')+region
  const inputs=[[0,mode,0,'manual']]
  const s=startEncounter(seed,false,0,true,mode,'manual')
  const frames=[]
  let saved,checks=0
  while(!s.result){
    frames.push(reviewFrame(s))
    if(s.time===32||s.time===350){
      order(s,'divert')
      record(inputs,s,'divert')
    }
    if(s.time%60===0){
      const station=['Radar','Sonar','Visual','Periscope'][(s.time/60)%4]
      if(order(s,'survey',station))record(inputs,s,'survey',station)
    }
    if([65,270,510,750].includes(s.time)){
      const raw=encodeBattle(s,inputs)
      saved=decodeBattle(raw)
      assert.deepEqual(saved.state,s)
      assert.deepEqual(saved.review,frames)
      checks++
    }
    step(s)
    if(!s.result)respond(s)
    assert.ok(s.time<=s.deadline)
  }
  assert.ok(saved)
  const frame=frames.at(-2)
  const earlier=retryAt(s,inputs,frame)
  assert.ok(earlier)
  assert.deepEqual(earlier.review,frames.slice(0,-1))
  runs.push({region,seed,seconds:s.time,reports:s.battle.reports166.length,checks,restored:frame.time})
}
const summary={runs:runs.length,seconds:runs.reduce((n,r)=>n+r.seconds,0),checks:runs.reduce((n,r)=>n+r.checks,0)}
console.log(summary)
await mkdir(out,{recursive:true})
await writeFile(out+'/replay.json',JSON.stringify({summary,runs},null,2))
