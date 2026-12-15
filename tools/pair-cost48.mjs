// Node chart CPU diagnostic. Does not include rasterization, browser or GPU time.
// Compare terrain alone on the same chart code, from the project root:
// old=$(mktemp -d)
// cp *.js package.json "$old/"
// git show d1b1e3a:terrain.js > "$old/terrain.js"
// CHART_ROOT="$old" node tools/pair-cost48.mjs > /tmp/pair-before48.json
// node tools/pair-cost48.mjs > /tmp/pair-after48.json
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'

const root=resolve(process.env.CHART_ROOT||'.')
const load=file=>import(pathToFileURL(resolve(root,file)))
const hash=file=>createHash('sha256').update(readFileSync(resolve(root,file))).digest('hex')
const {chart}=await load('chart.js')
const {startEncounter}=await load('planner.js')
const {step,order,forecast}=await load('sim.js')
const settings={seed:1987,focus:'G2',width:978,height:510,warmup:21,ticks:120}
const noop=()=>{}
let rebuilds=0,blit
const mock={
  measureText:text=>({width:text.length*8}),
  createImageData(w,h){
    rebuilds++
    return {data:new Uint8ClampedArray(w*h*4)}
  }
}
const context=overrides=>new Proxy({...mock,...overrides},{get:(obj,key)=>obj[key]??noop})
const screen=context({drawImage(){blit=performance.now()}})
globalThis.devicePixelRatio=1
globalThis.document={createElement:()=>({getContext:()=>context()})}
globalThis.Path2D=class{moveTo(){}lineTo(){}}
const canvas={clientWidth:settings.width,clientHeight:settings.height,getContext:()=>screen,classList:{toggle:noop}}
const s=startEncounter(settings.seed,false,0,true,'ocean')
order(s,'guide')
const modes=['normal','paired']
const maps=modes.map(mode=>{
  const map=chart(canvas,null,null,()=>false,active=>assert.equal(active,mode==='paired'))
  map.adjust('reset',s)
  if(mode==='paired')map.adjust('pair',s)
  return map
})
const samples=[]
for(let j=0;j<settings.warmup+settings.ticks;j++){
  if(j)step(s)
  assert.equal(s.time,j)
  const projection=forecast(s)
  // Alternate first draw, then repeat the same tick to measure a cache hit.
  for(const i of [j%2,1-j%2])for(const phase of ['moving','repeat']){
    const before=rebuilds
    blit=null
    const start=performance.now()
    maps[i].draw(s,s.battle.selected,projection,settings.focus)
    const end=performance.now()
    assert.ok(blit!==null,'No terrain sheet drawn')
    if(j>=settings.warmup)samples.push({
      tick:j,mode:modes[i],phase,rebuilds:rebuilds-before,
      totalMs:end-start,throughTerrainMs:blit-start,afterTerrainMs:end-blit
    })
  }
}
const summary={}
for(const mode of modes)for(const phase of ['moving','repeat']){
  const rows=samples.filter(r=>r.mode===mode&&r.phase===phase)
  const stats=key=>{
    const sorted=rows.map(r=>r[key]).sort((a,b)=>a-b)
    const quantile=p=>+sorted[Math.floor(p*sorted.length)].toFixed(3)
    return {p50:quantile(.5),p95:quantile(.95)}
  }
  summary[mode+'-'+phase]={count:rows.length,rebuilds:rows.reduce((n,r)=>n+r.rebuilds,0),
    totalMs:stats('totalMs'),throughTerrainMs:stats('throughTerrainMs'),afterTerrainMs:stats('afterTerrainMs')}
}
console.log(JSON.stringify({node:process.version,chart:hash('chart.js'),terrain:hash('terrain.js'),
  settings,summary,samples}))
