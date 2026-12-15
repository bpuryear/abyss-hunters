// Run from the game root with node tools/verify76.mjs
import {readFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const {decodeBattle,encodeBattle,loadBattle}=await import(pathToFileURL(resolve('single-check.js')))
const fixtures=JSON.parse(await readFile('docs/evidence/core76/legacy76.json','utf8'))
assert.equal(fixtures.length,36)
// History independently decoded using the 0.75 sources at 6517d97.
fixtures.push({mode:'crossing',outer:true,seed:197,time:400,
  raw:'[3,197,400,[[0,"crossing",1]],4000930130]',
  history:{
    G1:[{time:0,job:'Under way'},{time:335,job:'Waiting'}],
    G2:[{time:0,job:'Under way'},{time:273,job:'Engine trouble'}],
    G3:[{time:0,job:'Under way'},{time:273,job:'Matching pace'}]
  }})
const results={history:0,stable:0,backup:0}
for(const {mode,seed,time,raw,history} of fixtures){
  try{
    const live=decodeBattle(raw)
    assert.ok(live)
    assert.equal(live.state.time,time)
    assert.equal(live.state.battle.c.seed,seed)
    assert.equal(live.inputs[0][1],mode)
    assert.deepEqual(live.state.battle.convoy.history,history)
    results.history++
    assert.equal(encodeBattle(live.state,live.inputs),raw)
    results.stable++
    const db=new Map([['abyss.single.1',raw.slice(0,-1)],['abyss.single.1.backup',raw]])
    const backup=loadBattle({getItem:key=>db.get(key)??null})
    assert.equal(backup.recovered,true)
    assert.equal(backup.raw,raw)
    assert.deepEqual(backup.inputs,live.inputs)
    assert.deepEqual(backup.state,live.state)
    results.backup++
  }catch(error){
    console.error(raw,error.message)
    process.exitCode=1
  }
}
console.log({records:fixtures.length,distinct:new Set(fixtures.map(f=>f.raw)).size,...results})
