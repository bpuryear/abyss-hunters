// node tools/decision-gap51.mjs > docs/evidence/gap51/decision-gap.json
// Reuse the historical parity harness intact except for instrumenting its finishTime helper.
import assert from 'node:assert/strict'
import {startEncounter} from '../planner.js'
import {step,order} from '../sim.js'
import {assignWatch,respond} from '../combat-watch.js'

function sample(seed,outer,watch,automatic){
  const s=startEncounter(seed,outer,watch,true,'ocean'),b=s.battle
  if(automatic)assert.ok(assignWatch(s,'patch'))
  if(!b.guided)order(s,'guide')
  assert.ok(order(s,'fire'))
  while(!s.result){
    step(s)
    respond(s)
    if(!b.pending&&b.ammo===5&&!s.result)assert.ok(order(s,'fire'))
    assert.ok(s.time<=s.deadline)
  }
  return {won:s.result==='win',secured:b.secured,finish:s.time}
}
function median(list){
  list.sort((a,b)=>a-b)
  return (list[(list.length-1)>>1]+list[list.length>>1])/2
}
const arms=[]
for(const [watch,name] of ['Standard','Extra hands','Extra stores'].entries()){
  for(const automatic of [true,false]){
    const rows=[]
    let both=0,neither=0
    for(let seed=257;seed<=512;seed++){
      const pair=[false,true].map(outer=>sample(seed,outer,watch,automatic))
      rows.push(...pair)
      if(pair.every(r=>r.won))both++
      if(pair.every(r=>!r.won))neither++
    }
    const wins=rows.filter(r=>r.won)
    arms.push({watch:name,automatic,runs:rows.length,secured:rows.filter(r=>r.secured).length,wins:wins.length,both,neither,
      medianWinSecuredSeconds:median(wins.map(r=>r.secured)),medianWinFinishSeconds:median(wins.map(r=>r.finish)),
      medianWinSecuredFraction:median(wins.map(r=>r.secured/r.finish))})
  }
}
console.log(JSON.stringify({firstSeed:257,lastSeed:512,policy:'parity42 with no beat inputs, both routes, six crew arms',arms},null,2))
