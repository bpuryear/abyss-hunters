import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {Vector3} from 'three'
import {navalRegister} from '../naval-register.js'
import {navalModel} from '../models/naval.js'

const ppm=2.4
const round=n=>+n.toFixed(7)
// Orthographic silhouettes, shared model origin. Pixel centres sampled without antialiasing.
function project(points,index,axis,mask){
 const count=index?.count??points.length
 const point=i=>points[index?index.getX(i):i]
 for(let i=0;i<count;i+=3){
  const a=point(i),b=point(i+1),c=point(i+2)
  const x=a.z*ppm,y=a[axis]*ppm,u=b.z*ppm,v=b[axis]*ppm,s=c.z*ppm,t=c[axis]*ppm
  const det=(u-x)*(t-y)-(v-y)*(s-x)
  if(Math.abs(det)<1e-10) continue
  for(let j=Math.floor(Math.min(y,v,t))+.5;j<=Math.max(y,v,t);j++)
   for(let k=Math.floor(Math.min(x,u,s))+.5;k<=Math.max(x,u,s);k++){
    const p=((k-x)*(t-y)-(j-y)*(s-x))/det,q=((j-y)*(u-x)-(k-x)*(v-y))/det
    if(p>=-1e-9&&q>=-1e-9&&p+q<=1+1e-9) mask.add(k+','+j)
   }
 }
}
function compare(a,b){
 let intersection=0
 for(const pixel of a) if(b.has(pixel)) intersection++
 return {basePixels:a.size,lodPixels:b.size,differingPixels:a.size+b.size-2*intersection,
         intersectionOverUnion:round(intersection/(a.size+b.size-intersection))}
}

const rows=[]
for(const unit of navalRegister){
  const model=navalModel(unit)
  const g=model.children[0].geometry
  const p=g.attributes.position
  const points=Array.from({length:p.count},(_,i)=>new Vector3().fromBufferAttribute(p,i))
  for(const x of Object.values(g.attributes))assert.ok(x.array.every(Number.isFinite))
  model.userData.detail(false)
  const distant=g.index.clone()
  distant.count=g.drawRange.count
  function silhouette(axis){
    const a=new Set(),b=new Set()
    project(points,g.index,axis,a)
    project(points,distant,axis,b)
    return compare(a,b).intersectionOverUnion
  }
  const side=silhouette('y'),top=silhouette('x')
  const row={id:unit.model,triangles:g.index.count/3,distant:distant.count/3,
    reductionPct:round(100*(1-distant.count/g.index.count)),side,top}
  if(process.argv[2]){
    const data=readFileSync(join(process.argv[2],unit.model+'.glb'))
    const json=JSON.parse(data.toString('utf8',20,20+data.readUInt32LE(12)))
    assert.equal(json.meshes.length,1+(model.userData.screws?.length??0))
    let count=0
    for(const mesh of json.meshes){
      const [prim]=mesh.primitives
      for(const k of ['TEXCOORD_0','NORMAL','COLOR_0','POSITION'])assert.ok(k in prim.attributes)
      count+=json.accessors[prim.indices].count
    }
    assert.equal(count,g.index.count)
    row.sha256=createHash('sha256').update(data).digest('hex')
  }
  rows.push(row)
}
console.log(JSON.stringify({pixelsPerMetre:ppm,rows},null,2))
