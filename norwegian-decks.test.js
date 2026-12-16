import test from 'node:test'
import assert from 'node:assert/strict'
import {Color,Raycaster,Vector3} from 'three'
import {historical} from './historical.js'
import {vesselFor} from './regions.js'
import {weatherHull} from './weathering.js'

for(const [id,limit,span] of [['P5',15000,31],['C06',10500,14.24]]){
  const unit=vesselFor({region:2},id)
  test(unit.name+' keeps a single detailed mesh and its registered length',()=>{
    const root=historical(unit,1987)
    assert.equal(root.children.length,1)
    const {geometry,material}=root.children[0]
    const {position,normal,color}=geometry.attributes
    assert.ok(position.count/3<limit)
    for(const a of [position,normal,color]){
      assert.equal(a.count,position.count)
      assert.ok(a.array.every(Number.isFinite))
    }
    geometry.computeBoundingBox()
    const {min,max}=geometry.boundingBox
    assert.ok(Math.abs(min.z+unit.length/2)<.05)
    assert.ok(Math.abs(max.z-unit.length/2)<.05)
    assert.ok(max.x-min.x<=span)
    assert.ok(max.x-min.x>=unit.beam)
    const faces=new Set()
    const point=i=>position.getX(i)+','+position.getY(i)+','+position.getZ(i)
    // The cloth alone has two intentional windings. Welding duplicate
    // hard-surface faces otherwise changes the Blender round trip.
    for(let i=0;i<position.count-144;i+=3){
      const k=[point(i),point(i+1),point(i+2)].sort().join('/')
      assert.ok(!faces.has(k),'repeated surface at '+i)
      faces.add(k)
      assert.ok(Math.abs(Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i))-1)<1e-5)
    }
    weatherHull(root)
    assert.equal(material.defines.DECK_FINISH,1)
    for(const damage of [1,2,0])root.userData.setDamage(damage)
    assert.equal(historical(unit,1944).userData.deckFinish,undefined)
  })
  test(unit.name+' restores rigging without advancing time or shifting the hoist',()=>{
    const root=historical(unit,1987),fly=root.userData.flyPennant
    const geometry=root.children[0].geometry,{position,normal}=geometry.attributes
    const first=position.count-144
    fly(0,11,.3,3)
    const pose=position.array.slice()
    fly(.23,11,.3,3)
    assert.deepEqual(pose.subarray(0,first*3+6),position.array.subarray(0,first*3+6))
    assert.notDeepEqual(pose.subarray(first*3),position.array.subarray(first*3))
    for(const a of [position,normal])assert.deepEqual(a.updateRanges,[{start:first*3,count:432}])
    const revision=position.version
    fly(0,11,.3,1.14)
    assert.equal(position.version,revision)
    assert.ok(geometry.drawRange.count>0&&geometry.drawRange.count<.75*position.count)
    assert.equal(geometry.drawRange.count%3,0)
    fly(0,11,.3,1.16)
    assert.equal(geometry.drawRange.count,Infinity)
    assert.deepEqual(position.array,pose)
    fly(2,11,.3,3)
    assert.deepEqual(position.array,pose)
  })
}

test('both steel chips on the parked tractor are visible from outside the bumper',()=>{
  const model=historical(vesselFor({region:2},'P5'),1987)
  for(const side of [-1,1]){
    // Aim at the triangle centre. A reversed face hits the paint behind it.
    const origin=new Vector3(8.7-side*.947,14.6+.396,31.9+side*1.775)
    const ray=new Raycaster(origin,new Vector3(0,0,-side))
    const [hit]=ray.intersectObject(model)
    assert.ok(hit&&Math.abs(hit.distance-.1)<1e-5,'outward chip at '+side)
  }
})

test('both rescue numbers read 07 from outside and all three tyres have paired chocks',()=>{
  const model=historical(vesselFor({region:2},'P5'),1987)
  for(const side of [-1,1]){
    // Sample the left stem of the zero and the diagonal of the seven.
    for(const u of [-.275,.18]){
      const origin=new Vector3(8.7+side*1.6,14.6+1.54,43-.17-side*u)
      const ray=new Raycaster(origin,new Vector3(-side,0,0))
      const [hit]=ray.intersectObject(model)
      assert.ok(hit&&Math.abs(hit.distance-.185)<1e-5,'stencil '+side+' '+u)
    }
    for(const [x,z,r] of [[6.92,44.4,.36],[10.48,44.4,.36],[8.7,39.65,.28]]){
      const origin=new Vector3(x,14.6+.7*r,z+side*1.07*r)
      const [hit]=new Raycaster(origin,new Vector3(0,-1,0)).intersectObject(model)
      assert.ok(hit&&Math.abs(hit.point.y-14.6-(.024+.47*r)/2)<1e-5,'chock '+x+' '+side)
    }
  }
})

test('the distant carrier retains the aircraft, tractor and tool cart in the same draw',()=>{
  const ship=historical(vesselFor({region:2},'P5'),1987)
  const g=ship.children[0].geometry
  const view=ppm=>ship.userData.flyPennant(3,11,.3,ppm)
  const top=(x,z)=>new Raycaster(new Vector3(x,50,z),new Vector3(0,-1,0))
    .intersectObject(ship)[0].point.y-14.6
  view(1.15)
  const close=[top(8.7,43),top(8.7,30.99),top(8.7,34.82)]
  assert.ok(close[0]>4.9&&close[1]>1&&close[2]>.9)
  const chock=()=>top(10.48,44.4+.36*1.07)
  assert.ok(chock()>.08)
  view(1.149)
  assert.ok(g.drawRange.count/3<7500)
  assert.ok(top(8.7,43)>4.75)
  assert.equal(top(8.7,30.99),close[1])
  assert.equal(top(8.7,34.82),close[2])
  assert.ok(chock()<.03)
  view(1.15)
  assert.equal(g.drawRange.count,Infinity)
  assert.equal(top(8.7,43),close[0])
  assert.ok(chock()>.08)
})

test('Krivak I keeps 713 legible from both sides and the panes recessed at both ranges',()=>{
  const ship=historical(vesselFor({region:2},'C06'),1987)
  const g=ship.children[0].geometry
  const paint=hit=>new Color().fromBufferAttribute(g.attributes.color,hit.face.a).getHex()
  const front=x=>new Raycaster(new Vector3(x,13.57,-35),new Vector3(0,0,1)).intersectObject(ship)[0]
  for(const ppm of [1.15,1.149,1.15]){
    ship.userData.flyPennant(0,11,.3,ppm)
    if(ppm<1.15)assert.ok(g.drawRange.count/3<5000)
    const pane=front(-.12),frame=front(.4714)
    if(ppm>=1.15)assert.equal(paint(front(.06)),0x2b3e45)
    assert.ok(Math.abs(pane.point.z-frame.point.z-.065)<1e-5)
    for(const side of [-1,1]){
      const beam=(y,z)=>new Raycaster(new Vector3(10*side,y,z),new Vector3(-side,0,0)).intersectObject(ship)
      // Sample each glyph in screen order. The upper and lower strokes of
      // the 7 and 3 expose a reversed panel even with both windings present.
      for(const [u,v] of [[-1.25,1.18],[-1,1.93],[0,1.2],[1.6,.12],[1.45,1.05],[1.9,.57]]){
        const [face,shade,hull]=beam(1.42+v,-39.65-side*u)
        assert.equal(paint(face),0xe9e5cf)
        assert.equal(paint(shade),0x394d56)
        assert.ok(shade.distance<hull.distance&&hull.distance-face.distance<.06)
      }
      assert.equal(paint(beam(12.46,-19.17)[0]),ppm<1.15?0x9aaeb1:0xcd5527)
      // Sample the diagonal return between the forward rail and each wing.
      if(ppm>=1.15)for(const y of [12.16,12.63]){
        const ray=new Raycaster(new Vector3(5.45*side,y,-30),new Vector3(0,0,1))
        const [corner]=ray.intersectObject(ship)
        assert.ok(Math.abs(corner.point.z+23.28)<.08)
      }
    }
  }
})

test('scheduled deck paint follows the five Norwegian Sea hulls only',()=>{
  for(const [id,height] of [['C06',4.6],['P5',14.6],['P6',8.4],['P7',24*.33],['C05',21*.33],['P8',undefined]]){
    const unit=vesselFor({region:2},id)
    const root=weatherHull(historical(unit,1987))
    const shader={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <color_fragment>'}
    root.children[0].material.onBeforeCompile(shader)
    assert.equal(shader.uniforms.yardDeck?.value,height,unit.name)
    assert.equal(typeof root.userData.flyPennant,height?'function':'undefined')
  }
  const pacific=vesselFor({region:1},'P6')
  assert.equal(historical(pacific,1944).userData.deckHeight,undefined)
  assert.equal(vesselFor({region:2,transit:'transit-nimitz'},'P5').model,'nimitz')
})
