import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3} from 'three'
import {historical} from './historical.js'
import {submergedLift} from './ocean.js'
import {waterColumn} from './pressure.js'
import {regions,vesselFor} from './regions.js'

for(const [region,{year}] of regions.entries()){
  const unit=vesselFor({region},'Sable')
  test(year+' '+unit.name+' preserves surface draft and matches keel clearance underwater',()=>{
    const boat=historical(unit,year,year===1987)
    const bottom=new Box3().setFromObject(boat,true).min.y
    assert.equal(submergedLift(0,bottom),0)
    const full=submergedLift(16,bottom)
    assert.ok(Math.abs(submergedLift(8,bottom)-full/2)<1e-6)

    // A flat bank isolates the vertical datum from slope and hull length.
    const hazards=[{x:0,y:0,radius:100,limit:90}]
    for(const depth of [16,38,90]){
      const {floor,clearance}=waterColumn({x:0,y:0,heading:0,hull:100,depth,hazards})
      boat.position.y=submergedLift(depth,bottom)
      const lowest=new Box3().setFromObject(boat,true).min.y
      const bedY=depth+2.3-floor
      assert.ok(Math.abs(lowest-bedY-clearance)<1e-6)
      if(depth===90)assert.equal(clearance,0)
    }
  })
}
