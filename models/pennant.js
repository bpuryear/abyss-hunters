import * as T from 'three'
import clip from './pennant.json' with {type:'json'}

// Weld each strip wherever the dye is continuous. Compute normals on the
// unbroken fabric so the paint boundaries never introduce hard lighting edges.
function bake({frames,rows,bands,colors}){
  const offsets=[],indices=[],base=[],dye=[]
  for(let i=0;i<bands.length;i++){
    const color=new T.Color('#'+colors[bands[i]])
    const joined=i>0&&bands[i]===bands[i-1]
    const start=offsets.length-(joined?rows:0)
    for(let k=joined?1:0;k<2;k++){
      for(let j=0;j<rows;j++){
        offsets.push((i+k)*rows+j)
        dye.push(color)
      }
    }
    for(let j=0;j<rows-1;j++){
      for(const idx of [j,j+rows,j+rows+1,j,j+rows+1,j+1]){
        indices.push(start+idx)
        base.push(i*rows+idx)
      }
    }
  }
  const surface=new T.BufferGeometry()
  surface.setIndex(base)
  const poses=frames.map(points=>{
    surface.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3))
    surface.computeVertexNormals()
    const n=surface.attributes.normal
    const pose=[]
    for(const [k,index] of offsets.entries()){
      const {r,g,b}=dye[k]
      const v=index%rows/(rows-1)
      // A little transmitted light on the crests, occlusion inside folds.
      // Bake this term once per pose to keep the shaded side legible at dusk.
      const light=.96+.55*n.getZ(index)+.13*(.5-v)
      pose.push(...points[index],n.getX(index),n.getY(index),n.getZ(index),r*light,g*light,b*light)
    }
    return Float32Array.from(pose)
  })
  return {indices,poses}
}

let baked
export function pennant([x,y,z,scale]){
  const {indices,poses}=baked??=bake(clip)
  const g=new T.BufferGeometry()
  const buffer=new T.InterleavedBuffer(new Float32Array(poses[0].length),9)
  buffer.setUsage(T.DynamicDrawUsage)
  g.setIndex(indices)
  for(const [i,name] of ['position','normal','color'].entries()){
    g.setAttribute(name,new T.InterleavedBufferAttribute(buffer,3,i*3))
  }
  g.boundingSphere=new T.Sphere(new T.Vector3(),1.2)
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({
    vertexColors:true,side:T.DoubleSide,roughness:.92
  }))
  mesh.name='Yard pennant'
  mesh.userData.fabric=true
  mesh.position.set(x,y,z)
  mesh.scale.setScalar(scale)
  let previous
  function sample(time){
    if(!mesh.visible||time===previous)return
    previous=time
    const frame=(time%clip.seconds+clip.seconds)%clip.seconds*poses.length/clip.seconds
    const i=Math.floor(frame),s=frame-i
    const a=poses[i],b=poses[(i+1)%poses.length]
    for(let j=0;j<a.length;j++)buffer.array[j]=a[j]+(b[j]-a[j])*s
    buffer.needsUpdate=true
  }
  sample(0)
  return {mesh,sample}
}
