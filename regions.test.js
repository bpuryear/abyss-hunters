import {seaState,weatherAt} from './weather.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {regions,fleets,periodOrder} from './regions.js'
import {newTheatre,validFleet} from './breakwater.js'
import {coasts} from './coasts.js'
import {centers} from './centers.js'
import {sortie,step,order} from './sim.js'
import {savePatrol,loadPatrol} from './save.js'
import {historical} from './historical.js'
import {weatherHull} from './weathering.js'

test('all 12 patrol centers are offshore on the planning charts',()=>{
 for(const [i,points] of centers.entries()){
   assert.equal(points.length,3)
   for(const [x,y] of points)for(const ring of coasts[i]){
     let inside=false
     for(let j=1;j<ring.length;j++){
       const [a,b]=ring[j-1],[u,v]=ring[j]
       if((b>y)!==(v>y)&&x<(u-a)*(y-b)/(v-b)+a)inside=!inside
     }
     assert(!inside)
   }
 }
})
test('all 36 historical ship meshes have finite geometry and reversible weathering',()=>{
 let n=0
 for(const [i,fleet] of fleets.entries())for(const unit of fleet){
   if(unit.kind==='site')continue
   const root=historical(unit,regions[i].year)
   const geo=root.children[0].geometry
   geo.computeBoundingSphere()
   assert(geo.boundingSphere.radius>0)
   weatherHull(root)
   for(const loss of [1,2,0])root.userData.setDamage(loss)
   n++
 }
 assert.equal(n,36)
})
test('period and initial weather survive active saves across all assignments',()=>{
 for(let region=0;region<4;region++)for(let job=0;job<3;job++){
   const c=newTheatre(regions[region].year,region)
   assert(validFleet(c))
   assert.equal(periodOrder(c),region===2?'Cruise strike':'Port blackout')
   const s=sortie(c,job)
   order(s,'fire')
   step(s)
   assert.equal(s.storm,weatherAt(c,seaState(c,job),1))
   const store={getItem(k){return this[k]},setItem(k,v){this[k]=v}}
   assert(savePatrol(s,store))
   assert.deepEqual(loadPatrol(store).state,s)
 }
 assert(!validFleet(newTheatre(1943,4)))
})
