import test from 'node:test'
import assert from 'node:assert/strict'
import {navalRegister,crossingHull,flaggedHulls} from './naval-register.js'
import {startEncounter,planFor} from './planner.js'
import {fleets,vesselFor,regions} from './regions.js'
import {encodeBattle,decodeBattle,record} from './single-check.js'
import {step} from './sim.js'
import {respond} from './combat-watch.js'
import {navalModel} from './models/naval.js'
import {weatherHull} from './weathering.js'
import {transitOrbit} from './scale.js'
import {Vector3,Matrix4} from 'three'

test('Coastal transit options do not replace the standard fleet',()=>{
  assert.equal(new Set(navalRegister.map(v=>v.model)).size,64)
  assert.deepEqual(regions.map(r=>navalRegister.filter(v=>v.year===r.year).length),[6,6,46,6])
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
  test(unit.name+' keeps waterline, paint and one distant draw',()=>{
    const m=weatherHull(navalModel(unit))
    assert.equal(m.children.length,flaggedHulls.includes(unit)?2:1)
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

for(const unit of flaggedHulls){
  test(unit.name+' keeps the hoist pinned during flutter, pause and replay',()=>{
    const root=navalModel(unit)
    const {animate,detail}=root.userData
    const flag=root.children[1],p=flag.geometry.attributes.position
    const rest=p.array.slice()
    animate(.36)
    const flying=p.array.slice(),version=p.version
    assert.notDeepEqual(rest,flying)
    assert.ok(flying.every(Number.isFinite))
    for(let j=0;j<5;j++)assert.deepEqual(rest.slice(j*6,j*6+3),flying.slice(j*6,j*6+3))
    animate(.36)
    assert.equal(p.version,version)
    detail(false)
    animate(.91)
    assert.equal(p.version,version)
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

for(const id of ['emory','yellowstone']){
  test(id+' preserves both bow digits and quarter markings at reduced detail',()=>{
    const root=navalModel(navalRegister.find(unit=>unit.model===id))
    const g=root.children[0].geometry,{position:p,color:c}=g.attributes
    root.userData.detail(false)
    const visible=new Set(g.index.array.subarray(0,g.drawRange.count))
    for(const side of [-1,1]){
      for(const [a,b,low,high] of [[-81,-78.32,9,12.5],[-78.32,-76,9,12.5],[91,94.5,6.5,8.7]]){
        let count=0
        for(let i=0;i<p.count;i++){
          if(side*p.getX(i)<=0||p.getZ(i)<a||p.getZ(i)>=b||p.getY(i)<low||p.getY(i)>high)continue
          if(c.getX(i)<.55)continue
          assert(visible.has(i),'dropped numeral vertex '+i)
          count++
        }
        assert(count>=4,'missing numeral at '+a)
      }
    }
  })
}
