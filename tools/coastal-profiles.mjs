// Compare visible fixed hulls at equal apparent length. Ignore livery,
// animated fittings, underwater geometry and the vessel's absolute size.
import {Vector3} from 'three'
import {coastalSix,balticDecks,balticNorth} from '../naval-register.js'
import {navalModel} from '../models/naval.js'
import {project,compare,ppm} from './mesh-overlap.mjs'

const group=process.argv[2]??'coastal'
const groups={
  coastal:coastalSix,baltic:balticDecks,both:[...coastalSix,...balticDecks],
  north:balticNorth,wave7:[...balticDecks,...balticNorth]
}
if(!Object.hasOwn(groups,group))throw Error('Expected '+Object.keys(groups).join(', '))
const ships=groups[group]
const profiles=ships.map(unit=>{
  const root=navalModel(unit)
  root.userData.detail(false)
  const g=root.children[0].geometry
  const p=g.attributes.position
  const points=Array.from({length:p.count},(_,i)=>new Vector3().fromBufferAttribute(p,i))
  const index=g.index
  const distant={count:g.drawRange.count,getX:i=>index.getX(i)}
  const masks=[96,192].map(width=>{
    const mask=new Set()
    const scaled=points.map(v=>v.clone().multiplyScalar(width/(ppm*unit.length)))
    project(scaled,distant,'y',mask)
    for(const key of mask)if(key.split(',')[1]<0)mask.delete(key)
    if(!mask.size)throw Error('Empty profile '+unit.model)
    return mask
  })
  for(const o of root.children){o.geometry.dispose();o.material.dispose()}
  return {id:unit.model,masks}
})
console.log('first,second,side_iou_96px,side_iou_192px')
for(const [i,a] of profiles.entries())for(const b of profiles.slice(i+1)){
  const pair=a.masks.map((mask,j)=>compare(mask,b.masks[j]).intersectionOverUnion)
  console.log([a.id,b.id,...pair].join(','))
}
