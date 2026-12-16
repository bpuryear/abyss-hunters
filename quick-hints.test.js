import test from 'node:test'
import assert from 'node:assert/strict'
import {quickHints} from './quick-hints.js'

const keys={pause:'F',view:'K'}
const sea={external:true,paused:false}
const held={external:true,paused:true}
const chart={external:false,paused:true}

test('Quick retires completed actions once in any order, preserving a partial visit',()=>{
  const writes=[]
  const tips=quickHints(null,s=>writes.push(s))
  assert.equal(tips.prompt(sea,keys),'F to pause')
  tips.complete('orders')
  tips.complete('orders')
  tips.complete('other')
  assert.equal(writes.length,1)
  const again=quickHints(writes[0],s=>writes.push(s))
  again.complete('pause')
  assert.equal(again.prompt(held,keys),'K to open Chart')
  again.complete('chart')
  assert.equal(again.prompt(sea,keys),'')
  assert.deepEqual(writes[2],{pause:true,chart:true,orders:true})
})

test('dismiss and replay still work with unavailable browser storage',()=>{
  const tips=quickHints({pause:'true',chart:false,orders:1},()=>false)
  assert.equal(tips.prompt(sea,keys),'F to pause')
  assert.equal(tips.dismiss(),false)
  assert.equal(tips.prompt(chart,keys),'')
  assert.equal(tips.replay(),false)
  assert.match(tips.prompt(chart,keys),/Orders/)
  assert.equal(tips.prompt(held,{...keys,view:'4'}),'4 to open Chart')
})
