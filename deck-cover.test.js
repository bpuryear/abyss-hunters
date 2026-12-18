import test from 'node:test'
import assert from 'node:assert/strict'
import {ShaderLib,LinearFilter,BufferGeometry,Float32BufferAttribute,DirectionalLight,Vector3} from 'three'
import {deckCover,covered} from './tools/deck-cover.mjs'
import assets from './models/naval.json' with {type:'json'}
import {navalModel,skySheen,deckSun} from './models/naval.js'
import {weatherHull} from './weathering.js'

function transitHull(model){
  const root=weatherHull(navalModel({model}))
  skySheen(root)
  const {material}=root.children[0]
  const shader={...ShaderLib.standard,uniforms:{}}
  material.onBeforeCompile(shader)
  return {root,material,shader}
}

test('nuclear cruisers keep ship-specific deck elevations through weathering and sky sheen',()=>{
  // Centreline heights in metres at 40 and 80 m aft of midships.
  for(const [model,heights] of [
    ['longbeach',[10.375,6.75]],
    ['california',[15.875,6]],
    ['virginia',[6.5,6.5]]
  ]){
    const {root,material,shader}=transitHull(model)
    assert.equal(material.defines.ABYSS_STEEL,1)
    assert.equal(material.defines.ABYSS_ATLANTIC,1)
    assert.match(shader.fragmentShader,/texture2D\s*\(\s*deckTop\s*,/)
    assert.match(shader.fragmentShader,/wetSky/)
    root.userData.setDamage(2)
    assert.equal(shader.uniforms.yardLoss.value,2)

    const map=shader.uniforms.deckTop.value
    const {width,height,data}=map.image
    assert.deepEqual([width,height],[128,1024])
    const channels=data.length/(width*height)
    assert.equal(map.minFilter,LinearFilter)
    assert.equal(map.magFilter,LinearFilter)
    assert.deepEqual([40,80].map(z=>data[((512+4*z)*width+64)*channels]/8),heights,model)
    material.dispose()
  }
})

test('releasing a hull frees only its own deck texture',()=>{
  const a=transitHull('virginia'),b=transitHull('virginia')
  const disposed=[]
  for(const {material,shader} of [a,b]){
    shader.uniforms.deckTop.value.addEventListener('dispose',()=>disposed.push(material.id))
  }
  a.material.dispose()
  assert.deepEqual(disposed,[a.material.id])
  b.material.dispose()
  assert.deepEqual(disposed,[a.material.id,b.material.id])
})

test('other guided missile cruisers keep their existing paint without a deck map',()=>{
  for(const model of ['belknap','ticonderoga','kynda']){
    const {material,shader}=transitHull(model)
    assert.equal(material.defines.ABYSS_GALLERY,1)
    assert.equal(material.defines.ABYSS_STEEL,undefined)
    assert.equal(shader.uniforms.deckTop,undefined)
    material.dispose()
  }
})

test('deck cover repacks from static geometry even after the guns move',()=>{
  for(const model of covered){
    const {root,material,shader}=transitHull(model)
    const g=root.children[0].geometry
    root.userData.animateDeck(3,8,0,true,0)
    root.userData.detail(false)
    const rebuilt=deckCover(g,assets[model].batteries)
    assert.equal(Buffer.compare(rebuilt,shader.uniforms.deckTop.value.image.data),0,model)
    material.dispose()
  }
})

test('a pedestal shades its footing without darkening a distant deck or a painted stripe',()=>{
  const geometry=new BufferGeometry()
  const deck=(x,y,r)=>[x-r,y,-r,x+r,y,-r,x+r,y,r,x-r,y,r]
  geometry.setAttribute('position',new Float32BufferAttribute([
    ...deck(0,6,8),...deck(0,7,1),...deck(5,6.05,1),...deck(4,10,2)
  ],3))
  geometry.setIndex([12,13,14,12,14,15,4,5,6,4,6,7,0,1,2,0,2,3,8,9,10,8,10,11])
  const data=deckCover(geometry,[{range:[12,14,16]}])
  function at(x,channel){
    return data[2*(512*128+64+4*x)+channel]
  }
  assert.equal(at(0,0),7*8)
  assert.ok(at(1,1)>at(2,1)&&at(2,1)>0)
  assert.equal(at(5,0),6*8)
  assert.equal(at(5,1),0)
})

test('only the selected deck casts, and a camera change reuses the same map',()=>{
  const renderer={shadowMap:{}},sun=new DirectionalLight()
  const draw=deckSun(renderer,sun),point=new Vector3(182,14,-121)
  const actors=['longbeach','california','virginia','ticonderoga'].map(naval=>{
    const root=navalModel({model:naval})
    root.userData.naval=naval
    return root
  })
  function check(subject,active){
    draw(subject,point)
    assert.equal(sun.castShadow,!!active)
    for(const actor of actors)for(const mesh of actor.children){
      const enabled=active===actor&&actor.children[0]===mesh
      assert.equal(mesh.castShadow,enabled)
      assert.equal(mesh.receiveShadow,enabled)
    }
    if(active){
      const axis=sun.position.clone().sub(sun.target.position).normalize()
      assert.ok(axis.distanceTo(new Vector3(-.55,.16,-.9).normalize())<1e-6)
      assert.ok(point.equals(sun.target.position))
    }else assert.equal(sun.target.position.length(),0)
  }
  for(const actor of actors.slice(0,3)){
    check(actor,actor)
    assert.ok(sun.shadow.needsUpdate)
    sun.shadow.needsUpdate=false
    check(actor,actor)
    assert.equal(sun.shadow.needsUpdate,false)
    for(const change of [
      ()=>actor.userData.animateDeck(3,8,0,true,0),
      ()=>actor.rotation.z+=.02,
      ()=>actor.position.x+=.8,
      ()=>point.z++
    ]){
      change()
      check(actor,actor)
      assert.ok(sun.shadow.needsUpdate)
      sun.shadow.needsUpdate=false
    }
  }
  check(actors[3],null)
  check(actors[0],actors[0])
  actors[0].visible=false
  check(actors[0],null)
  check(actors[1],actors[1])
  check(null,null)
})
