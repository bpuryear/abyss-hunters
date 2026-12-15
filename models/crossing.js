import {Group,Mesh,Uint8BufferAttribute} from 'three'
import {gunzipSync} from 'three/addons/libs/fflate.module.js'
import catalog from './crossing.json' with {type:'json'}
import {merchantPaint} from '../merchant-paint.js'
import {unpack,decode} from './packed.js'

// The offline pack shares the patrol loader. Only inflate the inspected ship.
// The last contiguous index range holds the thin rails, stays and cables.
export function crossingModel(kind){
  const item=catalog[kind]
  const geometry=unpack(item,gunzipSync(decode(item.data)).buffer)
  const coating=new Uint8Array(item.vertices)
  let start=0
  for(const [bin,count] of item.counts.entries()){
    coating.fill(Math.min(bin,3),start,start+count)
    start+=count
  }
  geometry.setAttribute('coatingType',new Uint8BufferAttribute(coating,1))
  const root=new Group()
  root.name=item.id
  root.userData.fineRigging=true
  root.add(new Mesh(geometry,merchantPaint()))
  const solid=geometry.index.count-item.rigging
  root.userData.setRiggingDetail=ppm=>geometry.setDrawRange(0,ppm*.055<.25?solid:Infinity)
  return root
}
