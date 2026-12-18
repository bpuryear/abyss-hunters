// #397 #6. First coastal reversals after tick 5971, recorded on
// e4c3532c. Pin the old state as well as the journal, whose checksum only
// covers the inputs. Both generations get exactly the same orders.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {startCareerPatrol,startWarPatrol} from '../captain-patrol.js'
import {loadCaptain,saveWar} from '../captain-save.js'
import {respond} from '../combat-watch.js'
import {order,step} from '../sim.js'
import {decodeBattle,record} from '../single-check.js'
import {watchView} from '../watch-view.js'
import {warReport} from '../war-patrol.js'

const frozen=JSON.parse(await readFile(new URL('turn-114.json',import.meta.url)))
const station=JSON.parse(await readFile(new URL('turn-115.json',import.meta.url)))
const hash=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex')
function tick(s){
  step(s)
  if(!s.result)respond(s)
}
function snapshot(s){
  const {members,petrel}=s.battle.passage
  assert.equal([...members,...petrel.members].filter(id=>id==='C06').length,1)
  assert.equal(s.contacts.filter(v=>v.id==='C06').length,1)
  assert.equal(petrel.members.includes('C06'),s.battle.c.seed===7)
  const view=watchView(s)
  assert.ok(!view.battle.passage)
  assert.equal(view.battle.selected,'C06')
  assert.ok(!view.battle.combatReports.some(e=>/joined Petrel|requested cover/.test(e.line)))
  const [lead,escort]=['C04','C06'].map(id=>view.contacts.find(v=>v.id===id))
  return {lead:lead.heading,escort:escort.heading,x:escort.x,y:escort.y,publicReports:hash(view.battle.combatReports)}
}
function compare(oldBefore,oldAfter,version){
  const [,seed,time,commands]=JSON.parse(oldAfter.log)
  const career={version:2,name:'Reid',seed}
  const historical=version!==116
  // Start at zero in both versions so neither uninterrupted run inherits
  // the checkpoint it is supposed to verify.
  const opening=version===115?
    (seed===7?'[115,7,0,[[0,"ocean207-2",0,"manual"],[0,"speed",0]],282476080]':
      '[115,8,0,[[0,"ocean207-2",0,"manual"],[0,"speed",0]],3947898283]'):
    seed===7?'[114,7,0,[[0,"ocean207-2",0,"manual"],[0,"speed",0]],1460048589]':
    '[114,8,0,[[0,"ocean207-2",0,"manual"],[0,"speed",0]],2311701686]'
  const {state:s,inputs}=historical?decodeBattle(opening,'raider'):
    {state:startCareerPatrol('raider',false,seed),inputs:[commands[0]]}
  const lead=s.contacts.find(v=>v.id==='C04')
  function advance(t){
    while(s.time<t&&!s.result){
      const heading=lead.heading
      tick(s)
      if(s.time>=5971)assert.ok(Math.abs((lead.heading-heading+540)%360-180)<1)
    }
    assert.equal(s.time,t)
  }
  for(const [t,key,value] of commands.slice(inputs.length)){
    advance(t)
    if(key==='select')s.battle.selected=value
    else assert.notEqual(order(s,key,value),false)
    record(inputs,s,key,value)
  }
  advance(time-1)
  assert.deepEqual(inputs,commands)
  function save(state,log,fixture){
    let raw=null
    const store={getItem:()=>raw,setItem:(_,value)=>raw=value}
    assert.ok(saveWar(career,[],state,log,null,store).ok)
    const slot=loadCaptain(store)
    assert.equal(JSON.parse(slot.journal[0].log)[0],version)
    if(fixture&&historical){
      assert.equal(slot.journal[0].log,fixture.log)
      assert.equal(hash(state),fixture.state)
    }
    if(!state.result)assert.deepEqual(slot.replay.state,state)
    return slot
  }
  const before=save(s,inputs,oldBefore),a=snapshot(s)
  tick(s)
  tick(before.replay.state)
  assert.deepEqual(before.replay.state,s)
  const after=save(s,inputs,oldAfter),b=snapshot(s)
  const turn=Math.abs((b.lead-a.lead+540)%360-180)
  const stepM=Math.hypot(b.x-a.x,b.y-a.y)
  if(version===114||version===115&&seed===8)assert.equal(turn,180)
  else assert.ok(Math.abs(turn-.3)<1e-8)
  assert.ok(stepM<=12*.514444+.001)
  assert.ok(Math.abs((b.escort-a.escort+540)%360-180)<=1.000001)
  let next
  for(const {state,inputs:log} of [{state:s,inputs},before.replay,after.replay]){
    assert.notEqual(order(state,'guide',null),false)
    record(log,state,'guide',null)
    while(!state.result&&state.time<time+2460)tick(state)
    assert.equal(state.result,'win')
    assert.deepEqual(state,s)
    next??=startWarPatrol({career,reports:[warReport(state)]},'wolf')
    assert.deepEqual(startWarPatrol(save(state,log),'wolf'),next)
  }
  return {seed,time,version,before:before.raw,after:after.raw,a,b,turn,stepM,returnAt:s.time,next:hash(next)}
}
const pairs=[]
for(let i=0;i<frozen.length;i+=2){
  const old=compare(frozen[i],frozen[i+1],114)
  const prior=compare(station[i],station[i+1],115)
  const current=compare(station[i],station[i+1],116)
  for(const side of ['a','b']){
    assert.equal(prior[side].publicReports,old[side].publicReports)
    assert.equal(current[side].publicReports,old[side].publicReports)
    if(old.seed===8)assert.deepEqual(prior[side],old[side])
    else assert.deepEqual(current[side],prior[side])
    for(const key of ['x','y','escort'])assert.equal(current[side][key],prior[side][key])
  }
  assert.equal(prior.next,old.next)
  assert.equal(current.next,old.next)
  pairs.push(old,prior,current)
}
const out=process.env.OUT||'results/turn'
await mkdir(out,{recursive:true})
await writeFile(process.env.PAIRS||out+'/pairs.json',JSON.stringify(pairs))
await writeFile(out+'/bench.json',JSON.stringify(pairs.map(({before,after,...row})=>row),null,2)+'\n')
