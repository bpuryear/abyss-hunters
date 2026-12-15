// Compare the two displayed estimates on the same tick. Neither is an actual outcome.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {finishTime} from './parity-run.mjs'
import {bergenNear} from '../traffic.js'
import {comparePassages} from '../passage-review.js'

function outlook(seed){
  let result
  finishTime('crossing',seed,true,s=>{
    if(result||s.result||!bergenNear(s))return
    result={at:s.time}
    const view=comparePassages(s)
    if(!view)return
    const {current,alternate,lossAt}=view
    const forecast=r=>({entry:r.entry==='On station'?null:r.eta==null?null:s.time+r.eta,finish:r.finish??null})
    Object.assign(result,{outer:forecast(current),north:forecast(alternate),
      uncertain:current.schedule.unknown||alternate.schedule.unknown,lossAt:lossAt??null})
  })
  return result
}
function classify(r){
  if(!r?.outer)return 'unavailable'
  if(r.uncertain)return 'uncertain'
  const {outer:o,north:n,lossAt}=r
  if(o.entry==null||n.entry==null)return 'noEntryComparison'
  if(o.finish==null||n.finish==null)return 'noFinishComparison'
  if(lossAt!=null&&lossAt<=Math.max(n.finish,o.finish))return 'lossBeforeFinish'
  const entry=Math.sign(n.entry-o.entry),finish=Math.sign(n.finish-o.finish)
  if(!entry)return finish?'entryTieOnly':'bothTie'
  if(!finish)return 'finishTieOnly'
  if(entry===finish)return 'sameLeader'
  return entry>0?'outerEntryNorthFinish':'northEntryOuterFinish'
}
const total={},blocks={}
let example
for(const name of ['diagnosis','comparison','replication']){
  const {rows}=JSON.parse(readFileSync(new URL('../docs/evidence/core97/'+name+'.json',import.meta.url)))
  assert.equal(rows.length,256)
  const counts=blocks[name]={}
  for(const {seed,adaptive} of rows){
    const r=outlook(seed)
    const expected=adaptive.review
    assert.equal(r?.at,expected?.at)
    assert.equal(r?.outer?.finish,expected?.outer)
    assert.equal(r?.north?.finish,expected?.north)
    const key=classify(r)
    for(const group of [total,counts])group[key]=(group[key]??0)+1
    if(seed===385)example={seed,...r,classification:key}
  }
}
console.log(JSON.stringify({units:'seconds elapsed',blocks,total,example},null,2))
