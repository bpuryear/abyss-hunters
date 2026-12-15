import test from 'node:test'
import assert from 'node:assert/strict'
import {watchView} from './watch-view.js'
import {currentUnit,subjectName,renderUnits} from './theatre-ui.js'
import {startEncounter} from './planner.js'

test('survey view requires an explicit disclosure and cannot change saved selection',()=>{
  const s=startEncounter(1,false,0,true,'ocean')
  assert.equal(watchView(s),s)
  const b=s.battle
  const id=b.selected
  b.survey164=true
  b.sweep={lane:'main',done:false}
  b.seen164=Object.create({[id]:true})
  b.seen164.C06=1
  const hidden=watchView(s)
  assert.deepEqual(hidden.contacts,s.contacts.filter(v=>v.role==='Traffic'))
  assert.equal(hidden.battle.selected,null)
  assert.equal(hidden.battle.sweep,null)
  assert.equal(currentUnit(s),undefined)
  assert.equal(subjectName(s,id),'Unknown contact')
  assert.equal(subjectName(s,null),'Sable')
  assert.equal(b.selected,id)
  assert.ok(s.contacts.some(v=>v.id===id))
  b.seen164[id]=true
  b.seen164.C06=true
  const view=watchView(s)
  assert.equal(view.battle.selected,id)
  assert.equal(view.battle.sweep,b.sweep)
  assert.equal(currentUnit(view).id,id)
  assert.deepEqual(watchView(view),view)
})

test('an undisclosed roster clears stale rows, camera and detail labels',()=>{
  const s=startEncounter(1,false,0,true,'ocean')
  s.battle.survey164=true
  s.contacts=s.contacts.filter(v=>v.role!=='Traffic')
  const box={children:[{dataset:{unit:s.battle.selected}}],replaceChildren(...rows){this.children=rows}}
  const cells={}
  const el=id=>id==='unitList'?box:cells[id]??={firstElementChild:{},classList:{toggle(){}},querySelector(){return {}}}
  renderUnits(s,null,el,el)
  assert.equal(box.children.length,0)
  assert.equal(el('foeCam').disabled,true)
  assert.equal(el('foeCam').textContent,'No contact selected')
  assert.equal(el('fire').textContent,'No contacts reported')
})

test('a public crossing vessel uses the same name on camera as in the fleet list',()=>{
  const s=startEncounter(1987,false,0,true,'ocean172-2','manual')
  const ship=s.contacts.find(v=>v.role==='Traffic')
  assert.equal(subjectName(s,ship.id),'Royal Viking Star')
  assert.equal(ship.name,'Transit')
  assert.equal(subjectName(s,s.battle.assigned),'Unknown contact')
})
