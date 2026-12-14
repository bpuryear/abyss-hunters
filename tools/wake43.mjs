// Node 24.22.3, from project root: node tools/wake43.mjs
// Compare the previous unconditional ribbon draw with the camera visibility gate.
// Measures JS on the main thread and dirty buffer ranges, not GPU transfer or FPS.
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {wakeTrail} from '../wake.js'

const scene=new Scene(),trail=wakeTrail(scene),mesh=scene.children[0]
const attrs=Object.values(mesh.geometry.attributes)
const s={x:0,y:0,depth:1,speed:16,heading:0,storm:.7}
for(let i=0;i<40;i++){
  s.time=i
  s.y=i*s.speed*.514444
  trail.sample(s)
}
function measure(eco,aboveWater){
  const times=[],count=aboveWater?800:80000
  for(let batch=0;batch<9;batch++){
    const start=process.threadCpuUsage()
    for(let i=0;i<count;i++)trail.draw(s,i/60,eco,aboveWater)
    const {user,system}=process.threadCpuUsage(start)
    if(batch>=2)times.push((user+system)/count)
  }
  const versions=attrs.map(a=>a.version)
  trail.draw(s,40,eco,aboveWater)
  assert.equal(mesh.visible,aboveWater)
  let dirtyBytes=0
  for(const [i,a] of attrs.entries()){
    assert.equal(a.version-versions[i],Number(aboveWater))
    if(a.version!==versions[i])for(const range of a.updateRanges)dirtyBytes+=range.count*a.array.BYTES_PER_ELEMENT
  }
  times.sort((a,b)=>a-b)
  return {callsPerBatch:count,medianCpuUs:times[3],dirtyBytes,triangles:mesh.visible?mesh.geometry.drawRange.count/3:0}
}
function compare(eco){
  return {unconditional:measure(eco,true),underwater:measure(eco,false)}
}
console.log(JSON.stringify({node:process.version,batches:7,high:compare(false),economy:compare(true)},null,2))
