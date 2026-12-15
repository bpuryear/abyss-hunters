// Run from the project root with node tools/verify159.mjs.
// Exercise public crew projections without world incidents. The 60-second
// live run keeps ordinary helm motion, drift, hull fatigue and flood updates.
import assert from 'node:assert/strict'
import {startEncounter} from '../planner.js'
import {step,order} from '../sim.js'
import {assignWatch,respond} from '../combat-watch.js'
import {setWater} from '../integrity.js'
import {waterPreview} from '../damage-sheet.js'
import {patchOffer} from '../patch.js'

function fixture({loc,action,job,water,support}){
  const s=startEncounter(1,false,0,true,'ocean159','manual'),b=s.battle
  const heading=loc==='bow'?270:90
  const shelf={x:0,y:0,radius:400,limit:50}
  Object.assign(s,{x:425,y:0,hazards:loc==='deep'?[]:[shelf],
    heading,targetHeading:heading,speed:0,targetSpeed:0,depth:50,targetDepth:55})
  if(loc==='deep')Object.assign(s,{x:0,depth:196,targetDepth:214,speed:10,targetSpeed:15,targetHeading:170})
  if(loc==='flat')Object.assign(s,{x:0,speed:8,targetSpeed:12,targetHeading:150})
  b.enemyAt=Infinity
  b.pressure.load=1
  b.strain.wear=[9.8,9.8,9.8]
  b.lastOwn=0
  // A requested repair always has an open mark in its selected bay.
  Object.assign(b.own,{drive:Number(action===0),helm:1,trim:Number(action===2),latest:'helm'})
  setWater(b.own,water)
  if(support>=0)order(s,'support',support)
  assert.ok(assignWatch(s,job))
  return s
}

function verify(options){
  const {action}=options,s=fixture(options),b=s.battle
  if(action==='patch')assert.equal(patchOffer(s)?.unsafe,false)
  const before=structuredClone(s),preview=waterPreview(s,action)
  assert.deepEqual(s,before)
  if(typeof action==='number'){
    order(s,'priority',action)
    order(s,'repair')
    respond(s)
  }else if(action){
    assert.ok(order(s,action))
    if(action==='patch')respond(s)
  }
  for(let t=0;t<60&&!s.result;t++){
    step(s)
    if(!s.result)respond(s)
  }
  if(s.result){
    assert.equal(preview.lost,s.time)
    return true
  }
  assert.deepEqual(preview.own,b.own)
  assert.equal(preview.hull,s.hull)
  assert.equal(preview.kits,s.repairs)
  assert.deepEqual(preview.support,b.support)
  return false
}

let tests=0,lost=0
for(const loc of ['bow','aft','flat','deep'])
  for(const action of [undefined,'pump','patch',-1,0,1,2])
    for(const job of ['hold','patch','pump'])
      for(const water of [0,110,400,560])
        for(const support of [-1,0,1,2]){
          const options={loc,action,job,water,support}
          try{
            if(verify(options))lost++
            tests++
          }catch(error){
            console.error('Water preview mismatch',options)
            throw error
          }
        }
assert.equal(tests,1344)
console.log({tests,lost,survived:tests-lost})
