// Source snapshots from the 0.9 local release, commit 6a5a243.
// Run West relay on turn one for seeds 1–24 in Varg and Narvik.
// Resume at 75 seconds, using one assisted leg at a time.
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {loadPatrol} from '../save.js'
import {order,step} from '../sim.js'
import assert from 'node:assert/strict'
const fixture=new URL('../docs/evidence/v10/legacy.json.gz',import.meta.url)
const cases=JSON.parse(gunzipSync(readFileSync(fixture)))
assert.equal(cases.length,48)
for(const {initial,final} of cases){
  const s=loadPatrol({getItem:k=>k==='abyss.1'?JSON.stringify(initial):null}).state
  assert(s)
  while(!s.result){
    if(!s.battle.guided&&!s.battle.plan.seconds)order(s,'guide')
    step(s)
  }
  assert.deepEqual(s,final)
}
console.log(cases.length,'archived final states matched')
