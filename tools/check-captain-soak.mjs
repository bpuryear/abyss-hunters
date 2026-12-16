// Compare the two real-time captures by simulated second, independent of sampling jitter.
// node tools/check-captain-soak.mjs <split-report.json> <uninterrupted-report.json>
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {loadCaptain} from '../captain-save.js'
import {startCareerPatrol} from '../captain-patrol.js'
import {careerTask} from '../captain-watch.js'
import {order,step} from '../sim.js'
import {respond} from '../combat-watch.js'

const read=path=>JSON.parse(readFileSync(path,'utf8'))
const [split,continuous]=process.argv.slice(2).map(read)
assert.equal(split.saves.length,3)
assert.equal(continuous.saves.length,1)
if(split.saves.at(-1).before.time===continuous.saves[0].before.time)assert.equal(split.saves.at(-1).raw,continuous.saves[0].raw)
assert.ok(continuous.uninterrupted)
assert.ok(!split.uninterrupted)
for(const report of [split,continuous]){
  assert.equal(report.smoke,false)
  assert.ok(report.passed&&report.activeMs>=7200000)
  assert.ok(Date.parse(report.finished)-Date.parse(report.started)>=7200000)
  assert.deepEqual(report.errors,[])
  let previous=0
  for(const sample of report.samples){
    assert.ok(sample.time>previous&&!sample.paused&&sample.rate===1)
    previous=sample.time
  }
  assert.ok(previous>=7201)
  assert.ok(report.saves.at(-1).before.time>=previous)
}
const samples=continuous.samples
assert.ok(samples.every(s=>s.visible&&s.frames>0&&Number.isFinite(s.heapBytes)))
const events=[]
for(const report of [split,continuous]){
  for(const sample of report.samples)events.push({time:sample.time,sample})
  for(const save of report.saves)events.push({time:save.before.time,sample:save.before,raw:save.raw})
}
events.sort((a,b)=>a.time-b.time)
const reference=startCareerPatrol('ferry',false,7)
order(reference,'speed',0)
let restored
const checkpoints=[]
for(const {time,sample,raw} of events){
  for(const s of [reference,restored].filter(Boolean)){
    while(!s.result&&s.time<time){step(s);respond(s)}
    assert.equal(s.time,time)
    assert.equal(s.result,null)
  }
  const {task,deadline}=careerTask(reference)
  assert.equal(sample.task,task+'\n'+deadline)
  assert.deepEqual(sample.helm,[reference.targetHeading,reference.targetSpeed,reference.targetDepth])
  if(!raw)continue
  const {career,replay}=loadCaptain({getItem:()=>raw})
  assert.ok(sample.paused&&replay)
  assert.equal(career.calendar,new Date(Date.UTC(1984,5,18,6,0,time)).toISOString().replace('.000',''))
  assert.deepEqual(replay.inputs,[[0,'ocean207-2',0,'manual'],[0,'speed',0]])
  assert.deepEqual(replay.state,reference)
  if(restored)assert.deepEqual(restored,reference)
  restored=replay.state
  checkpoints.push({time,calendar:career.calendar,bytes:Buffer.byteLength(raw),x:reference.x,y:reference.y})
}
assert.equal(reference.log.filter(t=>t.includes('Lark took Morrow')).length,1)
assert.equal(reference.log.filter(t=>t.includes('Storm closes North Haven')).length,1)
assert.equal(reference.battle.career.ferry.at,900)
assert.equal(reference.battle.career.stormAt,1200)
const heap=samples.map(s=>s.heapBytes)
console.log(JSON.stringify({checkpoints,observations:events.length-checkpoints.length,
  activeSeconds:[split.activeMs,continuous.activeMs].map(n=>n/1000),
  continuous:{frames:samples.reduce((n,s)=>n+s.frames,0),maxIntervalMs:Math.max(...samples.map(s=>s.max)),
    worstWindowP95Ms:Math.max(...samples.map(s=>s.p95)),heapBytes:{first:heap[0],last:heap.at(-1),peak:Math.max(...heap)}},
  passed:true},null,2))
