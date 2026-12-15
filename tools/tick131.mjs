// Run with node tools/tick131.mjs from the project root. No browser or rendering.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {cpus,platform,release,arch,availableParallelism} from 'node:os'
import {startEncounter} from '../planner.js'
import {step} from '../sim.js'

const args=[1987,false,0,true,'ocean112']
const seconds=12, repeats=16, warmup=25, count=100
const hash=data=>createHash('sha256').update(data).digest('hex')
const reference=startEncounter(...args)
for(let i=0;i<seconds;i++)step(reference)
const expected=hash(JSON.stringify(reference))

function sample(){
  // Setup and verification are outside the timed loop.
  const batch=Array.from({length:repeats},()=>startEncounter(...args))
  const cpu=process.cpuUsage()
  const begin=process.hrtime.bigint()
  for(const s of batch)for(let t=0;t<seconds;t++)step(s)
  const elapsedNs=Number(process.hrtime.bigint()-begin)
  const {user,system}=process.cpuUsage(cpu)
  for(const s of batch){
    assert.equal(s.time,seconds)
    assert.ok(!s.result)
    assert.equal(hash(JSON.stringify(s)),expected)
  }
  return {elapsedNs,processCpuUs:user+system}
}
let revision=null
try{revision=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim()}catch{}
const started=new Date().toISOString()
for(let i=0;i<warmup;i++)sample()
const samples=Array.from({length:count},sample)
function summary(times){
  const sorted=times.sort((a,b)=>a-b)
  const percentile=q=>sorted[Math.ceil(count*q)-1]
  return {median:percentile(.5),p95:percentile(.95),max:sorted.at(-1),mean:sorted.reduce((a,b)=>a+b)/count}
}
const stats={
  batchMeanWallUsPerTick:summary(samples.map(s=>s.elapsedNs/(1000*seconds*repeats))),
  batchMeanProcessCpuUsPerTick:summary(samples.map(s=>s.processCpuUs/(seconds*repeats)))
}
const report={started,revision,node:process.version,v8:process.versions.v8,platform:platform(),release:release(),arch:arch(),cpu:cpus()[0].model,availableParallelism:availableParallelism(),
  scenario:'Open ocean',args,orders:[],seconds,repeats,warmupBatches:warmup,measuredBatches:count,measuredTicks:count*seconds*repeats,
  scope:'step(s) only. Percentiles summarize batch means, not individual ticks. Excludes scenario generation, UI, forecasts outside step, browser and rendering.',
  simulationSha256:hash(await readFile('sim.js')),plannerSha256:hash(await readFile('planner.js')),stateSha256:expected,stats,samples}
const out='docs/evidence/core131'
await mkdir(out,{recursive:true})
await writeFile(out+'/tick.json',JSON.stringify(report,null,2)+'\n')
console.log(report.measuredTicks,stats)
