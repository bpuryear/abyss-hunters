import test from 'node:test'
import assert from 'node:assert/strict'
import {reliefGrid} from './relief-grid.js'

const frame={width:3,height:2,west:-150,north:200,spacing:100,
  values:Float32Array.of(-80,-20,40,-40,20,80)}

test('signed relief uses pixel centres and north-up rows, including the last row and column',()=>{
  const z=reliefGrid(frame)
  for(const x of [-100,-75,0,20,100]){
    for(const y of [50,75,130,150]){
      assert.ok(Math.abs(z(x,y)-(.6*x-.4*y+40))<1e-10)
    }
  }
  assert.equal(z(0,100),0)
})

test('bilinear relief interpolates a saddle and keeps holes distinct from sea level',()=>{
  const saddle=reliefGrid({...frame,values:Float32Array.of(-80,80,NaN,80,-80,NaN)})
  assert.equal(saddle(-75,125),-20)
  assert.equal(saddle(-50,100),0)
  assert.equal(saddle(0,100),0)
  assert.equal(saddle(0,50),-80)
  assert.equal(saddle(.01,100),null)
  assert.equal(saddle(100,150),null)
  const edge=reliefGrid({...frame,values:Float32Array.of(0,40,50,NaN,NaN,NaN)})
  assert.equal(edge(-100,150),0)
  assert.equal(edge(-50,150),20)
  assert.equal(edge(-50,149.99),null)
})

test('relief never extends edge cells beyond centre coverage',()=>{
  const z=reliefGrid(frame)
  for(const [x,y] of [[-101,100],[101,100],[0,151],[0,49],[NaN,50],[0,Infinity],[null,150]]){
    assert.equal(z(x,y),null)
  }
  const point=reliefGrid({...frame,width:1,height:1,values:Float32Array.of(-14.5)})
  assert.equal(point(-100,150),-14.5)
  assert.equal(point(-99,150),null)
})

test('relief rejects malformed grids before sampling',()=>{
  for(const input of [{spacing:0},{spacing:Infinity},{north:NaN},{west:null},
    {height:1.5},{width:-3},{values:new Float32Array(4)},{values:Array(6)}]){
    assert.throws(()=>reliefGrid({...frame,...input}),RangeError)
  }
})
