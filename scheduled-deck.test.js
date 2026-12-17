import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,ShaderLib,Triangle,Vector3} from 'three'
import {historical} from './historical.js'
import {vesselFor,fleets} from './regions.js'
import {scheduledSite} from './models/scheduled-deck.js'
import {deckFocus,deckDistance,deckYaw} from './models/naval.js'
import {weatherHull} from './weathering.js'

// Extra clearance above the cheeks for the moving radome at maximum lift.
const domeRadius=.76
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
    const {lamp,mount,figure,mountScale:scale=1}=scheduledSite(unit)
    const {position}=hull.geometry.attributes
    const [a,y,c]=lamp
    if(mount)assert.ok(new Vector3(a,y,c).distanceTo(new Vector3(...mount))>2.46)
    const roof=[],normal=new Vector3()
    const pads=mount?[[lamp,.96,.5],[mount,1.98*scale,1.4*scale]]:[[lamp,.96,.5]]
    const clearances=pads.map(([[x,y,z],r])=>
      new Box3(new Vector3(x-r,y+.001,z-r),new Vector3(x+r,y+2.5*(r>1?scale:1),z+r)))
    // Only the tilting radome projects above the lower swept box.
    if(figure==='merlin'){
      const [x,y,z]=mount
      clearances.push(new Box3(new Vector3(x-domeRadius,y+2.5,z-domeRadius),new Vector3(x+domeRadius,y+3.05,z+domeRadius)))
    }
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

for(const [id,figure,beats] of [['P5','merlin',2],['P6','merlin',1],['C06','skua',3]]){
  test(vesselFor({region:2},id).name+' '+figure+' keeps its local pivot and independent art channels in one opaque draw',()=>{
    const unit=vesselFor({region:2},id)
    const {mountScale:scale=1,baseMesh,mount}=scheduledSite(unit)
    assert.equal(scheduledSite(unit).figure,figure)
    if(id==='C06')assert.ok(mount[0]===0&&mount[2]>0)
    else assert.equal(baseMesh,'locker')
    const root=weatherHull(historical(unit,1987))
    const {animate,detail,setDamage}=root.userData
    const group=root.getObjectByName('Deck lighting')
    const solid=group.children[0]
    const [lamp,base,pod,crest]=solid.skeleton.bones
    assert.equal(crest.parent,pod)
    assert.equal(solid.geometry.groups.length,0)
    assert.ok(solid.geometry.index.count/3<=3200)
    const {skinIndex,skinWeight}=solid.geometry.attributes
    const slots=new Set()
    for(let i=0;i<skinIndex.count;i++){
      slots.add(skinIndex.getX(i))
      assert.equal(skinWeight.getX(i),1)
    }
    assert.deepEqual([...slots],[0,1,2,3])
    function pose(t,override){
      animate(t,override)
      root.updateMatrixWorld(true)
      return [lamp.rotation.y,pod.rotation.y,crest.rotation.x]
    }
    // The clearance probe above uses a square prism. A circular footprint
    // inside it stays clear for any turn, including a hand-posed preview.
    const point=new Vector3()
    for(let step=0;step<=16;step++){
      pose(0,{lift:step/8-1})
      for(let i=0;i<skinIndex.count;i++){
        const part=skinIndex.getX(i)
        if(part<2)continue
        point.fromBufferAttribute(solid.geometry.attributes.position,i)
        if(part===3)point.applyMatrix4(crest.matrix)
        point.divideScalar(scale)
        const limit=point.y+.46>=2.5 ? domeRadius : 1.98
        assert.ok(Math.hypot(point.x,point.z)<=limit)
        assert.ok(point.y>=0&&point.y+.46<(figure==='merlin'?3.05:2.5))
      }
    }
    if(figure==='merlin'){
      // Check the packed skin, not just the rotation of an empty pivot.
      // At fixed yaw, the crown swings aft as the barrel tips rise.
      const tip=new Vector3(),crown=new Vector3()
      const position=solid.geometry.attributes.position
      let top=-1,muzzle=-1
      for(let i=0;i<position.count;i++){
        if(skinIndex.getX(i)!==3)continue
        if(position.getY(i)>1.45)top=i
        if(position.getZ(i)<-1.58)muzzle=i
      }
      assert.ok(top>=0&&muzzle>=0,'dome and barrel tips belong to the moving part')
      pose(0,{turn:0,lift:-1})
      solid.getVertexPosition(top,crown)
      solid.getVertexPosition(muzzle,tip)
      pose(0,{turn:0,lift:1})
      assert.ok(solid.getVertexPosition(top,point).distanceTo(crown)>.45)
      assert.ok(solid.getVertexPosition(muzzle,point).y-tip.y>.5)
    }
    const rest=pose(0)
    let maxima=0
    const pivot=new Vector3()
    for(let i=0;i<288;i++){
      const prev=pose((i+287)%288/24)[2]
      const angle=pose(i/24)[2]
      if(id==='C06')assert.ok(Math.cos(pod.rotation.y)<-.8,'Krivak upper gun faces aft')
      const centre=base.getWorldPosition(pivot)
      centre.y+=1.51*scale
      assert.ok(crest.getWorldPosition(new Vector3()).distanceTo(centre)<1e-5)
      if(angle>prev&&angle>=pose((i+1)/24)[2])maxima++
    }
    assert.equal(maxima,beats)
    assert.deepEqual(pose(12),rest)
    assert.deepEqual(pose(0,{turn:NaN,lift:Infinity}),rest)
    const low=pose(2,{turn:1,lift:-1}),high=pose(2,{turn:1,lift:1})
    assert.deepEqual(low.slice(0,2),high.slice(0,2))
    assert.ok(low[2]<high[2])
    assert.deepEqual(high,pose(2,{turn:4,lift:4}))
    assert.equal(pose(2,{turn:-1,lift:1})[2],high[2])
    detail(false)
    assert.deepEqual(pose(4),pose(8))
    detail(true)
    setDamage(2)
    const parked=pose(2,{turn:1,lift:1})
    assert.deepEqual(parked,pose(8,{turn:-1,lift:-1}))
    setDamage(1)
    const dim=pose(2,{turn:1,lift:1})
    assert.ok(Math.abs(dim[2]-parked[2]-.24*(high[2]-parked[2]))<1e-8)
    setDamage(0)
    assert.deepEqual(pose(0),rest)
    root.children[0].geometry.dispose()
  })
}
