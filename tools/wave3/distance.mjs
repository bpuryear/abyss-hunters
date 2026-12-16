// Compare the shipping deck with an uncropped repack of each animation.
// The fixed hull is held at distant resolution throughout.
import {europeanStudies} from '../../naval-register.js'
import {navalModel} from '../../models/naval.js'
import {workingDeck} from '../../models/deck.js'
import {Vector3} from 'three'
import assert from 'node:assert/strict'
import {packDeck} from './pack.mjs'
import {ppm,project,compare} from '../mesh-overlap.mjs'
const rows=[]
for(const unit of europeanStudies){
 const id=unit.model
 const old=await packDeck(process.argv[2],id)
 const ship=navalModel(unit)
 const mesh=ship.children.find(o=>o.userData.fitting)
 const before=workingDeck(old).mesh
 ship.userData.detail(false)
 const distant=mesh.geometry.drawRange.count/3
 const hullCount=ship.children[0].geometry.drawRange.count
 ship.userData.detail(true)
 const faces=m=>{
  const v=m.geometry.index.array,a=[]
  for(let i=0;i<v.length;i+=3)a.push(v[i]+','+v[i+1]+','+v[i+2])
  return a.sort()
 }
 assert.deepEqual(faces(mesh),faces(before))
 assert.deepEqual(mesh.geometry.attributes.position.array,before.geometry.attributes.position.array)
 const body=ship.children[0].geometry
 const p=body.attributes.position
 const pp=Array.from({length:p.count},(_,i)=>new Vector3().fromBufferAttribute(p,i))
 const index=body.index.clone()
 index.count=hullCount
 const row={id,saved:old.distant-distant,minimumOverlap:1,maxPixelsLost:0}
 for(const axis of ['x','y']){
  const fixed=new Set()
  project(pp,index,axis,fixed)
  for(const t of [0,1.5,3,4.5,6,7.5,9,10.5]){
    ship.userData.animate(t)
    ship.updateMatrixWorld()
    const points=Array.from({length:mesh.geometry.attributes.position.count},(_,i)=>mesh.getVertexPosition(i,new Vector3()))
    const mask=(m,n)=>{
      const set=new Set(fixed)
      const idx=m.geometry.index.clone()
      idx.count=3*n
      project(points,idx,axis,set)
      return set
    }
    const a=mask(before,old.distant),b=mask(mesh,distant)
    const sample=compare(a,b)
    row.minimumOverlap=Math.min(row.minimumOverlap,sample.intersectionOverUnion)
    row.maxPixelsLost=Math.max(row.maxPixelsLost,sample.differingPixels)
    assert.equal(sample.differingPixels,a.size-b.size)
  }
 }
 assert.ok(row.saved>=0&&row.minimumOverlap>.999,id+' deck silhouette')
 rows.push(row)
}
console.log(JSON.stringify({pixelsPerMetre:ppm,poses:8,views:['top','side'],rows},null,2))
