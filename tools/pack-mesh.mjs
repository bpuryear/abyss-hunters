// Static Blender geometry in model space. Preserve sharp edges and bake the
// node transform before weathering, which uses metre coordinates per mesh.
import assert from 'node:assert/strict'

export function packMesh(mesh){
  assert(!mesh.isSkinnedMesh&&!mesh.material.map&&mesh.matrixWorld.determinant()>0)
  const g=mesh.geometry.clone().applyMatrix4(mesh.matrixWorld)
  const {position,normal,color}=g.attributes
  assert(color&&normal&&g.index,'Expected indexed geometry with normals and linear vertex colors')
  assert(g.index.count>0&&g.index.count%3===0)
  assert(g.index.array.every(i=>i<position.count),'Vertex index outside mesh')
  assert(color.count===position.count&&normal.count===position.count)
  // Preserve full positions. Normalized shorts retain dark paint tones.
  const n=new Int16Array(position.count*3),c=new Uint16Array(position.count*3)
  const tint=mesh.material.color.toArray()
  for(let i=0;i<position.count;i++){
    for(let j=0;j<3;j++){
      const v=normal.getComponent(i,j),a=color.getComponent(i,j)*tint[j]
      assert(Number.isFinite(position.getComponent(i,j))&&Math.abs(v)<=1.00001&&a>=0&&a<=1.00001)
      n[3*i+j]=Math.round(v*32767)
      c[3*i+j]=Math.round(a*65535)
    }
  }
  const Index=position.count>65535?Uint32Array:Uint16Array
  const arrays=[new Float32Array(position.array),n,c,new Index(g.index.array)]
  const binary=Buffer.concat(arrays.map(a=>Buffer.from(a.buffer)))
  const result={vertices:position.count,triangles:g.index.count/3,binary}
  if(g.attributes._battery)batteryRanges(mesh,g,result)
  return result
}

function batteryRanges(mesh,g,result){
  const {position:p,_battery:groups}=g.attributes,idx=g.index.array
  const batteries=JSON.parse(mesh.userData.batteries??"[]")
  assert.ok(Array.isArray(batteries)&&(batteries.length||mesh.userData.scanners))
  // The exporter may split UVs and normals. Measure the final vertex runs
  // and reject interleaving rather than assuming Blender vertex indices.
  let cursor=0
  for(const [i,mount] of batteries.entries()){
    const house=1+i*2
    while(cursor<p.count&&!groups.getX(cursor))cursor++
    const start=cursor
    while(cursor<p.count&&groups.getX(cursor)===house)cursor++
    const barrel=cursor
    while(cursor<p.count&&groups.getX(cursor)===house+1)cursor++
    assert(start<barrel&&barrel<cursor)
    mount.range=[start,barrel,cursor]
  }
  if(batteries.length)result.batteries=batteries
  else while(cursor<p.count&&!groups.getX(cursor))cursor++
  if(mesh.userData.scanners){
    const scanners=JSON.parse(mesh.userData.scanners)
    assert(Array.isArray(scanners)&&scanners.length>0)
    for(const [i,scanner] of scanners.entries()){
      const {base,turns}=scanner
      assert(Array.isArray(base)&&base.length===3&&base.every(Number.isFinite))
      assert(Number.isSafeInteger(turns)&&turns!==0)
      const group=1+2*batteries.length+i,start=cursor
      while(cursor<p.count&&groups.getX(cursor)===group)cursor++
      assert(start<cursor)
      scanner.range=[start,cursor]
    }
    result.scanners=scanners
  }
  if(mesh.userData.lift){
    const {keys}=JSON.parse(mesh.userData.lift)
    assert.ok(!mesh.userData.scanners&&keys.length>2&&keys[0][0]===0&&keys.at(-1)[0]===12)
    const start=cursor
    while(cursor<p.count&&groups.getX(cursor)===1+2*batteries.length)cursor++
    assert.ok(cursor>start)
    result.lift={keys,range:[start,cursor]}
  }
  assert.equal(cursor,p.count)
  for(let i=0;i<idx.length;i+=3){
    const part=groups.getX(idx[i])
    assert.equal(part,groups.getX(idx[i+1]))
    assert.equal(part,groups.getX(idx[i+2]))
  }
}
