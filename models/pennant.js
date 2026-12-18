import * as T from 'three'
import {ensign,ensign48,japaneseEnsign,whiteEnsign,sovietEnsign,navalCross,bundesmarineEnsign} from './ensign.js'
import clip from './pennant.json' with {type:'json'}

// The yard pennant shortens each step after station 10 by the same
// factor per row. Undo that on the cumulative displacement from station 10
// and lower the hoist to the national ratio, preserving all original fold angles.
const poses={}
function ensignFrames(ratio,notch=0){
  const {frames,rows}=clip
  return poses[ratio+','+notch]??=frames.map(frame=>frame.map((point,i)=>{
    const j=i%rows,v=j/(rows-1),start=10*rows+j
    // Keep the cut beyond the shield. Six of sixteen bands cover the fly.
    const depth=1-Math.abs(2*v-1)
    const reach=1-.22*depth
    const cut=notch*depth*16/6
    const [x,y,z]=i<=start?point:point.map((q,c)=>{
      const base=frame[start][c]
      return base+(q-base)/reach*(1-cut)
    })
    return [x,y+(.46-1/ratio)*v,z]
  }))
}

// Sample the same two-second vertex poses as the Blender shape keys. Time is
// absolute so a paused frame, fast-forward and a replay take the same path.
export function pennant([x,y,z,scale],national=false){
  const {rows,bands,colors,seconds}=clip
  const [name,ratio,texture,notch]=national==='cross'?['Naval cross',5/3,navalCross]:
    national==='bundesmarine'?['Bundesmarine ensign',5/3,bundesmarineEnsign,.3]:
    national==='us48'?['48-star ensign',1.9,ensign48]:
    national==='japanese'?['Japanese naval ensign',1.5,japaneseEnsign]:
    national==='soviet'?['Soviet ensign',1.5,sovietEnsign]:
    national==='white'?['White Ensign',2,whiteEnsign]:
    national?['U.S. ensign',1.9,ensign]:['Yard pennant']
  const frames=national?ensignFrames(ratio,notch):clip.frames
  const g=new T.BufferGeometry()
  const indices=[],paint=[],offsets=[]
  for(let i=0;i<bands.length;i++){
    const color=new T.Color('#'+colors[bands[i]])
    const start=offsets.length
    for(let j=0;j<rows;j++){
      for(let k=0;k<2;k++){
        offsets.push((i+k)*rows+j)
        if(national)paint.push((i+k)/bands.length,j/(rows-1))
        else paint.push(color.r,color.g,color.b)
      }
      const a=start+j*2
      if(j)indices.push(a-2,a-1,a+1,a-2,a+1,a)
    }
  }
  const p=new T.BufferAttribute(new Float32Array(offsets.length*3),3)
  p.setUsage(T.DynamicDrawUsage)
  g.setIndex(indices)
  g.setAttribute('position',p)
  if(national)g.setAttribute('uv',new T.Float32BufferAttribute(paint,2))
  else g.setAttribute('color',new T.Float32BufferAttribute(paint,3))
  g.boundingSphere=new T.Sphere(new T.Vector3(),1.2)
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({
    vertexColors:!national,map:texture?.()??null,side:T.DoubleSide,roughness:.92
  }))
  mesh.name=name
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
