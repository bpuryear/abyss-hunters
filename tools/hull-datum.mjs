// #383. Static cross sections of the models selected by hull-phase.mjs.
// Outer hits can include fittings. The lowest vertex includes appendages.
// Neither measurement establishes loaded draft or contact with moving water.
import assert from 'node:assert/strict'
import {Box3,Raycaster,Vector3} from 'three'
import {startEncounter} from '../planner.js'
import {regions,vesselFor} from '../regions.js'
import {convoyHull} from '../formation.js'
import {surfaceLine} from '../hull-water.js'
import {historical} from '../historical.js'
import {navalModel} from '../models/naval.js'
import {crossingModel,showCrossing} from '../models/crossing.js'

const {c}=startEncounter(5,false,0,true,'transit-essex').battle
const {year}=regions[c.region]
const sable=vesselFor(c,'Sable'),essex=vesselFor(c,'P6')
assert.equal(year,1944)
assert.equal(sable.name,'Gato class')
assert.ok(!sable.model)
assert.equal(essex.model,'essex')

const zOverLength=[-.44,0,.44]
const hulls={}
const metres=value=>+value.toFixed(3)
function measure(name,model,unit,datumY){
  const bounds=new Box3().setFromObject(model,true)
  const reach=Math.max(-bounds.min.x,bounds.max.x)+1
  // -Z forward, +Y up. Approach the outer surface from each side.
  const sideX=zOverLength.map(f=>[-1,1].map(sign=>{
    const from=new Vector3(sign*reach,datumY,f*unit.length)
    const ray=new Raycaster(from,new Vector3(-sign,0,0))
    const [hit]=ray.intersectObject(model)
    assert.ok(hit&&sign*hit.point.x>0,name+' side '+sign+' at '+f)
    return metres(hit.point.x)
  }))
  hulls[name]={length:unit.length,datumY,toLowestVertex:metres(datumY-bounds.min.y),sideX}
}

// The controlled replay uses the focused 1987 meshes in the 1944 sea.
for(const [id,name,kind] of [['G3','Puffin','tug'],['G1','Fjord','liner']]){
  assert.ok(!showCrossing(year,id,true,false)&&showCrossing(1987,id,true,false))
  measure(name,crossingModel(id),convoyHull(kind),0)
}
measure('Essex',navalModel(essex),essex,0)
measure('Sable',historical(sable,year,true,true),sable,surfaceLine)
console.log(JSON.stringify({units:'m',zOverLength,sideOrder:['port','starboard'],hulls}))
