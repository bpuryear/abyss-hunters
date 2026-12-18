import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {loadCaptain} from './captain-save.js'
import {remainingPatrolTargets,weaponBrief} from './captain-watch.js'
import {watchView} from './watch-view.js'
import {warInventory} from './war-patrol.js'
import {step,order} from './sim.js'
import {respond} from './combat-watch.js'
import {startCareerPatrol} from './captain-patrol.js'

for(const [file,expected] of [
  ['live-brief/second-withdraw',/Hold fire until port/],
  ['live-brief/second-clear',/All listed targets confirmed sunk/],
  ['live-brief/second-loss',/Petrel · Torpedoes only/],
  ['reid-yard/173',/Helicopter still hunting/],
  ['reid-yard/pump-returning',/Hold fire until port/],
  ['faslane-stand-down/empty-active',/No enemy vessels are listed/]
])test('public briefing after Continue · '+file,()=>{
  const raw=readFileSync(new URL('./docs/evidence/'+file+'.json',import.meta.url),'utf8')
  const s=loadCaptain({getItem:()=>raw}).replay.state
  const before=structuredClone(s)
  const lines=weaponBrief(s)
  assert.deepEqual(lines,weaponBrief(watchView(s)))
  assert.match(lines.join(' '),expected)
  assert.doesNotMatch(lines.join(' '),/VLS can damage Kelda/)
  assert.deepEqual(s,before)
})

test('late withdrawal warns only while the depth charges are incoming',()=>{
  const s=startCareerPatrol('raider')
  function until(t){while(s.time<t){step(s);respond(s)}}
  order(s,'survey','Sonar')
  until(12)
  s.battle.selected='C05'
  assert.ok(order(s,'prepare','single'))
  until(16)
  assert.ok(order(s,'fire'))
  until(52)
  const due=s.battle.response.due
  until(due-1)
  assert.ok(order(s,'breakOff'))
  assert.match(weaponBrief(s)[0],/Depth charges still incoming/)
  assert.match(warInventory(s.battle),/Heavy upgrade retained/)
  until(due)
  assert.deepEqual(weaponBrief(s),['Attack abandoned · Hold fire until port.'])
})

test('legacy single-target orders and depleted stores give no unusable advice',()=>{
  const s=startCareerPatrol('wolf')
  const b=s.battle
  assert.match(weaponBrief(s).join(' '),/VLS can damage Kelda/)
  b.vlsSpent=true
  assert.match(weaponBrief(s).join(' '),/VLS spent/)
  b.vlsSpent=false
  b.career.legacyStores=true
  assert.deepEqual(remainingPatrolTargets(s),['C04'])
  b.ammo=0
  assert.match(weaponBrief(s)[0],/No compatible rounds/)
})
