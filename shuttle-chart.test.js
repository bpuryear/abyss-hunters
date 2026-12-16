import test from 'node:test'
import assert from 'node:assert/strict'
import {chart} from './chart.js'
import {chartCanvas} from './test-support/chart-canvas.js'
import {startEncounter} from './planner.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {watchView} from './watch-view.js'
import {encodeBattle,decodeBattle} from './single-check.js'

function advance(s,time){
  while(s.time<time&&!s.result){step(s);respond(s)}
  assert.equal(s.time,time)
}

function fullChart(t){
  const canvas=chartCanvas(t),ctx=canvas.getContext('2d')
  const labels=[],selections=[]
  ctx.fillText=(text,x,y)=>labels.push({text,x,y})
  const map=chart(canvas,()=>assert.fail('ship inspection issued an order'),
    (id,incident,grouped)=>selections.push({id,grouped:!!grouped}))
  return s=>{
    const before=structuredClone(s)
    const view=watchView(s)
    labels.length=0
    map.adjust('reset',view)
    map.draw(view,null,{points:[]},null)
    const captions=labels.map(l=>l.text)
    assert.ok(!captions.some(text=>text.startsWith('CONVOY ·')),s.time+' · '+captions.join(' / '))
    for(const {id,name} of view.battle.convoy.members){
      const label=labels.find(l=>l.text.startsWith(name.toUpperCase()+' ·'))
      assert.ok(label,name+' at '+s.time+' · '+captions.join(' / '))
      const pointer={pointerId:1,offsetX:label.x+ctx.measureText(label.text).width/2,offsetY:label.y-5}
      selections.length=0
      canvas.onpointerdown(pointer)
      canvas.onpointerup(pointer)
      assert.deepEqual(selections,[{id,grouped:false}],label.text+' at '+s.time)
    }
    assert.deepEqual(s,before)
    return captions
  }
}

for(const region of [0,2]){
  test('regional chart '+region+' · Puffin stays selectable through delivery, reload and return',t=>{
    const mode='ocean207-'+region
    const live=startEncounter(5,false,0,true,mode,'manual')
    live.battle.wake.automatic=true
    order(live,'speed',0)
    const inspect=fullChart(t)
    advance(live,2400)
    const group=live.battle.convoy
    // Fjord stayed with Bergen. Only the shuttle has left the group.
    assert.ok(group.waitAt&&!group.splitAt)
    assert.equal(group.members[2].job,'Southbound')
    inspect(live)

    advance(live,3380)
    assert.equal(group.members[2].job,'At anchor')
    assert.equal(group.shuttle.destination,'north')
    const raw=encodeBattle(live,[[0,mode,0,'manual'],[0,'speed',0]])
    const restored=decodeBattle(raw).state
    for(const [time,job] of [[3380,'At anchor'],[4300,'Northbound'],[5300,'At anchor'],[6000,'Southbound']]){
      advance(live,time)
      advance(restored,time)
      assert.equal(group.members[2].job,job)
      assert.deepEqual(restored,live)
      assert.deepEqual(inspect(restored),inspect(live))
    }
  })
}

test('inset keeps the shuttle selectable at its own berth',t=>{
  const s=decodeBattle('[103,5,3380,[[0,"ocean207-2",0,"manual"],[0,"speed",0]],2946622495]').state
  const view=watchView(s)
  const canvas=chartCanvas(t),ctx=canvas.getContext('2d')
  const labels=[],hits=[]
  ctx.fillText=(text,x,y)=>labels.push({text,x,y})
  const map=chart(canvas,()=>assert.fail('inspecting issued an order'),id=>hits.push(id))
  map.adjust('reset',view)
  map.draw(view,null,{points:[]},null)
  map.setInset(true)
  canvas.clientWidth=280
  canvas.clientHeight=210
  labels.length=0
  map.draw(view,null,{points:[]},null)
  const name=labels.find(l=>l.text==='PUFFIN')
  assert.ok(name,JSON.stringify(labels))
  const p={pointerId:1,offsetX:name.x+ctx.measureText(name.text).width/2,offsetY:name.y-5}
  canvas.onpointerdown(p)
  canvas.onpointerup(p)
  assert.deepEqual(hits,['G3'])
})
