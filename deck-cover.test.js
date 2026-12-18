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
    assert.match(shader.fragmentShader,/wetSky/)
    assert.equal(material.defines.ABYSS_ENAMEL,1)
    assert.equal(shader.uniforms.mountStart.value,assets[model].batteries[0].range[0])
    assert.equal(shader.fragmentShader.match(/texture2D\s*\(\s*deckTop\s*,/g).length,1)
    assert.match(shader.fragmentShader,/float receiver=.*deckRange/)
    assert.match(shader.fragmentShader,/upright\*neutralPaint\*\(1\.-charred\)/)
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

test('40 mm close-ups share the cruiser map without leaking its direction or scale',()=>{
  const sun=new DirectionalLight(),draw=deckSun({shadowMap:{}},sun)
  const {shadow}=sun,point=new Vector3(-25,6,115)
  const actor=model=>{
    const root=navalModel({model})
    root.userData.naval=model
    return root
  }
  const cruiser=actor('virginia')
  draw(cruiser,point,'detail')
  const wide=shadow.camera.projectionMatrix.clone()
  for(const id of ['essex','casablanca','cimarron','lst']){
    const ship=actor(id),[hull,flag]=ship.children
    draw(ship,point,'detail')
    assert.equal(sun.castShadow,false)
    assert.equal(cruiser.children[0].castShadow,false)
    shadow.needsUpdate=false
    draw(ship,point,'bofors')
    assert.ok(sun.castShadow&&hull.castShadow&&hull.receiveShadow&&shadow.needsUpdate)
    assert.ok(!flag.castShadow&&!flag.receiveShadow)
    assert.ok(shadow.camera.right<10&&shadow.camera.top<10)
    assert.ok(!wide.equals(shadow.camera.projectionMatrix))
    assert.ok(sun.position.clone().sub(point).normalize().distanceTo(new Vector3(-8,10,-5).normalize())<1e-6)
    shadow.needsUpdate=false
    draw(ship,point,'bofors')
    assert.equal(shadow.needsUpdate,false)
    ship.userData.animateDeck(3,8,0,true,0)
    draw(ship,point,'bofors')
    assert.ok(shadow.needsUpdate)
    draw(cruiser,point,'detail')
    assert.ok(!hull.castShadow&&!hull.receiveShadow)
    assert.ok(wide.equals(shadow.camera.projectionMatrix))
  }
  draw(actor('ticonderoga'),point,'bofors')
  assert.equal(sun.castShadow,false)
})

test('Moving gun fittings keep their paint boundary across both index ranges',()=>{
  const enamel=[...covered,'kidd','rommel','adams','knox','kynda','kashin','kresta1','petya','kresta2','kiev']
  for(const model of ['essex','casablanca','cimarron','lst',...enamel]){
    const {root,shader,material}=transitHull(model)
    const {batteries,vertices,distant}=assets[model]
    const first=shader.uniforms.mountStart.value
    const escort=enamel.includes(model)
    assert.equal(material.defines.ABYSS_MOUNTS,1)
    assert.equal(material.defines.ABYSS_PACIFIC,escort?undefined:1)
    assert.equal(material.defines.ABYSS_ENAMEL,escort?1:undefined)
    assert.equal(first,batteries[0].range[0])
    const end=batteries.at(-1).range[2]
    if(model==='kynda'||model==='kiev')assert.deepEqual(assets[model].scanners[0].range,[end,vertices])
    else assert.equal(vertices,end)
    const geometry=root.children[0].geometry
    const ix=geometry.index.array
    // Flat interpolation requires every vertex of a face to have the
    // same finish. The reduced hull is a prefix of the full index buffer.
    let fittings=0
    for(let i=0;i<ix.length;i+=3){
      const moving=ix[i]>=first
      if((ix[i+1]>=first)!==moving||(ix[i+2]>=first)!==moving)
        assert.fail(model+' mixed finishes on face '+i/3)
      if(moving&&i<distant*3)fittings++
    }
    assert.ok(fittings>0&&fittings<distant)
    root.userData.animateDeck(3,8,0,true,0)
    root.userData.setDamage(2)
    assert.equal(shader.uniforms.mountStart.value,first)
    assert.equal(shader.uniforms.yardLoss.value,2)
    assert.match(shader.fragmentShader,/wetSky/)
  }
  for(const model of ['gato','tribal','nimitz','ticonderoga']){
    const {material,shader}=transitHull(model)
    assert.equal(material.defines.ABYSS_PACIFIC,undefined)
    assert.equal(shader.uniforms.mountStart,undefined)
  }
})
