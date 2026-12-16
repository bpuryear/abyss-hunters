import test from 'node:test'
import assert from 'node:assert/strict'
import {retireFollowNotice} from './playback.js'

test('a live camera caption survives an unchanged view but cannot revive after a switch',()=>{
  for(const next of ['G2',null]){
    const notice={text:'Following Fjord',following:'G1',until:38}
    const s={time:34,followNotice:notice,history:['Fjord delayed']}
    retireFollowNotice(s,'G1')
    assert.equal(s.followNotice,notice)
    retireFollowNotice(s,next)
    assert.equal(s.followNotice,undefined)
    retireFollowNotice(s,'G1')
    assert.deepEqual(s,{time:34,history:['Fjord delayed']})
  }
})

test('a change of camera leaves an event caption intact',()=>{
  const notice={text:'Fjord delayed',until:38}
  const s={time:34,followNotice:notice}
  retireFollowNotice(s,null)
  retireFollowNotice(s,'G2')
  assert.equal(s.followNotice,notice)
})
