import test from 'node:test'
import assert from 'node:assert/strict'
import {navalRegister,crossingHull,waveTwo,northernPatrol,northernSubs,waveSixSurface,portugueseStudies,supportStudies,coastalSix,balticDecks,balticNorth} from './naval-register.js'
import {startEncounter,planFor} from './planner.js'
import {fleets,vesselFor,regions} from './regions.js'
import {encodeBattle,decodeBattle,record} from './single-check.js'
import {step} from './sim.js'
import {respond} from './combat-watch.js'
import {navalModel,deckFocus,deckDistance} from './models/naval.js'
import {weatherHull} from './weathering.js'
import {transitOrbit} from './scale.js'
import {Vector3,Matrix4} from 'three'

test('Coastal transit options do not replace the standard fleet',()=>{
  assert.equal(new Set(navalRegister.map(v=>v.model)).size,174)
  assert.deepEqual(regions.map(r=>navalRegister.filter(v=>v.year===r.year).length),[9,9,147,9])
  for(const key of ['','transit-constructor','transit-__proto__',null])assert.equal(crossingHull(key),undefined)
  const s=startEncounter(5,false,0,true,true)
  assert.equal(vesselFor(s.battle.c,'P6'),fleets[2][6])
  assert.equal(s.battle.c.transit,undefined)
  assert.equal(vesselFor({region:0,transit:'transit-oscar'},'P6'),fleets[0][6])
})

for(const unit of navalRegister){
  test(unit.name+' crosses, moves and reloads from the original orders',()=>{
    const mode='transit-'+unit.model
    for(const [seed,outer] of [[5,false],[1987,true]]){
      const inputs=[[0,mode,2+Number(outer),'manual']]
      const s=startEncounter(seed,outer,1,true,mode,'manual')
      if(s.battle.wake)s.battle.wake.automatic=true
      const v=s.contacts.find(v=>v.role==='Traffic'),x=v.x
      assert.equal(vesselFor(s.battle.c,v.id),unit)
      const region=s.battle.c.region
      assert.equal(regions[region].year,unit.year)
      assert.equal(vesselFor(s.battle.c,'Sable'),fleets[region][3])
      assert.equal(vesselFor(s.battle.c,'C05'),fleets[region][1])
      assert.equal(v.kind,unit.kind)
      const plan=planFor(seed,mode,{outer,helm:'manual'})
      assert.equal(plan.opens,s.battle.traffic.opens)
      assert.equal(plan.opens-plan.closes,55+Math.round(unit.length*.19))
      record(inputs,s,'select',v.id)
      s.battle.selected=v.id
      for(let i=0;i<10;i++){step(s);respond(s)}
      assert.notEqual(v.x,x)
      const copy=decodeBattle(encodeBattle(s,inputs)).state
      assert.deepEqual(copy,s)
    }
  })
  test(unit.name+' keeps waterline, paint and distant hull detail',()=>{
    const m=weatherHull(navalModel(unit))
    assert.equal(m.children.length,waveTwo.includes(unit)?3:2)
    const g=m.children[0].geometry
    assert.ok(g.boundingBox.min.y<0&&g.boundingBox.max.y>0)
    assert.ok(Math.abs(g.boundingBox.max.z-g.boundingBox.min.z-unit.length)<3)
    assert.ok(g.index.array.every(i=>i<g.attributes.position.count))
    assert.equal(g.attributes.position.count,g.attributes.color.count)
    m.userData.detail(false)
    assert.ok(g.drawRange.count>0&&g.drawRange.count<g.index.count)
    m.userData.detail(true)
    assert.equal(g.drawRange.count,g.index.count)
    m.userData.setDamage(1)
    m.children.forEach(o=>{o.material.dispose();o.geometry.dispose()})
  })
}

test('close-up deck scenes keep their complete rigs in economy mode',()=>{
  for(const unit of [...northernPatrol,...northernSubs,...waveSixSurface,...portugueseStudies,...supportStudies,...coastalSix,...balticDecks,...balticNorth]){
    const root=navalModel(unit)
    const deck=root.getObjectByName('Working deck')
    const {animate,detail}=root.userData
    const pose=()=>deck.skeleton.bones.map(b=>[...b.position,...b.quaternion])
    animate(1.25)
    const near=pose()
    detail(false)
    animate(5.75)
    assert.deepEqual(pose(),near,unit.model)
    assert.ok(deck.visible,unit.model)
    if(unit.model==='sliva'){
      const geometry=deck.geometry
      const end=geometry.drawRange.count
      assert.ok(end<geometry.index.count*.6)
      const bones=new Set()
      for(let i=0;i<end;i++)bones.add(geometry.attributes.skinIndex.getX(geometry.index.getX(i)))
      assert.equal(bones.size,deck.skeleton.bones.length)
    }else assert.equal(deck.geometry.drawRange.count,deck.geometry.index.count,unit.model)
    detail(true)
    animate(5.75)
    assert.notDeepEqual(pose(),near,unit.model)
    root.children.forEach(o=>{o.material.dispose();o.geometry.dispose()})
  }
})

test('normal quarter and broadside keep the transit outline inside the frame',()=>{
  for(const unit of navalRegister){
    const m=navalModel(unit),mesh=m.children[0]
    const p=mesh.geometry.attributes.position
    assert.ok(transitOrbit(unit.length,64)>=unit.length/2+10)
    for(const [az,el,rad] of [[2.18,.205,105],[Math.PI/2,unit.kind==='sub'?.123:.04,122]]){
      const eye=new Vector3().setFromSphericalCoords(transitOrbit(unit.length,rad),Math.PI/2-el,az)
      eye.y+=3
      const center=new Vector3(0,3,0)
      const view=new Matrix4().lookAt(eye,center,new Vector3(0,1,0)).setPosition(eye).invert()
      const point=new Vector3()
      let width=0,height=0
      for(let i=0;i<p.count;i++){
        point.fromBufferAttribute(p,i)
        if(point.y<0)continue
        point.applyMatrix4(view)
        const halfHeight=-point.z*Math.tan(23*Math.PI/180)
        width=Math.max(width,Math.abs(point.x)/(1.62*halfHeight))
        height=Math.max(height,Math.abs(point.y)/halfHeight)
      }
      assert.ok(width<.97&&height<.97,unit.name+' '+width+' '+height)
    }
    m.children.forEach(o=>{o.material.dispose();o.geometry.dispose()})
  }
})

test('existing period contacts use matching art while player boats keep their rigs',()=>{
  const models=[]
  for(const [i,fleet] of fleets.entries()){
    assert.equal(fleet[3].model,undefined)
    for(const unit of fleet){
      if(!unit.model)continue
      models.push(unit.model)
      const transit=crossingHull('transit-'+unit.model)
      assert.equal(transit.year,regions[i].year)
      for(const key of ['kind','beam','length'])assert.equal(transit[key],unit[key])
    }
  }
  assert.equal(new Set(models).size,10)
})

for(const unit of waveTwo){
  test(unit.name+' keeps the hoist pinned during flutter, pause and replay',()=>{
    const root=navalModel(unit)
    const {animate,detail}=root.userData
    const flag=root.children[1],p=flag.geometry.attributes.position
    assert.equal(p.count,100)
    assert.equal(flag.geometry.index.count,128*3)
    const rest=p.array.slice()
    animate(.36)
    const flying=p.array.slice(),version=p.data.version
    assert.notDeepEqual(rest.slice(-9,-6),flying.slice(-9,-6))
    assert.ok(flying.every(Number.isFinite))
    for(let j=0;j<5;j++)assert.deepEqual(rest.slice(j*9,j*9+3),flying.slice(j*9,j*9+3))
    animate(.36)
    assert.equal(p.data.version,version)
    detail(false)
    animate(.91)
    assert.equal(p.data.version,version)
    assert.equal(flag.visible,false)
    detail(true)
    animate(2)
    assert.deepEqual(rest,p.array)
    animate(.36)
    assert.deepEqual(flying,p.array)
    assert.equal(flag.visible,true)
    root.children.forEach(o=>{o.material.dispose();o.geometry.dispose()})
  })
}


test('pennant folds share normals at dye boundaries and leave the pose cache immutable',()=>{
  const a=navalModel(waveTwo[0]),b=navalModel(waveTwo[1])
  const {position,normal,color}=a.children[1].geometry.attributes
  const reference=b.children[1].geometry.attributes.position.array.slice()
  const first=new Vector3(),second=new Vector3()
  for(let i=0;i<=64;i++){
    a.userData.animate(i/32)
    assert.deepEqual(b.children[1].geometry.attributes.position.array,reference)
    for(let k=0;k<position.count;k++){
      assert.ok(Math.abs(first.fromBufferAttribute(normal,k).length()-1)<.025)
      assert.ok(color.getX(k)>0&&color.getY(k)>0&&color.getZ(k)>0)
    }
    for(const start of [10,25,40]){
      for(let k=start;k<start+5;k++){
        for(const attr of [position,normal]){
          first.fromBufferAttribute(attr,k)
          second.fromBufferAttribute(attr,k-5)
          assert.deepEqual(first,second)
        }
      }
    }
  }
  for(const model of [a,b])model.children.forEach(o=>{o.material.dispose();o.geometry.dispose()})
})

for(const unit of navalRegister){
  test(unit.name+' deck pose follows the clock, skips distant animation and survives a seek',()=>{
    const root=navalModel(unit)
    const deck=root.children.find(o=>o.userData.fitting)
    const pose=()=>deck.skeleton.bones.map(b=>[...b.position,...b.quaternion])
    const {animate,detail}=root.userData
    assert.ok(deckFocus(unit).every(Number.isFinite))
    assert.ok(deckDistance(unit,'detail')>0)
    assert.equal(!!deckFocus(unit,'pennant'),waveTwo.includes(unit))
    const initial=pose()
    animate(1.375)
    const action=pose()
    assert.ok(action.filter((a,i)=>a.some((v,j)=>Math.abs(v-initial[i][j])>.0001)).length>=2)
    animate(1.375)
    assert.deepEqual(pose(),action)
    detail(false)
    assert.equal(deck.visible,deck.geometry.drawRange.count>0)
    assert.ok(deck.geometry.drawRange.count<=deck.geometry.index.count)
    animate(2)
    assert.deepEqual(pose(),action)
    detail(true)
    assert.ok(deck.visible)
    assert.equal(deck.geometry.drawRange.count,deck.geometry.index.count)
    animate(12)
    assert.deepEqual(pose(),initial)
    animate(13.375)
    assert.deepEqual(pose(),action)
    let disposed=false
    deck.skeleton.dispose=()=>{disposed=true}
    root.children.forEach(o=>{o.material.dispose();o.geometry.dispose()})
    assert.ok(disposed)
  })
}

for(const id of ['nimitz','forrestal','kittyhawk','kiev']){
  test(id+' rolls both axle pairs with the chassis and culls each vehicle intact',()=>{
    const root=navalModel(navalRegister.find(unit=>unit.model===id))
    const hull=root.children[0].material
    const deck=root.children.find(child=>child.userData.fitting)
    const bones=deck.skeleton.bones
    assert.equal(bones.length,6)
    assert.equal(hull.userData.vehicles.length,id==='kiev'?5:10)
    // The contact shader reads the same mutable positions as the skin.
    for(const [i,j] of [[0,0],[1,3]]){
      assert.equal(hull.userData.vehicles[i],bones[j].position)
      for(const k of [j+1,j+2]){
        const wheel=bones[k]
        root.userData.animate(0)
        const offset=wheel.position.clone().sub(bones[j].position)
        assert.ok(Math.abs(offset.y-.46)<.00001)
        const initial=wheel.position.z
        const q=wheel.quaternion.clone()
        for(let frame=1;frame<=288;frame++){
          root.userData.animate(frame/24)
          assert.ok(wheel.position.clone().sub(bones[j].position).distanceTo(offset)<1e-5)
          const turn=(wheel.position.z-initial)/.46
          const expected=q.clone().multiply(q.clone().setFromAxisAngle(new Vector3(1,0,0),turn))
          assert.ok(wheel.quaternion.angleTo(expected)<1e-5)
        }
      }
    }
    root.userData.detail(false)
    assert.equal(deck.visible,false)
    assert.equal(hull.userData.deckClose.value,false)
    root.userData.detail(true)
    assert.equal(hull.userData.deckClose.value,true)
    root.children.forEach(o=>{o.material.dispose();o.geometry.dispose()})
  })
}

for(const [id,chassis,radius] of [['kortenaer',5,.46],['iwojima',4,.48],['stlaurent',6,.36]]){
  test(id+' keeps the moving shadow under the vehicle and culls both axles with it',()=>{
    const root=navalModel(navalRegister.find(v=>v.model===id))
    const deck=root.children.find(o=>o.userData.fitting)
    const bones=deck.skeleton.bones
    const hull=root.children[0].material
    const truck=bones[chassis]
    assert.equal(hull.userData.vehicles.length,1)
    assert.equal(hull.userData.vehicles[0],truck.position)
    const wheels=bones.slice(chassis+1)
    assert.equal(wheels.length,2)
    const start=wheels.map(w=>({z:w.position.z,q:w.quaternion.clone(),
      delta:w.position.clone().sub(truck.position)}))
    for(let i=0;i<=288;i++){
      root.userData.animate(i/24)
      wheels.forEach((w,k)=>{
        const {z,q,delta}=start[k]
        assert.ok(w.position.clone().sub(truck.position).distanceTo(delta)<1e-5)
        const angle=(w.position.z-z)/radius
        const expected=q.clone().multiply(q.clone().setFromAxisAngle(new Vector3(1,0,0),angle))
        assert.ok(w.quaternion.angleTo(expected)<1e-5)
      })
    }
    const included=()=>{
      const g=deck.geometry
      const ids=new Set()
      for(let i=0;i<g.drawRange.count;i++)ids.add(g.attributes.skinIndex.getX(g.index.getX(i)))
      return [...ids].sort()
    }
    root.userData.detail(false)
    assert.deepEqual(included(),id==='stlaurent'?[0,1,2,3,4,5]:[0,1,2,3])
    assert.equal(hull.userData.deckClose.value,false)
    root.userData.detail(true)
    assert.deepEqual(included(),bones.map((_,i)=>i))
    assert.equal(hull.userData.deckClose.value,true)
    root.children.forEach(o=>{o.geometry.dispose();o.material.dispose()})
  })
}

test('Protecteur keeps all three suspended loads and culls the six reels at distance',()=>{
  const root=navalModel(crossingHull('transit-protecteur'))
  const deck=root.getObjectByName('Working deck')
  const g=deck.geometry
  const visibleParts=()=>{
    const drawn=new Set()
    for(let i=0;i<g.drawRange.count;i++)drawn.add(g.attributes.skinIndex.getX(g.index.getX(i)))
    return deck.skeleton.bones.filter((_,i)=>drawn.has(i)).map(b=>b.name)
  }
  root.userData.detail(false)
  assert.deepEqual(visibleParts(),['Forward travelling stores','Waist travelling stores','After travelling stores'])
  root.userData.detail(true)
  assert.equal(visibleParts().filter(s=>s.startsWith('Cable reel')).length,6)
  assert.equal(g.drawRange.count,g.index.count)
  root.children.forEach(o=>{o.geometry.dispose();o.material.dispose()})
})

test('Sliva wire tally follows the moving surface of both drums through a reversal',()=>{
  const root=navalModel(navalRegister.find(v=>v.model==='sliva'))
  const drums=['Forward drum','After drum'].map(id=>root.getObjectByName(id))
  const tally=root.getObjectByName('Wire tally')
  for(let frame=0;frame<=288;frame++){
    root.userData.animate(frame/24)
    const travel=24-tally.position.z
    assert.ok(travel>=0&&travel<=4)
    for(const drum of drums){
      const q=drum.quaternion
      const angle=2*Math.atan2(q.x,q.w)
      assert.ok(Math.abs(travel+1.1*angle)<.001)
      assert.ok(Math.abs(tally.position.y-drum.position.y-1.1)<.001)
    }
  }
  root.children.forEach(o=>{o.geometry.dispose();o.material.dispose()})
})
