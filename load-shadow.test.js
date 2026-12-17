import test from 'node:test'
import assert from 'node:assert/strict'
import {ShaderLib,Vector3} from 'three'
import {navalRegister} from './naval-register.js'
import {navalModel,skySheen} from './models/naval.js'
import {weatherHull} from './weathering.js'

for(const [id,label,z,height,x=0] of [['tromp','Stores crane and drum pallet',-5,5],['suffren','Canot de servitude',.26,4.5],
  ['jeanne','Tracteur et hélicoptère',-.43,10.2],
  ['tourville','Tracteur et remorque',0,5.1],
  ['clemenceau','Tracteur',0,16],
  ['ouragan','Well cradle and landing craft',0,7],
  ['durance','Swing pallet outboard',-10,6],['atle','Buoy crane',6.7,4],
  ['frosch','Stores lorry',0,3.2],['kondor','Buoy carriage',0,2.15],
  ['gabriel','Swing the cargo net',9,6.4],
  ['protecteur','Waist travelling stores',0,7],['agosta','Sail loft trolley',0,2.035],
  ['redoutable','Quayside stores derrick',0,3.25,2.71]]){
  test(id+' keeps the contact patch beneath the load through orbit, skips and restoration',()=>{
    const root=weatherHull(navalModel(navalRegister.find(unit=>unit.model===id)))
    skySheen(root)
    const shader={...ShaderLib.standard,uniforms:{}}
    root.children[0].material.onBeforeCompile(shader)
    const {loadPose,loadPatch}=shader.uniforms
    const {animate,detail}=root.userData
    const load=root.getObjectByName(label)
    const second=shader.uniforms.towPatch?.value
    const tow={jeanne:-8.1,tourville:4.97}[id]
    assert.equal(!!second,tow!==undefined)
    if(second)assert.ok(Math.abs(second.x+z-tow)<1e-6)
    const strength=loadPatch.value.w
    assert.equal(loadPatch.value.x,height)
    assert.ok(strength>0)
    let distance=0
    const start=loadPose.value.clone()
    root.rotation.set(.22,-1.82,.09)
    for(const time of [0,.25,3,6,11.99,3006,2,0]){
      animate(time)
      root.updateMatrixWorld()
      const expected=new Vector3(x,0,z).applyMatrix4(load.matrix)
      const axis=new Vector3(1,0,0).transformDirection(load.matrix)
      const pose=loadPose.value
      assert.ok(Math.hypot(pose.x-expected.x,pose.y-expected.z,pose.z-axis.x,pose.w-axis.z)<1e-6)
      distance=Math.max(distance,Math.hypot(pose.x-start.x,pose.y-start.y))
    }
    assert.ok(distance>(id==='kondor'?1.89:2))
    assert.deepEqual(loadPose.value,start)
    detail(false)
    assert.equal(loadPatch.value.w,0)
    const advanced=['agosta','frosch'].includes(id)?3:6
    animate(advanced)
    assert.deepEqual(loadPose.value,start)
    detail(true)
    animate(advanced)
    assert.equal(loadPatch.value.w,strength)
    assert.notDeepEqual(loadPose.value,start)
    root.children.forEach(o=>{o.geometry.dispose();o.material.dispose()})
  })
}

test('Agosta keeps both rollers in step with the trolley and hides the whole unit together',()=>{
  const root=navalModel(navalRegister.find(v=>v.model==='agosta'))
  const deck=root.children.find(o=>o.userData.fitting)
  const bones=deck.skeleton.bones
  const cart=bones.find(b=>b.name==='Sail loft trolley')
  const rollers=bones.filter(b=>b.name.startsWith('Quay roller'))
  assert.equal(rollers.length,2)
  const offsets=rollers.map(w=>w.position.clone().sub(cart.position))
  const start=cart.position.z
  const axle=new Vector3(1,0,0)
  for(let frame=0;frame<=288;frame++){
    root.userData.animate(frame/24)
    const angle=(cart.position.z-start)/.17
    for(const [i,w] of rollers.entries()){
      assert.ok(w.position.clone().sub(cart.position).distanceTo(offsets[i])<1e-5)
      assert.ok(w.quaternion.angleTo(w.quaternion.clone().setFromAxisAngle(axle,angle))<1e-5)
    }
  }
  root.userData.detail(false)
  assert.equal(deck.geometry.drawRange.count,0)
  assert.equal(deck.visible,false)
  root.userData.detail(true)
  assert.equal(deck.geometry.drawRange.count,deck.geometry.index.count)
  root.children.forEach(o=>{o.geometry.dispose();o.material.dispose()})
})

for(const [id,label,radii,retained] of [
  // The two French rigs start two seconds into their stroke.
  ['clemenceau','Tracteur',[.48,.48],{originZ:41,travel:17}],
  ['ouragan','Well cradle and landing craft',[.39,.39,.39,.39],{originZ:21,travel:10}],
  ['frosch','Stores lorry',[.46,.46],{originZ:-11,travel:8,phase:3}],
  ['kondor','Buoy carriage',[.19,.19],{originZ:20.4,travel:1.9,phase:0,rail:.117}],
  ['jeanne','Tracteur et hélicoptère',[.38,.32,.36,.36]],
  ['tourville','Tracteur et remorque',[.392,.392,.323]]
]){
  test(id+' wheels roll with the load and '+(retained?'freeze':'disappear')+' together at distance',()=>{
    const root=navalModel(navalRegister.find(v=>v.model===id))
    const deck=root.getObjectByName('Working deck')
    const {bones}=deck.skeleton
    const i=bones.findIndex(b=>b.name===label)
    assert.ok(i>=0)
    const body=bones[i],start=retained?.originZ??body.position.z
    const wheels=bones.slice(i+1,i+1+radii.length)
    assert.equal(wheels.length,radii.length)
    const offsets=wheels.map(w=>w.position.clone().sub(body.position))
    const axis=new Vector3(1,0,0)
    for(let frame=0;frame<=288;frame++){
      root.userData.animate(frame/24)
      // Check the authored curve at each 8 Hz key and tyre travel on every frame.
      if(retained&&frame%3===0){
        const phase=(frame/24+(retained.phase??2))*2*Math.PI/12
        const expected=start-retained.travel*(1-Math.cos(phase))/2
        assert.ok(Math.abs(body.position.z-expected)<1e-5)
      }
      for(const [k,w] of wheels.entries()){
        assert.ok(Math.abs(offsets[k].y-radii[k]-(retained?.rail??0))<1e-5)
        assert.ok(w.position.clone().sub(body.position).distanceTo(offsets[k])<1e-5)
        const angle=(body.position.z-start)/radii[k]
        assert.ok(w.quaternion.angleTo(w.quaternion.clone().setFromAxisAngle(axis,angle))<1e-5)
      }
    }
    const g=deck.geometry
    root.userData.detail(false)
    if(retained){
      assert.equal(deck.visible,true)
      assert.equal(g.drawRange.count,g.index.count)
      const transforms=()=>bones.map(b=>[...b.position,...b.quaternion])
      const frozen=transforms()
      root.userData.animate(3)
      assert.deepEqual(transforms(),frozen)
    }else{
      for(let j=0;j<g.drawRange.count;j++){
        const part=g.attributes.skinIndex.getX(g.index.getX(j))
        assert.ok(part<i||part>i+radii.length)
      }
    }
    root.userData.detail(true)
    assert.equal(g.drawRange.count,g.index.count)
    root.children.forEach(o=>{o.geometry.dispose();o.material.dispose()})
  })
}

// The axle transforms alone cannot detect a tyre modelled off centre or
// a coarse circular profile. Check both sides against their bearing surface.
for(const [id,prefix,count,level] of [
  ['frosch','Lorry axle ',2,3.2],['kondor',/ rollers$/,2,2.267],
  ['clemenceau','Essieu ',2,16],['ouragan','Cradle axle ',4,7.12]
]){
  test(id+' keeps the tread within 6 mm of the deck or rails',()=>{
    const root=navalModel(navalRegister.find(v=>v.model===id))
    const deck=root.getObjectByName('Working deck')
    const {position,skinIndex}=deck.geometry.attributes
    const {bones}=deck.skeleton
    const tyres=[]
    for(const [index,bone] of bones.entries()){
      if(!(typeof prefix==='string'?bone.name.startsWith(prefix):prefix.test(bone.name)))continue
      for(const side of [-1,1]){
        const vertices=[]
        for(let j=0;j<position.count;j++){
          if(skinIndex.getX(j)===index&&position.getX(j)*side>0)vertices.push(j)
        }
        assert.ok(vertices.length)
        tyres.push(vertices)
      }
    }
    assert.equal(tyres.length,2*count)
    const p=new Vector3()
    let low=Infinity,high=-Infinity
    for(let frame=0;frame<=288;frame++){
      root.userData.animate(frame/24)
      root.updateMatrixWorld()
      for(const vertices of tyres){
        let gap=Infinity
        for(const j of vertices)gap=Math.min(gap,deck.getVertexPosition(j,p).y-level)
        low=Math.min(low,gap)
        high=Math.max(high,gap)
      }
    }
    assert.ok(low>-.00001&&high<.006,id+' tread gaps in metres '+[low,high])
    root.children.forEach(o=>{o.geometry.dispose();o.material.dispose()})
  })
}

test('Kaiser hose shadows fade independently and restore after a distant pass',()=>{
  const root=weatherHull(navalModel(navalRegister.find(v=>v.model==='kaiser')))
  skySheen(root)
  const shader={...ShaderLib.standard,uniforms:{}}
  root.children[0].material.onBeforeCompile(shader)
  const shade=shader.uniforms.hoseShade.value
  const {animate,detail}=root.userData
  animate(0)
  const low=shade.clone()
  assert.ok(low.x===low.y&&low.x>0)
  assert.ok(Math.abs(low.z-13.8)<.001&&low.w===-8)
  animate(3)
  assert.ok(shade.x>shade.y&&shade.x<low.x)
  animate(9)
  assert.ok(shade.x<shade.y)
  detail(false)
  animate(6)
  assert.deepEqual(shade.toArray(),[0,0,0,0])
  detail(true)
  animate(6)
  assert.ok(shade.x===shade.y&&shade.x>0&&shade.x<low.x/2)
  animate(12)
  assert.deepEqual(shade,low)
  root.children.forEach(o=>{o.geometry.dispose();o.material.dispose()})
})

for(const [id,peak] of [['nanuchka',3],['piast',6]]){
  test(id+' shade weakens on lift and stays off while distant',()=>{
    const root=weatherHull(navalModel(navalRegister.find(v=>v.model===id)))
    skySheen(root)
    const shader={...ShaderLib.standard,uniforms:{}}
    root.children[0].material.onBeforeCompile(shader)
    const {loadPatch,loadPose}=shader.uniforms
    const {animate,detail}=root.userData
    const low=loadPatch.value.w,center=loadPose.value.clone()
    animate(peak)
    const high=loadPatch.value.w
    assert.deepEqual(loadPose.value,center)
    assert.ok(high>0&&high<low*.4)
    detail(false)
    animate(4)
    assert.equal(loadPatch.value.w,0)
    detail(true)
    assert.equal(loadPatch.value.w,high)
    animate(peak*2)
    assert.equal(loadPatch.value.w,low)
    root.children.forEach(o=>{o.geometry.dispose();o.material.dispose()})
  })
}
