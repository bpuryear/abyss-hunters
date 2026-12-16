// node tools/hull-cutoffs.mjs clemenceau slava > lod.csv
// Compare fixed hull components with the full packed mesh at the same origin.
// Working decks have their own rig and are excluded from both silhouettes.
import {Vector3,Uint32BufferAttribute} from 'three'
import {project,compare} from './mesh-overlap.mjs'
import {componentSpan} from './component-span.mjs'
import {navalModel} from '../models/naval.js'
import {crossingHull} from '../naval-register.js'

const ids=process.argv.slice(2)
if(!ids.length)throw Error('Supply one or more model IDs')
const cutoffs=[.45,.55,.65,.75,.85,.95,1,1.1,1.2,1.3,1.5,1.65,1.8,2,2.3,2.7,3,3.5]
console.log('model,cutoff_m,hull_triangles,side_iou,top_iou')
for(const id of ids){
  const unit=crossingHull('transit-'+id)
  if(!unit)throw Error('Unknown crossing '+id)
  const hull=navalModel(unit).children[0].geometry
  const p=hull.attributes.position,index=hull.index.array
  const points=Array.from({length:p.count},(_,i)=>new Vector3().fromBufferAttribute(p,i))
  const span=componentSpan(hull)
  const views=indices=>['y','x'].map(axis=>{
    const pixels=new Set()
    project(points,indices,axis,pixels)
    return pixels
  })
  const full=views(hull.index)
  for(const cutoff of cutoffs){
    const kept=[]
    for(let i=0;i<index.length;i+=3){
      if(span(index[i])>cutoff)kept.push(index[i],index[i+1],index[i+2])
    }
    const reduced=views(new Uint32BufferAttribute(kept,1))
    const scores=full.map((mask,i)=>compare(mask,reduced[i]).intersectionOverUnion)
    console.log([id,cutoff,kept.length/3,...scores].join(','))
  }
}
