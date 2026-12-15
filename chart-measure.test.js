import test from 'node:test'
import assert from 'node:assert/strict'
import {measureTool} from './chart-measure.js'

const a={x:-120,y:35},b={x:6,y:203}

test('two chart clicks measure world distance and finish picking',()=>{
  const tool=measureTool()
  assert.equal(tool.label,'')
  assert.equal(tool.active,false)
  assert.equal(tool.place(a),false)
  tool.start()
  assert.equal(tool.active,true)
  assert.equal(tool.label,'Choose start')
  const source={...a,id:'ignored'}
  assert.equal(tool.place(source),true)
  source.x=40
  assert.deepEqual(tool.points,[a])
  assert.equal(tool.label,'Choose end')
  assert.equal(tool.place({...a}),false)
  assert.equal(tool.place({x:NaN,y:1}),false)
  assert.equal(tool.active,true)
  assert.equal(tool.place(b),true)
  assert.equal(tool.active,false)
  assert.equal(tool.label,'210 m')
  assert.equal(tool.place(a),false)
  assert.deepEqual(tool.points,[a,b])
})

test('cancel restores a completed pair at either stage, clear removes both',()=>{
  const tool=measureTool()
  tool.start()
  tool.place(a)
  tool.cancel()
  assert.deepEqual(tool.points,[])
  tool.start()
  tool.place(a)
  tool.place(b)
  tool.start()
  assert.deepEqual(tool.points,[])
  tool.cancel()
  assert.deepEqual(tool.points,[a,b])
  tool.start()
  tool.place(b)
  tool.cancel()
  assert.equal(tool.label,'210 m')
  assert.deepEqual(tool.points,[a,b])
  tool.start()
  tool.place(b)
  tool.clear()
  tool.cancel()
  assert.equal(tool.active,false)
  assert.equal(tool.label,'')
  assert.deepEqual(tool.points,[])
})

test('replacement segments round to metres and switch units at a kilometre',()=>{
  const tool=measureTool()
  for(const [distance,label] of [[210.4,'210 m'],[1000,'1.00 km'],[1238,'1.24 km']]){
    tool.start()
    tool.place(a)
    tool.place({x:a.x,y:a.y-distance})
    tool.cancel()
    assert.equal(tool.label,label)
  }
})
