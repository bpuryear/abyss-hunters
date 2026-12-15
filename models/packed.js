import * as T from 'three'

export const decode=data=>Uint8Array.fromBase64?Uint8Array.fromBase64(data):
  Uint8Array.from(atob(data),c=>c.charCodeAt(0))

// One little-endian buffer per draw. See tools/pack-mesh.mjs.
export function unpack({vertices,triangles},buffer){
  if(buffer.byteLength!==vertices*24+triangles*6)throw Error('Incomplete hull data')
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(buffer,0,vertices*3),3))
  g.setAttribute('normal',new T.BufferAttribute(new Int16Array(buffer,vertices*12,vertices*3),3,true))
  g.setAttribute('color',new T.BufferAttribute(new Uint16Array(buffer,vertices*18,vertices*3),3,true))
  g.setIndex(new T.BufferAttribute(new Uint16Array(buffer,vertices*24,triangles*3),1))
  return g
}
