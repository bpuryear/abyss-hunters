import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {step} from './sim.js'
import {respond} from './combat-watch.js'
import {blocked,convoyAtOuter} from './traffic.js'
import {saveBattle,loadBattle} from './single-check.js'

test('145 · Outer reach reloads across Bergen entering at 15:42 and clearing at 16:07',()=>{
  const slots=new Map()
  const storage={
    getItem:key=>slots.get(key)??null,
    setItem:(key,value)=>slots.set(key,value),
    removeItem:key=>slots.delete(key)
  }
  const original=startEncounter(145,true,0,true,'crossing')
  const inputs=[[0,'crossing',1]]
  let resumed,expected
  const entry=15*60+42,clear=16*60+7
  const checkpoints=new Set([entry-1,entry,clear-1,clear])
  for(let t=1;t<=clear+1;t++){
    for(const s of resumed?[original,resumed]:[original]){
      step(s)
      respond(s)
      assert.equal(s.time,t)
      assert.equal(s.result,null)
      if(t<entry-1)continue
      const closed=t>=entry&&t<clear
      assert.equal(blocked(s),closed,'Outer reach at '+t)
      assert.equal(convoyAtOuter(s)?.name,closed?'Bergen':undefined)
    }
    if(resumed)assert.deepEqual(resumed,original)
    if(!checkpoints.has(t))continue
    assert.ok(saveBattle(resumed??original,inputs,expected,storage),'save at '+t)
    const saved=loadBattle(storage)
    assert.equal(saved.recovered,false)
    assert.deepEqual(saved.inputs,inputs)
    assert.deepEqual(saved.state,original)
    resumed=saved.state
    expected=saved.raw
  }
})
