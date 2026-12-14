// node tools/crew-station-bench.mjs [first seed] [count]
// Identical guided approaches. Only the one-shot crew assignment varies.
import assert from 'node:assert/strict'
import {sortie,order,step} from '../sim.js'
import {newTheatre} from '../breakwater.js'
import {prepareCrossing} from '../crossing.js'
import {full} from '../integrity.js'
import {assignWatch,respond} from '../combat-watch.js'

const first=Number(process.argv[2]??1987), count=Number(process.argv[3]??128)
assert(Number.isInteger(first)&&first>=0&&Number.isInteger(count)&&count>0&&first+count<=2**32)
const jobs=['hold','pump','patch']

function trial(seed,job){
  const s=prepareCrossing(sortie(newTheatre(seed,2),0))
  const b=s.battle, kits=s.repairs, goal={...s.goal}
  const distance=()=>Math.hypot(s.x-goal.x,s.y-goal.y)
  order(s,'guide')
  assert.equal(assignWatch(s,job),true)
  let opening,water30,water60,progress60
  while(!s.result){
    step(s)
    respond(s)
    assert(s.time<=s.deadline,'Scenario exceeded deadline')
    if(b.lastOwn===s.time){
      if(opening){
        assert(s.time>opening.time+60,'Another incident entered the opening sample')
      }else{
        opening={time:s.time,key:b.own.latest,distance:distance(),water:b.own.water}
        assert.equal(b.watchJob,'hold')
        assert.equal(!!b.pumping,job==='pump')
        assert.equal(!!b.patch?.remaining,job==='patch')
      }
    }
    if(!opening)continue
    const age=s.time-opening.time
    if(age===30)water30=b.own.water
    if(age===60){
      water60=b.own.water
      progress60=opening.distance-distance()
    }
  }
  assert.notEqual(progress60,undefined,'Missing 60-second observation for seed '+seed)
  assert.equal(kits-s.repairs,job==='patch'?1:0)
  return {opening,water30,water60,progress60,kits:kits-s.repairs,
    elapsed:s.time,foundered:b.own.water>=full}
}

const pairs=[]
for(let seed=first;seed<first+count;seed++){
  const row={seed}
  for(const job of jobs){
    row[job]=trial(seed,job)
    assert.deepEqual(row[job].opening,row.hold.opening,'Unmatched opening on seed '+seed)
  }
  pairs.push(row)
}

console.log('Single battle, guided approach. Seeds',first,'through',first+count-1,
  'inclusive. No follow-up orders. Water units out of',full,
  'at 30 and 60 seconds after first breach. Progress is metres closer to the original goal center after 60 seconds.')
console.log('Times are simulated seconds from launch to terminal state. Any deadline is censored, not evidence of survival beyond it. No mission success metric.')
const table=[]
for(const damage of ['all',...new Set(pairs.map(row=>row.hold.opening.key))]){
  const group=pairs.filter(row=>damage==='all'||row.hold.opening.key===damage)
  for(const job of jobs){
    const sum=fn=>group.reduce((a,row)=>a+Number(fn(row[job],row.hold)),0)
    const avg=key=>+(sum(p=>p[key])/group.length).toFixed(2)
    table.push({damage,job,n:group.length,meanWater30:avg('water30'),meanWater60:avg('water60'),
      meanProgress60:avg('progress60'),kitsTotal:sum(p=>p.kits),meanEndSec:avg('elapsed'),
      foundered:sum(p=>p.foundered),laterVsHold:sum((p,h)=>p.elapsed>h.elapsed),
      earlierVsHold:sum((p,h)=>p.elapsed<h.elapsed)})
  }
}
console.table(table)
