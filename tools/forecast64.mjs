// Check first-breach forecasts against 60 actual ticks, with all crew budgets.
import assert from 'node:assert/strict'
import {startEncounter,watches} from '../planner.js'
import {order,step} from '../sim.js'
import {waterPreview} from '../damage-sheet.js'
import {supportState} from '../support.js'
import {modules} from '../integrity.js'
const records=[]
for(const [watch,budget] of watches.entries()){
  const sample={crew:budget.name,plans:0,interrupted:0,checked:0,deliveries:0,peaksChecked:0,peakAboveEnd:0,dryAfterPeak:0,drainJobs:0,dryOnCompletion:0}
  for(let seed=1;seed<=32;seed++){
    const initial=startEncounter(seed,false,watch)
    while(initial.battle.lastOwn<0&&!initial.result)step(initial)
    assert.ok(!initial.result)
    const bay=modules(initial.battle.own).findIndex(m=>m.bad)
    assert.ok(bay>=0&&bay<3)
    const snapshot=structuredClone(initial)
    for(const job of [-1,0,1,2]){
      if(job>=0&&!supportState(initial,job).available)continue
      for(const action of [undefined,'pump','patch',bay]){
        const view=waterPreview(initial,action,job)
        const s=structuredClone(initial)
        assert.ok(order(s,'support',job))
        if(action===bay){
          order(s,'priority',bay)
          order(s,'repair')
          assert.equal(s.repairing,60)
        }else if(action)assert.ok(order(s,action))
        sample.plans++
        let kitAt
        const readings=[s.battle.own.water]
        for(let n=0;n<60&&!s.result;n++){
          const prior=s.repairs
          step(s)
          if(s.repairs>prior)kitAt=s.time
          readings.push(s.battle.own.water)
        }
        if(s.battle.lastOwn!==initial.battle.lastOwn){sample.interrupted++;continue}
        assert.equal(s.time,initial.time+60)
        const peak=Math.max(...readings)
        const context=JSON.stringify({seed,watch,job,action})
        assert.equal(view.kitAt,kitAt,context)
        if(kitAt)sample.deliveries++
        assert.equal(view.peak,peak,context)
        assert.equal(view.peakAt,readings.indexOf(peak),context)
        sample.peaksChecked++
        if(peak>readings.at(-1))sample.peakAboveEnd++
        if(peak>0&&readings.at(-1)===0)sample.dryAfterPeak++
        assert.deepEqual(s.battle.own,view.own)
        assert.deepEqual(s.battle.support,view.support)
        assert.equal(s.repairs,view.kits)
        if(job>0&&view.drained!==undefined){
          sample.drainJobs++
          if(!view.drained)sample.dryOnCompletion++
        }
        sample.checked++
      }
    }
    assert.deepEqual(initial,snapshot)
  }
  assert.ok(sample.checked>0&&sample.dryAfterPeak>0)
  assert.equal(sample.peaksChecked,sample.checked)
  records.push(sample)
}
console.log(JSON.stringify({seeds:[1,32],seconds:60,records},null,2))
