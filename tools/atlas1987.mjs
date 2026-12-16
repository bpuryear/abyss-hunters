// From the checkout: node tools/atlas1987.mjs /tmp/fleet-assets
// Requires Blender 4.3 with bundled glTF exporter on PATH. One metre per unit.
// Game and GLB: bow -Z, up +Y. Blender: bow +Y, up +Z. Both: starboard +X.
import {launch,tender} from '../models/atlantic-studio.js'
import {historical} from '../historical.js'
import {vesselFor} from '../regions.js'
import {mkdirSync,mkdtempSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {resolve,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'

const out=resolve(process.argv[2]||'/tmp/fleet-assets')
mkdirSync(out,{recursive:true})
const scratch=mkdtempSync(join(tmpdir(),'atlas1987-'))
const ids=['C04','C05','P7','P9','Haldor','Kestrel']
const companions=[]
try{
  for(const id of ids){
    const unit=id==='Haldor'?tender:id==='Kestrel'?launch:vesselFor({region:2},id)
    const root=historical(unit,1987)
    const {geometry,material}=root.children[0]
    assert(material.vertexColors)
    const {position,normal,color}=geometry.attributes
    const frames=[]
    if(root.userData.flyPennant){
      // Only the final 24 triangles and their reverse faces deform. Guard against changes
      // to the batching order before splitting them away from the hull.
      const start=position.array.length-144*3
      const fixed=[position,normal].map(a=>a.array.slice(0,start))
      for(let i=0;i<=48;i++){
        root.userData.flyPennant(i/24,10,.25)
        assert.deepEqual(position.array.subarray(0,start),fixed[0])
        assert.deepEqual(normal.array.subarray(0,start),fixed[1])
        frames.push([...position.array.subarray(start)])
      }
      assert.notDeepEqual(frames[0],frames[1])
      assert.deepEqual(frames.at(-1),frames[0])
      root.userData.flyPennant(0,10,.25)
    }
    const data={name:unit.name,roughness:material.roughness,frames,
      position:[...position.array],normal:[...normal.array],color:[...color.array]}
    if(unit===tender){
      // Two lines, a chamfered block and two segments of hook.
      root.userData.flyPennant(0,0,0,0)
      const {start,end}=root.userData.hoist
      assert.equal(end,geometry.drawRange.count)
      assert.ok(start<end)
      for(let i=start;i<end;i++){
        assert.ok(Math.abs(position.getZ(i)-56)<.6)
        assert.ok(Math.abs(position.getX(i)-2)<.8)
      }
      data.hook=root.userData.hoist
    }
    writeFileSync(join(scratch,id+'.json'),JSON.stringify(data))
    if(id==='C04'||id==='P9'){
      const {index,drawRange}=geometry
      assert.deepEqual(drawRange,{start:0,count:position.count})
      assert(index.array.subarray(0,position.count).every((k,i)=>k===i))
      root.userData.setHullDetail(1)
      const {start,count}=drawRange
      assert(count>0&&count<position.count&&count%3===0&&start+count<=index.count)
      const distant=id+'-LOD1'
      companions.push(distant)
      for(const key of ['position','normal','color']){
        const a=geometry.attributes[key],values=[]
        for(const k of index.array.subarray(start,start+count))values.push(a.getX(k),a.getY(k),a.getZ(k))
        data[key]=values
      }
      writeFileSync(join(scratch,distant+'.json'),JSON.stringify(data))
    }else assert(!geometry.index)
  }
  const script=fileURLToPath(new URL('./atlas1987.py',import.meta.url))
  execFileSync('blender',['--background','--factory-startup','--python-exit-code','1',
    '--python',script,'--',scratch,out,...ids,...companions],{stdio:'inherit'})
}finally{
  rmSync(scratch,{recursive:true,force:true})
}
