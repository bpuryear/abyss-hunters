import test from 'node:test'
import assert from 'node:assert/strict'
import {full,integrity,tickIntegrity,waterReadout} from './integrity.js'

test('water readout preserves every integer level and warns about high water even after sealing',()=>{
  for(let water=0;water<=full;water++){
    for(const drive of [0,1]){
      const m=Object.freeze({...integrity(),drive,water})
      const r=waterReadout(m,false,false)
      const percent=Math.floor(water/6)
      const lost=water===600
      const leak=!!drive&&!lost
      const badge=lost?'Lost':water>=420?'Critical':water>=240?'High':
        leak?'Leaking':water?'Draining':'Dry'
      const at='water='+water+', drive='+drive
      assert.equal(r.percent,percent,at)
      assert.equal(r.level,water>0&&water<6?'<1%':percent+'%',at)
      assert.equal(r.leak,leak,at)
      assert.equal(r.badge,badge,at)
      assert.equal(r.urgent,leak||water>=240,at)
      assert.equal(typeof r.summary,'string',at)
      assert.ok(r.summary.trim(),at)
    }
  }
})

test('flow trend follows ordinary simulation ticks across all damage combinations',()=>{
  for(let drive=0;drive<=2;drive++)for(let helm=0;helm<=2;helm++)for(let trim=0;trim<=2;trim++){
    for(const water of [0,1,2,6,174,239,240,419,420,599,600]){
      for(const [repairing,pumping] of [[0,false],[0,true],[60,false]]){
        const m={...integrity(),drive,helm,trim,water}
        const r=waterReadout(m,repairing,pumping)
        // No completion bonus or other incident on this tick.
        tickIntegrity(m,!!repairing,undefined,pumping)
        const expected=water===full?'Lost':m.water>water?'Rising':m.water<water?'Falling':
          drive||helm||trim?'Holding':'Dry'
        assert.equal(r.trend,expected,JSON.stringify({drive,helm,trim,water,repairing,pumping}))
      }
    }
  }
})

test('pumping down to zero never reports a live leak as dry',()=>{
  const m={...integrity(),trim:1,water:1}
  assert.equal(waterReadout(m,false,true).trend,'Falling')
  tickIntegrity(m,false,undefined,true)
  assert.equal(m.water,0)
  for(const helm of [0,1]){
    m.helm=helm
    const r=waterReadout(m,false,true)
    assert.equal(r.trend,'Holding')
    assert.equal(r.badge,'Leaking')
    assert.equal(r.level,'0%')
    assert.equal(r.urgent,true)
    assert.equal(waterReadout(m,false,false).trend,'Rising')
  }
})

test('summary retains severity when sealed and preserves every affected control while leaking',()=>{
  const m={...integrity(),water:420}
  assert.equal(waterReadout(m).summary,'Critical · draining')
  Object.assign(m,{drive:1,helm:1,trim:1})
  assert.equal(waterReadout(m).summary,'Critical · speed limited · slow turns · depth locked')
  m.water=full
  assert.equal(waterReadout(m).summary,'Boat lost')
})
