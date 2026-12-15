import test from 'node:test'
import assert from 'node:assert/strict'
import {historical} from './historical.js'
import {regions,vesselFor,fleets} from './regions.js'

test('Sable contact shading footprint matches the raised footing vertices',()=>{
  const region=regions.findIndex(r=>r.year===1987)
  const unit=vesselFor({region},'Sable')
  const model=historical(unit,1987,true)
  const [halfBeam,top,center,halfLength]=model.userData.sailBase.toArray()
  const p=model.children[0].geometry.getAttribute('position')
  const footprint=new Set()
  for(let i=0;i<p.count;i++){
    if(Math.abs(p.getY(i)-top-.13)>1e-5)continue
    const x=p.getX(i),z=p.getZ(i)-center
    if(Math.abs(Math.abs(x)-halfBeam)<1e-5&&Math.abs(Math.abs(z)-halfLength+1.6)<1e-5)
      footprint.add('side '+Math.sign(x)+' '+Math.sign(z))
    if(Math.abs(Math.abs(x)-halfBeam+1.6)<1e-5&&Math.abs(Math.abs(z)-halfLength)<1e-5)
      footprint.add('end '+Math.sign(x)+' '+Math.sign(z))
  }
  assert.equal(footprint.size,8)
  assert.equal(p.count,4002*3)
})
test('other player eras and standard hulls opt out of Sable-specific shading',()=>{
  regions.forEach(({year},region)=>{
    for(const unit of fleets[region])assert.equal(historical(unit,year).userData.sailBase,undefined)
    if(year!==1987)assert.equal(historical(vesselFor({region},'Sable'),year,true).userData.sailBase,undefined)
  })
})
