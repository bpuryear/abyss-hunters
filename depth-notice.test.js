import {test} from 'node:test'
import assert from 'node:assert/strict'
import {depthNotice} from './depth-notice.js'
import {clock} from './operations.js'

const forecast={name:'Seabed',limit:110,t:73}
const boat=()=>({battle:{pressure:{grounded:false},strain:true,own:{}}})
test('depth warning distinguishes a forecast from a live grounding',()=>{
  const s=boat()
  assert.equal(depthNotice(s,null,clock),'')
  assert.equal(depthNotice(s,forecast,clock),'Grounding in 01:13 · Order a shallower depth')
  s.damage='Keel scraping bottom. Order a shallower depth.'
  s.battle.pressure.grounded=true
  assert.equal(depthNotice(s,forecast,clock),'Grounded · Order a shallower depth')
  s.battle.own.trim=1
  assert.equal(depthNotice(s,null,clock),'Grounded · Depth control locked')
})
test('other live damage takes precedence over the next predicted event',()=>{
  const s=boat()
  s.damage='Storm damage. Descend to 15 m or deeper.'
  assert.equal(depthNotice(s,forecast,clock),s.damage)
  assert.equal(depthNotice({damage:s.damage},forecast,clock),'')
  assert.equal(depthNotice({}, {...forecast,name:'Ridge'},clock),'Ridge in 01:13 · Rise to 110 m or shallower')
})
test('storm warning gives the minimum depth instead of the hull limit',()=>{
  assert.equal(depthNotice(boat(),{name:'Storm damage',limit:15,t:24},clock),
    'Storm damage in 00:24 · Minimum depth 15 m')
})
