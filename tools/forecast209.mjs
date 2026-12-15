// From the project root, with Node 24 and the baseline commit available locally:
// node tools/forecast209.mjs
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {registerHooks} from 'node:module'
import {cpus} from 'node:os'
import {startEncounter} from '../planner.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import * as review from '../passage-review.js'
import {civilianWindow} from '../passage-window.js'

const revision='c39b1a191bdfe3297ae90890119b34327e61664b'
const files=['passage-review.js','passage-window.js','convoy.js','bluewater.js']
const loaded=new Set()
const hooks=registerHooks({
  resolve(id,context,next){
    if(context.parentURL?.endsWith('?previous')&&files.some(f=>id==='./'+f))id+='?previous'
    return next(id,context)
  },
  load(url,context,next){
    if(!url.endsWith('?previous'))return next(url,context)
    const file=new URL(url).pathname.split('/').at(-1)
    loaded.add(file)
    return {shortCircuit:true,format:'module',source:execFileSync('git',['show',revision+':'+file],{encoding:'utf8'})}
  }
})
const oldReview=await import('../passage-review.js?previous')
const oldWindow=await import('../passage-window.js?previous')
hooks.deregister()
assert.deepEqual(loaded,new Set(files))
const hash=data=>createHash('sha256').update(data).digest('hex')
const candidateSha256={}
for(const file of files)candidateSha256[file]=hash(await readFile(file))

function fullQ(module){
  return s=>{
    const comparison=module.comparePassages(s)
    return {comparison,markup:module.passageMarkup(s,comparison)}
  }
}
const tasks={
  fullQ:{previous:fullQ(oldReview),candidate:fullQ(review)},
  civilianWindow:{previous:oldWindow.civilianWindow,candidate:civilianWindow}
}
const seed=7,mode='ocean207-2',heading=36,speed=0,warmups=4,samples=15
const live=startEncounter(seed,false,0,true,mode,'manual')
live.battle.wake.automatic=true
order(live,'heading',heading)
order(live,'speed',speed)
const rows=[]
for(const time of [1320,3600]){
  while(live.time<time){
    step(live)
    assert.ok(!live.result)
    respond(live)
  }
  assert.equal(live.time,time)
  assert.equal(live.deadline,7200)
  assert.equal(live.targetHeading,heading)
  assert.equal(live.targetSpeed,speed)
  assert.equal(live.battle.guided,false)
  for(const task of Object.keys(tasks)){
    rows.push({time,task,state:structuredClone(live),previous:[],candidate:[]})
  }
}
const cpu=process.threadCpuUsage??process.cpuUsage
const round=n=>+n.toFixed(3)
for(let pass=-warmups;pass<samples;pass++){
  for(const row of pass%2?rows.slice().reverse():rows){
    const results={}
    for(const version of pass%2?['candidate','previous']:['previous','candidate']){
      const fn=tasks[row.task][version]
      const state=structuredClone(row.state)
      const initial=cpu(),start=performance.now()
      const result=fn(state)
      const wall=performance.now()-start
      const {user,system}=cpu(initial)
      assert.deepEqual(state,row.state)
      assert.ok(result)
      results[version]=result
      if(pass>=0)row[version].push({wall:round(wall),cpu:round((user+system)/1000)})
    }
    assert.deepEqual(results.candidate,results.previous)
    if(pass===0)row.resultSha256=hash(JSON.stringify(results.candidate))
  }
}
function summary(values){
  const sorted=values.slice().sort((a,b)=>a-b)
  return {medianMs:sorted[Math.floor(samples/2)],maxMs:sorted.at(-1),over33ms:values.filter(n=>n>33).length,samplesMs:values}
}
function timings(values){
  return {wall:summary(values.map(v=>v.wall)),cpu:summary(values.map(v=>v.cpu))}
}
const cases=rows.map(({time,task,resultSha256,previous,candidate})=>{
  const before=timings(previous),after=timings(candidate)
  console.log(time,task,'wall ms median/max',before.wall.medianMs,before.wall.maxMs,'->',after.wall.medianMs,after.wall.maxMs)
  return {time,task,resultSha256,previous:before,candidate:after}
})
const report={
  node:process.version,platform:process.platform,arch:process.arch,processor:cpus()[0]?.model,
  cpuTimer:process.threadCpuUsage?'threadCpuUsage':'processCpuUsage',
  revision,candidateSha256,seed,mode,helm:'manual',heading,speed,warmups,samples,
  scope:'Full Q includes comparePassages and passageMarkup. No DOM, refresh or rendering. civilianWindow is separately timed. Synchronous calls use fresh state clones and alternate order each pass. Cloning, equality and mutation checks are outside timings. Baseline substitutes four files via Node hooks and shares other dependencies and input snapshots. Wall time includes host scheduling.',
  cases
}
const dir='docs/evidence/core209'
await mkdir(dir,{recursive:true})
await writeFile(dir+'/forecast.json',JSON.stringify(report,null,2)+'\n')
