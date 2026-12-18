import {advancePassage} from './escort-passage.js'
import {watchView} from './watch-view.js'
import {warReport} from './war-patrol.js'

import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {loadCaptain,saveWar} from './captain-save.js'
import {startCareerPatrol,startWarPatrol} from './captain-patrol.js'
import {encodeBattle,record} from './single-check.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {moveEscort} from './crossing.js'

function archived(path){
  const raw=readFileSync(new URL('./docs/evidence/'+path+'.json',import.meta.url),'utf8')
  const slot=loadCaptain({getItem:()=>raw})
  assert.ok(slot.reports)
  return slot
}
function checkSave(port,s,inputs,version){
  let raw=port.raw
  const storage={getItem:()=>raw,setItem:(_,data)=>raw=data}
  assert.ok(saveWar(port.career,port.journal,s,inputs,port.raw,storage).ok)
  const saved=loadCaptain(storage)
  assert.equal(JSON.parse(saved.journal[1].log)[0],version)
  assert.deepEqual(saved.replay.state,s)
  assert.equal(encodeBattle(saved.replay.state,saved.replay.inputs),saved.journal[1].log)
  return saved.replay.state
}
const opening=()=>[[0,'ocean207-2',0,'manual']]
for(const history of ['damaged','sunk','no-fire']){
  test(history+' · Continue keeps the original passage, fresh orders use available ships',()=>{
    const path='faslane-service/1440-'+history
    const port=archived(path+'-port'),sailed=archived(path+'-sailed')
    const {state,inputs}=sailed.replay
    assert.deepEqual(sailed.journal.slice(0,1),port.journal)
    const log=sailed.journal[1].log
    assert.equal(JSON.parse(log)[0],110)
    assert.equal(encodeBattle(state,inputs),log)
    const s=startWarPatrol(port,'wolf'),b=s.battle
    const {service}=port.reports[0]
    assert.equal(b.ammo,service.ammo)
    assert.deepEqual(b.wake.stock,service.stock)
    assert.equal(b.wake.card,service.card)
    assert.equal(s.contacts.filter(v=>v.id==='C06').length,1)
    if(history==='no-fire'){
      assert.deepEqual(b.passage.members,['C05','C06'])
      assert.equal(b.flight.phase,'scheduled')
      checkSave(port,s,opening(),113)
    }else{
      assert.equal(state.battle.passage,null)
      assert.equal(state.battle.flight,null)
      assert.deepEqual(s.contacts.map(v=>v.id).filter(id=>id.startsWith('C')).sort(),['C04','C06','C07'])
      assert.deepEqual(b.passage.members,['C04','C06'])
      assert.equal(b.flight,null)
      checkSave(port,s,opening(),111)
    }
  })
}

test('Petrel sunk and Kelda under repair leave Tern without a passage',()=>{
  const port=archived('sable-next-hunt/empty')
  const s=startWarPatrol(port,'sweep')
  assert.deepEqual(s.contacts.filter(v=>['C04','C05','C06'].includes(v.id)).map(v=>v.id),['C06'])
  assert.equal(s.battle.passage,null)
  assert.equal(s.battle.flight,null)
  checkSave(port,s,opening(),110)
})

test('Petrel hit interrupts once and Tern takes a single crossing step after Continue',()=>{
  const port=archived('faslane-service/1440-damaged-port')
  let s=startWarPatrol(port,'wolf')
  const inputs=opening(),b=s.battle
  function issue(key,value=null){
    record(inputs,s,key,value)
    if(key==='select')b.selected=value
    else assert.notEqual(order(s,key,value),false,key)
  }
  function advance(until){
    while(s.time<until){step(s);respond(s);assert.equal(s.result,null)}
  }
  for(let t=12;t<=48&&!b.seen164.C04;t+=12){
    issue('survey','Sonar')
    advance(t)
  }
  advance(48)
  issue('select','C04')
  issue('prepare','single')
  advance(52)
  issue('fire')
  advance(87)
  assert.equal(b.passage.phase,'under way')
  advance(88)
  assert.equal(b.passage.interrupted,88)
  assert.equal(b.passage.cause,'C04 hit')
  assert.ok(b.sweep)
  assert.equal(b.passage.releaseAt,120)
  s=checkSave(port,s,inputs,111)
  const tern=s.contacts.find(v=>v.id==='C06'),expected={...tern}
  assert.ok(moveEscort({battle:s.battle,time:89},expected))
  advance(89)
  assert.deepEqual([tern.x,tern.y],[expected.x,expected.y])
  advance(121)
  assert.equal(s.battle.passage.phase,'interrupted')
  assert.equal(s.battle.passage.interrupted,88)
  assert.equal(s.battle.flight,null)
  checkSave(port,s,inputs,111)
})

// Sail the first assignment for each seed. The second patrol must inherit
// this return's roster and stores without borrowing a fixture from seed 7.
function firstReturn(seed){
  const s=startCareerPatrol('raider',false,seed),inputs=opening()
  const wait=n=>{while(n--&&!s.result){step(s);if(!s.result)respond(s)}}
  function issue(key,value=null){
    if(key==='select')s.battle.selected=value
    else assert.notEqual(order(s,key,value),false,key)
    record(inputs,s,key,value)
  }
  for(let i=0;i<4&&!s.battle.seen164.C05;i++){issue('survey','Sonar');wait(12)}
  issue('select','C05')
  issue('prepare','heavy')
  wait(24)
  issue('fire')
  wait(36)
  issue('guide')
  wait(3000)
  assert.equal(s.result,'win')
  const storage={raw:null,getItem(){return this.raw},setItem(_,v){this.raw=v}}
  assert.ok(saveWar({version:2,name:'Reid',seed},[],s,inputs,null,storage).ok)
  const port=loadCaptain(storage)
  assert.deepEqual(port.reports[0].sunk,['C05'])
  return port
}

for(const [seed,release] of [[7,120],[8,150],[10,120]]){
  test('Petrel group · independent schedule and public sightings on seed '+seed,()=>{
    const port=firstReturn(seed)
    const passive=startWarPatrol(port,'wolf'),silent=startWarPatrol(port,'sweep')
    const inputs=opening(),group=structuredClone(passive.battle.passage)
    const pair=s=>s.contacts.filter(v=>group.members.includes(v.id))
    const alone=structuredClone(pair(passive))
    const poses=ships=>ships.map(({x,y,speed,heading,loss})=>[x,y,speed,heading,loss])
    assert.equal(group.releaseAt,release)
    for(let t=1;t<=release;t++){
      if([0,12,24].includes(passive.time)){
        assert.ok(order(passive,'survey','Sonar'))
        record(inputs,passive,'survey','Sonar')
      }
      advancePassage(group,alone,t)
      for(const s of [passive,silent]){
        step(s)
        respond(s)
        assert.deepEqual(poses(pair(s)),poses(alone))
        assert.deepEqual(s.battle.passage,group)
        assert.ok(!Object.hasOwn(watchView(s).battle,'passage'))
      }
    }
    assert.equal(group.released,release)
    assert.equal(silent.log.some(line=>/Tern|Petrel/.test(line)),false)
    assert.deepEqual(passive.logTimes.filter((_,i)=>passive.log[i]==='Tern at anchor · Petrel continues alone.'),[release])
    const restored=checkSave(port,passive,inputs,111)
    const [petrel,tern]=pair(restored)
    const start=poses([petrel,tern])
    step(restored)
    assert.notEqual(petrel.x,start[0][0])
    assert.deepEqual(poses([tern])[0],start[1])
    assert.equal(tern.speed,0)
    assert.equal(restored.battle.ammo,5)
    assert.deepEqual(warReport(restored).sunk,[])
  })
}

test('seeing only Tern cannot reveal Petrel at release',()=>{
  const s=startWarPatrol(archived('faslane-service/1440-sunk-port'),'wolf')
  assert.ok(order(s,'survey','Sonar'))
  while(s.time<120)step(s)
  assert.equal(s.battle.seen164.C06,true)
  assert.equal(s.log[0],'Tern · At anchor.')
  assert.ok(!watchView(s).contacts.some(v=>v.id==='C04'))
})

for(const hit of [119,120,121])test('Tern switches to one crossing on Petrel impact at '+hit,()=>{
  const port=archived('faslane-service/1440-damaged-port')
  const {state:s,inputs}=archived('tern-release/tern-'+hit).replay
  const b=s.battle,weapon=b.weapon.id
  assert.equal(s.time,hit-1)
  assert.equal(b.passage.releaseAt,120)
  assert.ok(!b.sweep)
  const unseen=structuredClone(s)
  delete unseen.battle.seen164.C06
  for(const state of [s,unseen]){step(state);respond(state)}
  const reports=state=>state.log.filter((_,i)=>state.logTimes[i]===hit)
  assert.deepEqual(reports(unseen).filter(line=>/Tern|anchor|inbound/.test(line)),['Unidentified vessel inbound · East exit.'])
  assert.deepEqual(unseen.battle.sweep,b.sweep)
  assert.equal(b.passage.phase,hit<120?'interrupted':'released')
  assert.equal(b.incoming.id,'incoming-'+hit)
  assert.equal(b.incoming.orderId,weapon)
  assert.equal(b.response,null)
  assert.equal(reports(s).filter(line=>line==='Sonar · Possible torpedo.').length,1)
  assert.equal(reports(s).filter(line=>line.includes('Tern at anchor')).length,Number(hit===120))
  assert.deepEqual(reports(s).filter(line=>line.includes('East exit')),[
    hit<120?'Tern inbound · East exit.':'Tern weighing anchor for East exit.'
  ])
  const replay=checkSave(port,s,inputs,111)
  const tern=replay.contacts.find(v=>v.id==='C06'),expected={...tern}
  assert.equal(!!tern.atAnchor,hit>=120)
  assert.ok(moveEscort({battle:replay.battle,time:hit+1},expected))
  const motion=({x,y,heading,speed})=>[x,y,heading,speed]
  step(replay)
  respond(replay)
  assert.equal(tern.atAnchor,undefined)
  assert.deepEqual(motion(tern),motion(expected))
  for(let time=hit+2;time<=hit+67;time++){step(replay);respond(replay)}
  assert.equal(replay.battle.response,null)
  assert.equal(replay.battle.incoming.id,b.incoming.id)
  assert.deepEqual(replay.battle.sweep,b.sweep)
  assert.equal(replay.battle.combatReports.filter(r=>r.line.includes('Sable hit.')).length,
    Number(replay.battle.incoming.phase==='hit'))
  checkSave(port,replay,inputs,111)
})
