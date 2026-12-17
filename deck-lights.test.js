import {weatherHull} from './weathering.js'
import {Box3,ShaderLib,Triangle,Vector3} from 'three'
import test from 'node:test'
import assert from 'node:assert/strict'
import {navalRegister} from './naval-register.js'
import {deckFocus,deckDistance,deckYaw,navalModel} from './models/naval.js'
import sites from './models/anchors.json' with {type:'json'}
import figures from './models/deck-pair.json' with {type:'json'}
import outfit from './models/outfit.json' with {type:'json'}

test('Exterior fittings follow the art clock, cull together and release with the hull',()=>{
  let lights=0,mounts=0
  for(const unit of navalRegister){
    const root=navalModel(unit)
    const group=root.getObjectByName('Deck lighting')
    const {animate,detail}=root.userData
    const site=sites[unit.model]
    assert.equal(!!group,unit.kind==='ship',unit.model)
    let releases=0
    if(group){
      lights++
      const head=group.getObjectByName('lamp'),pod=group.getObjectByName('pod')
      assert.deepEqual(head.position.toArray(),site.lamp)
      assert.equal(!!pod,!!site.mount)
      const meshes=[]
      group.traverse(o=>{
        if(!o.isMesh)return
        meshes.push(o)
        o.geometry.addEventListener('dispose',()=>releases++)
        o.material.addEventListener('dispose',()=>releases++)
      })
      assert.equal(meshes.length,2)
      const ornament=site.figure?figures[site.figure].triangles+figures[site.figure+'_top'].triangles:
        pod?outfit[site.coverMesh].triangles:0
      assert.equal(meshes[0].geometry.index.count/3,outfit[site.lightMesh??'lamp'].triangles+
        ornament+(pod?outfit[site.baseMesh??'plinth'].triangles:0))
      assert.equal(meshes[1].geometry.index.count/3,34)
      const pose=()=>[head.rotation.y,pod?.rotation.y]
      const rest=pose()
      animate(3)
      assert.notEqual(head.rotation.y,rest[0])
      if(pod){
        mounts++
        const [x,y,z]=site.mount
        assert.deepEqual(pod.position.toArray(),[x,y+.46,z])
        assert.deepEqual(group.getObjectByName('plinth').position.toArray(),site.mount)
        assert.notEqual(pod.rotation.y,rest[1])
        animate(3,{turn:1})
        const right=pose()
        animate(3,{turn:4})
        assert.deepEqual(pose(),right)
        animate(3,{turn:-1})
        assert.ok(pod.rotation.y<right[1])
        assert.equal(head.rotation.y,right[0])
      }
      const frozen=pose()
      detail(false)
      assert.equal(group.visible,false)
      animate(12,{turn:0})
      assert.deepEqual(pose(),frozen)
      detail(true)
      assert.equal(group.visible,true)
      animate(12)
      assert.deepEqual(pose(),rest)
      animate(1)
      animate(0,{turn:NaN})
      assert.deepEqual(pose(),rest)
    }
    root.children.forEach(o=>{o.geometry.dispose();o.material.dispose()})
    assert.equal(releases,group?4:0)
  }
  assert.deepEqual([lights,mounts],[129,62])
})


test('Hull condition drives glass, shaft and deck poses through LOD and rewind',()=>{
  for(const unit of navalRegister.filter(v=>v.kind==='ship')){
    const root=weatherHull(navalModel(unit))
    const {animate,setDamage,detail}=root.userData
    const group=root.getObjectByName('Deck lighting')
    const head=group.getObjectByName('lamp'),pod=group.getObjectByName('pod')
    const shaft=head.children.find(o=>o.isMesh)
    const level=shaft.material.uniforms.lampPower
    const shader={...ShaderLib.standard,uniforms:{}}
    group.children[0].material.onBeforeCompile(shader)
    assert.equal(shader.uniforms.lampPower,level)
    const angles=()=>[head.rotation.y,pod?.rotation.y??0]
    animate(4,{turn:1})
    const full=angles()
    detail(false)
    setDamage(2)
    detail(true)
    animate(4,{turn:1})
    const off=angles()
    assert.equal(shaft.visible,false)
    assert.equal(level.value,0)
    animate(9,{turn:-1})
    assert.deepEqual(angles(),off)
    setDamage(1)
    animate(4,{turn:1})
    assert.equal(shaft.visible,true)
    assert.equal(level.value,.24)
    angles().forEach((v,i)=>assert.ok(Math.abs(v-off[i]-.24*(full[i]-off[i]))<1e-10))
    setDamage(0)
    animate(4,{turn:1})
    assert.deepEqual(angles(),full)
    assert.equal(level.value,1)
    root.children.forEach(o=>{o.geometry.dispose();o.material.dispose()})
  }
})

test('deck light spill follows the lens on the correct receiver through power changes and zoom',()=>{
  const lights=new Set(),covers=new Set()
  for(const unit of navalRegister.filter(v=>v.kind==='ship')){
    const root=weatherHull(navalModel(unit))
    const {animate,setDamage,detail}=root.userData
    const site=sites[unit.model]
    const group=root.getObjectByName('Deck lighting')
    const head=group.getObjectByName('lamp')
    const shaft=head.children.find(o=>o.isMesh)
    const shader={...ShaderLib.standard,uniforms:{}}
    root.children[0].material.onBeforeCompile(shader)
    const {lampSite,lampSweep,lampPower,deckFacing}=shader.uniforms
    assert.deepEqual(lampSite.value.toArray(),site.lamp)
    assert.equal(lampPower,shaft.material.uniforms.lampPower)
    assert.match(shader.fragmentShader,/lampPower\*glow/)
    if(['tromp','suffren'].includes(unit.model))assert.ok(shader.uniforms.loadPose)
    lights.add(site.lightMesh??'lamp')
    if(site.mount)covers.add(site.figure??site.coverMesh)
    const pod=group.getObjectByName('pod')
    function checkContact(){
      if(!pod)return assert.equal(deckFacing.value.length(),0)
      const facing=new Vector3(0,0,-1).applyQuaternion(pod.quaternion)
      assert.ok(Math.hypot(deckFacing.value.x-facing.x,deckFacing.value.y-facing.z)<1e-6,unit.model)
    }
    for(const t of [1,5,9,12,1]){
      animate(t)
      checkContact()
      const axis=new Vector3(0,0,-1).applyQuaternion(head.quaternion)
      assert.ok(Math.hypot(lampSweep.value.x-axis.x,lampSweep.value.y-axis.z)<1e-6)
    }
    detail(false)
    setDamage(2)
    animate(6)
    assert.equal(lampSweep.value.z,0)
    assert.equal(lampPower.value,0)
    detail(true)
    animate(6)
    checkContact()
    assert.equal(lampSweep.value.z,1)
    assert.equal(lampPower.value,0)
    setDamage(1)
    assert.equal(lampPower.value,.24)
    root.children.forEach(o=>{o.geometry.dispose();o.material.dispose()})
  }
  assert.deepEqual(lights,new Set(['brass_lamp','hood_lamp','box_lamp','lamp']))
  assert.deepEqual(covers,new Set(['canvas_pod','merlin','kite','skua','gannet','tern','osprey','fulmar','cormorant']))
})

test('Lamp pose is independent of the cover and returns to its loop on every surface ship',()=>{
  for(const unit of navalRegister.filter(v=>v.kind==='ship')){
    const root=navalModel(unit)
    const {animate,setDeckDamage,detail}=root.userData
    const group=root.getObjectByName('Deck lighting')
    const head=group.getObjectByName('lamp'),pod=group.getObjectByName('pod')
    const shader={...ShaderLib.standard,uniforms:{}}
    root.children[0].material.onBeforeCompile(shader)
    const {deckBase,deckCabinet,lampSweep}=shader.uniforms
    assert.equal(deckCabinet.value.x>0,sites[unit.model].baseMesh==='locker',unit.model)
    const base=sites[unit.model].mount
    assert.deepEqual(deckBase.value.toArray(),base?[...base,sites[unit.model].baseMesh==='light_plinth' ? .82/1.38 : 1]:[0,0,0,0])
    const pose=()=>[head.rotation.y,pod?.rotation.y]
    animate(3)
    const clock=pose()
    animate(3,{lampTurn:1})
    const right=pose()
    assert.equal(right[1],clock[1])
    animate(8,{lampTurn:3,turn:-1})
    assert.equal(head.rotation.y,right[0])
    animate(3,{lampTurn:-1})
    assert.ok(head.rotation.y<right[0])
    const left=pose()
    const axis=new Vector3(0,0,-1).applyQuaternion(head.quaternion)
    assert.ok(Math.hypot(lampSweep.value.x-axis.x,lampSweep.value.y-axis.z)<1e-6)
    detail(false)
    animate(7,{lampTurn:0})
    assert.deepEqual(pose(),left)
    detail(true)
    setDeckDamage(2)
    animate(3,{lampTurn:1})
    const off=pose()
    animate(3,{lampTurn:-1})
    assert.deepEqual(pose(),off)
    setDeckDamage(1)
    animate(3,{lampTurn:1})
    assert.ok(Math.abs(head.rotation.y-off[0]-.24*(right[0]-off[0]))<1e-10)
    setDeckDamage(0)
    for(const value of [NaN,Infinity,undefined,null]){
      animate(3,{lampTurn:value})
      assert.deepEqual(pose(),clock)
    }
    root.children.forEach(o=>{o.geometry.dispose();o.material.dispose()})
  }
})

test('Mount view frames only the paired 1987 crossings and each pose restores after zoom',()=>{
  const loops=new Set()
  for(const unit of navalRegister){
    const id=unit.model,site=sites[id],pin=deckFocus(unit,'mount')
    const active=unit.year===1987&&!!site?.mount
    assert.equal(!!pin,active,id)
    assert.equal(!!site?.figure,active,id)
    if(!active)continue
    const [x,y,z]=site.mount
    assert.deepEqual(pin,[x,y+(['merlin','cormorant'].includes(site.figure)?1.48:1.04),z])
    assert.ok(Number.isFinite(deckYaw(unit,'mount'))&&deckDistance(unit,'mount')>6)
    const root=navalModel(unit),{animate,detail,setDeckDamage}=root.userData
    const rig=root.getObjectByName('Deck lighting')
    const {geometry,skeleton}=rig.children[0]
    const [lamp,,pod,crest]=skeleton.bones
    assert.equal(crest.parent,pod)
    const pose=(t,override)=>{
      animate(t,override)
      return [lamp.rotation.y,pod.rotation.y,crest.rotation.x]
    }
    const start=pose(0)
    loops.add(JSON.stringify(start.slice(1)))
    assert.deepEqual(pose(12),start)
    const low=pose(2,{lift:-1}),high=pose(2,{lift:1})
    assert.deepEqual(low.slice(0,2),high.slice(0,2))
    assert.ok(low[2]<high[2])
    detail(false)
    assert.equal(rig.visible,false)
    assert.deepEqual(pose(6),high)
    detail(true)
    setDeckDamage(2)
    assert.deepEqual(pose(2,{lift:1}),pose(7,{lift:-1}))
    setDeckDamage(0)
    assert.deepEqual(pose(0),start)
    // A circular bound stays inside the clearance box through every turn.
    const radius=1.65
    const height=['merlin','cormorant'].includes(site.figure)?3.05:2.5
    const {position,skinIndex}=geometry.attributes
    const point=new Vector3()
    for(let j=0;j<=16;j++){
      animate(0,{lift:j/8-1})
      crest.updateMatrix()
      for(let i=0;i<position.count;i++){
        const part=skinIndex.getX(i)
        if(part<2)continue
        point.fromBufferAttribute(position,i)
        if(part===3)point.applyMatrix4(crest.matrix)
        assert.ok(Math.hypot(point.x,point.z)<=radius&&point.y>=0&&point.y+.46<height,id)
      }
    }
    const box=new Box3(new Vector3(x-radius,y+.001,z-radius),new Vector3(x+radius,y+height,z+radius))
    const g=root.children[0].geometry,tri=new Triangle(),index=g.index.array
    for(let i=0;i<index.length;i+=3){
      tri.setFromAttributeAndIndices(g.attributes.position,index[i],index[i+1],index[i+2])
      assert.ok(!box.intersectsTriangle(tri),id+' blocked by hull triangle '+i/3)
    }
    const deck=root.getObjectByName('Working deck')
    const bounds=deck.skeleton.bones.map(()=>new Box3())
    const a=deck.geometry.attributes
    for(let i=0;i<a.position.count;i++)
      bounds[a.skinIndex.getX(i)].expandByPoint(point.fromBufferAttribute(a.position,i))
    for(let i=0;i<96;i++){
      animate(i/8)
      deck.skeleton.bones.forEach((bone,j)=>{
        bone.updateMatrix()
        const part=bounds[j].clone().applyMatrix4(bone.matrix).expandByScalar(.2)
        assert.ok(!part.intersectsBox(box),id+' overlap with '+bone.name)
      })
    }
    root.children.forEach(o=>{o.geometry.dispose();o.material.dispose()})
  }
  assert.equal(loops.size,58)
})

test('A hull-local art cue follows the correct pivot and yields to manual channels',()=>{
  let paired=0,lights=0
  for(const unit of navalRegister.filter(v=>v.kind==='ship')){
    const root=navalModel(unit)
    const {animate,setDeckDamage,detail}=root.userData
    const site=sites[unit.model]
    const rig=root.getObjectByName('Deck lighting')
    const lamp=rig.getObjectByName('lamp'),pod=rig.getObjectByName('pod'),upper=rig.getObjectByName('crest')
    const read=()=>[lamp.rotation.y,pod?.rotation.y,upper?.rotation.x]
    const look=(track,extra)=>{animate(2,{track,...extra});return read()}
    const idle=look()
    const [x,y,z]=site.lamp
    const side=Math.sign(x)
    const lightPoint=new Vector3(x+side*10,y,z-2)
    const aim=look(lightPoint)
    assert.ok(Math.abs(aim[0]+side*Math.atan2(10,2))<1e-6,unit.model)
    assert.equal(look(lightPoint,{lampTurn:0})[0],-side*Math.PI/2)
    assert.equal(look(new Vector3(x,y+2,z))[0],idle[0])
    assert.deepEqual(look({x,y,z:NaN}),idle)
    lights++
    if(upper){
      const [mx,my,mz]=site.mount
      const pivot=new Vector3(mx,my+.46+upper.position.y,mz)
      const home=mx<0?1.1:-1.1
      for(const u of [-1,0,1]){
        const yaw=home+u*.51,tilt=.15+u*.12
        const axis=new Vector3(-Math.sin(yaw),Math.tan(tilt),-Math.cos(yaw)).normalize()
        const point=pivot.clone().addScaledVector(axis,75)
        const angles=look(point)
        const forward=new Vector3(0,0,-1).applyQuaternion(upper.quaternion).applyQuaternion(pod.quaternion)
        assert.ok(forward.distanceTo(axis)<1e-6,unit.model)
        assert.equal(look(point,{lift:0})[1],angles[1])
        assert.equal(look(point,{turn:0})[2],angles[2])
        assert.deepEqual(look(point),angles)
        detail(false)
        assert.deepEqual(look(),angles)
        detail(true)
        setDeckDamage(2)
        assert.deepEqual(look(point),look())
        setDeckDamage(0)
        assert.deepEqual(look(point),angles)
        assert.deepEqual(look(),idle)
      }
      assert.deepEqual(look(pivot).slice(1),idle.slice(1))
      paired++
    }
    rig.children[0].geometry.dispose()
    rig.children[0].material.dispose()
  }
  assert.deepEqual([lights,paired],[129,58])
})

test('Perry and Knox use distinct aft platforms and the fleet uses the intended foundation sizes',()=>{
  assert.deepEqual(sites.perry.mount,[0,11.09,22.5])
  assert.deepEqual(sites.knox.mount,[0,5.5,54.5])
  for(const [model,site] of Object.entries(sites)){
    if(!site.figure)continue
    assert.equal(site.baseMesh==='light_plinth',['gannet','osprey'].includes(site.figure),model)
    assert.equal(site.baseMesh==='locker',site.figure==='merlin',model)
    assert.equal(site.baseMesh==='skirt',['kite','skua'].includes(site.figure),model)
    assert.ok(figures[site.figure].triangles+figures[site.figure+'_top'].triangles<=2100,model)
  }
})

test('Cabinet contact follows the eight bottom corners of the packed Blender mesh',()=>{
  const root=navalModel(navalRegister.find(v=>v.model==='perry'))
  const shader={...ShaderLib.standard,uniforms:{}}
  root.children[0].material.onBeforeCompile(shader)
  const {x,y,z:cut}=shader.uniforms.deckCabinet.value
  const {position,skinIndex}=root.getObjectByName('Deck lighting').children[0].geometry.attributes
  const corners=new Set()
  const key=(a,b)=>[a,b].map(v=>Math.round(v*1000)).join(',')
  for(let i=0;i<position.count;i++){
    if(skinIndex.getX(i)===1&&Math.abs(position.getY(i))<.001)
      corners.add(key(position.getX(i),position.getZ(i)))
  }
  const expected=new Set()
  for(const a of [-1,1])for(const b of [-1,1]){
    expected.add(key(a*x,b*(y-cut)))
    expected.add(key(a*(x-cut),b*y))
  }
  assert.equal(expected.size,8)
  assert.deepEqual(corners,expected)
  root.children.forEach(o=>{o.geometry.dispose();o.material.dispose()})
})
