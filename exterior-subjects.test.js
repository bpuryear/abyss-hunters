import {test} from 'node:test'
import assert from 'node:assert/strict'
import {exteriorPose,exteriorSubjects,publicFrame} from './playback.js'

test('Follow and formation draw each interpolated convoy member once using its canonical pose',()=>{
  const pose={x:0,y:0,heading:90,speed:6,depth:0}
  const members=['G1','G2','G3'].map(id=>({...pose,id}))
  const transit={...pose,id:'P8'}
  const s={...pose,contacts:[...members,transit],battle:{convoy:{members}}}
  const frame=exteriorPose(publicFrame(s),s,.5)
  const convoy=frame.battle.convoy.members
  for(const formation of [false,true]){
    const list=exteriorSubjects(frame.contacts,convoy,formation)
    assert.deepEqual(list.map(v=>v.id),formation?['G1','G2','G3','P8']:['P8','G1','G2','G3'])
    for(const member of convoy){
      assert.notEqual(member,frame.contacts.find(c=>c.id===member.id))
      assert.equal(list.find(v=>v.id===member.id),member)
    }
  }
  assert.equal(frame.contacts.length,4)
  assert.equal(exteriorSubjects(frame.contacts,null),frame.contacts)
  assert.deepEqual(exteriorSubjects(null,null),[])
})
