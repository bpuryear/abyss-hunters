import test from 'node:test'
import assert from 'node:assert/strict'
import {setupDuty,dutyText,dutyEvent,updateDuty} from './patrol-duty.js'

function start(mode){
  const s={time:0,x:-321,y:123,battle:{},goal:{name:'North passage',hold:12},log:[]}
  setupDuty(s,mode)
  return s
}
function tick(s,time){
  s.time=time
  updateDuty(s,(s,line)=>s.log.push(line),(s,result,reason)=>{
    s.result=result
    s.log.push(reason)
  })
}
test('regular crossings get no extra orders',()=>{
  const s=start('crossing')
  tick(s,60)
  tick(s,180)
  assert.equal(dutyText(s),'')
  assert.deepEqual(s.battle,{})
  assert.deepEqual(s.log,[])
})
for(const mode of ['relief','recall']){
  test(mode+' · one order revision at 01:00, including after restoration',()=>{
    const s=start(mode)
    tick(s,59)
    assert.equal(dutyEvent(s),'')
    assert.match(dutyText(s),/01:00 · 0 m/)
    const copy=structuredClone(s)
    tick(s,60)
    tick(copy,60)
    assert.deepEqual(copy,s)
    assert.match(dutyEvent(s),mode==='recall'?/cancelled/:/confirmed/)
    assert.equal(s.battle.report,dutyEvent(s))
    tick(s,61)
    assert.match(dutyText(s),/900 m at 03:00/)
    assert.equal(s.log.length,1)
  })
  for(const offset of [899.9,900,900.1]){
    test(mode+' · sample '+offset+' m at 03:00 only',()=>{
      const s=start(mode)
      s.y+=offset
      tick(s,179)
      assert.equal(s.log.length,0)
      if(offset>900)assert.match(dutyText(s),/901 m from start/)
      tick(s,180)
      assert.equal(s.log.length,1)
      assert.equal(s.log[0],dutyEvent(s))
      assert.equal(s.log[0],s.battle.report)
      if((mode==='relief')===(offset<=900)){
        assert.equal(s.battle.secured,180)
        assert.match(dutyText(s),/North passage · Hold 12 s/)
        s.goal.name='Outer reach'
        tick(s,181)
        assert.match(dutyText(s),/Outer reach/)
        assert.equal(s.log.length,1)
      }else{
        assert.equal(s.result,'loss')
        assert.equal(s.battle.secured,undefined)
        assert.match(dutyText(s),/missed/)
      }
    })
  }
}
