// node tools/convoy-cost216.mjs from the repository root. Requires Node 24.
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {cpus} from 'node:os'
import {performance} from 'node:perf_hooks'
import {createHash} from 'node:crypto'
import {newConvoy} from '../convoy.js'
import {groupModel} from '../group-models.js'
import {crossingModel} from '../models/crossing.js'

const {members}=newConvoy(7)
assert.deepEqual(members.map(v=>[v.id,v.name]),[['G1','Fjord'],['G2','Bergen'],['G3','Puffin']])
const factories={legacy:v=>groupModel(v.id==='G2'?'bergen':v.kind),current:v=>crossingModel(v.id)}
const runs=12,warmups=3
const round=v=>+v.toFixed(4)
const cpu=process.threadCpuUsage
function construct(factory,v){
  const start=cpu(),time=performance.now()
  const model=factory(v)
  const wall=performance.now()-time
  const {user,system}=cpu(start)
  return {model,wall,cpu:(user+system)/1000}
}
function inspect(model){
  const meshes=[]
  model.traverse(m=>{if(m.isMesh)meshes.push(m)})
  assert.equal(meshes.length,1)
  const [{geometry:g,material}]=meshes
  assert.ok(!Array.isArray(material)&&!g.groups.length)
  const buffers=new Set()
  for(const attr of Object.values(g.attributes))buffers.add(attr.array.buffer)
  if(g.index)buffers.add(g.index.array.buffer)
  const bytes=()=>[...buffers].reduce((n,b)=>n+b.byteLength,0)
  const geometryBytes=bytes()
  // Ask the material hook for its uniforms, without compiling a GPU shader.
  const shader={uniforms:{},vertexShader:'',fragmentShader:''}
  material.onBeforeCompile(shader)
  const textures=new Set()
  for(const value of [...Object.values(material),...Object.values(shader.uniforms).map(u=>u.value)]){
    if(value?.isTexture&&value.image?.data){
      textures.add(value)
      buffers.add(value.image.data.buffer)
    }
  }
  const totalBytes=bytes()
  assert.equal(totalBytes-geometryBytes,65536)
  const triangles=(g.index??g.attributes.position).count/3
  assert.ok(Number.isInteger(triangles)&&triangles>0)
  const metrics={meshes:meshes.length,vertices:g.attributes.position.count,triangles,geometryBytes,textureBytes:totalBytes-geometryBytes,totalBytes}
  for(const t of textures)t.dispose()
  g.dispose()
  material.dispose()
  return metrics
}
function summarize(rows){
  const summary={}
  for(const field of ['wall','cpu']){
    const sorted=rows.slice(1).map(r=>r[field]).sort((a,b)=>a-b)
    summary[field+'Ms']={first:round(rows[0][field]),median:round((sorted[runs/2-1]+sorted[runs/2])/2),max:round(sorted.at(-1))}
  }
  return {...rows[0].metrics,...summary}
}
const names=[...members.map(v=>v.name),'all']
const data=Object.fromEntries(names.map(name=>[name,{legacy:[],current:[]}]))
for(let pass=0;pass<=runs+warmups;pass++){
  const order=pass%2?['current','legacy']:['legacy','current']
  for(const version of order){
    const totals={wall:0,cpu:0,metrics:{}}
    const results=members.map((_,i)=>{
      const v=members[(i+pass)%members.length]
      return {name:v.name,...construct(factories[version],v)}
    })
    for(const {model,name,cpu,wall} of results){
      const metrics=inspect(model)
      totals.wall+=wall
      totals.cpu+=cpu
      for(const [key,n] of Object.entries(metrics))totals.metrics[key]=(totals.metrics[key]??0)+n
      const rows=data[name][version]
      if(pass)assert.deepEqual(metrics,rows[0].metrics)
      if(!pass||pass>warmups)rows.push({metrics,cpu,wall})
    }
    if(!pass||pass>warmups)data.all[version].push(totals)
  }
}
const assets={}
for(const {name} of members){
  const file='models/crossing/'+name.toLowerCase()+'.json'
  const bytes=await readFile(file)
  assets[file]={bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')}
}
const results=names.map(name=>({name,legacy:summarize(data[name].legacy),current:summarize(data[name].current)}))
const report={node:process.version,platform:process.platform,cpu:cpus()[0]?.model,warmups,runs,
  nativeBase64:typeof Uint8Array.fromBase64==="function",decoderSha256:createHash("sha256").update(await readFile("models/packed.js")).digest("hex"),
  method:'Model construction after module load. First pass then three warmups then twelve alternating paired runs with rotating vessel order. Totals sum three individual construction intervals per run. Wall time includes scheduling and GC. CPU uses threadCpuUsage. No disk reads, JSON imports, shader compilation, GPU uploads, rendering or FPS inside timings.',
  memory:'Unique backing bytes per mesh for attributes, indices and typed data textures. No JS objects, temporary allocations, source strings or GPU memory. Asset file sizes reported separately. Full geometry before distance culling.',
  assets,results}
const out=process.env.OUT||'docs/evidence/core216'
await mkdir(out,{recursive:true})
await writeFile(out+'/cpu.json',JSON.stringify(report,null,2)+'\n')
for(const {name,legacy,current} of results)console.log(name,...[legacy,current].map(v=>[v.triangles,v.totalBytes,v.cpuMs.median,v.wallMs.median]))
