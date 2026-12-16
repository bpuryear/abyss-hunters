import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {encodeBattle,decodeBattle} from './single-check.js'
import {cargoNotice} from './shuttle-schedule.js'

function advance(state,time){
  while(state.time<time&&!state.result){
    step(state)
    if(!state.result)respond(state)
  }
  assert.equal(state.time,time)
  assert.equal(state.result,null)
}

test('North Atlantic · reload during a convoy split preserves cargo notices through delivery',()=>{
  const mode='ocean207-0'
  const live=startEncounter(7,false,0,true,mode,'manual')
  live.battle.wake.automatic=true
  order(live,'speed',0)
  const inputs=[[0,mode,0,'manual'],[0,'speed',0]]
  advance(live,119)
  const jobs=group=>group.members.map(v=>v.job)
  assert.deepEqual(jobs(live.battle.convoy),['Independent','Port hold','Waiting'])
  assert.ok(!live.battle.convoy.cargoPending)
  const raw=encodeBattle(live,inputs)
  assert.equal(JSON.parse(raw)[0],101)
  const restored=decodeBattle(raw)
  assert.deepEqual(restored.inputs,inputs)
  assert.deepEqual(restored.state,live)

  assert.equal(cargoNotice(restored.state.battle.convoy,119),'')
  function compare(time,status){
    advance(live,time)
    advance(restored.state,time)
    assert.deepEqual(restored.state,live)
    const group=live.battle.convoy
    const notice=cargoNotice(group,live.time)
    assert.equal(cargoNotice(restored.state.battle.convoy,restored.state.time),notice)
    if(status)assert.match(notice,status)
    return group
  }

  assert.equal(compare(150,/Bergen cargo waiting since 02:30/).cargoPending,true)
  assert.deepEqual(jobs(compare(181)),['Independent','Under way','Waiting'])
  assert.deepEqual(jobs(compare(596)),['Independent','Under way','Under way'])
  assert.equal(compare(1634).cargoPending,true)
  const loading=compare(1635,/Loading 27:15/)
  assert.equal(loading.cargoPending,false)
  assert.equal(loading.shuttle.cargo,true)
  assert.equal(compare(1934,/Loading 27:15/).shuttle.sailing,false)
  assert.equal(compare(1935,/Loaded 32:15/).shuttle.sailing,true)
  assert.equal(compare(3436,/Delivered 57:16/).shuttle.delivered,true)
  const northbound=compare(3841,/Delivered 57:16/)
  assert.equal(northbound.shuttle.destination,'north')
  assert.equal(northbound.shuttle.sailing,true)
  assert.equal(northbound.cargoDeliveredAt,3436)
})
