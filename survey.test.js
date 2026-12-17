import assert from 'node:assert/strict'
import test from 'node:test'
import {beginSurvey,tickSurvey,hasSurveyCard} from './survey.js'
import {watchView} from './watch-view.js'

function game(){
  return {seed:1987,time:15,battle:{survey164:true,seen164:{},selected:'C07'},
    contacts:[{id:'P7',name:'Transit',role:'Traffic'},
      ...['C04','C05','C06','C07'].map(id=>({id,name:'Card '+id}))]}
}

test('survey runs on the simulation clock and discloses exactly once without changing selection',()=>{
  const s=game()
  assert.equal(beginSurvey(s,'Sonar'),true)
  assert.deepEqual(s.battle.observation,{station:'Sonar',until:27})
  assert.equal(beginSurvey(s,'Visual'),false)
  s.time=26
  assert.equal(tickSurvey(s),false)
  assert.deepEqual(watchView(s).contacts,[s.contacts[0]])
  assert.equal(s.battle.discovery,undefined)
  const resumed=JSON.parse(JSON.stringify(s))
  for(const state of [s,resumed]){
    state.time++
    assert.equal(tickSurvey(state),true)
    assert.equal(tickSurvey(state),false)
    assert.equal(state.battle.observation,null)
    assert.equal(state.battle.selected,'C07')
    assert.equal(watchView(state).contacts.length,2)
    const [id]=Object.keys(state.battle.seen164)
    assert.equal(state.battle.discovery,'Sonar · Card '+id+' reported')
  }
  assert.deepEqual(s,resumed)
})

test('fictional station colours produce distinct first draws and any deck reaches completion',()=>{
  const first=new Set()
  for(const station of ['Sonar','Periscope','Visual']){
    const s=game()
    for(let i=1;i<=4;i++){
      assert.equal(beginSurvey(s,station),true)
      s.time+=12
      assert.equal(tickSurvey(s),true)
      assert.equal(Object.keys(s.battle.seen164).length,i)
      assert.equal(s.battle.seen164.P7,undefined)
      if(i===1)first.add(Object.keys(s.battle.seen164)[0])
    }
    assert.equal(beginSurvey(s,station),false)
    assert.deepEqual(watchView(s).contacts,s.contacts)
  }
  assert.equal(first.size,3)
})

test('draw order is independent of contact arrangement, position and role outside transit',()=>{
  const a=game(),b=game()
  b.contacts.reverse()
  for(const v of b.contacts){v.x=200;v.y=-300;v.depth=500}
  for(const s of [a,b]){
    assert.ok(beginSurvey(s,'Visual'))
    s.time+=13
    assert.ok(tickSurvey(s))
  }
  assert.deepEqual(a.battle,b.battle)
})

test('survey ignores legacy, invalid, finished and exhausted patrols',()=>{
  for(const setup of [s=>delete s.battle.survey164,s=>s.result='win',s=>s.contacts.length=1]){
    const s=game()
    setup(s)
    const original=structuredClone(s)
    assert.equal(beginSurvey(s,'Visual'),false)
    assert.equal(tickSurvey(s),false)
    assert.deepEqual(s,original)
  }
  assert.equal(beginSurvey(game(),'invalid'),false)
  assert.equal(tickSurvey(null),false)
})

test('expired reports leave selection and public traffic consistent and can be renewed',()=>{
  const s=game()
  assert.ok(beginSurvey(s,'Periscope'))
  s.time+=12
  assert.ok(tickSurvey(s))
  const id=Object.keys(s.battle.seen164)[0]
  s.battle.selected=id
  s.time+=179
  tickSurvey(s)
  assert.equal(watchView(s).battle.selected,id)
  s.time++
  tickSurvey(s)
  assert.equal(s.battle.selected,null)
  assert.deepEqual(watchView(s).contacts,[s.contacts[0]])
  assert.ok(beginSurvey(s,'Periscope'))
  s.time+=12
  assert.ok(tickSurvey(s))
  assert.ok(s.battle.seen164[id])
})

test('only an already published sinking can retire the final missing survey card',()=>{
  const s=game(),b=s.battle
  b.seen164={C04:true,C06:true,C07:true}
  b.reports166=[]
  s.contacts.find(v=>v.id==='C05').loss=2
  const event={id:'C05',sunkAt:s.time+1}
  b.career={war:true,engagements:[event]}
  assert.equal(hasSurveyCard(s),true)
  assert.ok(beginSurvey(s,'Sonar'))
  s.time+=12
  assert.equal(tickSurvey(s),false)
  assert.equal(hasSurveyCard(s),false)
  assert.equal(beginSurvey(s,'Sonar'),false)
  assert.deepEqual(b.reports166,[])
  event.sunkAt=s.time
  assert.equal(hasSurveyCard(s),false)
  delete event.sunkAt
  assert.equal(hasSurveyCard(s),true)
})
