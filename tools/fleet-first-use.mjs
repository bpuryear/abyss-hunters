// node tools/fleet-first-use.mjs [path to baseline checkout]
// Isolate first geometry construction in a fresh process. Excludes imports and GPU time.
import {execFileSync} from 'node:child_process'
import {resolve} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {vesselFor} from '../regions.js'

const self=fileURLToPath(import.meta.url)
const root=resolve(process.argv[2]||fileURLToPath(new URL('..',import.meta.url)))
const slot=process.argv[3]
if(slot){
  const {historical}=await import(pathToFileURL(resolve(root,'historical.js')))
  const unit=vesselFor({region:2},slot)
  global.gc()
  const bytes=process.memoryUsage().arrayBuffers
  const cpu=process.cpuUsage(),start=performance.now()
  const model=historical(unit,1987)
  const wallMs=performance.now()-start
  const {user,system}=process.cpuUsage(cpu)
  global.gc()
  const arrayBufferDelta=process.memoryUsage().arrayBuffers-bytes
  const mesh=model.children[0]
  console.log(JSON.stringify({cpuMs:(user+system)/1000,wallMs,arrayBufferDelta,triangles:mesh.geometry.attributes.position.count/3}))
}else{
  const report={node:process.version,platform:process.platform,arch:process.arch,ships:{}}
  for(const id of ['P5','P6']){
    const samples=Array.from({length:5},()=>JSON.parse(execFileSync(process.execPath,['--expose-gc',self,root,id])))
    const median=key=>samples.map(s=>s[key]).sort((a,b)=>a-b)[2]
    report.ships[vesselFor({region:2},id).name]={samples,cpuMs:median('cpuMs'),wallMs:median('wallMs'),arrayBufferDelta:median('arrayBufferDelta')}
  }
  console.log(JSON.stringify(report,null,2))
}
