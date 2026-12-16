import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {vesselFor} from './regions.js'
import {order,step} from './sim.js'
import {historical} from './historical.js'
import {deckPose} from './models/clash-pose.js'
import {decodeBattle,encodeBattle} from './single-check.js'

function drill(seed=5){
  const state=startEncounter(seed,false,0,true,'fleetClash')
  state.battle.wake.automatic=true
  return state
}
const ship=(s,id)=>s.contacts.find(c=>c.id===id)
function until(s,at){
  while(s.time<at){
    assert.ok(!s.result)
    step(s)
  }
}

test('fleet clash keeps a single Iowa with a separate, protected transit',()=>{
  for(let seed=0;seed<25;seed++){
    const s=drill(seed),civil=s.contacts.find(c=>c.role==='Traffic')
    assert.equal(s.contacts.filter(c=>vesselFor(s.battle.c,c.id).name==='Iowa').length,1)
    assert.equal(ship(s,'Iowa').role,'Rival battleship')
    assert.equal(s.battle.assigned,'C04')
    assert.notEqual(civil.id,'P6')
    s.battle.selected=civil.id
    assert.equal(order(s,'fire'),false)
    until(s,50)
    assert.equal(civil.loss,0)
    assert.equal(s.battle.secured,undefined)
  }
  const legacy=startEncounter(5,false,0,true,true)
  assert.equal(ship(legacy,'P6').role,'Traffic')
  assert.equal(legacy.depth,38)
  assert.equal(legacy.battle.clash,undefined)
})

test('warning, flash and impact occur once, including a resume between them',()=>{
  const s=drill()
  until(s,8)
  assert.equal(s.battle.clash.opponent,'Sable')
  assert.equal(s.battle.lastOwn,-100)
  until(s,11)
  assert.match(s.battle.report,/Fire at 00:12/)
  until(s,12)
  assert.equal(s.battle.clash.flash,12)
  assert.equal(s.battle.cue,'clash')
  const resumed=decodeBattle(encodeBattle(s,[[0,'fleetClash',0]])).state
  for(const state of [s,resumed]){
    until(state,15)
    assert.equal(state.battle.lastOwn,15)
    assert.equal(state.battle.clash.inFlight,false)
    until(state,43)
    assert.equal(state.battle.clash.opponent,'Tern')
    assert.equal(ship(state,'C06').loss,0)
    until(state,50)
    assert.equal(ship(state,'C06').hit,50)
    assert.equal(ship(state,'C06').loss,1)
    assert.equal(state.battle.lastOwn,15)
    assert.equal(state.battle.clash.turn,2)
  }
  assert.deepEqual(resumed,s)
})

test('a withdrawn opponent is skipped and pending events cannot transfer to traffic',()=>{
  const s=drill()
  until(s,12)
  order(s,'depth',38)
  until(s,15)
  assert.equal(s.battle.lastOwn,-100)
  assert.match(s.log[0],/missed Sable/)
  until(s,43)
  assert.equal(s.battle.clash.opponent,'Tern')
  ship(s,'C06').loss=2
  until(s,50)
  assert.equal(s.battle.clash.flash,12)
  assert.equal(ship(s,'C06').loss,2)
  assert.equal(s.contacts.at(-1).loss,0)
})

test('the player can remove the rival while Petrel remains the assignment',()=>{
  const s=drill()
  s.battle.selected='Iowa'
  for(let i=1;i<=2;i++){
    assert.ok(order(s,'fire'))
    until(s,s.battle.pending)
    assert.equal(ship(s,'Iowa').loss,i)
  }
  const last=s.battle.clash.flash
  const prior=ship(s,'C06').loss
  assert.equal(prior,1,'Tern was already damaged before Iowa left play')
  until(s,135)
  assert.equal(s.battle.clash.flash,last)
  assert.equal(s.battle.assigned,'C04')
  assert.equal(ship(s,'C06').loss,prior)
})

test('authored poses retain nine lights and exactly restore the resting mesh',()=>{
  const m=historical(vesselFor({region:2},'Iowa'),1987)
  const g=m.children[0].geometry,pose=deckPose(g),{deckLights,tops}=g.userData
  const {position,normal}=g.attributes
  const home=position.array.slice(),facing=normal.array.slice()
  const lights=structuredClone(deckLights)
  for(const side of [-1,1]){
    pose(4,side)
    assert.equal(tops.length,3)
    for(const [i,[x,y,z]] of deckLights.entries()){
      assert.ok(side*x>20)
      const [first,end]=tops[Math.floor(i/3)].ranges[0]
      let found=false
      for(let j=first;j<end;j++){
        if(Math.hypot(x-position.getX(j),y-position.getY(j),z-position.getZ(j))<.0001)found=true
      }
      assert.ok(found)
    }
    const version=position.version
    pose(4,side)
    assert.equal(position.version,version)
    pose(2,side)
    pose(10,side)
    assert.ok(Buffer.from(position.array.buffer).equals(Buffer.from(home.buffer)))
    assert.ok(Buffer.from(normal.array.buffer).equals(Buffer.from(facing.buffer)))
    assert.deepEqual(deckLights,lights)
  }
})

test('a rival loss ends the pending player action once across save and reload',()=>{
  const s=drill()
  s.battle.selected='C06'
  assert.ok(order(s,'fire'))
  until(s,40)
  assert.ok(order(s,'fire'))
  assert.equal(s.battle.pending,58)
  until(s,51)
  assert.equal(ship(s,'C06').hit,50)
  assert.equal(s.battle.pending,0)
  assert.equal(s.battle.committed,null)
  assert.equal(s.battle.wake.run,null)
  const inputs=[[0,'fleetClash',0],[0,'select','C06'],[0,'fire',null],[40,'fire',null]]
  const replay=decodeBattle(encodeBattle(s,inputs)).state
  for(const state of [s,replay]){
    until(state,60)
    assert.equal(ship(state,'C06').hit,50)
    assert.equal(ship(state,'C06').loss,2)
    assert.ok(!state.log.includes('Tern · Lost.'))
  }
  assert.deepEqual(replay,s)
})
