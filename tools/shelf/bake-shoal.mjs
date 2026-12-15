// Cluster the bind pose of the Atlantic herring at patrol viewing distances.
// Retain the forked tail and dorsal fin. Replace subpixel texture detail
// with the original silver flank, pale belly and dark back palette.
import * as T from 'three'
import {readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {packMesh} from '../pack-mesh.mjs'

const bytes=await readFile('results/atlantic/herring.glb')
const end=20+bytes.readUInt32LE(12)
const gltf=JSON.parse(bytes.subarray(20,end))
function read(id){
  const a=gltf.accessors[id],v=gltf.bufferViews[a.bufferView]
  const start=bytes.byteOffset+end+8+v.byteOffset+(a.byteOffset??0)
  const Type=a.componentType===5126?Float32Array:Uint16Array
  return new Type(bytes.buffer,start,a.count*(a.type==='VEC3'?3:1))
}
const positions=[],colors=[],indices=[]
const back=new T.Color(0x1d4254),belly=new T.Color(0xe3edea)
for(const mesh of gltf.meshes){
  const {attributes,indices:id}=mesh.primitives[0]
  const pos=read(attributes.POSITION),norm=read(attributes.NORMAL)
  const cells=new Map(),ids=[]
  for(let i=0;i<pos.length;i+=3){
    const [x,y,z]=pos.subarray(i,i+3)
    const key=[Math.round(x/.012),Math.round(y/.012),Math.round(z/.019)].join(',')
    if(!cells.has(key)){
      const c=attributes.COLOR_0!=null?new T.Color(0x577d83):
        new T.Color(0xa4c7cd).lerp(norm[i+1]>0?back:belly,Math.abs(norm[i+1]))
      cells.set(key,positions.length/3)
      positions.push(x,y,z)
      colors.push(...c.toArray())
    }
    ids.push(cells.get(key))
  }
  const source=read(id)
  for(let i=0;i<source.length;i+=3){
    const a=ids[source[i]],b=ids[source[i+1]],c=ids[source[i+2]]
    if(a!==b&&a!==c&&b!==c)indices.push(a,b,c)
  }
}
const geometry=new T.BufferGeometry()
geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
geometry.setIndex(indices)
geometry.computeVertexNormals()
const {vertices,triangles,binary}=packMesh(new T.Mesh(geometry))
const output={sourceSHA256:createHash('sha256').update(bytes).digest('hex'),vertices,triangles,data:binary.toString('base64')}
await writeFile('models/shoal.json',JSON.stringify(output)+'\n')
console.log(vertices,'vertices,',triangles,'triangles,',binary.length,'bytes')
