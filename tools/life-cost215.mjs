// OUT=results/life-cost node tools/life-cost215.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {cpus} from 'node:os'
import {performance} from 'node:perf_hooks'
import * as T from 'three'
import {pod} from '../models/pod.js'
import {shoal} from '../models/shoal.js'
import {regionalBed} from '../regional-bed.js'
import {submergedOrbit} from '../scale.js'

const frames=7200,rate=60,repeatTime=90
const camera=new T.PerspectiveCamera(46,16/9,.25,6000)
const scene=new T.Scene(),sun=new T.Vector3(-6.4,12,4.8)
const bed=regionalBed({battle:{relief164:2,index:0}}),banks=[]
const heading=36*Math.PI/180,water=38+2.3,speed=9*.514444
const radius=submergedOrbit(105,water)
const round=v=>+v.toFixed(6)
function setup(name,init){
  const first=scene.children.length
  const start=performance.now(),update=init(scene,sun)
  const setupMs=round(performance.now()-start)
  const meshes=scene.children.slice(first)
  // Near and far buffers share one population limit.
  const capacity=meshes[0].instanceMatrix.count
  return {name,update,meshes,capacity,setupMs}
}
const actors=[setup('shoal',shoal),setup('pod',pod)]
assert.equal(actors[0].capacity,240)
function view(time){
  camera.position.setFromSphericalCoords(radius,Math.PI/2-.105,2.18+.025*Math.sin(time*.24))
  camera.position.y+=3+.46*Math.cos(time*.36)
  camera.lookAt(0,3,-6)
  const sink=.23+.77*Math.exp(-(water-camera.position.y)*.006)
  return [time*speed*Math.sin(heading),time*speed*Math.cos(heading),heading,water,camera,time,bed,banks,sink]
}
function summary(samples){
  const sorted=samples.slice().sort()
  const at=q=>round(sorted[Math.ceil(samples.length*q)-1])
  return {p50:at(.5),p95:at(.95),p99:at(.99),max:at(1)}
}
function versions(meshes){
  return meshes.reduce((n,m)=>n+m.instanceMatrix.version,0)
}
function benchmark(mode){
  const repeated=view(repeatTime)
  const rows=actors.map(({meshes})=>({
    ms:new Float64Array(frames),initial:versions(meshes),visible:0,instances:0,peak:0,capped:0,
    draws:0,peakDraws:0,triangles:0,peakTriangles:0,
    batches:meshes.map(m=>({triangles:m.geometry.index.count/3,instances:0,visibleFrames:0}))
  }))
  const both=new Float64Array(frames)
  for(let i=0;i<frames;i++){
    const args=mode==='travel'?view(i/rate):repeated
    for(let j=0;j<actors.length;j++){
      const {update,meshes,capacity}=actors[j],row=rows[j]
      const start=performance.now()
      update(...args)
      const ms=performance.now()-start
      row.ms[i]=ms
      both[i]+=ms
      let instances=0,draws=0,triangles=0
      for(let k=0;k<meshes.length;k++){
        const mesh=meshes[k],batch=row.batches[k]
        if(!mesh.visible||!mesh.count)continue
        batch.visibleFrames++
        batch.instances+=mesh.count
        draws++
        instances+=mesh.count
        triangles+=mesh.count*batch.triangles
      }
      assert.ok(instances<=capacity,'shared population limit exceeded')
      if(instances===capacity)row.capped++
      if(draws)row.visible++
      row.instances+=instances
      row.peak=Math.max(row.peak,instances)
      row.draws+=draws
      row.peakDraws=Math.max(row.peakDraws,draws)
      row.triangles+=triangles
      row.peakTriangles=Math.max(row.peakTriangles,triangles)
    }
  }
  return {mode,sumMs:summary(both),actors:rows.map((row,i)=>{
    const {meshes,name,capacity}=actors[i]
    const {ms,initial,visible,instances,peak,capped,draws,peakDraws,triangles,peakTriangles,batches}=row
    assert.ok(visible>0,name+' inactive')
    return {name,capacity,ms:summary(ms),visibleFrames:visible,peak,meanInstances:round(instances/frames),
      atCapacityFrames:capped,matrixVersionChanges:versions(meshes)-initial,
      meanDraws:round(draws/frames),peakDraws,meanTriangles:round(triangles/frames),peakTriangles,batches}
  })}
}
// Detect opaque fish missing in the next frame despite being well inside the screen.
// Screen margins and nearest-neighbour tolerance exclude ordinary edge crossings.
function continuity(){
  const {meshes,capacity,update}=actors[0]
  const point=new T.Vector3(),previous=[]
  let missing=0,missingAfterCap=0,first
  for(let frame=0;frame<frames;frame++){
    update(...view(frame/rate))
    const active=meshes.filter(m=>m.visible&&m.count)
    const nextCount=active.reduce((n,m)=>n+m.count,0)
    for(const p of previous){
      const found=active.some(mesh=>{
        const a=mesh.instanceMatrix.array
        for(let i=12;i<16*mesh.count;i+=16){
          if(Math.abs(a[i]-p.x)<.5&&Math.abs(a[i+1]-p.y)<.5&&Math.abs(a[i+2]-p.z)<.5)return true
        }
        return false
      })
      if(!found){
        missing++
        if(nextCount===capacity)missingAfterCap++
        first??={frame,priorOpacity:p.opacity,nextCount}
      }
    }
    previous.length=0
    for(const mesh of active){
      const a=mesh.instanceMatrix.array,colors=mesh.instanceColor.array
      for(let i=0;i<mesh.count;i++){
        const opacity=colors[i*3+1]
        if(opacity<.5)continue
        const j=i*16+12,x=a[j],y=a[j+1],z=a[j+2]
        point.set(x,y,z).project(camera)
        if(Math.max(Math.abs(point.x),Math.abs(point.y),Math.abs(point.z))<1&&Math.max(Math.abs(point.x),Math.abs(point.y))<.9)
          previous.push({x,y,z,opacity})
      }
    }
  }
  return {missing,missingAfterCap,first}
}
for(let i=0;i<1200;i++)for(const actor of actors)actor.update(...view(i/10))
const results=['travel','identical'].map(benchmark)
const sha256={}
const files=['models/shoal.js','models/pod.js']
if(actors[0].meshes.length>1)files.push('models/herring-lod.js')
for(const file of files)sha256[file]=createHash('sha256').update(await readFile(file)).digest('hex')
const report={
  node:process.version,cpu:cpus()[0]?.model,platform:process.platform,sha256,
  bed:bed.id,frames,rate,repeatTime,
  scope:'Node wall ms per direct update, 1200 warmup calls per actor. Norwegian Sea regional grid, synthetic straight course at 9 kn heading 036° depth 38 m, low orbit, 46° vertical 16:9 camera. Travel lasts 120 seconds at 60 Hz. Identical calls reuse the 90-second view. Frozen settled ocean renders normally skip both updates. Excludes GPU, frame rate, rendering and pacing.',
  setup:'One construction per actor after module loading, excludes JSON import.',
  geometry:'One draw per visible nonempty mesh. Count indexed triangles per instance before clipping. Means include empty frames. Batches in scene order, fewest triangles per instance for the far mesh.',
  setupMs:Object.fromEntries(actors.map(a=>[a.name,a.setupMs])),results,
  continuityMethod:'Separate travel pass. Count shoal instances with opacity ≥0.5 in the central 90% of the frustum without a next-frame neighbour within 0.5 m per axis. Proxy only, no occlusion or on-screen visibility test.',
  continuity:continuity()
}
const out=process.env.OUT||'results/life-cost'
await mkdir(out,{recursive:true})
await writeFile(out+'/cpu.json',JSON.stringify(report,null,2)+'\n')
console.table(results.map(({mode,sumMs,actors:[fish]})=>({mode,...sumMs,peakFish:fish.peak,capFrames:fish.atCapacityFrames,
  meanFishDraws:fish.meanDraws,meanFishTriangles:fish.meanTriangles,peakFishTriangles:fish.peakTriangles})))
console.log(report.setupMs,report.continuity)
