// From the repository root, with Node 24.22, dependencies and local history:
// old=$(mktemp -d)
// git archive 01a6734 -- group-models.js package.json | tar -x -C "$old"
// ln -s "$PWD/node_modules" "$old/node_modules"
// node tools/cost44.mjs "$old"
//
// Construction only. No simulation, WebGL, shader compilation or disk timing.
// Memory sums typed arrays retained by the geometry and deck height textures,
// excluding JS object overhead and temporary allocations.
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {performance} from 'node:perf_hooks'
import {groupModel} from '../group-models.js'
assert.ok(process.argv[2],'Pass the extracted 0.43 directory')
const previous=await import(resolve(process.argv[2],'group-models.js'))
const models=['liner','bergen','tug']
const versions=[previous.groupModel,groupModel]
assert.notEqual(versions[0],versions[1])
function footprint(root){
  const mesh=root.children[0],geometry=mesh.geometry
  const buffers=new Set()
  for(const attr of Object.values(geometry.attributes))buffers.add(attr.array.buffer)
  if(geometry.index)buffers.add(geometry.index.array.buffer)
  const geometryBytes=[...buffers].reduce((n,b)=>n+b.byteLength,0)
  // The material hook exposes the texture without starting a renderer.
  const shader={uniforms:{},vertexShader:'',fragmentShader:''}
  mesh.material.onBeforeCompile(shader)
  const texture=shader.uniforms.deckHeight?.value
  const textureBytes=texture?.image.data.byteLength??0
  return {triangles:(geometry.index??geometry.attributes.position).count/3,
    geometryBytes,textureBytes,totalBytes:geometryBytes+textureBytes}
}
const samples=versions.map(()=>Object.fromEntries([...models,'all'].map(k=>[k,[]])))
const warmup=3,runs=11
for(let i=0;i<warmup+runs;i++){
  for(const v of i%2?[1,0]:[0,1]){
    const total={cpu:0,wall:0}
    // Rotate creation order to distribute JIT and garbage collection effects.
    for(let n=0;n<models.length;n++){
      const kind=models[(i+n)%models.length]
      const start=process.threadCpuUsage(),time=performance.now()
      const root=versions[v](kind)
      const wall=performance.now()-time
      const {user,system}=process.threadCpuUsage(start)
      const cpu=(user+system)/1000
      const bytes=footprint(root)
      assert.equal(bytes.textureBytes,v?65536:0)
      if(i>=warmup)samples[v][kind].push({...bytes,cpu,wall})
      for(const key in bytes)total[key]=(total[key]??0)+bytes[key]
      total.cpu+=cpu
      total.wall+=wall
      root.children[0].geometry.dispose()
      root.children[0].material.dispose()
    }
    if(i>=warmup)samples[v].all.push(total)
  }
}
function summarize(list){
  const {cpu,wall,...bytes}=list[0]
  for(const sample of list)for(const key in bytes)assert.equal(sample[key],bytes[key])
  const median=key=>+list.map(s=>s[key]).sort((a,b)=>a-b)[Math.floor(runs/2)].toFixed(3)
  return {...bytes,medianCpuMs:median('cpu'),medianWallMs:median('wall')}
}
const data={}
for(const kind of Object.keys(samples[0])){
  const [baseline,current]=samples.map(v=>summarize(v[kind]))
  const deltaPercent={}
  for(const key of ['totalBytes','medianCpuMs','medianWallMs'])
    deltaPercent[key]=+(100*(current[key]/baseline[key]-1)).toFixed(1)
  data[kind]={baseline,current,deltaPercent}
}
console.log(JSON.stringify({node:process.version,baseline:'01a6734',warmup,runs,data},null,2))
