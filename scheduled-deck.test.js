import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,ShaderLib,Triangle,Vector3} from 'three'
import {historical} from './historical.js'
import {vesselFor,fleets} from './regions.js'
import {scheduledSite} from './models/scheduled-deck.js'
import {deckFocus,deckDistance,deckYaw} from './models/naval.js'
import {weatherHull} from './weathering.js'

const scheduled=['P5','P6','C06','P7','C05']
test('Deck detail stays on the seven scheduled exteriors across changes of period and traffic',()=>{
  assert.deepEqual(fleets.flat().filter(scheduledSite).map(v=>v.name),['Victor III','Boris Chilikin','Krivak I','Invincible','Iowa','Fort Grange','Oberon'])
  for(const id of [...scheduled,'P9','C04']){
    const unit=vesselFor({region:2},id)
    assert.equal(unit.model,undefined)
    assert.ok(deckFocus(unit,'detail').every(Number.isFinite))
    assert.equal(deckFocus(unit,'pennant'),undefined)
    assert.equal(deckDistance(unit,'detail'),scheduledSite(unit).distance)
    assert.equal(deckYaw(unit,'detail'),scheduledSite(unit).yaw)
    assert.equal(historical(unit,1944).userData.animate,undefined)
    const custom=vesselFor({region:2,transit:'transit-nimitz'},id)
    if(id.startsWith('C'))assert.equal(custom,unit)
    else{
      assert.equal(scheduledSite(custom),undefined)
      assert.ok(deckFocus(custom,'detail'))
    }
  }
})

for(const id of scheduled){
  const unit=vesselFor({region:2},id)
  test(unit.name+' carries its fittings on solid deck with room for animation',()=>{
    const hull=historical(unit,1987).children[0]
    const {lamp,mount}=scheduledSite(unit)
    const {position}=hull.geometry.attributes
    const [a,y,c]=lamp
    if(mount)assert.ok(new Vector3(a,y,c).distanceTo(new Vector3(...mount))>2.46)
    const roof=[],normal=new Vector3()
    const pads=mount?[[lamp,.96,.5],[mount,1.5,1.4]]:[[lamp,.96,.5]]
    const clearances=pads.map(([[x,y,z],r])=>
      new Box3(new Vector3(x-r,y+.001,z-r),new Vector3(x+r,y+2.5,z+r)))
    for(let i=0;i<position.count;i+=3){
      const tri=new Triangle().setFromAttributeAndIndices(position,i,i+1,i+2)
      for(const box of clearances)assert.ok(!box.intersectsTriangle(tri),'blocked by triangle '+i/3)
      if(tri.getNormal(normal).y>.99&&[tri.a,tri.b,tri.c].every(p=>Math.abs(p.y-y)<.001))roof.push(tri)
    }
    for(const [[x,h,z],,r] of pads){
      for(let i=0;i<48;i++){
        const t=i*Math.PI/24,point=new Vector3(x+r*Math.cos(t),h,z+r*Math.sin(t))
        assert.ok(roof.some(tri=>tri.containsPoint(point)),'unsupported edge '+i)
      }
    }
  })
  test(unit.name+' follows the presentation clock, power and distance without losing phase',()=>{
    const root=weatherHull(historical(unit,1987)),hull=root.children[0]
    const {detail,animate,setDamage}=root.userData
    const group=hull.getObjectByName('Deck lighting')
    const head=group.getObjectByName('lamp'),pod=group.getObjectByName('pod')
    assert.equal(!!pod,!!scheduledSite(unit).mount)
    const shaft=head.children[0]
    const pose=()=>pod?[head.rotation.y,pod.rotation.y]:[head.rotation.y]
    const shader={...ShaderLib.standard,uniforms:{}}
    hull.material.onBeforeCompile(shader)
    const {lampPower,lampSweep}=shader.uniforms
    assert.equal(lampPower,shaft.material.uniforms.lampPower)
    assert.deepEqual(head.position.toArray(),scheduledSite(unit).lamp)
    animate(1)
    const first=pose()
    animate(4)
    const second=pose()
    for(let i=0;i<first.length;i++)assert.notEqual(first[i],second[i])
    setDamage(1)
    animate(4)
    assert.equal(lampPower.value,.24)
    const dim=pose()
    setDamage(2)
    animate(1)
    const parked=pose()
    assert.equal(shaft.visible,false)
    assert.equal(lampPower.value,0)
    animate(4)
    assert.deepEqual(pose(),parked)
    for(let i=0;i<first.length;i++)assert.ok(Math.abs(dim[i]-parked[i]-.24*(second[i]-parked[i]))<1e-8)
    detail(false)
    setDamage(0)
    animate(1)
    assert.deepEqual(pose(),parked)
    assert.equal(group.visible,false)
    assert.equal(lampSweep.value.z,0)
    detail(true)
    animate(1)
    assert.deepEqual(pose(),first)
    assert.ok(group.visible&&shaft.visible)
    assert.equal(lampPower.value,1)
    assert.equal(lampSweep.value.z,1)
    let released=0
    group.traverse(o=>{
      if(o.isMesh)for(const resource of [o.geometry,o.material])
        resource.addEventListener('dispose',()=>released++)
    })
    hull.geometry.dispose()
    assert.equal(released,4)
  })
}
