import test from 'node:test'
import assert from 'node:assert/strict'
import {interiorFrame} from './interior-frame.js'
import {damageSheet} from './damage-sheet.js'
import {startEncounter} from './planner.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'

test('end-room outer edge fits at desktop sizes through both orbit limits',()=>{
  for(const [w,h] of [[1058,252],[960,210],[1058,315],[1058,188]]){
    for(const focus of [0,2])for(const yaw of [-.49,-.25,0,.25,.49])for(const pitch of [-.16,.12,.38]){
      const {half,x,y}=interiorFrame(w,h,focus,yaw,pitch)
      const side=focus-1,c=Math.cos(yaw),s=Math.sin(yaw)
      const outer=Math.max(...[-2.5,.93].map(z=>side*((15*side-x)*c-z*s)))
      const gap=(half-outer)*w/(2*half)
      // A wide viewport can fit the entire set. Keep the camera at
      // midships then, with the unavoidable margin at both ends.
      const fullEdge=Math.max(...[-2.5,.93].map(z=>15*c-side*z*s))
      const expected=Math.max(.3,half-fullEdge)*w/(2*half)
      assert.ok(Math.abs(gap-expected)<.01,JSON.stringify({gap,expected,w,h,focus,yaw}))
      assert.ok(Math.abs((side*10-x)*c+.785*s)<half)
      assert.ok(Number.isFinite(y))
    }
  }
  assert.deepEqual(interiorFrame(1058,252,-1,0,.12),{half:16.1,x:0,y:0})
})

test('the main level gates access while local overflow starts above the threshold',()=>{
  const s=startEncounter(0,false,0,true,'ocean')
  const m=s.battle.own
  s.battle.lastOwn=0
  m.drive=1
  for(const [water,text,status] of [[99,'Dry','Open'],[100,'Dry','Closed'],[101,'1% overflow','Closed'],[155,'55% overflow','Closed'],[200,'100% overflow','Closed']]){
    m.rooms=[water,0,0]
    m.water=water
    const html=damageSheet(s,false,'support')
    assert.ok(html.includes('Workshop<em> · '+text+'</em></strong><span>Drive leaking · '+Math.floor(water/2)+'% water · '+status))
  }
})

test('priority choices preview alternatives without spending crew time or changing pumps',()=>{
  const s=startEncounter(1987,false,0,true,'ocean')
  for(let i=0;i<825;i++){
    if(i===795){order(s,'patch');respond(s)}
    step(s);respond(s)
  }
  order(s,'pump')
  const before=structuredClone(s)
  for(const deck of ['main','support']){
    const html=damageSheet(s,false,deck)
    for(const label of ['Drive → Workshop in 28s','Helm → Quarters in 51s','Trim → Stores in 28s','Workshop +105s · Quarters +107s · Stores +106s'])assert.ok(html.includes(label),label)
  }
  assert.deepEqual(s,before)
})
