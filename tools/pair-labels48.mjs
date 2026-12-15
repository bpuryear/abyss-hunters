// Run node tools/pair-labels48.mjs. Counts canvas draw calls with approximate
// text widths. Does not establish browser clipping, visibility or performance.
import assert from 'node:assert/strict'
import {chart} from '../chart.js'
import {startEncounter} from '../planner.js'
import {step,order,forecast} from '../sim.js'

const seeds=[1987,...Array.from({length:32},(_,i)=>i)]
const times=[0,200,375,540,795]
const sizes=[[678,466],[978,510],[1138,690],[1618,870]]
const labels=[]
const ctx=new Proxy({
  measureText:text=>({width:text.length*8}),
  fillText:text=>labels.push(text),
  createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})
},{get:(obj,key)=>obj[key]??(()=>{})})
globalThis.devicePixelRatio=1
globalThis.document={createElement:()=>({getContext:()=>ctx})}
globalThis.Path2D=class{moveTo(){}lineTo(){}}
const canvas={getContext:()=>ctx,classList:{toggle(){}}}
let active
const map=chart(canvas,null,null,()=>false,enabled=>active=enabled)
const counts=()=>({frames:0,missingSable:0,missingWatched:0,missingRange:0})
const totals=counts(),byTime={},bySize={},examples=[]
for(const seed of seeds){
  const s=startEncounter(seed,false,0,true,'ocean')
  order(s,'guide')
  map.adjust('reset',s)
  map.adjust('pair',s)
  for(const time of times){
    while(s.time<time&&!s.result){
      step(s)
      if(s.battle.lastOwn===s.time&&!s.battle.pumping)order(s,'pump')
    }
    assert.equal(s.time,time,'Seed '+seed+' ended before '+time)
    const projection=forecast(s)
    for(const [w,h] of sizes){
      canvas.clientWidth=w
      canvas.clientHeight=h
      const size=w+'x'+h
      for(const v of s.battle.convoy.members){
        labels.length=0
        active=false
        map.draw(s,s.battle.selected,projection,v.id)
        assert.equal(active,true,'Pair must stay active')
        const range=(Math.hypot(s.x-v.x,s.y-v.y)/1000).toFixed(2)+' km from Sable'
        const missing=[]
        if(!labels.some(text=>/^SABLE\b/.test(text)))missing.push('missingSable')
        if(!labels.some(text=>text.startsWith(v.name.toUpperCase()+' · ')))missing.push('missingWatched')
        if(!labels.some(text=>text.endsWith(range)))missing.push('missingRange')
        for(const row of [totals,byTime[time]??=counts(),bySize[size]??=counts()]){
          row.frames++
          for(const key of missing)row[key]++
        }
        if(missing.length&&examples.length<12)examples.push({seed,time,size,id:v.id,missing})
      }
    }
  }
}
assert.equal(totals.frames,seeds.length*times.length*sizes.length*3)
console.log(JSON.stringify({method:'Node canvas stub, 8 px per character, guide then pump',seeds,totals,byTime,bySize,examples},null,2))
if(examples.length)process.exitCode=1
