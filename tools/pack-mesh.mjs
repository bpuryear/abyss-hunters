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
  assert(position.count<65536&&color.count===position.count&&normal.count===position.count)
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
  const arrays=[new Float32Array(position.array),n,c,new Uint16Array(g.index.array)]
  const binary=Buffer.concat(arrays.map(a=>Buffer.from(a.buffer)))
  return {vertices:position.count,triangles:g.index.count/3,binary}
}
