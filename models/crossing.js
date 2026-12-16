import * as T from 'three'
import {gunzipSync} from 'three/addons/libs/fflate.module.js'
import {decode,unpack} from './packed.js'
import {merchantPaint,deckShade} from '../merchant-paint.js'
import fjord from './crossing/fjord.json' with {type:'json'}
import bergen from './crossing/bergen.json' with {type:'json'}
import puffin from './crossing/puffin.json' with {type:'json'}

const ships={G1:fjord,G2:bergen,G3:puffin}
const finishes={Hull:0,Glass:1,Rubber:2,Detail:3,Rigging:3}
export function showCrossing(year,id,focused,economy){
  return year===1987&&focused&&!economy&&Object.hasOwn(ships,id)
}

// Blender bakes ambient shading into the vertex colours. Preserve the game's
// hull weathering and glass response, without painting over individual fittings.
export function crossingModel(id){
  if(!Object.hasOwn(ships,id))throw Error('Unknown civilian vessel')
  const packed=ships[id],tug=id==='G3'
  const geometry=unpack(packed,gunzipSync(decode(packed.data)).buffer)
  const coating=new Uint8Array(packed.vertices)
  let start=0
  for(const part of packed.ranges){
    coating.fill(finishes[part.name],start,start+part.vertices)
    start+=part.vertices
  }
  geometry.setAttribute('coatingType',new T.BufferAttribute(coating,1))
  const shade=deckShade(tug?5.5:11,tug?21:74)
  // Broad blockers from puffin.py in local Y-up metres. Preserve the
  // baked corner shading on small fittings and the open towing deck.
  if(tug){
    shade.box(0,4,-4,8,2.9,13)
    shade.box(0,6.65,-5,6,2.3,8)
    shade.box(0,9.25,-5.4,7.3,2.65,6)
    shade.box(0,4.2,5.15,4,2.9,2.8)
    shade.box(0,3.66,-14,2.1,1.5,1.5)
  }
  const root=new T.Group()
  root.add(new T.Mesh(geometry,merchantPaint(shade,tug)))
  const solid=geometry.index.count-packed.ranges.at(-1).triangles*3
  root.userData.setRiggingDetail=ppm=>geometry.setDrawRange(0,ppm*.08<.25?solid:Infinity)
  return root
}
