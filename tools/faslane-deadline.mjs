// #6 #397. Start with the actual browser journal at the delayed departure.
import assert from 'node:assert/strict'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {loadCaptain,saveWar} from '../captain-save.js'
import {record} from '../single-check.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import {campaignStamp,patrolRemaining} from '../captain-calendar.js'

const out=process.env.OUT||'results/faslane-deadline'
await mkdir(out,{recursive:true})
const raw=(await readFile('docs/evidence/faslane-overrun/sailed.json','utf8')).trim()
const storage={raw,getItem(){return this.raw},setItem(_,value){this.raw=value}}
const {career,journal,replay}=loadCaptain(storage)
const {state,inputs}=replay
const sample=s=>({time:s.time,utc:campaignStamp(s),remaining:patrolRemaining(s),hull:s.hull,result:s.result})
const start=sample(state)
assert.equal(start.time,0)
assert.equal(start.remaining,'Return deadline · 21 h 13 min 20 s remaining')
order(state,'speed',0)
record(inputs,state,'speed',0)
while(!state.result&&state.time<76399){
  step(state)
  if(!state.result)respond(state)
}
assert.ok(!state.result)
const last=sample(state)
assert.equal(last.remaining,'Return deadline · 1 s remaining')
assert.equal(last.utc,'20 June · 05:59:59 UTC')
assert.ok(saveWar(career,journal.slice(0,1),state,inputs,raw,storage).ok)
const resumed=loadCaptain(storage).replay.state
assert.deepEqual(resumed,state)
await writeFile(out+'/last.json',storage.raw+'\n')
step(state)
step(resumed)
assert.deepEqual(resumed,state)
const end=sample(resumed)
assert.equal(end.result,'loss')
assert.equal(end.utc,'20 June · 06:00:00 UTC')
assert.equal(end.time,76400)
await writeFile(out+'/clock.json',JSON.stringify({start,last,end},null,2)+'\n')
