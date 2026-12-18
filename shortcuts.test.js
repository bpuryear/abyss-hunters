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
  assert.deepEqual(keyLabels(defaultKeys),{pause:'Space',view:'V',log:'K',rate:'T',mast:'E',scope:'F'})
  const moved=changeKey(pending.next,'rate','Digit4').next
  assert.deepEqual(keyLabels(readKeys(JSON.parse(JSON.stringify(moved)))),{pause:'Space',view:'K',log:'V',rate:'4',mast:'E',scope:'F'})
})

test('pause cannot push Space onto another action when keys collide',()=>{
  assert.deepEqual(changeKey(defaultKeys,'pause','KeyT'),{other:'rate',next:null})
  const free=changeKey(defaultKeys,'pause','KeyA').next
  assert.deepEqual(changeKey(free,'pause','KeyT').next,{...defaultKeys,pause:'KeyT',rate:'KeyA'})
})

test('four-command profiles keep their keys even when they use E or F',()=>{
  for(const view of ['KeyV','KeyE'])for(const log of ['KeyK','KeyF']){
    const old=Object.freeze({pause:'KeyA',view,log,rate:'Digit2'})
    const keys=readKeys(old)
    assert.deepEqual(keys,{...old,mast:keys.mast,scope:keys.scope})
    if(view!=='KeyE')assert.equal(keys.mast,'KeyE')
    if(log!=='KeyF')assert.equal(keys.scope,'KeyF')
    assert.equal(new Set(Object.values(keys)).size,6)
    assert.deepEqual(readKeys(keys),keys)
  }
})

test('mast and scope can swap and persist, but incomplete or conflicting bindings reset',()=>{
  const {other,next}=changeKey(defaultKeys,'mast','KeyF')
  assert.equal(other,'scope')
  assert.deepEqual(readKeys(next),{...defaultKeys,mast:'KeyF',scope:'KeyE'})
  const {mast,...partial}=next
  assert.deepEqual(readKeys(partial),defaultKeys)
  assert.deepEqual(readKeys({...next,scope:mast}),defaultKeys)
})
