// Run at packing time. The near and distant meshes share one index buffer.
// Keep whole fittings around the bearings even when smaller than the normal
// cutoff. Never promote an isolated face from the side of a dropped cylinder.
import {gzipSync,gunzipSync} from 'node:zlib'
import {Box3,Vector3} from 'three'

export function seatBearings(asset){
  const {batteries,scanners=[],vertices,triangles,distant}=asset
  if(!batteries)return
  const bytes=gunzipSync(Buffer.from(asset.data,'base64'))
  const points=new Float32Array(bytes.buffer,bytes.byteOffset,3*vertices)
  const Index=vertices>65535?Uint32Array:Uint16Array
  const indices=new Index(bytes.buffer,bytes.byteOffset+vertices*24,3*triangles)
  // Rejoin coincident vertices across split paint, normal and UV seams.
  // Only components beyond the existing reduced draw need consideration.
  const start=distant*3,roots=new Map(),parent=new Uint32Array(vertices)
  const find=i=>{
    while(i!==parent[i])i=parent[i]=parent[parent[i]]
    return i
  }
  for(let i=start;i<indices.length;i++){
    const v=indices[i],k=v*3
    const key=points[k]+','+points[k+1]+','+points[k+2]
    if(!roots.has(key)){
      roots.set(key,v)
      parent[v]=v
    }
    const p=roots.get(key)
    if(p!==v)parent[v]=p
    if(i%3)parent[find(v)]=find(indices[i-i%3])
  }
  const bounds=new Map(),p=new Vector3()
  for(let i=start;i<indices.length;i++){
    const v=indices[i],r=find(v)
    if(!bounds.has(r))bounds.set(r,new Box3())
    bounds.get(r).expandByPoint(p.fromArray(points,v*3))
  }
  // Fixed seats and vertical spindles follow the training axis. At the
  // trunnion the elevation axis is X on centreline mounts and Z outboard.
  const seats=[...batteries,...scanners].map(({base:[x,y,z]})=>
    new Box3(new Vector3(x-.22,y-.75,z-.22),new Vector3(x+.22,y+1.24,z+.22)))
  const axles=batteries.map(({base,joint,side})=>{
    const c=new Vector3(...base).add(new Vector3(...joint))
    return new Box3().setFromCenterAndSize(c,side?new Vector3(.36,.36,2.5):new Vector3(2.5,.36,.36))
  })
  const retain=new Set()
  for(const [r,box] of bounds){
    const mount=batteries.findIndex(({range:[a,,b]})=>r>=a&&r<b)
    if(mount<0?seats.some(s=>s.intersectsBox(box)):
      axles[mount].intersectsBox(box)||seats[mount].intersectsBox(box))retain.add(r)
  }
  const keep=[],drop=[]
  for(let i=start;i<indices.length;i+=3){
    const batch=retain.has(find(indices[i]))?keep:drop
    batch.push(indices[i],indices[i+1],indices[i+2])
  }
  if(!keep.length)return
  indices.set(keep,start)
  indices.set(drop,start+keep.length)
  asset.distant+=keep.length/3
  asset.data=gzipSync(bytes,{level:9}).toString('base64')
}
