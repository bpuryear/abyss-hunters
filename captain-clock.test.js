import test from 'node:test'
import assert from 'node:assert/strict'
import {startCareerPatrol} from './captain-patrol.js'
import {patrolTask} from './patrol-task.js'
import {laneReadout} from './watch-line.js'
import {comparePassages,guideReturn,passageMarkup,portTerms} from './passage-review.js'
import {bookExit} from './return-pilot.js'
import {step,order} from './sim.js'
import {respond} from './combat-watch.js'

test('First patrol Orders cross midnight and use the second morning for East closures',()=>{
  const s=startCareerPatrol('free')
  for(const [time,now,posted] of [
    [0,'18 June · 06:00:00',false],[64799,'18 June · 23:59:59',false],
    [64800,'19 June · 00:00:00',false],[86400,'19 June · 06:00:00',true],
    [88199,'19 June · 06:29:59',true],[88200,'19 June · 06:30:00',false],
    [88499,'19 June · 06:34:59',false],[88500,'19 June · 06:35:00',false]
  ]){
    s.time=time
    const {orders}=patrolTask(s)
    assert.ok(orders.startsWith(now+' UTC\n'))
    assert.equal(orders.includes('Later · East closed 06:30–06:35 UTC'),posted)
  }
})

test('Second patrol UTC timetable preserves traffic seconds and relative countdowns',()=>{
  const s=startCareerPatrol('survey',false,8,true)
  const {orders}=patrolTask(s)
  assert.match(orders,/19 June · 06:00:00 UTC/)
  assert.match(orders,/20:00 left/)
  assert.match(orders,/Traffic 06:14:31–06:15:43 UTC/)
  assert.match(orders,/booking before 06:12 UTC/)
  assert.match(laneReadout(s,'main').text,/Traffic 14:31–15:43/)
  assert.doesNotMatch(orders,/West closed/)
  s.time=1800
  s.battle.career.survey.at=549
  assert.match(patrolTask(s).orders,/West closed 06:37–06:39 UTC · Morrow/)
  assert.match(patrolTask(s).deadline,/05:00/)
  s.time=2340
  assert.doesNotMatch(patrolTask(s).orders,/West closed|East closed/)
})

test('Linden Roads at 04:22 elapsed still offers the 06:06 UTC booking',()=>{
  const s=startCareerPatrol('free',false,7,false,true)
  s.time=262
  const html=passageMarkup(s,comparePassages(s),{paused:false,rate:32})
  assert.match(html,/Paused · 18 June · 06:04:22 UTC/)
  assert.match(html,/Elapsed mm:ss · 04:22 → Limit 1440:00/)
  assert.match(html,/All choices resume 32× · Esc keeps East exit/)
  assert.match(html,/Book before 06:06 UTC or Fjord’s arrival/)
  assert.match(patrolTask(s).orders,/exit booking before 06:06 UTC/)
  assert.ok(bookExit(s))
  assert.match(portTerms(s),/at 06:04:22 UTC. Both holds fixed/)
})

test('Exit booking ends strictly before the advertised campaign time',()=>{
  const s=startCareerPatrol('survey',false,8,true)
  s.time=719
  assert.match(portTerms(s),/Book before 06:12 UTC/)
  assert.ok(bookExit(structuredClone(s)))
  s.time++
  assert.equal(portTerms(s),'')
  assert.doesNotMatch(patrolTask(s).orders,/exit booking/)
  assert.equal(bookExit(s),false)
})

test('Compare exits distinguishes a temporary run from the selected speed',()=>{
  const s=startCareerPatrol('free',false,7,false,true)
  const hint=options=>passageMarkup(s,comparePassages(s),options).match(/<footer[^>]*>.*?<small>(.*?)<\/small>/s)[1]
  assert.equal(hint({paused:true,rate:32}),'All choices stay paused · Esc keeps East exit')
  const run={paused:false,seeking:true,rate:32}
  assert.equal(hint(run),'Select West exit resumes 1×<br>Keep, Book or Esc resumes Next event at 32×')
  assert.ok(bookExit(s))
  assert.equal(hint(run),'Select West exit resumes 1×<br>Keep or Esc resumes Next event at 32×')
})

test('Booking keeps the displayed helm mode and orders until the captain switches exits',()=>{
  for(const east of [false,true])for(const auto of [false,true]){
    const s=startCareerPatrol('replacement',false,10)
    if(east)assert.ok(order(s,'selectExit'))
    if(auto)assert.ok(guideReturn(s,order))
    const helm=()=>[s.battle.guided,s.targetHeading,s.targetSpeed,s.targetDepth]
    const before=helm()
    const terms=portTerms(s)
    assert.match(terms,/You can switch, but only book once/)
    assert.equal(terms.includes('Auto stays on.'),auto)
    assert.equal(terms.includes('Helm stays manual.'),!auto)
    assert.ok(order(s,'bookExit'))
    assert.deepEqual(helm(),before)
    assert.equal(s.goal.hold,90)
    assert.ok(order(s,'selectExit'))
    assert.deepEqual(helm(),[false,...before.slice(1)])
    assert.equal(s.goal.hold,210)
    assert.equal(order(s,'bookExit'),false)
    assert.ok(portTerms(s).includes((east?'East':'West')+' exit booked'))
    assert.doesNotMatch(portTerms(s),/Auto stays on|Helm stays manual/)
  }
})

test('East crossing, hold and North Haven reservation use distinct clocks',()=>{
  const s=startCareerPatrol('explore',true,7,false,true)
  const t=s.battle.traffic
  assert.equal(t.opens,904)
  s.targetHeading=22
  while(!s.result&&s.time<895){
    if(s.time===128)order(s,'speed',0)
    step(s);respond(s)
  }
  assert.equal(s.time,895)
  const {task,deadline,orders}=patrolTask(s)
  assert.match(task,/Free patrol/)
  assert.match(deadline,/Return via East exit/)
  assert.equal(orders.match(/Return via East exit/g)?.length,1)
  assert.match(orders,/Return via East exit · Hold 12 s\nClosed · Crossing traffic · 9 s left\nAlternate · West exit.*\nTraffic resets exit holds.\nLater · East closed 06:30–06:35 UTC/)
  for(const [time,cause] of [[903,'Crossing traffic'],[904,null],[1799,null],[1800,'North Haven traffic'],[2099,'North Haven traffic'],[2100,null]]){
    s.time=time
    const {orders}=patrolTask(s)
    const lane=laneReadout(s,'main')
    assert.equal(!!lane.closed,!!cause)
    assert.equal(orders.includes('Later · East closed'),time<1800)
    assert.equal(orders.split('North Haven traffic').length-1,Number(time>=1800&&time<2100))
    if(cause)assert.ok(lane.text.includes(cause))
    else assert.equal(lane.text,'Open')
  }
})
