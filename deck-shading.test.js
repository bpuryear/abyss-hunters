import assert from 'node:assert/strict'
import test from 'node:test'
import {BufferGeometry,Float32BufferAttribute,ShaderLib} from 'three'
import {navalRegister} from './naval-register.js'
import {navalModel,skySheen} from './models/naval.js'
import {weatherHull} from './weathering.js'
import {deckMap} from './models/deck-shading.js'

function layers(extra=[]){
  const positions=[],indices=[]
  const quad=(x0,z0,x1,z1,y,tilt=0)=>{
    const i=positions.length/3
    positions.push(x0,y,z0,x0,y,z1,x1,y+tilt,z1,x1,y+tilt,z0)
    indices.push(i,i+1,i+2,i,i+2,i+3)
  }
  quad(-2,-4,2,4,2.5,1)
  quad(-1,-2,1,2,45.75)
  quad(-3,-5,3,5,-1)
  for(const face of extra)quad(...face)
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(positions,3))
  g.setIndex(indices)
  return g
}

test('Height raster preserves tilt, overhangs and draw ranges independent of triangle order and winding',()=>{
  const g=layers()
  g.setDrawRange(0,6)
  const map=deckMap(g)
  const {width,height,data}=map.image
  const {x,z,y,w}=map.userData.projection
  const at=(i,j)=>data[2*(i+width*j)]+data[2*(i+width*j)+1]/256
  for(let j=0;j<height;j++)for(let i=0;i<width;i++){
    const a=x+(i+.5)/(width*z),b=y+(j+.5)/(height*w)
    const expected=Math.abs(a)<1&&Math.abs(b)<2?45.75:
      Math.abs(a)<2&&Math.abs(b)<4?2.5+(a+2)/4:0
    assert.equal(at(i,j),expected)
  }
  assert.equal(g.drawRange.count,6)
  g.index.array.reverse()
  const reverse=deckMap(g)
  assert.deepEqual(reverse.image.data,data)
  g.dispose()
  map.dispose()
  reverse.dispose()
})

test('Thin overhead cables cannot become full-height walls',()=>{
  const g=layers([[1.25,-3,1.5,3,24]])
  const map=deckMap(g)
  const {data}=map.image
  let raised=false
  for(let i=0;i<data.length;i+=2){
    const h=data[i]+data[i+1]/256
    if(h>3.5&&h<45){
      assert.ok(h<=3.8125)
      raised=true
    }
  }
  assert.ok(raised)
  map.dispose()
  g.dispose()
})

test('Shading loads once when near, follows the detail switch and disposes with the hull',()=>{
  for(const id of ['tarawa','river','gaa','perry','nimitz','sturgeon']){
    const root=navalModel(navalRegister.find(v=>v.model===id))
    weatherHull(root)
    skySheen(root)
    const hull=root.children[0]
    const {detail,animate}=root.userData
    detail(false)
    const shader={...ShaderLib.standard,uniforms:{}}
    hull.material.onBeforeCompile(shader)
    const {deckHeight,deckShade}=shader.uniforms
    let releases=0
    if(id==='sturgeon'){
      assert.equal(deckHeight,undefined)
      assert.doesNotMatch(shader.fragmentShader,/skyBlock/)
    }else{
      assert.equal(deckHeight.value,null)
      assert.equal(deckShade.value,false)
      detail(true)
      const map=deckHeight.value
      assert.ok(map.isDataTexture)
      assert.equal(deckShade.value,true)
      assert.match(shader.fragmentShader,/skyBlock\(yardPos\)/)
      assert.match(shader.fragmentShader,/transitRim/)
      if(id==='nimitz')assert.ok(shader.uniforms.vehicles.value.length)
      map.addEventListener('dispose',()=>releases++)
      detail(false)
      assert.equal(deckShade.value,false)
      detail(true)
      animate(5)
      root.userData.setDamage(2)
      assert.equal(deckHeight.value,map)
      assert.equal(shader.uniforms.yardLoss.value,2)
    }
    root.children.forEach(o=>{o.geometry.dispose();o.material.dispose()})
    assert.equal(releases,id==='sturgeon'?0:1)
  }
})
