import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {decodeBattle,encodeBattle,record} from './single-check.js'

function patrol(mode){
  const s=startEncounter(1987,false,0,true,mode,'manual')
  const inputs=[[0,mode,0,'manual']]
  function request(station){
    assert.ok(order(s,'survey',station))
    record(inputs,s,'survey',station)
  }
  function checkpoint(time,version){
    while(s.time<time&&!s.result){
      step(s)
      if(!s.result)respond(s)
    }
    assert.equal(s.time,time)
    const raw=encodeBattle(s,inputs)
    assert.equal(JSON.parse(raw)[0],version)
    const restored=decodeBattle(raw)
    assert.deepEqual(restored.inputs,inputs)
    assert.deepEqual(restored.state,s)
    return restored.state.battle
  }
  return {s,request,checkpoint}
}

for(let i=0;i<4;i++){
  test('v'+(31+i)+' restores pending reports, fixed snapshots and expired history',()=>{
    const {s,request,checkpoint}=patrol('ocean166-'+i)
    assert.equal(s.battle.relief164,i)
    assert.equal(s.battle.coast165,true)
    request('Radar')
    const pending=checkpoint(6,31+i)
    assert.equal(pending.observation.station,'Radar')
    assert.deepEqual(pending.reports166,[])
    const first=checkpoint(12,31+i)
    assert.equal(first.reports166.length,1)
    const entry=first.reports166[0]
    assert.equal(entry.station,'Radar')
    assert.equal(entry.time,12)
    assert.equal(first.seen164[entry.id],true)
    request('Sonar')
    const later=checkpoint(192,31+i)
    assert.equal(later.seen164[entry.id],undefined)
    assert.equal(later.reports166.length,2)
    assert.equal(later.reports166[0].station,'Sonar')
    assert.deepEqual(later.reports166[1],entry)
  })
  for(const [release,base] of [[164,23],[165,27]]){
    test('v'+(base+i)+' retains its original draw and rejects Radar',()=>{
      const {s,request,checkpoint}=patrol('ocean'+release+'-'+i)
      assert.equal(order(s,'survey','Radar'),false)
      request('Sonar')
      const b=checkpoint(12,base+i)
      assert.equal(b.reports166,undefined)
      assert.deepEqual(Object.keys(b.seen164),['C05'])
    })
  }
}
