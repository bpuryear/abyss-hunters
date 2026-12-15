// node tools/severity121.mjs > docs/evidence/core121/severity.json
import assert from 'node:assert/strict'
import {fixture121} from './critical121.mjs'
import {order,step} from '../sim.js'
import {repairReturns} from '../repair-return.js'
const rows=[]
for(let seed=1;seed<=384;seed++){
  const record={seed}
  for(const dive of [205,225]){
    const f=fixture121(seed,dive)
    if(!f)break
    const s=f.state,key=dive===205?'lighter':'critical'
    const trial=record[key]={hull:s.hull,x:s.x,y:s.y,hold:s.goal.hold}
    const p=repairReturns(s)
    for(const choice of ['keep','resume']){
      const t=structuredClone(s)
      if(choice==='resume')assert.ok(order(t,'repairResume'))
      while(!t.result)step(t)
      trial[choice]={estimate:p[choice],time:t.time,result:t.result,finalHold:t.goal.hold}
    }
  }
  if(record.critical)rows.push(record)
}
function outcomes(key){
  const wins=(r,k)=>r[key][k].result==='win'
  const find=(a,b)=>rows.filter(r=>wins(r,'keep')===a&&wins(r,'resume')===b).map(r=>r.seed)
  return {keepOnly:find(true,false),resumeOnly:find(false,true),both:find(true,true),neither:find(false,false)}
}
console.log(JSON.stringify({method:'North Sealed watches in gales, seeds 1–384. Change the descent order from 03:45 to 03:25. At 04:00 compare keeping helm orders against Repair + 16 kn. Branches share a journal within each severity. Starting positions and speeds may differ between severities.',lighter:outcomes('lighter'),critical:outcomes('critical'),rows}))
