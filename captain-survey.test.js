import test from 'node:test'
import assert from 'node:assert/strict'
import {newCaptain,nextCaptain,saveCaptain,settleCaptain,endCaptain,loadCaptain} from './captain-save.js'
import {startCareerPatrol} from './captain-patrol.js'
import {advanceCareer,careerTask} from './captain-watch.js'
import {campaignHistory} from './captain-timeline.js'
import {serviceLedger} from './captain-review.js'
import {record} from './single-check.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'

function advance(s,to){
  while(!s.result&&s.time<to){step(s);respond(s)}
}
function port(seed=8,heading=36){
  const c=newCaptain('Morgan','free',seed),s=startCareerPatrol('free',false,seed)
  order(s,'heading',heading)
  advance(s,1200)
  order(s,'guide')
  advance(s,3600)
  assert.equal(s.result,'win')
  let raw=null
  const store={getItem:()=>raw,setItem:(k,v)=>{raw=v}}
  assert.ok(settleCaptain(c,s,null,store).ok)
  return {store,...loadCaptain(store)}
}

test('Only the waiting ferry without relief requests a weather survey',()=>{
  for(const [seed,heading] of [[8,22],[7,22],[7,36],[10,36]])
    assert.equal(nextCaptain(port(seed,heading).career,'survey'),null)
  const {career}=port()
  for(const mission of ['survey','replacement','explore'])assert.ok(nextCaptain(career,mission))
  assert.equal(nextCaptain(career,'onward'),null)
})

test('Survey needs continuous time on station. Exactly 4 kn and the deadline count.',()=>{
  const s=startCareerPatrol('survey',false,8),site=s.battle.career.survey
  Object.assign(s,{x:site.x+site.radius,y:site.y,speed:4})
  const tick=t=>{s.time=t;return advanceCareer(s)}
  for(let t=1021;t<=1079;t++)tick(t)
  assert.equal(site.seconds,59)
  s.speed=4.1
  assert.match(tick(1080),/reset/)
  s.speed=4
  for(let t=1081;t<=1139;t++)tick(t)
  assert.equal(site.seconds,59)
  s.x++
  assert.match(tick(1140),/reset/)
  s.x--
  for(let t=1141;t<=1199;t++)tick(t)
  assert.equal(site.seconds,59)
  const late=structuredClone(s)
  late.battle.career.survey.seconds=58
  assert.match(tick(1200),/report sent/)
  assert.equal(site.at,1200)
  assert.equal(tick(1201),undefined)
  late.time=1200
  assert.match(advanceCareer(late),/No report sent/)
  late.time++
  assert.equal(advanceCareer(late),undefined)
  assert.equal(late.battle.career.survey.at,undefined)
  assert.equal(careerTask(late).task,'Survey expired')
})

for(const returned of [false,true])for(const sent of [false,true]){
  test('Survey '+(sent?'sent':'missed')+' at ceasefire '+(returned?'in port':'at sea'),()=>{
    const {career,store,raw}=port(),c=nextCaptain(career,'survey')
    const s=startCareerPatrol('survey',false,8,true),inputs=[[0,'ocean207-2',0,'manual']]
    function helm(key,n){order(s,key,n);record(inputs,s,key,n)}
    helm('heading',22)
    if(sent)advance(s,530)
    helm('speed',0)
    advance(s,598)
    const saved=saveCaptain(c,s,inputs,raw,store)
    assert.ok(saved.ok)
    const replay=loadCaptain(store).replay.state
    assert.equal(replay.battle.career.survey.seconds,sent?59:0)
    advance(s,599)
    advance(replay,599)
    assert.deepEqual(replay,s)
    assert.equal(replay.battle.career.survey.at,sent?599:undefined)
    const savedAgain=saveCaptain(c,s,inputs,saved.raw,store)
    assert.ok(savedAgain.ok)
    const resumed=loadCaptain(store).replay.state
    advance(resumed,900)
    if(returned)order(resumed,'guide')
    advance(resumed,2700)
    assert.equal(resumed.result,returned?'win':'ceasefire')
    if(returned){
      const arrival=settleCaptain(c,resumed,savedAgain.raw,store)
      assert.ok(arrival.ok)
      assert.equal(serviceLedger(arrival.career).completed,Number(sent))
      assert.ok(endCaptain(arrival.career,null,arrival.raw,store).ok)
    }else assert.ok(endCaptain(c,resumed,savedAgain.raw,store).ok)
    const final=loadCaptain(store).career
    assert.equal(final.ending.reportedAt,sent?599:null)
    assert.equal(serviceLedger(final).completed,Number(sent))
    assert.equal(serviceLedger(final).assisted,0)
    const events=campaignHistory(final)
    assert.equal(events.filter(e=>e.title==='Weather report sent').length,Number(sent))
    assert.ok(!events.some(e=>/cargo aboard|undelivered cargo|delivered the|passengers reached port/i.test(e.title+' '+e.detail)))
  })
}
