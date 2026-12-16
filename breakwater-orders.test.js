import {regionBrief} from './weather-board.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {newTheatre,nextDay,roster,patrolWindow} from './breakwater.js'
import {theatreSheet,operationBrief} from './theatre-ui.js'
import {clock} from './operations.js'

test('Breakwater previews only the selected assignment with the actual patrol limit',()=>{
  const c=newTheatre()
  const before=structuredClone(c)
  assert.equal(theatreSheet(c).match(/data-job=/g).length,1)
  for(let i=0;i<3;i++){
    const brief=operationBrief(c,i)
    assert.ok(brief.includes(roster[i].title)&&brief.includes(roster[i].effect))
    assert.ok(brief.includes(clock(patrolWindow(c,i))))
    assert.ok(brief.includes('data-job="'+i+'"'))
  }
  assert.deepEqual(c,before)
  const clear={...c,turn:2,journal:[{job:2,won:true,time:240}],fleet:[0,0,2,0]}
  assert.match(operationBrief(clear,0),/06:30/)
  assert.match(operationBrief(clear,1),/05:40/)
})
test('Breakwater refit warns at the last spare day and stops offering departures after defeat',()=>{
  let c=newTheatre()
  for(let spare=2;spare>=0;spare--){
    const board=theatreSheet(c)
    assert.ok(board.includes(spare+' spare day'))
    assert.ok(board.includes(spare?'Refit · 1 day':'Refit · Defeat'))
    c=nextDay(c,null)
  }
  const end=theatreSheet(c)
  assert.ok(end.includes(c.reason)&&end.includes('Operation lost'))
  assert.doesNotMatch(end,/data-job=|data-act="refitTheatre"/)
  assert.match(end,/data-act="resetTheatre"/)
})
test('Breakwater reports Kelda service, including when it can no longer repair survivors',()=>{
  const c=newTheatre()
  c.fleet=[1,0,0,1]
  assert.match(theatreSheet(c),/Kelda also repairs/)
  assert.deepEqual(nextDay(c,null).fleet,[0,0,0,0])
  c.turn=2
  c.journal=[{job:1,won:true,time:210}]
  c.fleet[1]=2
  assert.match(theatreSheet(c),/Only Sable benefits/)
  assert.deepEqual(nextDay(c,null).fleet,c.fleet)
})
test('historical boards retain their own forecast, quick starts and passage actions',()=>{
  for(let i=0;i<4;i++){
    const c=newTheatre(1987,i)
    const sheet=theatreSheet(c)
    assert.match(sheet,/Five-day forecast/)
    assert.equal(sheet.match(/<td /g).length,15)
    assert.equal(sheet.match(/data-pick=/g).length,3)
    assert.equal(sheet.match(/data-job=/g).length,1)
    assert.doesNotMatch(sheet,/data-voyage=/)
    for(let j=0;j<3;j++){
      const brief=regionBrief(c,j,true)
      assert.ok(brief.includes('data-voyage="'+j+'"'))
      assert.doesNotMatch(brief,/data-job=/)
    }
    c.fleet[0]=2
    assert.match(theatreSheet(c),/data-job="1"/)
    c.result='loss'
    assert.doesNotMatch(theatreSheet(c),/data-(job|voyage)=/)
  }
})
