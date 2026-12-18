import test from 'node:test'
import assert from 'node:assert/strict'
import {startCareerPatrol} from './captain-patrol.js'
import {step,order} from './sim.js'
import {respond} from './combat-watch.js'
import {updateLaunch} from './launch-panel.js'

function panel(s){
  const fields={}
  function get(id){
    return fields[id]??={lastElementChild:{},classList:{toggle(key,value){this[key]=value}},
      setAttribute(){},removeAttribute(){}}
  }
  const before=structuredClone(s)
  updateLaunch(s,get,get,true,false)
  assert.deepEqual(s,before)
  return fields
}

for(const kind of ['single','heavy','vls'])test(kind+' distinguishes inspection, launch authority, suspension and expiry',()=>{
  const s=startCareerPatrol('raider'),b=s.battle
  const until=t=>{while(s.time<t){step(s);respond(s)}}
  assert.ok(order(s,'survey','Sonar'))
  until(12)
  b.selected='C05'
  assert.ok(order(s,'prepare',kind))
  b.selected='P8'
  until(b.prepared.readyAt)
  const loaded=panel(s)
  assert.equal(loaded.ownWeapons.lastElementChild.textContent,'Loaded · Kelda')
  assert.ok(loaded.fire.hidden&&loaded.fire.disabled&&!loaded.preparedContact.hidden)
  assert.match(loaded.tubeNote.textContent,/Reselect to enable launch/)
  assert.equal(order(s,'fire'),false)
  b.selected='C05'
  const ready=panel(s)
  assert.equal(ready.ownWeapons.lastElementChild.textContent,'Ready · Kelda')
  assert.ok(!ready.fire.hidden&&!ready.fire.disabled&&ready.preparedContact.hidden)
  // Isolate the crew hold without triggering a second encounter.
  const held=structuredClone(s)
  held.battle.incoming={phase:'confirmed',evaded:s.time,resume:s.time+11}
  for(const id of ['C05','P8']){
    held.battle.selected=id
    const ui=panel(held)
    assert.match(ui.tubeNote.textContent,/Sable evading .*loaded · Manual launch/)
    assert.ok(ui.tubeMeter.hidden)
    assert.equal(ui.ownWeapons.lastElementChild.textContent,'Hold · 11s')
    assert.ok(ui.fire.disabled&&!ui.ownWeapons.classList.loaded&&!ui.ownWeapons.classList.ready)
  }
  held.battle.incoming.phase='miss'
  held.battle.reportUntil.C05=s.time+11
  const note=panel(held).tubeNote.textContent
  assert.match(note,/Torpedo missed Sable .*Kelda report expires in 11s/)
  assert.doesNotMatch(note,/evading|P8/i)
  held.battle.reportUntil.C05++
  assert.doesNotMatch(panel(held).tubeNote.textContent,/expires/)
  held.battle.prepared.readyAt=s.time+1
  assert.match(panel(held).tubeNote.textContent,/preparing/)
  delete held.battle.prepared
  assert.match(panel(held).tubeNote.textContent,/No weapon prepared/)
  b.selected='P8'
  until(b.reportUntil.C05)
  const expired=panel(s)
  assert.ok(expired.preparedContact.hidden&&expired.fire.hidden)
  assert.ok(!expired.ownWeapons.classList.loaded&&!expired.ownWeapons.classList.ready)
  assert.equal(b.ammo,6)
  assert.ok(!b.vlsSpent)
})
