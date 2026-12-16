import test from 'node:test'
import assert from 'node:assert/strict'
import {changeKey,defaultKeys,keyLabels,readKeys} from './shortcuts.js'

test('invalid, incomplete or conflicting browser preferences restore the entire default set',()=>{
  for(const raw of [null,[],{},'KeyA',{view:'KeyA'},...['KeyK','Space','Escape','KeyD',42].map(view=>({...defaultKeys,view}))]){
    assert.deepEqual(readKeys(raw),defaultKeys)
  }
  assert.notEqual(readKeys(null),defaultKeys)
})

test('station, layout, editing and navigation keys cannot become patrol bindings',()=>{
  for(const code of ['KeyO','KeyH','KeyQ','KeyP','KeyD','KeyI','KeyU','Enter','Tab','Escape','Home','ArrowUp','Slash','Equal']){
    for(const action of Object.keys(defaultKeys))assert.equal(changeKey(defaultKeys,action,code),null)
  }
  assert.equal(changeKey(defaultKeys,'view','Space'),null)
  assert.equal(changeKey(defaultKeys,'unknown','KeyA'),null)
})

test('a swap can be previewed and discarded without mutating the stored controls',()=>{
  const pending=changeKey(defaultKeys,'log','KeyV')
  assert.equal(pending.other,'view')
  assert.deepEqual(keyLabels(defaultKeys),{pause:'Space',view:'V',log:'K',rate:'T'})
  const moved=changeKey(pending.next,'rate','Digit4').next
  assert.deepEqual(keyLabels(readKeys(JSON.parse(JSON.stringify(moved)))),{pause:'Space',view:'K',log:'V',rate:'4'})
})

test('pause cannot push Space onto another action when keys collide',()=>{
  assert.deepEqual(changeKey(defaultKeys,'pause','KeyT'),{other:'rate',next:null})
  const free=changeKey(defaultKeys,'pause','KeyA').next
  assert.deepEqual(changeKey(free,'pause','KeyT').next,{...defaultKeys,pause:'KeyT',rate:'KeyA'})
})
