import test from 'node:test'
import assert from 'node:assert/strict'
import {captainKey,newCaptain,saveCaptain,loadCaptain,settleCaptain,nextCaptain} from './captain-save.js'
import {startCareerPatrol} from './captain-patrol.js'
import {record,decodeBattle,checkpointTab} from './single-check.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'

function memory(){
  const map=new Map([['abyss.1','operation'],['abyss.single.1','standalone'],['abyss.single.1.backup','earlier']])
  return {map,getItem:key=>map.get(key)??null,setItem:(key,value)=>map.set(key,value)}
}
const journal=()=>[[0,'ocean207-2',0,'manual']]
function advance(s,until){
  while(!s.result&&s.time<until){
    step(s)
    respond(s)
  }
  assert.equal(s.time,until)
  assert.ok(!s.result)
}
function helm(s,inputs,key,value){
  order(s,key,value)
  record(inputs,s,key,value)
}

test('the named appointment admits only the two available patrols',()=>{
  assert.equal(captainKey,'abyss.captain.1')
  for(const name of ['',null,undefined,12,'    ','A'.repeat(41),'<img>','A\u0000B','A\u202eB'])
    assert.equal(newCaptain(name,'free'),null)
  for(const mission of ['constructor','',null,'Ferry',0])assert.equal(newCaptain('Eli',mission),null)
  const c=newCaptain('  K. O’Neill  ','ferry')
  assert.deepEqual(c,{version:1,name:'K. O’Neill',mission:'ferry',service:'Royal Navy',rank:'Commander',
    boat:'HMS Sable',port:'Faslane',departure:'1984-06-18T06:00:00Z',calendar:'1984-06-18T06:00:00Z',
    seed:7,events:['ferry-request','relief-sailing','north-haven-forecast']})
  c.events.pop()
  assert.equal(newCaptain('Eli','free').events.length,3)
})

for(const mission of ['ferry','free'])test(mission+' restores dated orders without touching other saves',()=>{
  const storage=memory(),prior=new Map(storage.map)
  assert.deepEqual(loadCaptain(storage),{raw:null})
  const c=newCaptain('Léa Reid',mission),s=startCareerPatrol(mission),inputs=journal()
  const initial=saveCaptain(c,s,inputs,null,storage)
  assert.ok(initial.ok,initial.reason)
  assert.deepEqual(JSON.parse(JSON.parse(initial.raw).journal).slice(0,4),[103,7,0,journal()])
  assert.equal(checkpointTab(s,inputs,storage),false)
  assert.deepEqual(loadCaptain(storage).career,c)
  helm(s,inputs,'speed',4)
  advance(s,73)
  helm(s,inputs,'heading',304)
  helm(s,inputs,'depth',52)
  const saved=saveCaptain(c,s,inputs,initial.raw,storage)
  assert.ok(saved.ok,saved.reason)
  const loaded=loadCaptain(storage)
  assert.equal(loaded.raw,saved.raw)
  assert.deepEqual(loaded.career,{...c,calendar:'1984-06-18T06:01:13Z'})
  assert.deepEqual(loaded.replay.inputs,inputs)
  assert.deepEqual(loaded.replay.state,s)
  assert.equal(loaded.replay.review.at(-1).time,73)
  advance(s,100)
  advance(loaded.replay.state,100)
  assert.deepEqual(loaded.replay.state,s)
  for(const stale of [null,initial.raw]){
    assert.deepEqual(saveCaptain(c,s,inputs,stale,storage),{ok:false,reason:'changed'})
    assert.equal(storage.getItem(captainKey),saved.raw)
  }
  assert.deepEqual(storage.map,new Map([...prior,[captainKey,saved.raw]]))
})

test('a changed appointment, unmatched orders or different patrol cannot replace the slot',()=>{
  const storage=memory(),s=startCareerPatrol('free'),c=newCaptain('Ellis','free'),inputs=journal()
  const saved=saveCaptain(c,s,inputs,null,storage)
  assert.ok(saved.ok)
  for(const update of [{version:2},{mission:'ferry'},{seed:8},{rank:'Admiral'},{boat:'Other'},
    {port:'Other'},{service:'Other'},{departure:'1985-06-18T06:00:00Z'},{calendar:'tomorrow'},
    {events:[...c.events].reverse()},{extra:true},{name:'<tag>'}]){
    assert.deepEqual(saveCaptain({...c,...update},s,inputs,saved.raw,storage),{ok:false,reason:'invalid'})
  }
  for(const rows of [null,[],[[0,'ocean207-2',1,'manual']],[...inputs,[0,'speed',24]]])
    assert.deepEqual(saveCaptain(c,s,rows,saved.raw,storage),{ok:false,reason:'invalid'})
  assert.equal(storage.getItem(captainKey),saved.raw)
})

test('missing, damaged and blocked storage remain distinct and never erase another slot',()=>{
  const storage=memory(),s=startCareerPatrol('free'),c=newCaptain('Ellis','free'),inputs=journal()
  const {raw}=saveCaptain(c,s,inputs,null,storage)
  for(const text of ['','{','null','{}',raw.slice(0,-1),raw.replace('Ellis','Ellie'),raw.replace('free','ferry'),
    raw.replace('ocean207','ocean204'),raw.replace('ferry-request','missing')]){
    storage.setItem(captainKey,text)
    assert.deepEqual(loadCaptain(storage),{raw:text,error:true})
    assert.equal(storage.getItem(captainKey),text)
  }
  const blocked=()=>{throw Error('Unavailable')}
  assert.deepEqual(loadCaptain({getItem:blocked}),{raw:null,error:true})
  storage.setItem(captainKey,raw)
  helm(s,inputs,'speed',4)
  for(const adapter of [{getItem:blocked},{...storage,setItem:blocked},{...storage,setItem:()=>{}}]){
    assert.deepEqual(saveCaptain(c,s,inputs,raw,adapter),{ok:false,reason:'storage'})
    assert.equal(storage.getItem(captainKey),raw)
  }
})

for(const seed of [7,8,10])test('the ferry patrol can save and resume across the standalone two-hour limit · '+seed,()=>{
  const storage=memory(),c=newCaptain('Lee','ferry',seed),s=startCareerPatrol('ferry',false,seed),inputs=journal()
  helm(s,inputs,'speed',0)
  advance(s,7199)
  const first=saveCaptain(c,s,inputs,null,storage)
  assert.ok(first.ok,first.reason)
  const loaded=loadCaptain(storage)
  assert.equal(loaded.career.calendar,'1984-06-18T07:59:59Z')
  assert.deepEqual(loaded.replay.state,s)
  advance(s,7201)
  advance(loaded.replay.state,7201)
  assert.deepEqual(loaded.replay.state,s)
  const second=saveCaptain(loaded.career,loaded.replay.state,loaded.replay.inputs,first.raw,storage)
  assert.ok(second.ok,second.reason)
  const after=loadCaptain(storage)
  assert.equal(after.career.calendar,'1984-06-18T08:00:01Z')
  assert.deepEqual(after.career.events,c.events)
  assert.deepEqual(after.replay.state,s)
  assert.deepEqual(after.replay.inputs,inputs)
  assert.equal(after.replay.review.at(-1).time,7201)
  const {ferry,stormAt}=after.replay.state.battle.career
  assert.equal(ferry.responder,seed===8?'none':'Lark')
  assert.equal(ferry.at,900)
  assert.equal(stormAt,1200)
  assert.equal(after.replay.state.log.filter(text=>text.includes(seed===8?'No relief vessel available':'Lark took')).length,1)
  assert.equal(after.replay.state.log.filter(text=>text.includes('Storm closes North Haven')).length,1)
  // The envelope supplies the extended clock. A plain standalone journal cannot.
  assert.equal(decodeBattle(JSON.parse(second.raw).journal),null)
})

function returnToPort(s){
  order(s,'guide')
  while(!s.result&&s.time<3600){step(s);respond(s)}
  assert.equal(s.result,'win')
}
function firstReturn(storage,mission,heading,reliefAvailable=true){
  const c=newCaptain('Reid',mission),s=startCareerPatrol(mission)
  const start=saveCaptain(c,s,journal(),null,storage)
  assert.ok(start.ok,start.reason)
  assert.equal(nextCaptain(c,'explore'),null)
  assert.equal(settleCaptain(c,s,start.raw,storage).ok,false)
  // An unavailable responder is a simulation control, not a player order.
  s.battle.career.reliefAvailable=reliefAvailable
  order(s,'heading',heading)
  advance(s,1200)
  returnToPort(s)
  const result=settleCaptain(c,s,start.raw,storage)
  assert.ok(result.ok,result.reason)
  assert.deepEqual(settleCaptain(c,s,start.raw,storage),{ok:false,reason:'changed'})
  assert.equal(settleCaptain(result.career,s,result.raw,storage).ok,false)
  assert.equal(saveCaptain(result.career,startCareerPatrol(mission),journal(),result.raw,storage).ok,false)
  const loaded=loadCaptain(storage)
  assert.deepEqual(loaded,{career:result.career,raw:result.raw,inPort:true})
  assert.deepEqual(loaded.career.portReport,{mission,exit:s.goal.name.split(' ')[0],responder:s.battle.career.ferry.responder,
    at:s.battle.career.ferry.at,time:s.time,reliefAvailable})
  assert.equal(loaded.career.calendar,new Date(Date.parse(c.departure)+s.time*1000).toISOString().replace('.000Z','Z'))
  return loaded
}

for(const [first,heading,responder,mission,nextHeading,at] of [
  ['free',22,'Sable','onward',22,447],
  ['ferry',36,'Lark','replacement',338,470],
  ['ferry',22,'Sable','explore',36,null],
  ['free',36,'Lark','explore',36,null]
])test(first+' · '+responder+' leads to '+mission+' and one second return',()=>{
  const storage=memory(),port=firstReturn(storage,first,heading)
  assert.equal(port.career.portReport.responder,responder)
  assert.equal(nextCaptain(port.career,responder==='Sable'?'replacement':'onward'),null)
  assert.equal(nextCaptain(port.career,'ferry'),null)
  const c=nextCaptain(port.career,mission)
  assert.equal(c.name,'Reid')
  assert.equal(c.departure,'1984-06-19T06:00:00Z')
  assert.equal(c.calendar,c.departure)
  assert.deepEqual(c.portReport,port.career.portReport)
  const volunteer=mission==='explore'&&responder==='Lark'
  assert.deepEqual(c.events,[...port.career.events,responder==='Sable'?'lark-sailing':'west-pier-replacement',
    'north-haven-closed',...(volunteer?['west-pier-volunteer']:[])])
  const s=startCareerPatrol(mission,c.events.includes('lark-sailing'),c.seed,false,false,volunteer),inputs=journal()
  if(mission==='explore')assert.equal(s.battle.career.larkSailing,responder==='Sable')
  const launched=saveCaptain(c,s,inputs,port.raw,storage)
  assert.ok(launched.ok,launched.reason)
  assert.deepEqual(saveCaptain(c,s,inputs,port.raw,storage),{ok:false,reason:'changed'})
  helm(s,inputs,'heading',nextHeading)
  advance(s,1200)
  const saved=saveCaptain(c,s,inputs,launched.raw,storage)
  assert.ok(saved.ok,saved.reason)
  const loaded=loadCaptain(storage)
  assert.deepEqual(loaded.replay.state,s)
  assert.deepEqual(loaded.career,{...c,calendar:'1984-06-19T06:20:00Z'})
  const live=loaded.replay.state
  returnToPort(live)
  assert.deepEqual(settleCaptain(c,live,launched.raw,storage),{ok:false,reason:'changed'})
  const returned=settleCaptain(loaded.career,live,saved.raw,storage)
  assert.ok(returned.ok,returned.reason)
  const final=loadCaptain(storage)
  assert.deepEqual(final,{career:returned.career,raw:returned.raw,inPort:true})
  assert.deepEqual(final.career.portReport,c.portReport)
  assert.deepEqual(final.career.secondReport,{time:live.time,exit:live.goal.name.split(' ')[0],collectedAt:at})
  assert.equal(nextCaptain(final.career,'explore'),null)
  assert.deepEqual(settleCaptain(c,live,saved.raw,storage),{ok:false,reason:'changed'})
  assert.equal(storage.getItem(captainKey),returned.raw)
  storage.setItem(captainKey,returned.raw.replace('"collectedAt":','"lost":'))
  assert.equal(loadCaptain(storage).error,true)
})

test('no relief vessel makes a replacement available without a passenger transfer',()=>{
  const port=firstReturn(memory(),'ferry',36,false)
  assert.equal(port.career.portReport.responder,'none')
  assert.equal(nextCaptain(port.career,'onward'),null)
  assert.ok(nextCaptain(port.career,'replacement'))
  assert.ok(nextCaptain(port.career,'explore'))
})

test('A bad return exit cannot authorize another departure or overwrite the port record',()=>{
  const storage=memory()
  const {raw,career}=firstReturn(storage,'ferry',22)
  for(const exit of [null,0,'','east','West Pier','East exit',{}]){
    assert.equal(nextCaptain({...career,portReport:{...career.portReport,exit}},'onward'),null)
    assert.equal(storage.getItem(captainKey),raw)
  }
})
