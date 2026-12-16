import test from 'node:test'
import assert from 'node:assert/strict'
import {chart} from './chart.js'
import {chartCanvas} from './test-support/chart-canvas.js'
import {startEncounter} from './planner.js'
import {navalRegister} from './naval-register.js'
import {decodeBattle,encodeBattle,record} from './single-check.js'
import {step} from './sim.js'
import {respond} from './combat-watch.js'
import {subjectName} from './theatre-ui.js'
import {vesselFor} from './regions.js'

for(const [seed,id,scheduled] of [[4,'P5','Invincible'],[5,'P6','Iowa']]){
  test('Coastal drill '+seed+' preserves scheduled traffic and optional names through reload and chart selection',t=>{
    const canvas=chartCanvas(t),ctx=canvas.getContext('2d')
    canvas.clientWidth=1440
    canvas.clientHeight=900
    const labels=[],clicks=[]
    ctx.fillText=(text,x,y)=>labels.push({text,x,y})
    const map=chart(canvas,()=>assert.fail('caption click issued a helm order'),v=>clicks.push(v))
    for(const ship of [null,...navalRegister]){
      const mode=ship?'transit-'+ship.model:'offshore'
      const s=startEncounter(seed,false,0,true,ship?mode:true,'manual')
      const inputs=[[0,mode,0,'manual']]
      if(s.battle.wake)s.battle.wake.automatic=true
      record(inputs,s,'select',id)
      s.battle.selected=id
      for(let i=0;i<12;i++){step(s);respond(s)}
      const raw=encodeBattle(s,inputs)
      const copy=decodeBattle(raw)
      assert.deepEqual(copy.state,s)
      assert.equal(encodeBattle(copy.state,copy.inputs),raw)
      const contact=copy.state.contacts.find(v=>v.role==='Traffic')
      assert.equal(contact.id,id)
      assert.equal(vesselFor(copy.state.battle.c,id).name,ship?.name??scheduled)
      const name=ship?.name??'Transit'
      assert.equal(subjectName(copy.state,id),name)
      labels.length=0
      map.adjust('reset',copy.state)
      map.draw(copy.state,id,{points:[]})
      const tag=labels.find(v=>v.text.split(' · ')[0]===name.toUpperCase())
      assert.ok(tag,mode+' missing from '+labels.map(v=>v.text).join(', '))
      for(const dx of [1,ctx.measureText(tag.text).width-1]){
        const e={pointerId:1,offsetX:tag.x+dx,offsetY:tag.y-5}
        canvas.onpointerdown(e)
        canvas.onpointerup(e)
        assert.equal(clicks.pop(),id)
      }
    }
  })
}
