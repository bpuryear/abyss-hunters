import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {Vector3} from 'three'
import {navalRegister} from '../naval-register.js'
import {navalModel} from '../models/naval.js'
import {ppm,round,project,compare} from './mesh-overlap.mjs'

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
    assert.equal(json.meshes.length,1)
    const [prim]=json.meshes[0].primitives
    for(const k of ['TEXCOORD_0','NORMAL','COLOR_0','POSITION'])assert.ok(k in prim.attributes)
    assert.equal(json.accessors[prim.indices].count,g.index.count)
    row.sha256=createHash('sha256').update(data).digest('hex')
  }
  rows.push(row)
}
console.log(JSON.stringify({pixelsPerMetre:ppm,rows},null,2))
