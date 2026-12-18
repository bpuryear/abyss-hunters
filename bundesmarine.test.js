import test from 'node:test'
import assert from 'node:assert/strict'
import {bundesmarineEnsign} from './models/ensign.js'
import {pennant} from './models/pennant.js'

test('Bundesmarine tricolour carries a gold shield and a black eagle facing the hoist',()=>{
  const {width,height,data}=bundesmarineEnsign().image
  assert.equal(width*3,height*5)
  const pixel=(x,y)=>[...data.slice(4*(width*y+x),4*(width*y+x+1))]
  const black=[12,12,14,255],red=[208,0,0,255],gold=[255,206,0,255]
  for(const x of [0,width-1]){
    assert.deepEqual(pixel(x,99),black)
    assert.deepEqual(pixel(x,100),red)
    assert.deepEqual(pixel(x,199),red)
    assert.deepEqual(pixel(x,200),gold)
  }
  for(const x of [170,207,244])assert.deepEqual(pixel(x,135),black)
  assert.deepEqual(pixel(189,106),red)
  assert.deepEqual(pixel(225,106),gold)
  assert.deepEqual(pixel(207,90),gold)
  assert.deepEqual(pixel(207,220),black)
})

test('Bundesmarine folds retain the fixed hoist and 30% notch without extra triangles',()=>{
  const pin=[0,0,0,1]
  const {mesh,sample}=pennant(pin,'bundesmarine')
  const rectangle=pennant(pin,'cross').mesh.geometry
  assert.equal(mesh.material.map,bundesmarineEnsign())
  assert.equal(mesh.geometry.index.count,rectangle.index.count)
  const {position,uv}=mesh.geometry.attributes
  const rest=position.array.slice()
  for(let j=0;j<5;j++){
    let length=0
    for(let i=0;i<position.count;i+=2){
      if(uv.getY(i)!==j/4)continue
      length+=Math.hypot(...[0,1,2].map(c=>position.getComponent(i+1,c)-position.getComponent(i,c)))
    }
    assert.ok(Math.abs(length-[1,.85,.7,.85,1][j])<1e-5)
  }
  sample(.75)
  assert.notDeepEqual(position.array,rest)
  for(let i=0;i<position.count;i++)if(uv.getX(i)===0){
    assert.equal(position.getX(i),0)
    assert.ok(Math.abs(position.getY(i)+.6*uv.getY(i))<1e-6)
    assert.equal(position.getZ(i),0)
  }
  sample(2)
  assert.deepEqual(position.array,rest)
})
