// node tools/flex214.mjs with the 0.213 source archive next to the repo.
// Alternatively BASELINE=/path/to/0.213/grounding-hull.js node tools/flex214.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {registerHooks} from 'node:module'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {cpus} from 'node:os'
import {performance} from 'node:perf_hooks'
import {historical} from '../historical.js'
import {regions,vesselFor} from '../regions.js'
import {installGrounding} from '../grounding-hull.js'

const old=process.env.BASELINE?await readFile(process.env.BASELINE,'utf8'):
  execFileSync('unzip',['-p','../Abyss-0.213.0-source.zip','abyss-hunters/grounding-hull.js'],{encoding:'utf8'})
const hash=source=>createHash('sha256').update(source).digest('hex')
assert.equal(hash(old),'802e3b832598e140510eec232a0875908fcff1deada56b0c86d3c9c1fe1661f0')
const hooks=registerHooks({
  load(url,context,next){
    if(url.endsWith('/grounding-hull.js?previous'))return {format:'module',shortCircuit:true,source:old}
    return next(url,context)
  }
})
const previous=await import('../grounding-hull.js?previous')
hooks.deregister()

const frames=60,warmups=3,runs=10
const hit=[{time:1,bay:0,severity:.99}]
function summary(times){
  const sorted=times.slice().sort((a,b)=>a-b)
  const at=p=>+sorted[Math.ceil(p*times.length)-1].toFixed(6)
  return {p50:at(.5),p95:at(.95),max:at(1)}
}
function sample(hull,collect){
  const {update,position,normal,flex,settled}=hull
  const version=position.version,normalVersion=normal.version
  for(let i=1;i<=2*frames;i++){
    const now=1+i/frames
    const start=performance.now()
    update(hit,now)
    const ms=performance.now()-start
    if(collect)(i<=frames?flex:settled).push(ms)
  }
  assert.equal(position.version-version,frames)
  assert.equal(normal.version-normalVersion,frames)
  update([],0)
}
function pair(region){
  const unit=vesselFor({region},'Sable'),year=regions[region].year
  return [previous.installGrounding,installGrounding].map(install=>{
    const model=historical(unit,year,true,true)
    const {position,normal}=model.children[0].geometry.attributes
    return {update:install(model,unit),position,normal,first:[],flex:[],settled:[]}
  })
}
const results=[]
for(const [region,{year}] of regions.entries()){
  const hulls=pair(region)
  for(let pass=-warmups;pass<runs;pass++){
    const order=pass%2?[1,0]:[0,1]
    // Fresh model for first contact only. Model creation and shader setup
    // are outside the interval, including for the first deforming frame.
    const fresh=pair(region)
    for(const i of order){
      const start=performance.now()
      fresh[i].update(hit,1+1/frames)
      const ms=performance.now()-start
      if(pass>=0)hulls[i].first.push(ms)
    }
    for(const i of order)sample(hulls[i],pass>=0)
  }
  const [before,after]=hulls.map(({first,flex,settled})=>({
    firstContact:summary(first),flex:summary(flex),settled:summary(settled)
  }))
  console.log(year,'first p50',before.firstContact.p50,after.firstContact.p50,'flex p50',before.flex.p50,after.flex.p50,'p95',before.flex.p95,after.flex.p95)
  results.push({name:vesselFor({region},'Sable').name,year,before,after})
}
const report={node:process.version,platform:process.platform,cpu:cpus()[0]?.model,
  baseline:hash(old),candidate:hash(await readFile('grounding-hull.js')),frames,warmups,runs,hit,
  method:'Synchronous elapsed ms on a shared host. Matched pairs alternate order after three warmups. First contact uses ten fresh meshes per version, excluding construction. Flex and settled sample 600 updates each over ten repeated virtual seconds per phase at 60 Hz on warm meshes. Nearest-rank percentiles. No GPU or FPS measurement.',
  results}
const out='docs/evidence/core214'
await mkdir(out,{recursive:true})
await writeFile(out+'/cpu.json',JSON.stringify(report,null,2)+'\n')
