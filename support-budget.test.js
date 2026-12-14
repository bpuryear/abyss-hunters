import {test} from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {order,step} from './sim.js'
import {damageSheet} from './damage-sheet.js'

function readSupport(s){
  const html=damageSheet(s,true,'support')
  const bar=html.split('class="roomBar"')[1].split('</div>')[0]
  const room=i=>bar.split('data-room="'+i+'"')[1].split('</button>')[0]
  const job=i=>html.split('data-support="'+i+'"')[1].split('</div>')[0]
  return {bar,room,job}
}

test('Extra stores distinguishes crew budget from linked damage and battle time',()=>{
  const s=startEncounter(1987,false,2)
  for(let i=0;i<75;i++)step(s)
  assert.equal(s.battle.support.left,30)
  assert.equal(s.battle.own.helm,1)
  const {room,job}=readSupport(s)
  assert.match(room(0),/Workshop.*15s short/s)
  assert.match(job(0),/disabled.*Need 15s more crew time/s)
  assert.match(room(1),/Quarters.*Helm leaking/s)
  assert.match(room(2),/Stores.*Open/s)

  assert.ok(order(s,'support',2))
  for(let i=0;i<37;i++)step(s)
  assert.equal(s.battle.support.left,0)
  const exhausted=readSupport(s)
  assert.match(exhausted.room(2),/Stores.*Done/s)
  assert.doesNotMatch(exhausted.bar,/\bOpen\b/)
})
