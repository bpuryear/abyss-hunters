import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {chart} from './chart.js'
import {chartCanvas} from './test-support/chart-canvas.js'
import {loadCaptain} from './captain-save.js'

test('The reported approach belongs to the escort, independent of selection and return booking',t=>{
  const raw=readFileSync(new URL('./docs/evidence/second-hunt/1440-4-return.json',import.meta.url),'utf8')
  const {state:s}=loadCaptain({getItem:()=>raw}).replay
  const b=s.battle,canvas=chartCanvas(t),labels=[],picks=[]
  canvas.clientWidth=1440
  canvas.clientHeight=900
  const ctx=canvas.getContext('2d')
  ctx.fillText=(text,x,y)=>labels.push({text,x,y})
  const map=chart(canvas,()=>assert.fail('issued helm order'),id=>picks.push(id))
  map.adjust('reset',s)
  function read(selected='C04'){
    labels.length=0
    map.draw(s,selected,{points:[]})
    return labels.find(l=>l.text.startsWith('TERN'))
  }
  const tag=read()
  assert.equal(tag?.text,'TERN · TO EAST EXIT')
  assert.ok(labels.some(l=>l.text==='PETREL · WRECK'))
  const e={pointerId:1,offsetX:tag.x+ctx.measureText(tag.text).width-3,offsetY:tag.y-5}
  canvas.onpointerdown(e)
  canvas.onpointerup(e)
  assert.deepEqual(picks,['C06'])
  assert.match(read('C06').text,/^TERN · RANGE [0-9.]+ km · TO EAST EXIT$/)
  b.sweep.lane='alternate'
  assert.equal(read().text,'TERN · TO WEST EXIT')
  for(const [key,value] of [['done',true],['holding',true],['announced',false]]){
    const old=b.sweep[key]
    b.sweep[key]=value
    assert.equal(read().text,'TERN')
    b.sweep[key]=old
  }
  b.seen164.C06=false
  s.contacts.find(v=>v.id==='C06').name='Unidentified vessel'
  assert.equal(read(),undefined)
  assert.ok(labels.some(l=>l.text==='UNIDENTIFIED VESSEL'))
  b.seen164.C06=true
  s.contacts=s.contacts.filter(v=>v.id!=='C06')
  assert.equal(read(),undefined)
})
