// From the project root, run node tools/forecast204.mjs
import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
import {cpus} from 'node:os'
import {performance} from 'node:perf_hooks'
import {startEncounter} from '../planner.js'
import {forecast,order} from '../sim.js'
import {liveForecast} from '../live-forecast.js'
import {comparePassages} from '../passage-review.js'

const seed=7,warmups=3,samples=13
const cases=[]
const cpu=process.threadCpuUsage??process.cpuUsage
const round=x=>Number(x.toFixed(3))
function summary(values){
  const sorted=values.slice().sort((a,b)=>a-b)
  return {
    medianMs:sorted[Math.floor(samples/2)],maxMs:sorted.at(-1),
    over33ms:values.filter(x=>x>33).length,samplesMs:values
  }
}
for(const speedOrder of [0,9]){
  for(const mode of ['ocean199-2','ocean204-2']){
    const s=startEncounter(seed,false,0,true,mode,'manual')
    s.battle.wake.automatic=true
    order(s,'speed',speedOrder)
    assert.equal(s.targetSpeed,speedOrder)
    assert.equal(s.time,0)
    const long=mode==='ocean204-2'
    assert.equal(s.deadline,long?7200:1320)
    const original=structuredClone(s)
    cases.push({mode,speedOrder,s,long,original,
      tasks:[liveForecast,forecast,comparePassages].map(fn=>({fn,wall:[],cpuTimes:[]}))})
  }
}
// Reverse the order on alternate passes to spread warmup and scheduling noise.
for(let pass=0;pass<warmups+samples;pass++){
  for(const {s,tasks,long} of pass%2?cases.slice().reverse():cases){
    for(const {fn,wall,cpuTimes} of pass%2?tasks.slice().reverse():tasks){
      const startCpu=cpu(),start=performance.now()
      const result=fn(s)
      const elapsed=performance.now()-start
      const {user,system}=cpu(startCpu)
      assert.ok(result)
      if(fn===liveForecast)assert.equal(result.until,long?600:undefined)
      if(pass<warmups)continue
      wall.push(round(elapsed))
      cpuTimes.push(round((user+system)/1000))
    }
  }
}
const results=cases.map(({mode,speedOrder,s,long,original,tasks})=>{
  assert.deepEqual(s,original)
  const live=liveForecast(s)
  if(!long)assert.deepEqual(live,forecast(s))
  const timings=Object.fromEntries(tasks.map(({fn,wall,cpuTimes})=>
    [fn.name,{wall:summary(wall),cpu:summary(cpuTimes)}]))
  return {mode,speedOrder,actualKnots:s.speed,deadlineSeconds:s.deadline,
    liveSeconds:live.until??s.deadline,timings}
})
const report={
  node:process.version,platform:process.platform,arch:process.arch,processor:cpus()[0]?.model,
  cpuTimer:process.threadCpuUsage?'threadCpuUsage':'processCpuUsage',
  seed,atSeconds:0,helm:'manual',warmups,samples,
  scope:'Isolated synchronous JavaScript calls on a shared host. Wall time includes scheduling delays. Short thread CPU samples can round to zero due to OS accounting granularity. No rendering or FPS measurement. comparePassages is the paused full comparison.',
  results
}
const out='docs/evidence/core204'
await mkdir(out,{recursive:true})
await writeFile(out+'/forecast.json',JSON.stringify(report,null,2)+'\n')
for(const row of results)for(const [task,{wall,cpu}] of Object.entries(row.timings)){
  console.log(row.mode,row.speedOrder,task,'wall median/max',wall.medianMs,wall.maxMs,'>33ms',wall.over33ms,'CPU median/max',cpu.medianMs,cpu.maxMs)
}
