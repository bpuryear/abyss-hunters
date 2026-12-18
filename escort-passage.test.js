import test from 'node:test'
import assert from 'node:assert/strict'
import {startCareerPatrol} from './captain-patrol.js'
import {campaignStamp} from './captain-calendar.js'
import {advancePassage,advanceRelief,interruptPassage} from './escort-passage.js'
import {moveConvoy} from './convoy.js'
import {crossingTraffic} from './bluewater.js'
import {moveTransit} from './traffic.js'
import {moveEscort} from './crossing.js'
import {step,order} from './sim.js'
import {respond} from './combat-watch.js'
import {watchView} from './watch-view.js'
import {contactStatus} from './contact-status.js'
import {record,encodeBattle,decodeBattle} from './single-check.js'
import {warReport} from './war-patrol.js'

function patrol(seed,mission,second=false){
  const s=startCareerPatrol(mission,second,seed)
  const inputs=[[0,'ocean207-2',0,'manual']]
  function issue(key,value=null){
    record(inputs,s,key,value)
    if(key==='select')s.battle.selected=value
    else assert.notEqual(order(s,key,value),false)
  }
  function tick(){step(s);respond(s);assert.equal(s.result,null)}
  function reload(){
    const raw=encodeBattle(s,inputs)
    assert.equal(JSON.parse(raw)[0],second?113:seed===7?117:116)
    const replay=decodeBattle(raw,mission,second)
    assert.deepEqual(replay.state,s)
    assert.equal(encodeBattle(replay.state,replay.inputs),raw)
  }
  return {s,issue,tick,reload}
}
const unit=(s,id)=>s.contacts.find(v=>v.id===id)
const pose=v=>[v.x,v.y,v.heading,v.speed,v.loss]
for(const [seed,mission,second,arrival] of [[7,'raider',false,505],[8,'sweep',false,574],[10,'raider',true,567]]){
  test(mission+' '+seed+' · two groups keep their schedules without Sable and during observation',()=>{
    const {s,issue,tick,reload}=patrol(seed,mission,second)
    const b=s.battle,group=b.passage
    // No ownship, orders, survey state or camera in the independent world.
    const alone=structuredClone({contacts:s.contacts.filter(v=>v.kind==="ship"||v.kind==="sub"||v.role==='Traffic'),
      battle:{traffic:b.traffic,convoy:b.convoy,passage:group}})
    const transit=alone.contacts.find(v=>v.role==='Traffic')
    issue('speed',0)
    for(let t=1;t<=600;t++){
      alone.time=t
      moveTransit(transit,alone.battle.traffic,t)
      advancePassage(alone.battle.passage,alone.contacts,t)
      if(group.petrel)advanceRelief(alone.battle.passage,alone.contacts,null,t)
      moveConvoy(alone.battle.convoy,t,crossingTraffic(alone))
      if([420,432,444,456].includes(s.time))issue('survey','Sonar')
      if(s.time===480)issue('select','C06')
      tick()
      assert.ok(!('passage' in watchView(s).battle))
      assert.deepEqual(group,alone.battle.passage)
      for(const id of group.members)assert.deepEqual(pose(unit(s,id)),pose(unit(alone,id)))
      assert.deepEqual(b.convoy.members.map(pose),alone.battle.convoy.members.map(pose))
      if([1,90,arrival-1,arrival,600].includes(t))reload()
      if(t===arrival)assert.match(campaignStamp(s,true),second?/19 June 1984/:/18 June 1984/)
    }
    assert.equal(group.arrived,arrival)
    assert.equal(group.phase,'arrived')
    const lead=unit(s,'C05')
    assert.ok(Math.hypot(lead.x-group.destination.x,lead.y-group.destination.y)<.01)
    for(const id of group.members)assert.equal(contactStatus(s,unit(s,id)),'At anchor')
    assert.deepEqual(s.logTimes.filter((_,i)=>s.log[i]==='Kelda and Tern · At anchor.'),[arrival])
    assert.deepEqual(b.career.engagements,[])
    assert.deepEqual(warReport(s).sunk,[])
    assert.equal(b.ammo,6)
    assert.ok(!b.sweep)
  })
}
test('silent arrival reveals neither vessel, a single active report names only its subject',()=>{
  for(const seen of [false,true]){
    const {s,issue,tick}=patrol(7,'raider')
    while(s.time<506){
      if(seen&&s.time===420)issue('survey','Sonar')
      tick()
    }
    assert.equal(s.battle.passage.arrived,505)
    assert.deepEqual(s.log.filter(v=>v.includes('At anchor')),seen?['Kelda · At anchor.']:[])
    assert.ok(!watchView(s).contacts.some(v=>v.id==='C06'))
  }
})
for(const id of ['C04','C05'])test(id+' hit releases Tern before the crossing takes control',()=>{
  const {s,issue,tick,reload}=patrol(7,'sweep')
  while(!s.battle.seen164[id]){
    issue('survey','Sonar')
    for(let i=0;i<12;i++)tick()
  }
  issue('select',id)
  issue('prepare','single')
  for(let i=0;i<4;i++)tick()
  issue('fire')
  while(!s.battle.sweep&&s.time<130)tick()
  assert.ok(s.battle.sweep)
  assert.equal(s.battle.passage.interrupted,unit(s,id).hit)
  if(id==='C05')assert.equal(s.time,s.battle.response.at)
  else assert.equal(s.battle.passage.interrupted,s.time)
  assert.equal(s.battle.passage.cause,id==='C04'?'Tern reassigned':'C05 hit')
  reload()
  const expected={...unit(s,'C06')}
  assert.ok(moveEscort({battle:s.battle,time:s.time+1},expected))
  tick()
  assert.deepEqual(pose(unit(s,'C06')),pose(expected))
  reload()
})
test('105 preserves the original independent courses and re-encodes exactly',()=>{
  const raw='[105,7,120,[[0,"ocean207-2",0,"manual"],[0,"survey","Sonar"]],93788618]'
  const {state,inputs}=decodeBattle(raw,'raider')
  assert.equal(unit(state,'C06').heading,240)
  assert.ok(!Object.hasOwn(state.battle,'passage'))
  assert.equal(encodeBattle(state,inputs),raw)
})

for(const kind of ['single','vls'])for(const impact of [504,505,506]){
  test(kind+' · escort duty on impact at '+impact+' around arrival at 505',()=>{
    const {s,issue,tick,reload}=patrol(7,'raider')
    const b=s.battle
    issue('speed',0)
    const fire=impact-(kind==='single'?36:24)
    const prepare=fire-(kind==='single'?4:8)
    while(s.time<impact){
      if([408,420,432,444].includes(s.time))issue('survey','Sonar')
      if(s.time===prepare){issue('select','C05');issue('prepare',kind)}
      if(s.time===fire){
        issue('fire')
        assert.equal(b.career.engagements[0].orderId,b.weapon.id)
        assert.equal(b.career.engagements[0].enemyAt,undefined)
        assert.doesNotMatch(b.report,/counterstrike/i)
        reload()
      }
      tick()
    }
    assert.equal(unit(s,'C05').loss,1)
    if(impact<505){
      assert.equal(b.passage.phase,'interrupted')
      assert.equal(b.response.warning,impact)
      assert.equal(b.response.due,fire+90)
      assert.ok(!b.sweep)
    }else{
      assert.equal(b.passage.arrived,505)
      assert.equal(b.response,null)
      assert.ok(b.sweep)
      assert.equal(b.career.engagements[0].enemyAt,undefined)
      assert.equal(s.log.filter(line=>line==='No depth-charge response detected.').length,1)
      assert.equal(order(s,'breakOff'),false)
    }
    reload()
    while(s.time<=fire+90)tick()
    assert.equal(b.lastOwn>=0,impact<505)
    reload()
  })
}

test('112 preserves the old response after anchoring and re-encodes exactly',()=>{
  const raw='[112,7,508,[[0,"ocean207-2",0,"manual"],[0,"speed",0],[420,"survey","Sonar"],[432,"survey","Sonar"],[444,"survey","Sonar"],[456,"survey","Sonar"],[468,"select","C05"],[468,"prepare","single"],[472,"fire",null]],3695809123]'
  const {state,inputs}=decodeBattle(raw,'raider')
  assert.equal(state.battle.passage.arrived,505)
  assert.equal(state.battle.response.due,562)
  assert.equal(encodeBattle(state,inputs),raw)
})

test('an unseen escort keeps the same crossing without disclosing its name or berth',()=>{
  function arrival(identify){
    const {s,issue,tick,reload}=patrol(7,'raider')
    issue('speed',0)
    while(s.time<505){
      if(s.time===408||identify&&s.time===420)issue('survey','Sonar')
      if(s.time===465){issue('select','C05');issue('prepare','single')}
      if(s.time===469)issue('fire')
      tick()
    }
    reload()
    return s
  }
  const known=arrival(true),hidden=arrival(false)
  assert.deepEqual(hidden.battle.sweep,known.battle.sweep)
  assert.equal(watchView(hidden).battle.sweep,null)
  assert.ok(known.log.includes('Tern weighing anchor for West exit.'))
  assert.ok(hidden.log.includes('Unidentified vessel inbound · West exit.'))
  assert.ok(hidden.log.includes('Kelda · At anchor.'))
  assert.doesNotMatch(hidden.log.join(' '),/Tern|weighing anchor/)
})

test('a first impact sinking never invents a prevented attack',()=>{
  const {s,issue,tick,reload}=patrol(7,'raider')
  issue('survey','Sonar')
  while(s.time<12)tick()
  issue('select','C05')
  issue('prepare','heavy')
  while(s.time<36)tick()
  issue('fire')
  while(s.time<72)tick()
  assert.equal(s.battle.secured,72)
  assert.equal(s.battle.response,null)
  assert.doesNotMatch(s.log.join(' '),/counterstrike|depth charges/i)
  reload()
})

test('113 journals keep the original anchorage after the relief window',()=>{
  const raw='[113,7,600,[[0,"ocean207-2",0,"manual"]],2153854709]'
  const {state,inputs}=decodeBattle(raw,'raider')
  assert.equal(state.battle.passage.petrel,undefined)
  assert.ok(unit(state,'C06').atAnchor)
  assert.equal(encodeBattle(state,inputs),raw)
})

for(const seed of [7,8])test('Petrel and Kelda share one clock and one escort on '+seed,()=>{
  const {s,tick,issue,reload}=patrol(seed,'raider')
  issue('speed',0)
  while(s.time<539)tick()
  reload()
  const tern=unit(s,'C06'),kelda=s.battle.passage,petrel=kelda.petrel
  const start=pose(tern)
  assert.deepEqual(petrel.members,['C04'])
  assert.equal(petrel.departed,kelda.departed)
  for(const missing of ['C04','C05','C06',null]){
    const view=structuredClone(s)
    for(const id of ['C04','C05','C06'])if(id!==missing)view.battle.seen164[id]=true
    step(view)
    respond(view)
    const entries=view.battle.combatReports.filter(e=>e.time===540&&e.line.includes('Petrel'))
    assert.equal(entries.length,missing?0:1)
    if(!missing)assert.match(entries[0].line,seed===7?/sail for Petrel/:/continues alone/)
    assert.ok(!watchView(view).battle.passage)
  }
  tick()
  assert.deepEqual(petrel.members,seed===7?['C04','C06']:['C04'])
  assert.equal(petrel[seed===7?'assigned':'vacant'],540)
  if(seed===7)assert.deepEqual(pose(tern),start)
  reload()
  issue('survey','Sonar')
  while(s.time<600){
    tick()
    assert.equal([...kelda.members,...petrel.members].filter(id=>id==='C06').length,1)
    assert.equal(s.contacts.filter(v=>v.id==='C06').length,1)
  }
  assert.ok(!s.log.some(line=>line.includes('continues alone')||line.includes('sail for Petrel')))
  assert.equal(!!tern.atAnchor,seed===8)
  assert.equal(tern.speed>0,seed===7)
  assert.equal(kelda.arrived,seed===7?505:574)
  reload()
})

test('Tern closes on the moving patrol without jumping to Petrel or duplicating a crossing duty',()=>{
  const {s,tick,issue}=patrol(7,'raider')
  issue('speed',0)
  const tern=unit(s,'C06'),petrel=unit(s,'C04')
  while(s.time<6000){
    const {x,y}=tern
    tick()
    if(s.time>540)assert.ok(Math.hypot(tern.x-x,tern.y-y)<=12*.514444+.001)
  }
  assert.ok(Math.hypot(petrel.x+180-tern.x,petrel.y+620-tern.y)<30)
  const group=s.battle.passage
  interruptPassage(group,s.contacts,{lane:'main'},s.time)
  assert.deepEqual(group.petrel.members,['C04'])
  assert.equal(group.petrel.ended,s.time)
  assert.deepEqual(group.members,['C05'])
})

test('version 114 keeps Tern’s original course through Petrel’s coastal turns',()=>{
  const raw='[114,7,9000,[[0,"ocean207-2",0,"manual"],[0,"speed",0]],3631833436]'
  const {state,inputs}=decodeBattle(raw,'raider')
  assert.ok(!Object.hasOwn(state.battle.passage.petrel,'stationKeeping'))
  const tern=unit(state,'C06'),petrel=unit(state,'C04')
  assert.equal(Math.round(Math.hypot(petrel.x+180-tern.x,petrel.y+620-tern.y)),754)
  assert.equal(encodeBattle(state,inputs),raw)
})

test('Arrival is observed once by a watch that knows both patrol ships, independently of Kelda',()=>{
  const {s,tick,issue}=patrol(7,'raider')
  issue('speed',0)
  while(s.time<5291)tick()
  assert.equal(s.battle.passage.petrel.assigned,540)
  assert.equal(s.battle.passage.petrel.joined,undefined)
  let expected
  for(const missing of ['C04','C06',null]){
    const view=structuredClone(s),b=view.battle
    b.reportUntil??={}
    const reveal=id=>{b.seen164[id]=true;b.reportUntil[id]=5400}
    for(const id of ['C04','C06'])if(id!==missing)reveal(id)
    step(view)
    respond(view)
    assert.equal(b.passage.petrel.joined,5292)
    assert.ok(!watchView(view).battle.passage)
    const ships=['C04','C06'].map(id=>pose(unit(view,id)))
    expected??=ships
    assert.deepEqual(ships,expected)
    if(missing)reveal(missing)
    step(view)
    respond(view)
    assert.deepEqual(b.combatReports.filter(e=>e.line.includes('joined Petrel')).map(e=>e.time),missing?[]:[5292])
  }
  const group=s.battle.passage
  interruptPassage(group,s.contacts,{lane:'main'},s.time)
  assert.equal(advanceRelief(group,s.contacts,null,5292),undefined)
  assert.equal(group.petrel.joined,undefined)
})

for(const seed of [7,8,10])test('Petrel takes the outer circuit before requesting cover on '+seed,()=>{
  const {s,tick,issue,reload}=patrol(seed,'raider')
  issue('speed',0)
  const petrel=unit(s,'C04'),group=s.battle.passage
  while(s.time<680){
    const {x,y,heading}=petrel
    tick()
    const turn=(petrel.heading-heading+540)%360-180
    assert.ok(Math.abs(turn-(s.time<330?.3:-.3))<1e-8)
    assert.ok(Math.abs(Math.hypot(petrel.x-x,petrel.y-y)-6*.514444)<1e-8)
    if(s.time===329||s.time===330)reload()
  }
  assert.equal(group.petrel[seed===7?'assigned':'vacant'],540)
  assert.equal(group.arrived,seed===7?505:574)
  assert.deepEqual(group.members,seed===7?['C05']:['C05','C06'])
  assert.deepEqual(group.petrel.members,seed===7?['C04','C06']:['C04'])
  assert.ok(!watchView(s).battle.passage)
  reload()
})

test('short patrol saved on 116 still reverses at 607 and joins at the original time',()=>{
  const raw='[116,7,607,[[0,"ocean207-2",0,"manual"],[0,"speed",0]],2497495146]'
  const {state:s,inputs}=decodeBattle(raw,'raider')
  assert.equal(s.battle.passage.petrel.outerTurnAt,null)
  assert.equal(Math.round(unit(s,'C04').heading),292)
  assert.equal(encodeBattle(s,inputs),raw)
  while(s.time<5971){step(s);respond(s)}
  assert.equal(s.battle.passage.petrel.joined,5971)
  assert.equal(encodeBattle(s,inputs),'[116,7,5971,[[0,"ocean207-2",0,"manual"],[0,"speed",0]],352589359]')
})

test('Continue delivers the observed 116 arrival on its original second',()=>{
  const raw='[116,7,5970,[[0,"ocean207-2",0,"manual"],[0,"speed",0],[5875,"survey","Sonar"],[5887,"survey","Sonar"],[5899,"survey","Sonar"],[5911,"survey","Sonar"],[5946,"select","C06"]],2785082429]'
  const {state:s,inputs}=decodeBattle(raw,'raider')
  const arrivals=()=>s.battle.combatReports.filter(e=>e.line.includes('joined Petrel')).map(e=>e.time)
  assert.deepEqual(arrivals(),[])
  step(s)
  respond(s)
  assert.deepEqual(arrivals(),[5971])
  assert.equal(encodeBattle(s,inputs),'[116,7,5971,[[0,"ocean207-2",0,"manual"],[0,"speed",0],[5875,"survey","Sonar"],[5887,"survey","Sonar"],[5899,"survey","Sonar"],[5911,"survey","Sonar"],[5946,"select","C06"]],3806708484]')
})
