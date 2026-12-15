import {centers} from './centers.js'
import {reliefGrid} from './relief-grid.js'
import {reliefData} from './relief-data.js'

const fields=[],beds=new Map()
export function regionalBed(s){
  const r=s.battle?.relief164
  if(r===undefined)return null
  const job=s.battle.index??0
  if(!Number.isInteger(r)||!Number.isInteger(job)||!centers[r]?.[job])throw RangeError('Invalid regional origin')
  const key=r*3+job
  if(!beds.has(key)){
    if(!fields[r]){
      const tile=reliefData[r]
      const bytes=Uint8Array.from(atob(tile.base64),ch=>ch.charCodeAt(0))
      const view=new DataView(bytes.buffer)
      const values=new Float32Array(tile.width*tile.height)
      for(let i=0;i<values.length;i++)values[i]=view.getInt16(i*2,true)
      fields[r]=reliefGrid({...tile,values})
    }
    const [e,n]=centers[r][job],read=fields[r]
    beds.set(key,{id:'gebco26-'+r+'-'+job,elevation:(x,y)=>read(x+e*1000,y+n*1000)})
  }
  return beds.get(key)
}

// A proposed step spans less than 20 m. Reject uncovered water and
// coastline before committing a translation or turn, including both tips.
export function navigable(bed,x,y,heading,keel){
  const a=heading*Math.PI/180,dx=35*Math.sin(a),dy=35*Math.cos(a)
  return bed.elevation(x,y)<=-keel&&bed.elevation(x+dx,y+dy)<=-keel&&bed.elevation(x-dx,y-dy)<=-keel
}
