import test from 'node:test'
import assert from 'node:assert/strict'
import {startCareerPatrol} from './captain-patrol.js'
import {patrolTask} from './patrol-task.js'
import {laneReadout} from './watch-line.js'

test('First patrol Orders cross midnight and use the second morning for East closures',()=>{
  const s=startCareerPatrol('free')
  for(const [time,now,posted] of [
    [0,'18 June · 06:00:00',false],[64799,'18 June · 23:59:59',false],
    [64800,'19 June · 00:00:00',false],[86400,'19 June · 06:00:00',true],
    [88199,'19 June · 06:29:59',true],[88200,'19 June · 06:30:00',true],
    [88499,'19 June · 06:34:59',true],[88500,'19 June · 06:35:00',false]
  ]){
    s.time=time
    const {orders}=patrolTask(s)
    assert.ok(orders.startsWith(now+' UTC\n'))
    assert.equal(orders.includes('East closed 06:30–06:35 UTC'),posted)
  }
})

test('Second patrol UTC timetable preserves traffic seconds and relative countdowns',()=>{
  const s=startCareerPatrol('survey',false,8,true)
  const {orders}=patrolTask(s)
  assert.match(orders,/19 June · 06:00:00 UTC/)
  assert.match(orders,/20:00 left/)
  assert.match(orders,/Traffic 06:14:31–06:15:43 UTC/)
  assert.match(orders,/booking by 06:12 UTC/)
  assert.match(laneReadout(s,'main').text,/Traffic 14:31–15:43/)
  assert.doesNotMatch(orders,/West closed/)
  s.time=1800
  s.battle.career.survey.at=549
  assert.match(patrolTask(s).orders,/West closed 06:37–06:39 UTC · Morrow/)
  assert.match(patrolTask(s).deadline,/05:00/)
  s.time=2340
  assert.doesNotMatch(patrolTask(s).orders,/West closed|East closed/)
})
