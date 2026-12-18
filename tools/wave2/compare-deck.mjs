// Node 24. git show 3adcbbfe:models/naval.json > /tmp/prior.json
// node tools/wave2/compare-deck.mjs kynda /tmp/prior.json
// Measures animation CPU work on two packed ships with the same runtime.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'three/addons/libs/fflate.module.js'
import {decode,unpack} from '../../models/packed.js'
import {deckBatteries} from '../../models/deck-batteries.js'
import current from '../../models/naval.json' with {type:'json'}

const [model,prior]=process.argv.slice(2)
assert.ok(model&&prior,'Expected a ship ID and a prior naval.json')
const assets=[JSON.parse(readFileSync(prior,'utf8'))[model],current[model]]
const animations=assets.map(asset=>{
  assert.ok(asset?.batteries?.length||asset?.scanners?.length,'Missing moving parts for '+model)
  const root={userData:{}}
  const g=unpack(asset,gunzipSync(decode(asset.data)).buffer)
  deckBatteries(root,g,asset.batteries??[],asset.scanners,asset.lift)
  return root.userData.animateDeck
})
const rows=[[],[]]
// Warm up each twice, then balance early and late slots in each block.
for(const k of [0,1,1,0,...Array(5).fill([0,1,1,0,1,0,0,1]).flat()]){
  const animateDeck=animations[k]
  const start=process.threadCpuUsage()
  for(let i=1;i<=720;i++)animateDeck(i/60,8,0,true,0)
  const {user,system}=process.threadCpuUsage(start)
  rows[k].push((user+system)/1000)
}
const medianMs=rows.map(row=>{
  const sorted=row.slice(2).sort((a,b)=>a-b)
  return (sorted[9]+sorted[10])/2
})
console.log(JSON.stringify({model,node:process.version,rows,medianMs}))
