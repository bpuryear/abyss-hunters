import * as T from 'three'

export function decode(data){
  if(Uint8Array.fromBase64)return Uint8Array.fromBase64(data)
  const raw=atob(data),bytes=new Uint8Array(raw.length)
  for(let i=0;i<bytes.length;i++)bytes[i]=raw.charCodeAt(i)
  return bytes
}

// One little-endian buffer per draw. See tools/pack-mesh.mjs.
export function unpack({vertices,triangles},buffer){
  const Index=vertices>65535?Uint32Array:Uint16Array
  if(buffer.byteLength!==vertices*24+triangles*3*Index.BYTES_PER_ELEMENT)throw Error('Incomplete hull data')
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(buffer,0,vertices*3),3))
  g.setAttribute('normal',new T.BufferAttribute(new Int16Array(buffer,vertices*12,vertices*3),3,true))
  g.setAttribute('color',new T.BufferAttribute(new Uint16Array(buffer,vertices*18,vertices*3),3,true))
  g.setIndex(new T.BufferAttribute(new Index(buffer,vertices*24,triangles*3),1))
  return g
}
