// Reuse the 0.147 holdout as regression inputs. No new population claim.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {startEncounter} from '../planner.js'
import {step,order} from '../sim.js'
import {waterPreview} from '../damage-sheet.js'
import {diversionBrief,canAssignStores} from '../diversion-brief.js'
const sample=JSON.parse(readFileSync(new URL('../docs/evidence/core147/fresh.json',import.meta.url)))
const data={decisions:0,available:0,closed:0,beforeBreach:0,checked:0,interrupted:0,improved:0,unchanged:0}
for(const {seed,file} of sample.runs){
  if(!file)continue
  const s=startEncounter(seed,false,2,true,'kelda147','auto')
  while(!s.result&&s.battle.cargo.state!=='Diverted')step(s)
  assert.ok(!s.result)
  const before=structuredClone(s)
  const brief=diversionBrief(s)
  assert.deepEqual(before,s)
  data.decisions++
  const possible=canAssignStores(s)
  assert.equal(brief.includes('data-act="briefStores"'),possible)
  if(possible)data.available++
  else if(s.battle.lastOwn<0)data.beforeBreach++
  else if(s.battle.own.rooms[2]>=100)data.closed++
  const idle=waterPreview(s)
  for(const assign of possible?[true,false]:[false]){
    const trial=structuredClone(s)
    const prediction=assign?waterPreview(s,undefined,2):idle
    if(assign){
      assert.ok(order(trial,'support',2))
      if(prediction.own.water<idle.own.water)data.improved++
      else data.unchanged++
    }
    for(let i=0;i<60&&!trial.result;i++)step(trial)
    if(trial.battle.lastOwn!==s.battle.lastOwn){
      data.interrupted++
      continue
    }
    assert.equal(trial.battle.own.water,prediction.own.water,seed)
    data.checked++
  }
}
console.log(JSON.stringify(data,null,2))
