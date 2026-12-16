// #223 · Compare restored choices in the same three fictional mornings.
// node tools/captain-choices.mjs > results.json
import assert from 'node:assert/strict'
import {newCaptain,nextCaptain,loadCaptain,saveCaptain,settleCaptain,endCaptain,stayCaptain} from '../captain-save.js'
import {campaignSeeds,ceasefireAt} from '../captain-calendar.js'
import {prepareDeparture} from '../captain-flow.js'
import {campaignHistory} from '../captain-timeline.js'
import {serviceLedger} from '../captain-review.js'
import {order,step} from '../sim.js'
import {record} from '../single-check.js'
import {respond} from '../combat-watch.js'

function slot(raw=null){
  return {getItem:()=>raw,setItem:(_,v)=>{raw=v}}
}
function sail(c,store,plan){
  let {state:s,inputs}=prepareDeparture(c)
  function set(key,value){
    order(s,key,value)
    record(inputs,s,key,value)
  }
  function advance(t){
    while(!s.result&&s.time<t){step(s);respond(s)}
  }
  const survey=c.mission==='survey'||plan==='volunteer'
  const idle=plan==='miss'
  if(idle)set('speed',0)
  else if(c.mission==='recovery')set('heading',325)
  else if(c.mission==='replacement')set('heading',335)
  else if(plan!=='ignore')set('heading',22)
  advance(180)
  if(plan==='volunteer')set('volunteerSurvey')
  advance(530)
  if(survey&&!idle)set('speed',0)
  if(c.mission==='recovery'&&!idle){advance(576);set('speed',0)}
  advance(598)
  // Resume just before the survey report or well inside the transfer window.
  assert.ok(saveCaptain(c,s,inputs,store.getItem(),store).ok)
  const loaded=loadCaptain(store)
  assert.deepEqual(loaded.replay.state,s)
  s=loaded.replay.state
  advance(1200)
  if(!idle){
    // Issue only the manual heading and speed orders available on the chart.
    while(!s.result&&s.time<ceasefireAt){
      const x=s.goal.x-s.x,y=s.goal.y-s.y,d=Math.hypot(x,y)
      const heading=(Math.round(Math.atan2(x,y)*180/Math.PI)+360)%360
      if(d>100&&s.targetHeading!==heading)set('heading',heading)
      const speed=d>500?16:d>200?5:0
      if(s.targetSpeed!==speed)set('speed',speed)
      advance(s.time+20)
    }
    assert.equal(s.result,'win',JSON.stringify([c.seed,c.mission,plan,s.time,s.x,s.y]))
    assert.ok(settleCaptain(c,s,store.getItem(),store).ok)
  }else{
    advance(ceasefireAt)
    assert.equal(s.result,'ceasefire')
    assert.ok(endCaptain(c,s,store.getItem(),store).ok)
  }
  return loadCaptain(store).career
}

function finish(raw,mission,plan){
  const store=slot(raw),first=loadCaptain(store).career
  if(plan==='stay')assert.ok(stayCaptain(first,raw,store).ok)
  else sail(nextCaptain(first,mission),store,plan)
  const c=loadCaptain(store).career
  if(!c.ending)assert.ok(endCaptain(c,null,store.getItem(),store).ok)
  const ended=loadCaptain(store).career
  const entries=serviceLedger(ended).entries,history=campaignHistory(ended)
  const times=title=>history.filter(e=>e.title===title).map(e=>e.second)
  assert.deepEqual(times('Storm at North Haven'),[1200])
  assert.deepEqual(times('East exit closed'),[86400+1800])
  assert.deepEqual(times('Reykjavík accord'),[86400+2700])
  assert.deepEqual(ended.portReport,first.portReport)
  assert.equal(ended.ending.location,plan==='miss'?'sea':'port')
  assert.equal(entries.length,plan==='stay'?1:2)
  const credit=!!entries[1]?.helped
  assert.equal(credit,plan==='complete'||plan==='volunteer')
  const sent=ended.ending.reportedAt??null,aboard=ended.ending.collectedAt
  assert.equal(!!sent,mission==='survey'&&credit||plan==='volunteer')
  assert.equal(!!aboard,['replacement','onward','recovery'].includes(mission)&&credit)
  const mail=first.portReport.responder==='Sable'&&first.portReport.reliefAvailable
  const waiting=first.portReport.responder==='none'
  assert.deepEqual(times('Island mail sailed'),mail?[86400]:[])
  assert.deepEqual(times('Supplies ready'),mail?[]:[86400])
  assert.deepEqual(times(mail?'Mail pickup closed':'Pier pickup closed'),aboard&&mission!=='recovery'?[]:[86400+(mail?900:1200)])
  const recorder=first.seed===10&&first.portReport.responder==='Lark'
  assert.deepEqual(times('Recorder signal lost'),recorder&&!(mission==='recovery'&&aboard)?[86400+1080]:[])
  assert.deepEqual(times('Morrow stayed at Linden Roads'),waiting&&!sent?[86400+1500]:[])
  assert.deepEqual(times('Morrow sailed'),sent?[86400+1500]:[])
  assert.deepEqual(times('West reserved for Morrow'),sent?[86400+2220]:[])
  assert.deepEqual(times('Morrow cleared West'),sent?[86400+2340]:[])
  return {mission,plan,aboard,sent,credit,returned:ended.secondReport?.time??null,
    events:history.filter(e=>e.second>=86400&&e.source!=='HMS Sable').map(e=>e.title)}
}

const runs=[]
for(const seed of campaignSeeds){
  for(const plan of ['assigned','assist','ignore']){
    const store=slot()
    const c=sail(newCaptain('Morgan',plan==='assigned'?'ferry':'free',seed,plan==='assist'),store,plan)
    const responder=c.portReport.responder
    assert.equal(responder,plan!=='ignore'?'Sable':seed===8?'none':'Lark')
    const offers=['onward','replacement','survey','recovery','explore'].filter(m=>nextCaptain(c,m))
    assert.deepEqual(offers,responder==='none'?['replacement','survey','explore']:
      seed===10&&responder==='Lark'?['replacement','recovery','explore']:
      [responder==='Sable'&&seed!==8?'onward':'replacement','explore'])
    const raw=store.getItem(),results=[]
    for(const mission of offers){
      if(mission==='explore'){
        results.push(finish(raw,mission,'ignore'))
        if(responder==='none')results.push(finish(raw,mission,'volunteer'))
      }else for(const choice of ['complete','miss'])results.push(finish(raw,mission,choice))
    }
    results.push(finish(raw,null,'stay'))
    runs.push({seed,plan,responder,offers,returned:c.portReport.time,results})
  }
}
for(const seed of campaignSeeds){
  const [assigned,assist,ignore]=runs.filter(r=>r.seed===seed)
  assert.deepEqual(assigned.offers,assist.offers)
  assert.deepEqual(assigned.results,assist.results)
  assert.notDeepEqual(assist.offers,ignore.offers)
}
console.log(JSON.stringify(runs,null,2))
