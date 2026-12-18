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
    classList:{toggle(name,on){this[name]=on},remove(){}}
  }
  function draw(time,paused=false,following=false,returnZoom=null,openingTrack=false){
    s.time=time
    const before=structuredClone(s)
    updateWake(s,get,get,paused,following,returnZoom,openingTrack)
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

test('the outgoing torpedo keeps its identity through a concurrent warning and reload',()=>{
  const {s,draw}=scene()
  const b=s.battle
  b.seen164={A:true}
  b.weapon={type:'torpedo',start:147,end:183,targetId:'A',targetName:'Petrel',from:{x:1,y:2,depth:3}}
  Object.assign(s.contacts[0],{x:10,y:20,depth:30})
  const loading=draw(148,true,false,null,true)
  assert.equal(loading.trackWeapon.textContent,'Return to Sable [Home]')
  assert.equal(loading.watch,undefined)
  assert.equal(draw(148,true,true,6).trackWeapon.textContent,'Return to lens · 6× [Home]')
  assert.equal(draw(148,true,true).trackWeapon.textContent,'Return to Sable [Home]')
  assert.equal(draw(148,true,false).trackWeapon.textContent,'Track weapon [W]')
  b.incoming={phase:'possible'}
  assert.equal(draw(148).wakeTitle.textContent,'Your torpedo · Petrel')
  b.incoming={phase:'confirmed',confirmed:130}
  assert.equal(draw(149,false,true).watch.lastElementChild.textContent,'Your torpedo')
  b.incoming={...b.incoming,phase:'miss',at:154}
  assert.equal(draw(182,true).wakeTitle.textContent,'Your torpedo · Petrel')
  b.seen164.A=false
  const expired=draw(182)
  assert.equal(expired.wakeTitle.textContent,'Your torpedo running · Track expired')
  assert.equal(expired.trackWeapon.hidden,true)
  b.seen164.A=true
  b.weapon.start=155
  assert.equal(draw(182).wakeTitle.textContent,'Your torpedo · Petrel')
  b.weapon.start=147
  b.weapon.type='vls'
  assert.equal(draw(150,false,true).watch.lastElementChild.textContent,'VLS camera')
  assert.equal(draw(150).wakeTitle.textContent,'Your VLS · Petrel')
  b.weapon.hit=true
  assert.equal(draw(183).wakeTitle.textContent,'VLS · Petrel')
})

test('impact focus hint belongs only to the available View impact action',()=>{
  const {s,draw}=scene()
  s.battle.seen164={A:true}
  s.battle.weapon={type:'torpedo',start:1,end:18,targetId:'A',from:{x:0,y:0,depth:4}}
  Object.assign(s.contacts[0],{x:10,y:20,depth:30})
  const marked=(...args)=>{
    const ui=draw(...args)
    assert.equal(ui.wakeRun.classList.impactReview,args[0]>=18&&args[0]<24&&s.battle.seen164.A)
    return ui.trackWeapon.classList.viewImpact
  }
  assert.equal(marked(17),false)
  s.battle.weapon.hit=true
  assert.equal(marked(18),true)
  assert.equal(marked(18,true,false,null,true),false)
  assert.equal(marked(18,true,true),false)
  assert.equal(marked(23,true),true)
  s.battle.seen164.A=false
  assert.equal(marked(23),false)
  s.battle.seen164.A=true
  assert.equal(marked(24),false)
})

for(const [type,end] of [['torpedo',215],['vls',203]]){
  test(type+' separates a short public track from the pending weapon report',()=>{
    const {s,draw}=scene(),b=s.battle
    Object.assign(s.contacts[0],{x:10,y:20,depth:30})
    b.seen164={A:true}
    b.reportUntil={A:192}
    b.weapon={type,start:179,end,targetId:'A',targetName:'Petrel',from:{x:1,y:2,depth:3}}
    const ui=draw(179,true)
    assert.equal(ui.wakePlan.textContent,'00:'+(end-179)+' to report')
    assert.equal(ui.wakeView.textContent,'Track expires in 00:13')
    assert.equal(draw(191,false,true).wakeView.textContent,'Track expires in 00:01')
    assert.equal(ui.watch.lastElementChild.textContent,'Camera ends when track expires')
    for(const [id,until,covered] of [['B',191,false],['A',192,false],['A',191,true]]){
      b.observation={id,station:'Track',until}
      assert.equal(draw(179).wakeView.textContent,covered?'':'Track expires in 00:13')
      assert.equal(draw(179,false,true).watch.lastElementChild.textContent,covered?(type==='vls'?'VLS camera':'Torpedo camera'):'Camera ends when track expires')
    }
    b.observation=null
    b.reportUntil.A=end+1
    assert.equal(draw(179).wakeView.textContent,'')
    b.reportUntil.A=end
    assert.equal(draw(179).wakeView.textContent,'Track expires in 00:'+(end-179))
    b.seen164.A=false
    assert.equal(draw(192).wakeView.textContent,'')
    assert.equal(ui.trackWeapon.hidden,true)
    const running=type==='vls'?'Your VLS in flight':'Your torpedo running'
    assert.equal(ui.wakeTitle.textContent,running+' · Track expired')
    b.weapon.hit=true
    assert.equal(draw(end).wakePlan.textContent,'Report logged')
    assert.doesNotMatch(ui.wakeTitle.textContent,/running|in flight|Petrel/)
    b.seen164.A=true
    assert.equal(draw(end).wakeView.textContent,'')
    assert.equal(ui.trackWeapon.hidden,false)
  })
}

test('a dated receipt cannot restore the camera or expose a missing track',()=>{
  const {s,draw}=scene(),b=s.battle
  b.career={war:true,engagements:[{id:'C04',sunkAt:36}]}
  b.weapon={type:'torpedo',start:0,end:36,targetId:'C04',targetName:'Private',hit:true}
  b.seen164={}
  const ui=draw(36,true)
  assert.equal(ui.wakeTitle.textContent,'Torpedo report · No live track')
  assert.equal(ui.wakePlan.textContent,'Petrel · Confirmed sunk · 00:36')
  assert.equal(ui.trackWeapon.hidden,true)
  assert.equal(draw(41).wakePlan.textContent,'Petrel · Confirmed sunk · 00:36')
})
