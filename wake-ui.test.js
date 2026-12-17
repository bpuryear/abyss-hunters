import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {updateWake,wakePanel} from './wake-ui.js'

function scene(){
  const wake={automatic:true,run:{card:1,start:0,span:6},card:0,stock:[3,1,1]}
  const s={time:0,goal:{name:'East exit'},contacts:[{id:'A',name:'Petrel',loss:1}],
    battle:{wake,committed:'A',pending:18,ammo:5}}
  const fields={}
  const get=id=>fields[id]??={
    style:{setProperty(){}},firstElementChild:{},lastElementChild:{},
    classList:{toggle(){},remove(){}}
  }
  function draw(time,paused=false,following=false){
    s.time=time
    const before=structuredClone(s)
    updateWake(s,get,get,paused,following)
    assert.deepEqual(s,before)
    return fields
  }
  function finish(){
    Object.assign(s.battle,{committed:null,pending:0,lastEvent:'A'})
    Object.assign(wake,{run:null,lastAt:18,last:'Echo'})
  }
  return {s,wake,draw,finish}
}

test('pending strip permits only the optional camera control and no score elements',()=>{
  const html=readFileSync(new URL('./index.html',import.meta.url),'utf8')
  const panel=html.match(/<section id="wakeRun"[^>]*>([\s\S]*?)<\/section>/)[1]
  assert.match(panel,/id="wakeTitle" role="status"/)
  const camera='<button data-act="trackWeapon" hidden>Track weapon [W]</button>'
  assert.ok(panel.includes(camera))
  assert.doesNotMatch(panel.replace(camera,''),/button|input|beat|pulse|practice|notes|track|meter|progress/i)
})

test('pause, old timing windows and camera changes leave a single pending status',()=>{
  for(const automatic of [true,false]){
    const {s,wake,draw}=scene()
    if(!automatic){
      delete wake.automatic
      Object.assign(wake.run,{notes:[true,null,false],windows:[1,2,3]})
    }
    for(let t=0;t<18;t++){
      const ui=draw(t,t%2===0)
      assert.equal(ui.wakeTitle.textContent,'Echo · Pending')
      assert.equal(ui.wakeRun.hidden,false)
      assert.equal(ui.wakePlan.textContent,'East exit')
      assert.equal(ui.wakeView.textContent,t<16?'Camera · W':'')
      assert.equal(ui.wakeResult.hidden,true)
      assert.equal(ui.loadout.hidden,true)
    }
    s.goal.name='West exit'
    const ui=draw(17,false,true)
    assert.equal(ui.wakePlan.textContent,'West exit')
    assert.equal(ui.wakeView.textContent,'Home · Sable')
    assert.equal(ui.watch.lastElementChild.textContent,'Torpedo camera')
  }
})

test('unreported contacts stay out of camera hints and banners',()=>{
  const {s,draw,finish}=scene()
  s.battle.survey164=true
  assert.equal(draw(3).wakeView.textContent,'')
  assert.doesNotMatch(draw(4,false,true).watch.firstElementChild.textContent,/Petrel/)
  finish()
  assert.equal(draw(18).wakeResult.textContent,'00:18 · Report logged')
})

test('dated outcomes stay visible for five game seconds and omit old scores',()=>{
  for(const [secured,missed,outcome] of [[18,false,'Objective complete'],[10,false,'Damaged'],[10,true,'No impact']]){
    const {s,wake,draw,finish}=scene()
    finish()
    s.battle.secured=secured
    wake.missed=missed
    wake.last='Echo · 2/3 · Track held'
    delete wake.automatic
    for(const time of [18,22]){
      const ui=draw(time)
      assert.equal(ui.wakeRun.hidden,true)
      assert.equal(ui.wakeResult.hidden,false)
      assert.equal(ui.wakeResult.textContent,'00:18 · Petrel · '+outcome)
    }
    assert.equal(draw(23).wakeResult.hidden,true)
  }
})

test('new outcome has a timestamp and stays off the chart',()=>{
  const {draw,finish}=scene()
  finish()
  const ui=draw(18)
  assert.equal(ui.wakeResult.textContent,'00:18 · Petrel · Damaged')
  ui.sea.hidden=true
  assert.equal(draw(19).wakeResult.hidden,true)
})

test('available options have no rehearsal invitation or score claims',()=>{
  const {wake}=scene()
  const panel=wakePanel(wake)
  assert.match(panel,/<button data-card="0"[^>]*aria-pressed="true"/)
  assert.equal(panel.match(/<button/g).length,3)
  assert.doesNotMatch(panel,/beat|pulse|practice|bonus|sweep|drain/i)
})

test('empty inventory disables the panel and all options',()=>{
  const {s,wake,draw,finish}=scene()
  finish()
  wake.stock=[0,0,0]
  s.battle.ammo=0
  const {loadout}=draw(19)
  assert.equal(loadout.disabled,true)
  assert.match(loadout.innerHTML,/Empty/)
  const panel=wakePanel(wake)
  assert.equal(panel.match(/aria-pressed="false" disabled/g).length,3)
  assert.doesNotMatch(panel,/practice/i)
})
