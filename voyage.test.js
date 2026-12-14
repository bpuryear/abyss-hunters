import test from 'node:test'
import assert from 'node:assert/strict'
import {advanceVoyage,voyageInfo,arrived} from './voyage.js'
import {newTheatre,nextDay,validFleet,patrolWindow} from './breakwater.js'
import {sortie,order,step} from './sim.js'
import {savePatrol,loadPatrol} from './save.js'
import {passageTraffic,schedule} from './traffic.js'
import {voyageChart} from './voyage-chart.js'

const board=(region=0,job=0,seed=1943)=>({...newTheatre(seed,region),voyage:{job,route:null,elapsed:0}})
function sail(c,route,seconds=128){
  while(!advanceVoyage(c,seconds))assert(validFleet(c))
  const {dispatch}=voyageInfo(c,c.voyage)
  assert.equal(c.voyage.elapsed,dispatch)
  assert(!arrived(c))
  assert(validFleet(c))
  c.voyage.route=route
  while(!advanceVoyage(c,seconds))assert(validFleet(c))
  assert(arrived(c))
  return c
}
test('all approaches stop at dispatch and arrival regardless of time compression',()=>{
  for(let region=0;region<4;region++)for(let job=0;job<3;job++){
    for(const route of ['direct','tender']){
      const c=sail(board(region,job),route,32)
      assert.deepEqual(c,sail(board(region,job),route,128))
      const v=c.voyage
      const info=voyageInfo(c,v)
      assert(info.total>=8.39&&info.total<12.3)
      assert.deepEqual(info.end,info.position)
      assert(!/NaN|undefined/.test(voyageChart(c,v)))
      const s=sortie(c,job)
      assert.equal(s.time,0)
      assert.equal(s.deadline,patrolWindow(c,job)+info.window)
      const track=passageTraffic(c,v).find(t=>t.route===route)
      const actual=s.contacts.at(-1)
      assert.equal(actual.id,'P'+track.slot)
      assert.equal(actual.x,track.x)
      assert.equal(actual.y,track.y)
      const first=schedule(c,job,'direct'),later=schedule(c,job,'tender')
      assert(later.closes>0)
      assert.notEqual(first.slot,later.slot)
      assert.equal(info.tenderAt+later.closes-info.directAt-first.closes,300)
    }
  }
})
test('a watch can resume a paused choice, but an unfinished voyage cannot deploy',()=>{
  const c=board()
  advanceVoyage(c,10000)
  assert(validFleet(JSON.parse(JSON.stringify(c))))
  assert.throws(()=>sortie(c,0),/incomplete/)
  for(const bad of [{job:3},{route:'invalid'},{elapsed:-1},{elapsed:1.5},{elapsed:9000},{route:'direct',elapsed:0}]){
    assert(!validFleet({...c,voyage:{...c.voyage,...bad}}))
  }
})
test('patrol storage retains the passage, then service clears compartments only upon return',()=>{
  for(const route of ['tender','direct']){
    const c=sail(board(),route)
    const memory={setItem(k,v){this[k]=v},getItem(k){return this[k]}}
    const s=sortie(c,0)
    order(s,'guide')
    while(!s.result){
      if(!s.battle.secured)order(s,'fire')
      step(s)
      if(s.time===80){
        assert(savePatrol(s,memory))
        assert.deepEqual(loadPatrol(memory).state,s)
        const bad=structuredClone(s)
        bad.battle.c.voyage.elapsed--
        assert(!savePatrol(bad,memory))
      }
    }
    assert.equal(s.result,'win')
    assert(s.battle.own.water>0)
    const next=nextDay(c,s)
    assert(validFleet(next))
    assert.equal(next.turn,2)
    assert.equal(next.voyage,undefined)
    assert.equal(next.journal[0].approach,route)
    assert.equal(next.journal[0].sailing,c.voyage.elapsed)
    assert.equal(next.ammo,route==='tender'?6:4)
    assert.equal(!!next.systems,route==='direct')
    assert.equal(next.hull,s.hull)
    assert.equal(c.turn,1)
  }
})
