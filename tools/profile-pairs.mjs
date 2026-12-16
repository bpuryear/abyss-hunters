// Print an anonymous silhouette matching sheet. Pipe stdout to a PGM file.
// Use a different order for each row, e.g. node tools/profile-pairs.mjs a,b,c b,c,a
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {crossingHull} from '../naval-register.js'
import {navalModel} from '../models/naval.js'
import {project,ppm} from './mesh-overlap.mjs'

const rows=process.argv.slice(2).map(s=>s.split(','))
assert.equal(rows.length,2)
assert.deepEqual([...rows[0]].sort(),[...rows[1]].sort())
const tile=352,height=140,width=rows[0].length*tile
const pixels=Buffer.alloc(width*height*2,247)
for(const [row,models] of rows.entries()){
  for(const [col,id] of models.entries()){
    const unit=crossingHull('transit-'+id)
    const root=navalModel(unit)
    // The lower row uses the actual distant hull at a different viewing angle.
    root.userData.detail(row===0)
    const mesh=root.children[0].geometry
    const p=mesh.attributes.position,angle=row?.62:0
    const up=new Vector3(0,1,0)
    const points=Array.from({length:p.count},(_,i)=>{
      const v=new Vector3().fromBufferAttribute(p,i)
      v.y=Math.max(0,v.y)
      return v.applyAxisAngle(up,angle)
        .multiplyScalar((tile-36)/(unit.length*ppm*Math.cos(angle)))
    })
    const mask=new Set()
    const index=mesh.index.clone()
    index.count=mesh.drawRange.count
    project(points,index,'y',mask)
    assert.ok(mask.size>0)
    for(const pair of mask){
      const [x,y]=pair.split(',').map(Number)
      const u=Math.floor(tile*.5-x),v=Math.floor(height-16-y)
      assert.ok(u>=0&&u<tile&&v>=0&&v<height,id+' clipped profile')
      pixels[(row*height+v)*width+col*tile+u]=24
    }
  }
}
process.stdout.write('P5\n'+width+' '+height*2+'\n255\n')
process.stdout.write(pixels)
