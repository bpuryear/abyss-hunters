// node tools/delay136.mjs > docs/evidence/core136/delay.json
import {readFileSync} from 'node:fs'
import {pilotDrill} from '../single-check.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import assert from 'node:assert/strict'
const archive=JSON.parse(readFileSync('docs/evidence/core132/watch.json'))
const transfers={both:0,stay:0,divert:0,neither:0}
for(const {natural:r} of archive.rows){
  if(r.follow.switched===null)continue
  const stay=r[r.initial].result==='win',divert=r.follow.result==='win'
  transfers[stay?divert?'both':'stay':divert?'divert':'neither']++
}
function sweep(seed){
  const {state}=pilotDrill(seed)
  const wins=[]
  for(let delay=0;delay<=60;delay++){
    const s=structuredClone(state)
    for(let i=0;i<delay;i++){step(s);respond(s)}
    assert.equal(order(s,'divert'),true)
    while(!s.result&&s.time<s.deadline){step(s);respond(s)}
    if(s.result==='win')wins.push({delay,finish:s.time})
  }
  return {seed,wins}
}
console.log(JSON.stringify({sample:archive.rows.length,transfers,method:'Archived natural watches with a transfer under follow. Compare keeping the initial passage to following the pilot at the transfer. Separately simulate diverting 0 through 60 seconds after 10:43 in each exercise with no further orders. Times in seconds.',watches:[512345145,512345241].map(sweep)},null,2))
