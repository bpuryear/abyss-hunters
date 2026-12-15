import test from 'node:test'
import assert from 'node:assert/strict'
import {createInterior,updateOccupants} from './interior-model.js'
import {startEncounter} from './planner.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {supportState} from './support.js'

for(const support of [false,true])test((support?'Support':'Main')+' · local figure visibility, reversibility and draw cost',()=>{
  const deck=createInterior(support)
  const rooms=deck.userData.rooms
  const limits=support?[100,100,100]:[50,50,50]
  const geometries=rooms.map(room=>room.children[0].geometry)
  for(const room of rooms)assert.equal(room.children.filter(c=>c.isMesh).length,2)
  for(let i=0;i<3;i++){
    const geo=geometries[i],count=geo.index.count,hasFigure=support||i!==2
    assert.equal(geo.userData.emptyCount!=null,hasFigure)
    for(const w of [0,limits[i]-1,limits[i],200,limits[i]-1,0]){
      const water=[0,0,0]
      water[i]=w
      updateOccupants(deck,{rooms:water,water:w},support)
      if(hasFigure){
        assert.equal(geo.drawRange.count%3,0)
        assert.equal(geo.drawRange.count<count,w>=limits[i])
        assert.ok(geo.drawRange.count>0)
      }
      for(const other of geometries)if(other!==geo)assert.ok(other.drawRange.count>=other.index.count)
    }
  }
  updateOccupants(deck,{water:600},support)
  assert.ok(geometries[0].drawRange.count<geometries[0].index.count)
})

test('Workshop occupant leaves on suspension and returns on first resumed tick',()=>{
  const deck=createInterior(true),geo=deck.userData.rooms[0].children[0].geometry
  const s=startEncounter(0,false,0,true,'ocean')
  for(let i=0;i<362;i++){
    if(i===352)assert.ok(order(s,'support',0))
    if(i===359)assert.ok(order(s,'pump'))
    step(s);respond(s)
    if(s.time<354)continue
    updateOccupants(deck,s.battle.own,true)
    const held=s.time>=355&&s.time<=361
    assert.equal(supportState(s,0).blocked,held)
    assert.equal(geo.drawRange.count<geo.index.count,held)
    assert.equal(s.battle.support.progress[0],s.time===362?3:2)
  }
})
