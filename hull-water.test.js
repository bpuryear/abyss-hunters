import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3} from 'three'
import {historical} from './historical.js'
import {regions,vesselFor} from './regions.js'
import {keel} from './seabed.js'
import {regionalBed} from './regional-bed.js'
import {sampleHull} from './footprint.js'
import {swell} from './float.js'
import {extraSea} from './rough-water.js'
import {surfaceLine,submergedLift,waveFreedom} from './hull-water.js'

const heave=swell.reduce((sum,wave)=>sum+wave[2],0)*(1+2*(1+extraSea))
for(const [region,{year}] of regions.entries()){
  test(year+' hull keeps surface draft offshore and settles on its keel at zero clearance',()=>{
    const unit=vesselFor({region},'Sable')
    const boat=historical(unit,year,true,true)
    const {min,max}=new Box3().setFromObject(boat,true)
    assert.ok(Math.abs(max.z-min.z-unit.length)<1e-4)
    assert.equal(submergedLift(0,min.y),0)
    assert.equal(waveFreedom(),1)
    assert.equal(waveFreedom(-1),0)
    const pitch=.105*Math.max(-min.z,max.z)
    const roll=.19*Math.max(-min.x,max.x)
    for(const depth of [0,4,8,12,16,38,90]){
      let prev=0
      for(let i=0;i<=200;i++){
        const gap=i/10,free=waveFreedom(gap)
        assert.ok(free>=prev&&free<=1)
        prev=free
        const floorY=surfaceLine-keel-gap
        const low=min.y+submergedLift(depth,min.y,gap)
        if(!gap||depth>=16)assert.ok(Math.abs(low-floorY-gap)<1e-6)
        assert.ok(low-free*(heave+pitch+roll)>=floorY-1e-6)
      }
    }
  })
}

test('Norwegian shelf at 8 m keeps the entire still hull out of the sediment',()=>{
  const bed=regionalBed({battle:{relief164:2,index:0}})
  const x=1790,y=-15040,depth=8
  const gap=sampleHull(bed,x,y,0).floor-depth-keel
  assert.ok(gap>0&&gap<.25)
  const boat=historical(vesselFor({region:2},'Sable'),1987,true,true)
  const bottom=new Box3().setFromObject(boat,true).min.y
  const base=surfaceLine+depth
  function clearance(lift){
    let min=Infinity
    const p=boat.children[0].geometry.attributes.position
    for(let i=0;i<p.count;i++){
      const floor=base+bed.elevation(x+p.getX(i),y-p.getZ(i))
      min=Math.min(min,lift+p.getY(i)-floor)
    }
    return min
  }
  assert.ok(clearance(submergedLift(depth,bottom))<-.6)
  assert.ok(clearance(submergedLift(depth,bottom,gap))>0)
})
