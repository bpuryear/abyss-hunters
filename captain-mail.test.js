import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {nextCaptain,saveCaptain,loadCaptain,settleCaptain,endCaptain} from './captain-save.js'
import {startCareerPatrol} from './captain-patrol.js'
import {campaignHint,prepareDeparture} from './captain-flow.js'
import {canTakeMail,mailSite} from './captain-calendar.js'
import {serviceLedger} from './captain-review.js'
import {record,decodeBattle} from './single-check.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'

test('Only a free captain alongside a sailing Lark can accept mail through 06:15 inclusive',()=>{
  for(const [mission,sailing,time,offset,allowed] of [
    ['explore',true,900,400,true],['explore',true,900,401,false],['explore',true,901,0,false],
    ['explore',false,500,0,false],['onward',true,500,0,false],['free',true,500,0,false]
  ]){
    const s=startCareerPatrol(mission,sailing)
    const p=mailSite(time)
    Object.assign(s,{time,x:p.x+offset,y:p.y})
    const before=structuredClone(s)
    assert.equal(order(s,'takeMail',1),false)
    assert.equal(order(s,'takeMail'),allowed)
    if(!allowed)assert.deepEqual(s,before)
    else assert.equal(order(s,'takeMail'),false)
  }
})

const m=JSON.parse(readFileSync(new URL('./docs/evidence/second-patrol/m.json',import.meta.url)))
function advance(s,time){
  while(!s.result&&s.time<time){step(s);respond(s)}
}
for(const choice of ['pass','deliver','keep'])test('Mackenzie · replay voluntary mail · '+choice,()=>{
  let raw=m.slots[m.startSlot]
  const store={getItem:()=>raw,setItem:(_,v)=>{raw=v}}
  const career=nextCaptain(loadCaptain(store).career,'explore',true)
  const {state:s,inputs}=prepareDeparture(career)
  while(!canTakeMail(s)&&s.time<900&&!s.result)advance(s,s.time+1)
  assert.ok(canTakeMail(s))
  const at=s.time
  assert.ok(saveCaptain(career,s,inputs,raw,store).ok)
  const original=loadCaptain(store).replay.state
  if(choice!=='pass'){
    assert.ok(order(s,'takeMail'))
    record(inputs,s,'takeMail')
    assert.deepEqual(s.goal,original.goal)
    for(const key of ['time','targetSpeed','targetDepth','targetHeading'])assert.equal(s[key],original[key])
    assert.ok(saveCaptain(career,s,inputs,raw,store).ok)
    assert.match(campaignHint(loadCaptain(store)),/Island mail aboard/)
    assert.ok(!decodeBattle(JSON.parse(raw).journal,'explore',false,false,true))
  }
  const restored=loadCaptain(store).replay.state
  assert.deepEqual(restored,s)
  advance(restored,901)
  assert.equal(restored.battle.career.pickup?.at,choice==='pass'?undefined:at)
  if(choice==='keep'){
    order(restored,'speed',0)
    advance(restored,2700)
    assert.ok(endCaptain(career,restored,raw,store).ok)
  }else{
    order(restored,'guide')
    advance(restored,2700)
    const arrival=settleCaptain(career,restored,raw,store)
    assert.ok(arrival.ok)
    assert.ok(endCaptain(arrival.career,null,raw,store).ok)
  }
  const final=loadCaptain(store).career
  assert.equal(final.ending.collectedAt,choice==='pass'?null:at)
  assert.equal(serviceLedger(final).assisted,choice==='deliver'?2:1)
})
