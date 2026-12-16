// Check the order, environment and clocks before interpreting the four
// short callback samples. Recompute timings from the actual gap arrays.
import {readFile} from 'node:fs/promises'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const dir=process.argv.slice(2).find(arg=>arg!=='--hud')??'docs/evidence/core154/final'
const read=async name=>JSON.parse(await readFile(join(dir,name+'.json')))
// The original four-file comparison remains the default. For #102, pair
// the same binary with and without HUD paint instead of comparing builds.
const hud=process.argv.includes('--hud')
const order=hud?['visible1','hidden1','hidden2','visible2']:['old1','new1','new2','old2']
const runs=await Promise.all(order.map(read))
const clock=text=>{
  const match=/^(\d+):([0-5]\d)(?: \/ \d+:[0-5]\d)?$/.exec(text)
  assert.ok(match,'Unexpected clock '+text)
  const [,m,s]=match
  return Number(m)*60+Number(s)
}
const samples=runs.map((run,i)=>{
  for(const field of ['mode','view','scenario','quality','viewport','warmupSeconds','sampleSeconds',
    'machine','renderer','browser','buffer','args'])assert.deepEqual(run[field],runs[0][field],field)
  if(hud){
    assert.ok(['external','chart'].includes(run.view))
    assert.equal(run.hud,order[i].slice(0,-1))
    assert.equal(run.sha256,runs[0].sha256)
    assert.ok(run.startState)
    assert.deepEqual(run.startState,runs[0].startState)
    assert.equal(run.startState.clock,'00:00')
    assert.equal(run.startState.view,run.view==='external'?'sea':'map')
    assert.equal(run.startState.quality,run.quality)
    assert.equal(run.warmup.clockStart,'00:00')
    assert.ok(run.sample.elapsedMs>=run.sampleSeconds*1000)
    assert.ok(run.warmup.elapsedMs>=run.warmupSeconds*1000)
  }else assert.equal(run.view,'external')
  assert.equal(run.quality,'high')
  if(i){
    const prior=runs[i-1]
    const end=Date.parse(prior.started)+prior.loadMs+prior.warmup.elapsedMs+prior.sample.elapsedMs
    assert.ok(Date.parse(run.started)>=end,'runs overlap')
  }
  const {clockStart,clockEnd,elapsedMs,gaps}=run.sample
  assert.ok(Math.abs(gaps.reduce((a,b)=>a+b,0)-elapsedMs)<.01)
  assert.equal(run.warmup.clockEnd,clockStart)
  const seconds=clock(clockEnd)-clock(clockStart)
  assert.ok(seconds>0&&gaps.length&&gaps.every(x=>x>0))
  const sorted=gaps.slice().sort((a,b)=>a-b)
  const p95=sorted[Math.ceil(.95*gaps.length)-1]
  assert.equal(p95,run.summary.p95Ms)
  const extra={}
  if(hud){
    for(const ms of [50,100]){
      const field='over'+ms+'ms'
      extra[field]=gaps.filter(t=>t>ms).length
      assert.equal(extra[field],run.summary[field])
    }
    extra.p50=sorted[Math.ceil(.5*gaps.length)-1]
    extra.p99=sorted[Math.ceil(.99*gaps.length)-1]
    extra.worstRollingFPS=run.summary.worstRollingFPS
  }
  return {...extra,id:order[i],callbacks:gaps.length,wallSeconds:elapsedMs/1000,simulationSeconds:seconds,
    withinOneTick:Math.abs(seconds-elapsedMs/1000)<=1,mean:gaps.length*1000/elapsedMs,p95,worst:sorted.at(-1)}
})
assert.equal(runs[0].sha256,runs[3].sha256)
assert.equal(runs[1].sha256,runs[2].sha256)
if(!hud)assert.notEqual(runs[0].sha256,runs[1].sha256)
const pairChanges=[[0,1],[3,2]].map(([old,current])=>{
  if(hud){
    const a=runs[old].sample,b=runs[current].sample
    if(a.clockStart!==b.clockStart||a.clockEnd!==b.clockEnd)return {excluded:'Different game clock windows'}
    if(!samples[old].withinOneTick||!samples[current].withinOneTick)return {excluded:'Simulation drift exceeds one tick'}
  }
  return {
    callbackChangePct:100*(samples[current].mean/samples[old].mean-1),
    p95ChangeMs:samples[current].p95-samples[old].p95
  }
})
const comparison={samples,pairChanges}
if(hud){
  comparison.withinOneTick=samples.every(s=>s.withinOneTick)
  comparison.equalClockWindows=runs.every(r=>r.sample.clockStart===runs[0].sample.clockStart&&
    r.sample.clockEnd===runs[0].sample.clockEnd)
}
console.log(JSON.stringify(comparison,null,2))
