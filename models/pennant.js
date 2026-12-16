import * as T from 'three'
import clip from './pennant.json' with {type:'json'}

// Sample the same two-second vertex poses as the Blender shape keys. Time is
// absolute so a paused frame, fast-forward and a replay take the same path.
export function pennant([x,y,z,scale]){
  const {frames,rows,bands,colors,seconds}=clip
  const g=new T.BufferGeometry()
  const indices=[],paint=[],offsets=[]
  for(let i=0;i<bands.length;i++){
    const color=new T.Color('#'+colors[bands[i]])
    const start=offsets.length
    for(let j=0;j<rows;j++){
      for(let k=0;k<2;k++){
        offsets.push((i+k)*rows+j)
        paint.push(color.r,color.g,color.b)
      }
      const a=start+j*2
      if(j)indices.push(a-2,a-1,a+1,a-2,a+1,a)
    }
  }
  const p=new T.BufferAttribute(new Float32Array(offsets.length*3),3)
  p.setUsage(T.DynamicDrawUsage)
  g.setIndex(indices)
  g.setAttribute('position',p)
  g.setAttribute('color',new T.Float32BufferAttribute(paint,3))
  g.boundingSphere=new T.Sphere(new T.Vector3(),1.2)
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({
    vertexColors:true,side:T.DoubleSide,roughness:.92
  }))
  mesh.name='Yard pennant'
  mesh.userData.fabric=true
  mesh.position.set(x,y,z)
  mesh.scale.setScalar(scale)
  const normal=new T.Vector3(),next=new T.Vector3()
  let previous
  function sample(time){
    if(!mesh.visible||time===previous)return
    previous=time
    const frame=(time%seconds+seconds)%seconds*frames.length/seconds
    const i=Math.floor(frame),s=frame-i
    const a=frames[i],b=frames[(i+1)%frames.length]
    for(let j=0;j<offsets.length;j++){
      const l=a[offsets[j]],r=b[offsets[j]]
      for(let c=0;c<3;c++)p.array[j*3+c]=l[c]+(r[c]-l[c])*s
    }
    p.needsUpdate=true
    g.computeVertexNormals()
    // Paint changes require duplicate vertices. Smooth each fold across the seam.
    const n=g.attributes.normal
    for(let i=1;i<bands.length;i++){
      for(let j=0;j<rows;j++){
        const a=i*2*rows+2*j,b=a-2*rows+1
        normal.fromBufferAttribute(n,a).add(next.fromBufferAttribute(n,b)).normalize()
        n.setXYZ(a,normal.x,normal.y,normal.z)
        n.setXYZ(b,normal.x,normal.y,normal.z)
      }
    }
  }
  sample(0)
  return {mesh,sample}
}
