// Use the original 128 ordinary IDs as a regression set, not new trials.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {startEncounter} from '../planner.js'
import {encodeBattle,decodeBattle} from '../single-check.js'
const {seeds}=JSON.parse(readFileSync(new URL('../docs/evidence/audit144/standard.json',import.meta.url)))
let weatherChanges=0,scheduleChanges=0
const jobs={}
for(const seed of seeds){
  const [a,b]=['ocean112','kelda145'].map(mode=>{
    const s=startEncounter(seed,false,0,true,mode)
    const copy=decodeBattle(encodeBattle(s,[[0,mode,0]]))
    assert.deepEqual(copy.state,s)
    jobs[s.battle.rival]=(jobs[s.battle.rival]||0)+1
    return s.battle
  })
  assert.notEqual(a.assigned,b.assigned)
  assert.equal(a.c.seed,b.c.seed)
  if(a.weather!==b.weather)weatherChanges++
  if(a.traffic.closes!==b.traffic.closes)scheduleChanges++
}
console.log(JSON.stringify({pairedIds:seeds.length,jobs,weatherChanges,scheduleChanges},null,2))
