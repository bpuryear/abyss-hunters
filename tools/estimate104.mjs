// Reuse the signed voyage results to grade what a player could see at 01:00.
import {readFileSync} from 'node:fs'
import {slotEstimate} from '../slot-offer.js'
import {startEncounter} from '../planner.js'
import {step} from '../sim.js'
import assert from 'node:assert/strict'
const trials=JSON.parse(readFileSync(process.argv[2],'utf8'))
const scores={}
for(const key of ['calibration','exploratory','independent']){
  const r=scores[key]={wins:0,northChosen:0,outerChosen:0,northErrors:0,outerErrors:0,misses:[]}
  for(const [seed,north,outer] of trials[key].secondsBySeed){
    const s=startEncounter(seed,false,0,true,'slot','auto')
    while(s.time<60)step(s)
    const original=structuredClone(s)
    const a=slotEstimate(s,false),b=slotEstimate(s,true)
    assert.deepEqual(s,original)
    const margin=x=>x.finish?x.close-x.finish:-Infinity
    const chooseNorth=margin(a)>=margin(b)
    if((margin(a)>=0)!==(north>0))r.northErrors++
    if((margin(b)>=0)!==(outer>0))r.outerErrors++
    if(chooseNorth)r.northChosen++
    else r.outerChosen++
    if((chooseNorth?north:outer)>0)r.wins++
    else r.misses.push({seed,north,outer,northEstimate:a.finish,outerEstimate:b.finish})
  }
}
console.log(JSON.stringify(scores,null,2))
