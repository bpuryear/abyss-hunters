// node tools/kelp-cost219.mjs from the project root
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {cpus} from 'node:os'
import {performance} from 'node:perf_hooks'
import {kelpSites} from '../kelp.js'
import {regionalBed} from '../regional-bed.js'

const bed=regionalBed({battle:{relief164:2,index:0}})
const side=32,step=8*750/96,warmups=128
const round=n=>+n.toFixed(6)
function stats(values){
  const sorted=values.slice().sort((a,b)=>a-b)
  const rank=p=>round(sorted[Math.ceil(p*values.length)-1])
  return {min:sorted[0],mean:round(values.reduce((a,b)=>a+b,0)/values.length),p50:rank(.5),p95:rank(.95),p99:rank(.99),max:rank(1)}
}
function run(area,east,north){
  const path=Array.from({length:side*side},(_,i)=>{
    const row=Math.floor(i/side),col=row%2?side-1-i%side:i%side
    return [east+step*col,north+step*row]
  })
  const depths=path.map(([x,y])=>-bed.elevation(x,y))
  assert.ok(depths.every(d=>area==='shelf'?d>=5&&d<=32:d>1000))
  for(let i=warmups;i>0;i--)kelpSites(bed,...path[i])
  const counts=[],times=[]
  let previous=path[1]
  const startCpu=process.threadCpuUsage()
  for(const [x,y] of path){
    assert.equal(Math.hypot(x-previous[0],y-previous[1]),step)
    previous=[x,y]
    const start=performance.now()
    const sites=kelpSites(bed,x,y)
    times.push(performance.now()-start)
    counts.push(sites.length)
  }
  const {user,system}=process.threadCpuUsage(startCpu)
  const sites=stats(counts)
  if(area==='shelf')assert.ok(sites.max>0)
  else assert.equal(sites.max,0)
  return {area,east,north,depthMetres:[Math.min(...depths),Math.max(...depths)],samples:path.length,
    sites,peakSiteAnchor:path[counts.indexOf(sites.max)],wallMs:stats(times),
    meanThreadCpuMs:round((user+system)/1000/path.length)}
}
const report={node:process.version,cpu:cpus()[0].model,platform:process.platform,bed:bed.id,
  sha256:createHash('sha256').update(await readFile('kelp.js')).digest('hex'),
  side,step,warmups,
  method:'Norwegian Sea surveyed grid. Zigzag across 32 rows of 32 anchors, 62.5 m per shift. Count sites returned per patch, including overlap. Per-call wall time includes scheduling. Mean thread CPU includes loop bookkeeping. Excludes rendering, uploads, terrain loading and initial warmup.',
  results:[run('shelf',-19750,-49125),run('deep',-17250,20000)]}
const out='docs/evidence/core219'
await mkdir(out,{recursive:true})
await writeFile(out+'/cpu.json',JSON.stringify(report,null,2)+'\n')
console.log(report.results)
