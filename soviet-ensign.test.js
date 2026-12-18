import test from 'node:test'
import assert from 'node:assert/strict'
import {sovietEnsign} from './models/ensign.js'
import {navalModel} from './models/naval.js'

test('Soviet naval ensign has a blue lower sixth and aligned star and tool handles',()=>{
  const {width,height,data}=sovietEnsign().image
  assert.equal(width*2,height*3)
  function pixel(x,y){
    const offset=4*(y*width+x)
    return [...data.subarray(offset,offset+4)]
  }
  const white=[255,255,255,255],red=[221,18,25,255],blue=[0,137,211,255]
  for(const x of [0,180,540,width-1]){
    assert.deepEqual(pixel(x,399),white)
    assert.deepEqual(pixel(x,400),blue)
    assert.deepEqual(pixel(x,height-1),blue)
  }
  // Five points, hammer head and shaft, sickle tip, blade and grip.
  for(const [x,y] of [[180,83],[63,174],[297,174],[105,315],[255,315],
    [470,180],[540,215],[545,102],[618,215],[430,319],[624,319]])
    assert.deepEqual(pixel(x,y),red,[x,y].join(','))
  for(const [x,y] of [[180,79],[180,292],[105,320],[430,320],[624,320],[560,175]])
    assert.deepEqual(pixel(x,y),white)
})

for(const model of ['grisha','petya','kashin','kresta1','kresta2','kiev','kirov','kynda']){
  test(model+' flies a rectangular Soviet ensign with a fixed hoist and repeating folds',()=>{
    const root=navalModel({model})
    const flag=root.getObjectByName('Soviet ensign')
    assert.equal(flag.material.map,sovietEnsign())
    const {position,uv}=flag.geometry.attributes
    const rest=position.array.slice()
    root.userData.animate(.75)
    assert.notDeepEqual(position.array,rest)
    let hoist=0
    for(let i=0;i<position.count;i++){
      if(uv.getX(i)!==0)continue
      hoist++
      assert.equal(position.getX(i),0)
      assert.ok(Math.abs(position.getY(i)+uv.getY(i)*2/3)<1e-6)
      assert.equal(position.getZ(i),0)
    }
    assert.equal(hoist,5)
    root.userData.detail(false)
    assert.equal(flag.visible,false)
    root.userData.detail(true)
    assert.equal(flag.visible,true)
    root.userData.animate(2)
    assert.deepEqual(position.array,rest)
  })
}
