// Reproducible comparison of ordinary openings, excluding Sealed watches.
import {drawDeparture,isWatch} from '../ocean-choice.js'
import {startEncounter} from '../planner.js'
import {step} from '../sim.js'
import assert from 'node:assert/strict'

const initial=0x144ba5e
let state=initial
function random(){
  state^=state<<13
  state^=state>>>17
  state^=state<<5
  return state>>>0
}
const seeds=Array.from({length:128},()=>drawDeparture(false,null,random))
assert.equal(new Set(seeds).size,seeds.length)
const games=seeds.map(seed=>{
  assert(!isWatch(seed))
  return startEncounter(seed,false,0,true,'ocean112')
})
function distribution(get){
  const counts={}
  for(const s of games){
    const key=get(s)
    counts[key]=(counts[key]||0)+1
  }
  return counts
}
function snapshot(){
  return {
    assignment:distribution(s=>s.battle.assigned),
    briefing:distribution(s=>s.battle.report),
    roster:distribution(s=>s.contacts.map(v=>v.name).join(', ')),
    convoy:distribution(s=>s.battle.convoy.members.map(m=>m.name).join(', ')),
    weather:distribution(s=>s.battle.weather),
    distinctLayouts:new Set(games.map(s=>JSON.stringify(s.contacts.map(v=>[v.x,v.y])))).size,
    stillRunning:games.filter(s=>!s.result).length
  }
}
const opening=snapshot()
for(const s of games)while(!s.result&&s.time<180)step(s)
const threeMinutes=snapshot()
for(const s of games)while(!s.result&&s.time<s.deadline)step(s)
console.log(JSON.stringify({initial,seeds,mode:'Open ocean ordinary battles, Standard supplies, North, default helm, no input',opening,threeMinutes,results:distribution(s=>s.result)},null,2))
