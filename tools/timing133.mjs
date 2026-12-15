// Run node tools/timing133.mjs > docs/evidence/core133/timing.json
import assert from 'node:assert/strict'
import {dispatchDrill,encodeBattle,decodeBattle} from '../single-check.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import {stationWatch} from '../command-watch.js'
import {exerciseResult} from '../dispatch-desk.js'
import {startEncounter} from '../planner.js'
import {supportState} from '../support.js'

function test(seed,at,action){
  const {state,inputs}=dispatchDrill(seed,at,action)
  const s=decodeBattle(encodeBattle(state,inputs)).state
  assert.deepEqual(s,state)
  const preview=exerciseResult(seed,at,action)
  const watch=stationWatch(s)
  assert.equal(Math.ceil(watch.gap),preview.gap)
  while(!s.result&&s.time<180){step(s);respond(s)}
  assert.equal(s.time,180)
  assert.equal(!!s.battle.secured,watch.passes)
  assert.equal(Math.floor(s.hull),preview.hull)
  assert.equal(s.repairs,preview.kits)
  const row={seed,at,action,...preview,secured:!!s.battle.secured,crewSeconds:s.battle.support.left}
  if(row.secured){
    order(s,'speed',16)
    while(!s.result&&s.time<s.deadline){step(s);respond(s)}
    row.return={time:s.time,result:s.result,hull:s.hull}
  }
  return row
}
const rows=[]
for(const seed of [45,60])for(const action of ['keep','stop','repair'])for(let at=60;at<=120;at++)rows.push(test(seed,at,action))
const access=[]
for(let seed=1;seed<=288;seed++){
  const s=startEncounter(seed,false,0,true,'ocean112','auto')
  const mode=s.battle.duty?'sealed':'standard'
  while(!s.result&&!s.battle.secured&&![0,1,2].some(i=>supportState(s,i).available))step(s)
  access.push({seed,mode,time:s.time,available:!s.result&&!s.battle.secured})
}
console.log(JSON.stringify({method:'First eligible support job before assignment or end, default North Auto, no changes. Separately sweep both fixed dispatch drills, reloading every journal. At 03:00 order 16 kn on Auto after assignment success. No more inputs. Seconds measured from departure.',access,rows},null,2))
