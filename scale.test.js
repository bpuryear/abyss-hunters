import {test} from 'node:test'
import assert from 'node:assert/strict'
import {bridgeRise,orbitDistance,gridSpacing,followPitch,submergedOrbit} from './scale.js'
import {fleets,regions} from './regions.js'
import {historical} from './historical.js'

test('every vessel mesh matches its register length and clears the orbit at minimum zoom',()=>{
  let vessels=0
  for(const [i,fleet] of fleets.entries())for(const unit of fleet){
    if(unit.kind==='site')continue
    const geometry=historical(unit,regions[i].year).children[0].geometry
    geometry.computeBoundingBox()
    const {min,max}=geometry.boundingBox
    assert(Math.abs((max.z-min.z)/unit.length-1)<.002,unit.name)
    for(const matched of [true,false]){
      const radius=orbitDistance(unit.length,false,matched,64)
      assert(radius>unit.length*.5+6,unit.name)
    }
    vessels++
  }
  assert.equal(vessels,36)
})
test('coastal contacts keep their framing until a hull needs the longer fleet orbit',()=>{
  for(const radius of [64,78,79,105,224]){
    const floor=Math.max(125,1.6*radius)
    for(const {name,length,kind} of fleets.flat()){
      const site=kind==='site'
      const normal=orbitDistance(length,site,false,radius)
      const coastal=orbitDistance(length,site,false,radius,true)
      assert.equal(coastal,site?normal:Math.max(floor,normal),name)
      assert.equal(orbitDistance(length,site,true,radius,true),radius*2.4,name)
    }
  }
  assert.equal(orbitDistance(105,false,false,105),105)
  assert.ok(orbitDistance(270,false,false,64,true)>270/2+6)
})
test('larger hulls occupy more of the default frame and scale in proportion in comparison',()=>{
  const width=(L,common)=>L/orbitDistance(L,false,common,105)
  assert(width(222,false)>width(100,false)*1.15)
  assert(Math.abs(width(222,true)/width(100,true)-2.22)<1e-6)
})
test('grid stays legible from theatre to individual vessels',()=>{
  for(const px of [2,4,9,12,28,52,76,120,450,1100,2899,2900,4000,5799,5800,10385,12000]){
    const spacing=gridSpacing(px)*px/1000
    assert(spacing>=58&&spacing<=200)
  }
})

test('submerged orbit preserves zoom stops, wheel direction and waterline distance',()=>{
  for(const depth of [0,8,9,16,20,28,30,38,130]){
    for(const radius of [64,224])assert.equal(submergedOrbit(radius,depth),radius*1.1)
    for(let r=65;r<=224;r++){
      assert.ok(submergedOrbit(r,depth)>submergedOrbit(r-1,depth))
      if(depth<=8)assert.equal(submergedOrbit(r,depth),r*1.1)
    }
  }
  assert.ok(Math.abs(submergedOrbit(105,38)-88.5)<.001)
  for(let d=1;d<=38;d++){
    const delta=submergedOrbit(105,d-1)-submergedOrbit(105,d)
    assert.ok(delta>=0&&delta<2)
  }
})

test('low follow orbit keeps a submerged subject in view across zoom and aspect ratios',()=>{
  for(const water of [14,15,16,17,24,36.84,70,124,230]){
    for(const radius of [70,89,105,156,220,420]){
      let last=-2
      for(let i=-130;i<=130;i++){
        const pitch=followPitch(i/100,radius,water)
        assert.ok(pitch>last)
        assert.ok(water-radius*Math.sin(pitch)>10)
        last=pitch
      }
    }
  }
  assert.equal(followPitch(.105,89,36.84),.105)
  assert.equal(followPitch(-.3,105,30),-.3)
  assert.equal(followPitch(1,105,2),1)
  for(const radius of [70,105,220,420]){
    for(const water of [8,9,10,11,12,13]){
      assert.ok(water-radius*Math.sin(followPitch(1, radius, water))>=.75*water)
    }
  }
  assert.equal(followPitch(.8,89,112),.8)
})

import {PerspectiveCamera,Vector3} from 'three'
test('the coastal low orbit keeps both ends between the inset and roster through a beam crossing',()=>{
  // Open water in CSS pixels at 1440×900 and 1152×720 with both panels.
  for(const [width,height] of [[782,690],[544,510]]){
    const camera=new PerspectiveCamera(46,width/height,.25,6000)
    const radius=orbitDistance(270,false,false,105,true)*1.62*height/width
    for(let drag=0;drag<=204;drag+=3){
      camera.position.setFromSphericalCoords(radius,Math.PI/2-.105,2.18-.006*drag)
      camera.position.y+=3.46
      camera.lookAt(0,3,-6)
      camera.updateMatrixWorld()
      for(const end of [-135,135]){
        const x=new Vector3(0,2,end).project(camera).x
        assert.ok((1-Math.abs(x))*width/2>=12,`${width}px, drag ${drag}, end ${end}`)
      }
    }
  }
})

test('bridge clearance changes only framing and cannot accumulate',()=>{
  const c=new PerspectiveCamera(48,1.6,.1,10000)
  c.position.set(-65,34,65)
  c.lookAt(0,3,-6)
  c.updateMatrixWorld()
  const rise=()=>bridgeRise(c,900,256,105,10,0)
  const delta=rise()
  assert.ok(delta>0&&delta<=180)
  const point=new Vector3(0,-5,62.5)
  const before=point.clone().project(c)
  c.setViewOffset(1440,900,0,delta,1440,900)
  const after=point.project(c)
  assert.equal(before.x,after.x)
  assert.ok(Math.abs((after.y-before.y)*450-delta)<1e-8)
  assert.ok(Math.abs(rise()-delta)<1e-8)
  assert.equal(bridgeRise(c,900,0,105,10,0),0)
  c.position.set(200,10,0)
  c.lookAt(0,3,-6)
  c.updateMatrixWorld()
  assert.equal(rise(),0)
})
