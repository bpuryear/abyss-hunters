import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {order,step} from './sim.js'
import {reviewFrame,outcomeLine} from './review.js'
import {liveForecast} from './live-forecast.js'
import {entryText} from './detour-preview.js'
import {arrivalStatus} from './arrival-status.js'

function depart(mode='ocean204-2'){
  const s=startEncounter(7,false,0,true,mode,'manual')
  s.battle.wake.automatic=true
  return s
}
function advance(s,t){
  while(s.time<t&&!s.result)step(s)
}

test('expiry opens the return without credit or automatic helm changes',()=>{
  const s=depart()
  order(s,'speed',0)
  advance(s,1319)
  assert.equal(s.log.filter(x=>x.includes('Port booking closed')).length,1)
  assert.equal(s.battle.expiredAt,undefined)
  advance(s,1321)
  assert.equal(s.battle.expiredAt,1320)
  assert.equal(s.targetSpeed,0)
  assert.ok(!s.result)
  order(s,'heading',24)
  order(s,'speed',12)
  advance(s,2500)
  assert.equal(s.result,'loss')
  assert.equal(s.battle.returned,true)
  assert.ok(!s.battle.secured)
  assert.equal(outcomeLine(s,[reviewFrame(s)]),'Assignment expired at 22:00. Sable returned via East exit at 36:50.')
})

test('the patrol limit is separate from assignment expiry',()=>{
  const s=depart()
  order(s,'speed',0)
  advance(s,7200)
  assert.equal(s.time,7200)
  assert.equal(s.reason,'Two-hour patrol limit reached.')
  assert.ok(!s.battle.returned)
})

test('the live chart states the actual forecast horizon',()=>{
  const s=depart(), p=liveForecast(s)
  assert.equal(p.until,600)
  assert.equal(entryText(s,p),'No entry by 10:00')
  assert.equal(arrivalStatus(s,p,false,false),'No entry in 10 min')
  const timed=depart('ocean199-2')
  assert.equal(timed.deadline,1320)
  assert.equal(entryText(timed,liveForecast(timed)),'No entry by 22:00')
})
