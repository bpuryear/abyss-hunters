import {firstHazard} from './ahead-graph.js'
import {depthAhead} from './depth-ahead.js'
import {arrivalStatus} from './arrival-status.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {forecast,order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {encodeBattle,decodeBattle} from './single-check.js'
import {waterPreview} from './damage-sheet.js'

function gale(time){
  const mode='ocean207-2'
  const s=startEncounter(2,false,0,true,mode,'manual')
  s.battle.wake.automatic=true
  assert.equal(s.battle.weather,'Gale')
  order(s,'depth',0)
  order(s,'speed',0)
  for(let t=0;t<time;t++){
    step(s)
    respond(s)
    assert.ok(!s.result)
  }
  const inputs=[[0,mode,0,'manual'],[0,'depth',0],[0,'speed',0]]
  const restored=decodeBattle(encodeBattle(s,inputs))
  assert.deepEqual(restored.state,s)
  return restored.state
}

const sample=s=>[s.depth,s.hull,s.x,s.y]

function compareMinute(s,repair=false){
  const before=structuredClone(s)
  const preview=waterPreview(s,repair?-1:undefined)
  assert.deepEqual(s,before)
  if(repair){
    order(s,'repair')
    respond(s)
    assert.equal(s.repairing,60)
  }
  const ordered=structuredClone(s),track=[]
  const path=forecast(s,false,undefined,undefined,undefined,(t,boat)=>{track[t]=sample(boat)},60)
  assert.deepEqual(s,ordered)
  for(let t=1;t<=60;t++){
    step(s)
    respond(s)
    if(s.result){
      assert.equal(s.result,'loss')
      assert.equal(s.hull,0)
      assert.equal(preview.lost,t)
      assert.equal(preview.hullLost,true)
      assert.equal(path.interruption,'Hull failure')
      assert.equal(track.length,t)
      break
    }
    assert.deepEqual(track[t],sample(s),'projected motion and hull at +'+t+'s')
  }
  if(!s.result)assert.equal(preview.hull,s.hull)
  return path.warning
}

test('gale forecast begins on the first second shallower than 15 m',()=>{
  const s=gale(0)
  const warning=compareMinute(s)
  assert.equal(warning.name,'Storm damage')
  assert.equal(warning.t,24)
  assert.equal(s.hull,90.75)
})

test('a late repair at the surface cannot finish before storm damage sinks the boat',()=>{
  const s=gale(380)
  assert.equal(s.hull,10.75)
  const warning=compareMinute(s,true)
  assert.equal(warning.name,'Storm damage')
  assert.equal(warning.t,1)
  assert.equal(s.time,423)
  assert.match(s.reason,/Storm damage/)
})

test('descending during repair stops exposure exactly at 15 m and preserves the boat',()=>{
  const s=gale(380)
  order(s,'depth',15)
  const warning=compareMinute(s,true)
  assert.equal(warning.name,'Storm damage')
  assert.equal(s.time,440)
  assert.equal(s.depth,15)
  assert.equal(s.hull,10.75-14*.25+25)
  assert.equal(s.damage,'')
  assert.equal(forecast(s).warning,undefined)
})

test('the chart and profile distinguish a future storm hazard from current damage',()=>{
  const s=gale(0)
  assert.equal(arrivalStatus(s,forecast(s),false,false),'Storm risk')
  const path=depthAhead(s)
  assert.equal(firstHazard(path),24)
  assert.ok(path[24].storm)
  const live=gale(380)
  assert.equal(firstHazard(depthAhead(live)),0)
  assert.equal(arrivalStatus(live,forecast(live),false,false),'Storm damage')
})
