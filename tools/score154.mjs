// Check the order, environment and clocks before interpreting the four
// short callback samples. Recompute timings from the actual gap arrays.
import {readFile} from 'node:fs/promises'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const dir=process.argv[2]??'docs/evidence/core154/final'
const read=async name=>JSON.parse(await readFile(join(dir,name+'.json')))
const order=['old1','new1','new2','old2']
const runs=await Promise.all(order.map(read))
const clock=text=>{
  const [,m,s]=/^(\d+):(\d\d) /.exec(text)
  return Number(m)*60+Number(s)
}
const samples=runs.map((run,i)=>{
  for(const field of ['mode','view','scenario','quality','viewport','warmupSeconds','sampleSeconds',
    'machine','renderer','browser','buffer','args'])assert.deepEqual(run[field],runs[0][field],field)
  assert.equal(run.view,'external')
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
  const sorted=gaps.slice().sort((a,b)=>a-b)
  const p95=sorted[Math.ceil(.95*gaps.length)-1]
  assert.equal(p95,run.summary.p95Ms)
  return {id:order[i],callbacks:gaps.length,wallSeconds:elapsedMs/1000,simulationSeconds:seconds,
    withinOneTick:Math.abs(seconds-elapsedMs/1000)<=1,mean:gaps.length*1000/elapsedMs,p95,worst:sorted.at(-1)}
})
assert.equal(runs[0].sha256,runs[3].sha256)
assert.equal(runs[1].sha256,runs[2].sha256)
assert.notEqual(runs[0].sha256,runs[1].sha256)
const pairChanges=[[0,1],[3,2]].map(([old,current])=>({
  callbackChangePct:100*(samples[current].mean/samples[old].mean-1),
  p95ChangeMs:samples[current].p95-samples[old].p95
}))
console.log(JSON.stringify({samples,pairChanges},null,2))
