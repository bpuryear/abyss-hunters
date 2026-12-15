import {test} from 'node:test'
import assert from 'node:assert/strict'
import {orbitDistance,gridSpacing} from './scale.js'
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
