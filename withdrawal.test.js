import test from 'node:test'
import assert from 'node:assert/strict'
import {withdrawal} from './theatre-ui.js'

test('Return strip distinguishes distance, dwell, traffic and detour',()=>{
  const traffic={closes:60,opens:123,alternate:{name:'West'}}
  const s={time:59,x:12.1,y:0,goal:{x:0,y:0,radius:10,name:'East',hold:12},battle:{traffic,plan:{seconds:0}}}
  assert.match(withdrawal(s),/3 m to circle/)
  s.time=60
  assert.match(withdrawal(s),/01:03.*West/)
  s.x=10
  traffic.diverted=true
  assert.match(withdrawal(s),/12 s remaining/)
  traffic.diverted=false
  s.time=123
  assert.match(withdrawal(s),/12 s remaining/)
  s.battle.plan.seconds=11
  assert.match(withdrawal(s),/1 s remaining/)
})
