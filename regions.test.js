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

test('submarine skins use unit-length continuous normals without softening deck seams',()=>{
  for(const [i,fleet] of fleets.entries())for(const unit of fleet){
    if(unit.shape!=='sub')continue
    const root=historical(unit,regions[i].year)
    assert.equal(root.children.length,1)
    weatherHull(root)
    const mesh=root.children[0]
    assert.equal(mesh.material.defines.SUB_FINISH,1)
    const {normal,position}=mesh.geometry.attributes
    assert.equal(normal.count,position.count)
    // Only these two exteriors use the denser bow and open bridge meshes.
    const upgraded=regions[i].year===1987&&['Oberon','Victor III'].includes(unit.name)
    assert.ok(normal.count/3<(upgraded?3600:2200))
    const normals=new Map()
    const bands=upgraded?19:regions[i].year<1950?8:9
    for(let j=0;j<bands*32*6;j++){
      const nx=normal.getX(j),ny=normal.getY(j),nz=normal.getZ(j)
      const x=position.getX(j),y=position.getY(j),z=position.getZ(j)
      assert.ok(Math.abs(1-Math.hypot(nx,ny,nz))<1e-5)
      assert.ok(nx*x+ny*y>0,'skin faces outwards')
      const key=[x,y,z].join(',')
      if(normals.has(key))assert.deepEqual([nx,ny,nz],normals.get(key))
      normals.set(key,[nx,ny,nz])
    }
    assert.equal(normals.size,(bands+1)*32)
  }
})
