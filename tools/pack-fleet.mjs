import {gzipSync} from 'node:zlib'
import {packMesh} from './pack-mesh.mjs'

// Sharp edges duplicate positions, and rows of fittings often share just one
// coordinate. Index the original float bits separately for each axis. Store
// equal-significance bytes together so gzip can spot shared exponents.
function packPositions(binary,vertices){
  const xyz=new Uint32Array(binary.buffer,binary.byteOffset,vertices*3)
  const parts=[]
  for(let axis=0;axis<3;axis++){
    const table=new Map(),jumps=new Uint16Array(vertices)
    let previous=0
    for(let i=0;i<vertices;i++){
      const bits=xyz[3*i+axis]
      if(!table.has(bits))table.set(bits,table.size)
      const id=table.get(bits)
      jumps[i]=id-previous
      previous=id
    }
    const words=Buffer.alloc(2+4*table.size)
    words.writeUInt16LE(table.size)
    for(const [bits,id] of table){
      for(let b=0;b<4;b++)words[2+b*table.size+id]=bits>>>(8*b)
    }
    parts.push(words,Buffer.from(jumps.buffer))
  }
  parts.push(binary.subarray(vertices*12))
  return Buffer.concat(parts)
}

// Blender often numbers adjoining triangles consecutively. Store each jump
// modulo 65536 so repeated triangle patterns compress even at high indices.
export function packFleetMesh(mesh){
  const {vertices,triangles,binary}=packMesh(mesh)
  const indices=new Uint16Array(binary.buffer,binary.byteOffset+vertices*24,triangles*3)
  for(let i=indices.length-1;i>0;i--)indices[i]-=indices[i-1]
  const plain=gzipSync(binary,{level:9})
  const streams=gzipSync(packPositions(binary,vertices),{level:9})
  const meta={vertices,triangles,indexDelta:true}
  // Pay for the extra JSON flag after base64 encoding, even on small props.
  if(streams.length+16<plain.length)return {...meta,axisTable:true,data:streams.toString('base64')}
  return {...meta,data:plain.toString('base64')}
}
