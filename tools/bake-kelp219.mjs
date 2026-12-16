// BED=kelp,kelp_fan,kelp_spire blender -t 2 -b --python-exit-code 1 -P models/atlantic/benthos.py
// node tools/bake-kelp219.mjs
import assert from 'node:assert/strict'
import {readFile,writeFile} from 'node:fs/promises'
import {gzipSync,gunzipSync} from 'node:zlib'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {packMesh} from './pack-mesh.mjs'
import {decode,unpack} from '../models/packed.js'

const bytes=await readFile(new URL('../results/atlantic/kelp.glb',import.meta.url))
const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
scene.updateMatrixWorld(true)
const geometry=new T.BufferGeometry()
const values={position:[],normal:[],color:[]},indices=[],ranges=[]
const distant=[],target=[]
const nearest=(n,rows)=>rows.reduce((a,b)=>Math.abs(a-n)<=Math.abs(b-n)?a:b)
function strip(a,b,c,d){
  distant.push(a,b,c,a,c,d)
}
// Copy only referenced vertices from the authored rest pose. The growth
// animation is evaluated at runtime, leaving the stone and lower stalks fixed.
function source(name,triangles){
  const mesh=scene.getObjectByName(name)
  assert.ok(mesh.isMesh&&mesh.matrixWorld.equals(new T.Matrix4()))
  assert.equal(mesh.geometry.index.count,triangles*3)
  assert.ok(mesh.material.vertexColors&&mesh.material.color.toArray().every(v=>v===1))
  const g=mesh.geometry,ids=new Map()
  function vertex(i){
    if(!ids.has(i)){
      ids.set(i,values.position.length/3)
      for(const [key,list] of Object.entries(values)){
        const attr=g.attributes[key]
        list.push(attr.getX(i),attr.getY(i),attr.getZ(i))
      }
    }
    return ids.get(i)
  }
  function copy(first,count){
    for(let k=first*3;k<(first+count)*3;k++)indices.push(vertex(g.index.getX(k)))
  }
  return {vertex,copy,uv:g.attributes.uv,index:g.index,ids,attributes:g.attributes}
}

// Reuse the same 624 triangles for a low central ledge and nine chips.
// The first 624 source faces are the core. UV rings survive sharp splits.
const stone=source('Mooring_stone',1584),rock=new Map()
for(let i=0;i<624*3;i++){
  const k=stone.index.getX(i)
  const row=Math.round((1-stone.uv.getY(k))*13)
  const col=Math.round(stone.uv.getX(k)*26)
  rock.set(row*27+(row===0||row===13?0:col),k)
}
const rowsFar=[0,3,7,10,13]
function core(row,side){
  const col=row===0||row===13?0:Math.round((side%16)*26/16)
  return stone.vertex(rock.get(row*27+col))
}
function shell(out,rows,step){
  for(let j=0;j<16;j+=step){
    const side=row=>core(row,j),next=row=>core(row,j+step)
    out.push(side(0),next(rows[1]),side(rows[1]))
    for(let r=1;r<rows.length-2;r++){
      const a=rows[r],b=rows[r+1]
      out.push(side(a),next(a),next(b),side(a),next(b),side(b))
    }
    out.push(side(rows.at(-2)),next(rows.at(-2)),side(13))
    for(const row of rows)target[side(row)]=core(nearest(row,rowsFar),Math.round(j/2)*2)
  }
}
shell(indices,[0,1,3,5,7,10,12,13],1)
shell(distant,rowsFar,2)
const chipStart=values.position.length/3
// Expose a few centimetres of the core. Correct the normals for the stretch.
for(let i=0;i<chipStart;i++){
  const k=i*3
  values.position[k+1]*=1.16
  values.normal[k+1]/=1.16
  const n=new T.Vector3().fromArray(values.normal,k).normalize()
  n.toArray(values.normal,k)
}
// Skip the tiny source grit under the sediment. Each surrounding chip
// collapses into one buried point, contributing no far faces.
for(let chip=0;chip<9;chip++){
  const start=values.position.length/3
  // Weld the sharp splits on each small, water-worn stone. Preserve
  // the original pigments and average the incident face normals.
  const corners=new Map(),{position,normal}=stone.attributes
  const first=3*(1152+chip*48)
  for(let k=first;k<first+3*48;k++){
    const id=stone.index.getX(k)
    const key=new T.Vector3().fromBufferAttribute(position,id).toArray().join(',')
    if(!corners.has(key))corners.set(key,{i:stone.vertex(id),n:new T.Vector3()})
    const {i,n}=corners.get(key)
    n.add(new T.Vector3().fromBufferAttribute(normal,id))
    indices.push(i)
  }
  assert.equal(corners.size,26)
  for(const {i,n} of corners.values())n.normalize().toArray(values.normal,3*i)
  for(let i=start;i<values.position.length/3;i++)target[i]=chip===8?core(0,0):core(3,chip*2)
}
const stoneVertices=values.position.length/3,stoneTriangles=indices.length/3
ranges.push({name:'Stone',vertices:stoneVertices,triangles:stoneTriangles,chipStart})
// Each plant has six hair roots (16 triangles each) and one 60-triangle stipe.
const stalks=source('Holdfast_and_stipes',1404)
for(let i=0;i<9;i++){
  const start=indices.length
  stalks.copy(i*156+96,60)
  // One diametral strip spans each stalk's first and last hexagonal rings.
  const low=side=>indices[start+6*side]
  const high=side=>indices[start+4*36+6*side+5]
  strip(low(0),low(3),high(3),high(0))
  // Flatten each tube onto its two-sided strip. Split seam vertices
  // let one column survive without folding a second copy over the first.
  for(const [k,index] of stalks.ids){
    if(target[index]!==undefined)continue
    const end=stalks.uv.getY(k)>.5?low:high
    target[index]=end(stalks.uv.getX(k)<.25?0:3)
  }
}

// Preserve both edges and the tip of every ribbon. Sample the original
// 51 x 11 grid at 18 x 4 stations and check the exporter's row order.
const bladeStart=values.position.length/3
const selected=[],rows=[0,1,3,5,7,9,12,15,17]
const {vertex,uv}=source('Saccharina_laminae',9000)
for(let i=0;i<9;i++){
  let prev,outer
  for(let j=0;j<=17;j++){
    const row=Math.round(j*50/17)
    const ring=[0,3,7,10].map(col=>{
      const k=(i*51+row)*11+col
      assert.ok(Math.abs(uv.getX(k)-col/10)<1e-6&&Math.abs(uv.getY(k)-(1-row/50))<1e-6)
      selected.push(k)
      assert.equal(vertex(k),bladeStart+selected.length-1)
      return vertex(k)
    })
    if(prev)for(let c=0;c<3;c++)indices.push(prev[c],prev[c+1],ring[c+1],prev[c],ring[c+1],ring[c])
    // Keep the root, early widening, and both outer margins through the tip.
    for(let c=0;c<4;c++)target[ring[c]]=bladeStart+72*i+4*nearest(j,rows)+(c<2?0:3)
    if(rows.includes(j)){
      if(outer)strip(outer[0],outer[3],ring[3],ring[0])
      outer=ring
    }
    prev=ring
  }
}
for(const [key,list] of Object.entries(values))geometry.setAttribute(key,new T.Float32BufferAttribute(list,3))
geometry.setIndex(indices)
const {vertices,triangles,binary}=packMesh(new T.Mesh(geometry))
assert.equal(triangles,2082)
ranges.push({name:'Plant',vertices:vertices-stoneVertices,triangles:triangles-stoneTriangles})
assert.equal(distant.length,210*3)
assert.ok(distant.every(i=>Number.isInteger(i)&&i>=0&&i<vertices))
// Stalks, stone, pigments and ribbon grids are shared. Only the blade
// positions and normals vary. Signed shorts give <0.04 mm per-axis error.
async function blades(name){
  const bytes=await readFile(new URL('../results/atlantic/'+name+'.glb',import.meta.url))
  const variant=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
  variant.scene.updateMatrixWorld(true)
  for(const part of ['Mooring_stone','Holdfast_and_stipes','Saccharina_laminae']){
    const model=variant.scene.getObjectByName(part)
    const a=model.geometry.attributes,b=scene.getObjectByName(part).geometry.attributes
    assert.ok(model.matrixWorld.equals(new T.Matrix4()))
    for(const key of part==='Saccharina_laminae'?['uv','color']:['position','normal','uv','color']){
      assert.deepEqual(a[key].array,b[key].array,name+' '+part+' '+key)
    }
  }
  const g=variant.scene.getObjectByName('Saccharina_laminae').geometry
  const buffer=new Int16Array(selected.length*6)
  for(const [j,key] of ['position','normal'].entries()){
    const attr=g.attributes[key]
    const scale=j===0?2:1
    for(const [i,k] of selected.entries())for(let c=0;c<3;c++){
      const value=attr.getComponent(k,c)/scale
      assert.ok(Math.abs(value)<=1.00001)
      buffer[(j*selected.length+i)*3+c]=Math.round(value*32767)
    }
  }
  return gzipSync(buffer,{level:9}).toString('base64')
}
const forms={bladeStart,fan:await blades('kelp_fan'),spire:await blades('kelp_spire')}
// Slot zero marks a retained vertex. The runtime reads only a single
// byte per vertex and gathers the destinations from the shared buffers.
const retained=[...new Set(distant)]
assert.ok(retained.length<256&&target.length===vertices)
const slots=Uint8Array.from(target,(index,i)=>{
  const slot=retained.indexOf(index)
  assert.ok(slot>=0)
  return index===i?0:slot+1
})
const collapse=gzipSync(slots,{level:9}).toString('base64')
const output={vertices,triangles,ranges,distant,forms,collapse,data:gzipSync(binary,{level:9}).toString('base64')}
const raw=gunzipSync(decode(output.data))
const g=unpack(output,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length))
for(let i=0;i<g.index.count;i++)assert.equal(g.index.getX(i)<stoneVertices,i<stoneTriangles*3)
g.computeBoundingBox()
assert.equal(g.boundingBox.min.y,0)
console.log(ranges,g.boundingBox)
await writeFile(new URL('../models/kelp.json',import.meta.url),JSON.stringify(output)+'\n')
