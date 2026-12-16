import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {newCaptain,nextCaptain,saveCaptain,loadCaptain,stayCaptain} from './captain-save.js'
import {secondBoard} from './captain-ui.js'
import {prepareDeparture} from './captain-flow.js'
import {startCareerPatrol} from './captain-patrol.js'
import {recorderSite,recorderWindow,recoveryOffered} from './captain-calendar.js'
import {advanceCareer,careerTask} from './captain-watch.js'

function early(seed){
  return {...newCaptain('Lee','free',seed),calendar:'1984-06-18T06:14:00Z',
    portReport:{time:840,mission:'free',responder:'none',at:null,reliefAvailable:seed!==8}}
}
function memory(raw=null){
  return {getItem:()=>raw,setItem:(_,v)=>{raw=v}}
}

test('Only Lark covering the outer route adds recovery beside Pier supplies',()=>{
  for(const seed of [7,8,10]){
    const c=early(seed)
    assert.ok(nextCaptain(c,'replacement'))
    assert.equal(!!nextCaptain(c,'recovery'),seed===10)
    const store=memory()
    assert.ok(stayCaptain(c,null,store).ok)
    assert.equal(loadCaptain(store).career.events.includes(recorderWindow),seed===10)
    c.portReport.responder='Sable'
    c.portReport.at=450
    assert.equal(recoveryOffered(c),false)
    assert.equal(nextCaptain(c,'recovery'),null)
  }
})

test('A recorder departure cannot omit the relief decision or invent its own offers',()=>{
  const c=nextCaptain(early(10),'recovery')
  const {state,inputs}=prepareDeparture(c)
  const store=memory()
  for(const missing of [[recorderWindow],['west-pier-replacement','ferry-deadline-in-port']]){
    const altered={...c,events:c.events.filter(e=>!missing.includes(e))}
    assert.equal(saveCaptain(altered,state,inputs,null,store).ok,false)
    assert.equal(store.getItem(),null)
  }
  assert.ok(saveCaptain(c,state,inputs,null,store).ok)
  assert.deepEqual(loadCaptain(store).replay.state,state)
})

test('Seed 10 Pier supplies already underway on 806c761 keeps the original schedule',()=>{
  const raw=readFileSync(new URL('./docs/evidence/recorder-recovery/legacy.json',import.meta.url),'utf8')
  const store=memory(raw)
  const {career,replay}=loadCaptain(store)
  assert.equal(career.mission,'replacement')
  assert.ok(!career.events.includes(recorderWindow))
  assert.equal(replay.state.battle.career.pickup.name,'West Pier')
  assert.ok(saveCaptain(career,replay.state,replay.inputs,raw,store).ok)
  assert.equal(store.getItem(),raw)
})

test('Recorder accepts the exact speed, radius and deadline together, once',()=>{
  for(const [extraDistance,speed,success] of [[0,2,true],[0,2.5,false],[0.1,2,false]]){
    const s=startCareerPatrol('recovery',false,10)
    assert.equal(s.goal.name,'West exit')
    Object.assign(s,{x:recorderSite.x+300+extraDistance,y:recorderSite.y,speed,time:1079})
    assert.match(careerTask(s).deadline,/00:01 left/)
    s.time++
    assert.match(advanceCareer(s),success?/recorder aboard/:/signal lost/)
    Object.assign(s,{x:recorderSite.x,speed:0,time:1081})
    assert.equal(advanceCareer(s),undefined)
    assert.equal(s.battle.career.pickup.at,success?1080:undefined)
    assert.match(careerTask(s).task,success?/recorder aboard/:/signal lost/)
  }
})

test('An early return previews a weather risk until the 06:20 storm arrives',()=>{
  const c=early(10)
  const stop=new Error('Preview captured')
  for(const time of [840,960,1200]){
    if(time>=900)Object.assign(c.portReport,{responder:'Lark',at:900})
    c.portReport.time=time
    let html
    assert.throws(()=>secondBoard((_,body)=>{html=body;throw stop},c),stop)
    assert.match(html,/data-patrol="recovery"/)
    assert.equal(html.includes('storm tore'),time>=1200)
    assert.equal(html.includes('Storm risk'),time<1200)
  }
})
