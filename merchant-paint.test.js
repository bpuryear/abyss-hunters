import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Color,RedFormat,ShaderLib} from 'three'
import {deckShade,merchantPaint} from './merchant-paint.js'
import {groupModel} from './group-models.js'

// Include the one-metre margins so every texel spans one metre.
test('deck shade keeps the tallest overlapping roof in either insertion order',()=>{
  const boxes=[[0,4,0,6,2,4],[2,7,1,4,4,4]]
  for(const order of [boxes,boxes.slice().reverse()]){
    const {box,map,uv}=deckShade(63,255)
    assert.equal(map.format,RedFormat)
    assert.deepEqual(uv.toArray(),[1/128,1/512])
    for(const args of order)box(...args)
    const expected=new Uint8Array(128*512)
    // Heights are in sixths of a metre, measured from the waterline.
    for(let row=254;row<258;row++)expected.fill(30,row*128+61,row*128+67)
    for(let row=255;row<259;row++)expected.fill(54,row*128+64,row*128+68)
    assert.deepEqual(map.image.data,expected)
    map.dispose()
  }
})

test('deck shade clips to every edge without wrapping and saturates high roofs',()=>{
  const {box,map}=deckShade(63,255)
  const expected=new Uint8Array(128*512)
  for(const x of [-64,64])for(const z of [-256,256]){
    box(x,50,z,2,2,2)
    expected[(z>0?511:0)*128+(x>0?127:0)]=255
    box(x*2,4,0,4,4,4)
    box(0,4,z*2,4,4,4)
  }
  assert.deepEqual(map.image.data,expected)
  map.dispose()
})

test('thin trim, uprights and submerged volumes leave no false deck shadow',()=>{
  const {box,map}=deckShade(5.5,21)
  for(const dims of [[.27,1,1],[1,.15,1],[1,1,.27]])box(0,7,0,...dims)
  box(0,-3,0,2,2,2)
  assert.ok(map.image.data.every(v=>v===0))
  box(0,7,0,.28,.16,.28)
  assert.equal(map.image.data[256*128+64],42)
  map.dispose()
})

test('identically painted tug hull and deck fittings keep separate finish masks',()=>{
  const {geometry,material}=groupModel('tug').children[0]
  const {color,coatingType}=geometry.attributes
  const sample=new Color(),shell=new Set(),fittings=new Set()
  for(let i=0;i<color.count;i++){
    const mask=coatingType.getX(i)
    if(mask===0||mask===3)
      (mask===0?shell:fittings).add(sample.fromBufferAttribute(color,i).getHex())
  }
  assert.ok([...shell].some(c=>fittings.has(c)))
  const before=coatingType.array.slice()
  color.array.fill(.5)
  assert.deepEqual(coatingType.array,before)
  geometry.dispose()
  material.dispose()
})

test('merchant materials bind and release only their own deck texture',()=>{
  const disposed=[]
  const materials=[deckShade(11,74),deckShade(5.5,21)].map((shade,i)=>{
    shade.map.addEventListener('dispose',()=>disposed.push(i))
    const material=merchantPaint(shade)
    const shader={...ShaderLib.standard,uniforms:{}}
    material.onBeforeCompile(shader)
    assert.equal(shader.uniforms.deckHeight.value,shade.map)
    assert.equal(shader.uniforms.deckUV.value,shade.uv)
    assert.match(shader.vertexShader,/finish\s*=\s*coatingType\s*;/)
    return material
  })
  assert.deepEqual(disposed,[])
  materials[1].dispose()
  assert.deepEqual(disposed,[1])
  materials[0].dispose()
  assert.deepEqual(disposed,[1,0])
})
