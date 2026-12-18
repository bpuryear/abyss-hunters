import {readFileSync} from 'node:fs'
import {loadCaptain,saveWar} from './captain-save.js'
import {respond} from './combat-watch.js'
import {record} from './single-check.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {order,step} from './sim.js'
import {campaignStamp} from './captain-calendar.js'
import {startCareerPatrol,startWarPatrol} from './captain-patrol.js'
import {warReport} from './war-patrol.js'
import {bookExit} from './return-pilot.js'
import {patrolTask} from './patrol-task.js'
import {passageMarkup,comparePassages} from './passage-review.js'

function secondPatrol(time,hull){
  const first=startCareerPatrol('sweep')
  first.result='win'
  first.time=time
  first.hull=hull
  first.battle.own.drive=1
  first.battle.vlsSpent=true
  const career={version:2,name:'Clarke',seed:7}
  return startWarPatrol({career,reports:[warReport(first)]},'wolf')
}

function review(s){
  return passageMarkup(s,comparePassages(s)).replace(/<[^>]*>/g,' ').replace(/\s+/g,' ')
}

for(const [time,hull,departure,cutoff,traffic] of [
  [16*3600,98,'19 June · 06:00:00 UTC','06:06','06:13:30–06:15:04 UTC'],
  [23*3600,98,'19 June · 13:00:00 UTC','13:06','13:13:30–13:15:04 UTC'],
  [22*3600-300,74,'19 June · 23:55:00 UTC','00:01','00:08:30–00:10:04 UTC']
]){
  test('Orders and passage review date the exit offer from '+departure,()=>{
    const s=secondPatrol(time,hull)
    assert.equal(campaignStamp(s),departure)
    const orders=patrolTask(s).orders,passage=review(s)
    for(const text of [orders,passage]){
      assert.ok(text.includes('before '+cutoff+' UTC'),text)
      assert.ok(text.includes('Traffic '+traffic),text)
    }
    assert.match(passage,/or Fjord’s arrival, whichever comes first/)
    assert.ok(bookExit(s))
    step(s)
    assert.ok(review(s).includes('East exit booked at '+departure.slice(-12)))
  })
}

test('delayed East passage forecasts the actual guided return after traffic',()=>{
  const s=secondPatrol(23*3600,98)
  assert.ok(bookExit(s))
  order(s,'guide')
  const passage=review(s)
  assert.match(passage,/ETA 13:12:18 UTC/)
  while(!s.result&&s.time<1200)step(s)
  assert.equal(s.result,'win')
  assert.equal(campaignStamp(s),'19 June · 13:16:33 UTC')
  assert.ok(passage.includes('Estimated finish '+campaignStamp(s).slice(-12)),passage)
})

test('fractional service keeps the original last booking tick through Continue',()=>{
  const raw=readFileSync(new URL('./docs/evidence/faslane-overrun/sailed.json',import.meta.url),'utf8').trim()
  const storage={raw,getItem(){return this.raw},setItem(_,v){this.raw=v}}
  const {career,journal,replay}=loadCaptain(storage)
  const {state:s,inputs}=replay
  assert.equal(campaignStamp(s),'19 June · 08:46:40 UTC')
  while(s.time<359){step(s);respond(s)}
  assert.equal(campaignStamp(s),'19 June · 08:52:39 UTC')
  assert.match(review(s),/Book before 08:52:40 UTC/)
  assert.match(patrolTask(s).orders,/Traffic 09:00:10–09:01:44 UTC/)
  const late=structuredClone(s)
  step(late)
  respond(late)
  assert.equal(campaignStamp(late),'19 June · 08:52:40 UTC')
  assert.equal(order(late,'bookExit'),false)
  assert.doesNotMatch(review(late),/Book before/)
  assert.ok(order(s,'bookExit'))
  record(inputs,s,'bookExit')
  assert.ok(saveWar(career,journal.slice(0,1),s,inputs,raw,storage).ok)
  const resumed=loadCaptain(storage).replay.state
  assert.deepEqual(resumed,s)
  assert.deepEqual(resumed.battle.exitBooking,{lane:'main',time:359})
  assert.match(review(resumed),/East exit booked at 08:52:39 UTC/)
})
