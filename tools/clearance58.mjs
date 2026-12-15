// node tools/clearance58.mjs > docs/evidence/core58/clearance.json
import assert from 'node:assert/strict'
import {startEncounter} from '../planner.js'
import {step} from '../sim.js'
import {vesselFor} from '../regions.js'

// Both centres advance over the same fraction of one tick. Project the
// origin onto their relative segment, including both endpoints.
function closestFraction(x,y,dx,dy){
  const length2=dx*dx+dy*dy
  return length2?Math.max(0,Math.min(1,-(x*dx+y*dy)/length2)):0
}
assert.equal(closestFraction(-1,3,4,0),.25)
assert.equal(closestFraction(1,0,2,0),0)
assert.equal(closestFraction(-3,0,2,0),1)
assert.equal(closestFraction(2,1,0,0),0)

const min={},overlapRuns={convoy:0,ship:0,transit:0}
let runs=0,ticks=0,segments=0,anyOverlap=0
for(let seed=0;seed<=2047;seed++){
  const s=startEncounter(seed,true,0,true,'crossing')
  assert.ok(s.battle.civilianCrossing&&s.battle.traffic.diverted)
  const members=s.battle.convoy.members
  const ships=s.contacts.filter(v=>v.role==='Traffic'||v.kind==='ship')
  assert.equal(members.length,3)
  assert.equal(ships.filter(v=>v.role==='Traffic').length,1)
  const radius=v=>{
    if(v.kind==='liner')return 80
    if(v.kind==='tug')return 25
    const {length,beam}=vesselFor(s.battle.c,v.id)
    return Math.hypot(length,beam)/2
  }
  const pairs=[]
  for(const [i,a] of members.entries()){
    for(const b of [...members.slice(0,i),...ships]){
      const key=b.role==='Traffic'?'transit':ships.includes(b)?'ship':'convoy'
      pairs.push({a,b,key,r:radius(a)+radius(b),x:a.x-b.x,y:a.y-b.y})
    }
  }
  const overlaps=new Set()
  while(!s.result&&s.time<s.deadline){
    step(s)
    ticks++
    for(const p of pairs){
      const {a,b,key,x,y}=p
      p.x=a.x-b.x
      p.y=a.y-b.y
      const dx=p.x-x,dy=p.y-y,f=closestFraction(x,y,dx,dy)
      const metres=Math.hypot(x+f*dx,y+f*dy)-p.r
      assert.ok(Number.isFinite(metres))
      if(!min[key]||metres<min[key].metres)
        min[key]={metres,seed,seconds:s.time-1+f,id:a.id,other:b.id}
      if(metres<=0)overlaps.add(key)
      segments++
    }
  }
  assert.equal(s.result,'loss')
  if(overlaps.size)anyOverlap++
  for(const key of overlaps)overlapRuns[key]++
  runs++
}
for(const key of Object.keys(overlapRuns)){
  const m=min[key]
  m.metres=Number(m.metres.toFixed(3))
  m.seconds=Number(m.seconds.toFixed(3))
}
console.log(JSON.stringify({
  setup:'Crossing, Outer reach, standard watch, seeds 0–2047, no input after launch, through loss',
  metric:'Minimum clearance of civilian pairs and civilians against non-transit ships and transit separately. Linear motion within each tick. All scheduled transits included regardless of vessel type. Player and submerged contacts excluded.',
  radii:'Liner 80 m, tug 25 m, other surface ships half the hull diagonal. Touching counts as overlap before rounding.',
  runs,ticks,segments,anyOverlap,overlapRuns,min
},null,2))
