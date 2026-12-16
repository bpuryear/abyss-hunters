// Reproduce with node tools/traffic207.mjs from the project root.
import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
import {startEncounter} from '../planner.js'
import {order,step} from '../sim.js'
import {respond} from '../combat-watch.js'
import {regionalBed,navigable} from '../regional-bed.js'
import {keel} from '../seabed.js'

const cutoff=1320,end=7199
const distance=(v,w)=>Math.hypot(v.x-w.x,v.y-w.y)
function sample(){
  return {metres:0,movingSeconds:0,jobSeconds:{},jobChanges:0,brakingAtAnchorSeconds:0,
    peakKnots:0,peakGroundKnots:0,peakTurnDegrees:0,turnsOverLimit:0,
    minConvoyMetres:Infinity,minTransitMetres:Infinity,invalidCoastPoses:0}
}
function measure(version,region,seed){
  const mode='ocean'+version+'-'+region
  const s=startEncounter(seed,false,0,true,mode,'manual')
  const b=s.battle,g=b.convoy,bed=regionalBed(s)
  assert.ok(b.patrol204)
  assert.equal(!!g.shuttle207,version===207)
  if(seed===10)assert.ok(!g.service&&!g.berthHold)
  b.wake.automatic=true
  order(s,'speed',0)
  assert.equal(s.targetSpeed,0)
  const early=sample(),late=sample()
  const tug=g.members.find(v=>v.name==='Puffin')
  const peers=g.members.filter(v=>v!==tug)
  const transit=s.contacts.find(v=>v.role==='Traffic')
  const crossings=[]
  let firstMotionAfterCutoff=null
  while(!s.result&&s.time<end){
    const {x,y,heading,job}=tug
    step(s)
    if(!s.result)respond(s)
    const t=s.time,m=t<=cutoff?early:late
    const travelled=distance(tug,{x,y})
    m.metres+=travelled
    if(travelled>1e-6){
      m.movingSeconds++
      if(t>cutoff)firstMotionAfterCutoff??=t
    }
    m.jobSeconds[tug.job]=(m.jobSeconds[tug.job]??0)+1
    if(job!==tug.job){
      m.jobChanges++
      if(tug.job==='Southbound'||tug.job==='Northbound')crossings.push([t,tug.job])
    }
    if(tug.job==='At anchor'&&travelled>1e-6)m.brakingAtAnchorSeconds++
    m.peakKnots=Math.max(m.peakKnots,tug.speed)
    m.peakGroundKnots=Math.max(m.peakGroundKnots,travelled/.514444)
    const turn=Math.abs((tug.heading-heading+540)%360-180)
    m.peakTurnDegrees=Math.max(m.peakTurnDegrees,turn)
    if(turn>.600001)m.turnsOverLimit++
    for(const peer of peers){
      const gap=distance(tug,peer)
      if(gap<m.minConvoyMetres){
        m.minConvoyMetres=gap
        m.nearest=peer.name
        m.closestAt=t
      }
    }
    m.minTransitMetres=Math.min(m.minTransitMetres,distance(tug,transit))
    if(!navigable(bed,tug.x,tug.y,tug.heading,keel))m.invalidCoastPoses++
  }
  assert.equal(s.time,end)
  for(const m of [early,late])for(const n of Object.values(m))if(typeof n==='number')assert.ok(Number.isFinite(n))
  return {mode,seed,firstMotionAfterCutoff,crossings,early,late}
}
const pairs=[]
for(const seed of [7,28,10])for(let region=0;region<4;region++){
  const old=measure(204,region,seed),current=measure(207,region,seed)
  const sameEarly=JSON.stringify(old.early)===JSON.stringify(current.early)
  assert.ok(sameEarly, 'Early movement summary changed for '+current.mode+' seed '+seed)
  assert.equal(old.crossings.length,0)
  assert.deepEqual(current.crossings.slice(0,3).map(([,job])=>job),['Southbound','Northbound','Southbound'])
  assert.ok(current.late.metres>old.late.metres)
  assert.equal(current.late.turnsOverLimit,0)
  assert.equal(current.late.invalidCoastPoses,0)
  pairs.push({region,seed,sameEarly,old,current})
  console.log(seed,region,sameEarly,...[old,current].map(({late:m})=>
    [m.metres,m.minConvoyMetres,m.peakKnots,m.peakGroundKnots,m.peakTurnDegrees,m.turnsOverLimit,m.invalidCoastPoses].map(n=>+n.toFixed(2))))
}
const log={node:process.version,helm:'manual',speedOrderKnots:0,quietSeed:10,
  sampling:'One-second ticks through 7199. Early includes 1–1320. Late includes 1321–7199. Quiet means no initial port closure or engine service.',
  metrics:'Puffin centre distances to the other convoy members and scheduled transit. Ground speed from actual displacement. Heading changes above 0.6 degrees per tick include coastline corrections. At anchor includes braking ticks with residual motion. Crossings list the start of each directional job in seconds. No claim of hull clearance.',
  pairs}
await mkdir('docs/evidence/core207',{recursive:true})
await writeFile('docs/evidence/core207/traffic.json',JSON.stringify(log,(_,v)=>typeof v==='number'?+v.toFixed(4):v,2)+'\n')
