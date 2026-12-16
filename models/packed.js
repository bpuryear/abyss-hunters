import * as T from 'three'

export function decode(data){
  if(Uint8Array.fromBase64)return Uint8Array.fromBase64(data)
  const raw=atob(data),bytes=new Uint8Array(raw.length)
  for(let i=0;i<bytes.length;i++)bytes[i]=raw.charCodeAt(i)
  return bytes
}

// For each axis, read a uint16 count, four byte planes of float bits and
// one wrapping uint16 table jump per vertex. Keep the other attributes and
// triangle order intact. Three still gets one interleaved XYZ vector per point.
function restorePositions(buffer,vertices,triangles){
  const tail=vertices*12+triangles*6
  if(!Number.isInteger(vertices)||vertices<1||vertices>65535||
     !Number.isInteger(triangles)||triangles<1||buffer.byteLength%2||
     buffer.byteLength<tail+vertices*6+18)throw Error('Incomplete hull data')
  const src=new Uint8Array(buffer)
  const words=new Uint16Array(buffer)
  const result=new ArrayBuffer(vertices*12+tail)
  const xyz=new Uint32Array(result,0,vertices*3)
  let at=0
  for(let axis=0;axis<3;axis++){
    const size=words[at/2]
    at+=2
    if(!size||size>vertices||at+4*size+vertices*2>src.length-tail)throw Error('Invalid axis table')
    const table=new Uint32Array(size)
    for(let i=0;i<size;i++){
      table[i]=src[at+i]|src[at+size+i]<<8|src[at+2*size+i]<<16|src[at+3*size+i]<<24
    }
    at+=size*4
    let id=0
    for(let i=0;i<vertices;i++){
      id=(id+words[at/2+i])&65535
      if(id>=size)throw Error('Invalid coordinate index')
      xyz[3*i+axis]=table[id]
    }
    at+=vertices*2
  }
  if(at+tail!==src.length)throw Error('Incomplete hull data')
  new Uint8Array(result,vertices*12).set(src.subarray(at))
  return result
}

// One little-endian buffer per draw. See tools/pack-mesh.mjs.
export function unpack({vertices,triangles,indexDelta,axisTable},buffer){
  if(axisTable!==undefined){
    if(axisTable!==true)throw Error('Unknown position encoding')
    buffer=restorePositions(buffer,vertices,triangles)
  }
  if(buffer.byteLength!==vertices*24+triangles*6)throw Error('Incomplete hull data')
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(buffer,0,vertices*3),3))
  g.setAttribute('normal',new T.BufferAttribute(new Int16Array(buffer,vertices*12,vertices*3),3,true))
  g.setAttribute('color',new T.BufferAttribute(new Uint16Array(buffer,vertices*18,vertices*3),3,true))
  const indices=new Uint16Array(buffer,vertices*24,triangles*3)
  // Each call owns its freshly inflated buffer, including any wrapped jumps.
  if(indexDelta)for(let i=1;i<indices.length;i++)indices[i]+=indices[i-1]
  g.setIndex(new T.BufferAttribute(indices,1))
  return g
}
