// node tools/flex213.mjs
import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
import {cpus} from 'node:os'
import {performance} from 'node:perf_hooks'
import {historical} from '../historical.js'
import {regions,vesselFor} from '../regions.js'
import {installGrounding} from '../grounding-hull.js'

const frames=60,warmups=3,hit=[{time:1,bay:0,severity:.99}]
const bytes=geometry=>Object.values(geometry.attributes).reduce((n,a)=>n+a.array.byteLength,0)
const round=n=>+n.toFixed(6)
function measure(update,start,geometry,expected){
  const {position,normal}=geometry.attributes
  const before=[position.version,normal.version]
  const times=new Float64Array(frames)
  for(let i=0;i<frames;i++){
    const now=start+(i+1)/frames
    const t=performance.now()
    update(hit,now)
    times[i]=performance.now()-t
  }
  assert.deepEqual([position.version-before[0],normal.version-before[1]],[expected,expected])
  const sorted=times.slice().sort()
  return {p50:round(sorted[29]),p95:round(sorted[56]),max:round(sorted[59]),first:round(times[0])}
}
const hulls=regions.map(({year},region)=>{
  const unit=vesselFor({region},'Sable')
  const fixed=historical(unit,year,true,false).children[0].geometry
  const model=historical(unit,year,true,true)
  const {geometry}=model.children[0]
  const {position,normal}=geometry.attributes
  const extraMeshBytes=bytes(geometry)-bytes(fixed)
  const restCopyBytes=position.array.byteLength+normal.array.byteLength
  const update=installGrounding(model,unit)
  return {name:unit.name,year,geometry,update,extraMeshBytes,restCopyBytes,totalExtraBytes:extraMeshBytes+restCopyBytes}
})
for(let i=0;i<warmups;i++)for(const {update,geometry} of hulls){
  measure(update,1,geometry,frames)
  measure(update,2,geometry,0)
  update([],0)
}
const results=hulls.map(({update,geometry,...summary})=>({
  ...summary,flex:measure(update,1,geometry,frames),settled:measure(update,2,geometry,0)
}))
const report={node:process.version,platform:process.platform,cpu:cpus()[0]?.model,frames,warmups,hit,
  method:'Elapsed ms per synchronous CPU update, nearest-rank percentiles. One contiguous virtual second at 60 Hz changing geometry followed by one settled second. All 60 changing frames and zero settled frames dirty both buffers. Warmups exclude first allocation. No GPU, rendering, FPS or real-time pacing.',
  memory:'Extra CPU typed arrays relative to fixed mesh. Mesh adds position, color and normal bytes. First deformation copies rest positions and normals. Excludes JS objects and GPU storage.',
  results}
const out='docs/evidence/core213'
await mkdir(out,{recursive:true})
await writeFile(out+'/cpu.json',JSON.stringify(report,null,2)+'\n')
console.table(results.map(({name,totalExtraBytes,flex,settled})=>({name,totalExtraBytes,flex50:flex.p50,flex95:flex.p95,settled50:settled.p50,settled95:settled.p95,max:flex.max})))
