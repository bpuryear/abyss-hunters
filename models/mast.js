import {Object3D} from 'three'

// One continuous profile in the hull's vertex batch. The shaft stretches
// between parallel rings. Every vertex above it translates rigidly.
export function drawMast({p,c:colors,quad,cap},year,z,foot,top){
  const modern=year===1987,brass=year===1917
  const enamel=modern?0x344449:brass?0x5d5b50:year===1943?0x5a7177:0x727871
  const rim=modern?0x92a7a7:brass?0xb78e5b:0xb7b9a7
  const dark=0x18262b
  const w=year===1943?.18:modern?.149:brass?.122:.143
  // Distinguish the four models at silhouette scale with a different
  // crown, shoulder and painted reveal, keeping the ring count fixed.
  const [lip,peak,taper]=modern?[.09,1.04,.76]:brass?[.127,.87,.48]:
    year===1943?[.113,1.09,.65]:[.072,1.15,1.04]
  function shade(start,split,low,high){
    for(let i=start;i<p.length;i+=3){
      const gain=p[i+1]>split?high:low
      for(let j=i;j<i+3;j++)colors[j]*=gain
    }
  }
  function ring(y,r){
    const a=w*r,b=a*.92
    return [[a,0],[a*.58,b],[-a*.58,b],[-a,0],[-a*.58,-b],[a*.58,-b]]
      .map(([x,d])=>[x,y,z+d])
  }
  function glass(a,b,c,d){
    const face=(col,a,b,c,d)=>quad(col,a,d,c,b)
    const x=b[0]*.8,front=a[2]-.008
    const A=[-x,a[1]+.034,front],B=[x,A[1],front],C=[x,c[1]-.034,front],D=[-x,C[1],front]
    face(rim,a,b,B,A)
    face(dark,b,c,C,B)
    face(dark,c,d,D,C)
    face(dark,d,a,A,D)
    const left=[-x,C[1]-.023,front],right=[x,C[1]-.054,front]
    const glassStart=p.length
    face(0x265c68,A,B,right,left)
    shade(glassStart,(A[1]+left[1])/2,.16,1)
    const glintStart=p.length
    face(0x88bfbd,left,right,C,D)
    shade(glintStart,(left[1]+C[1])/2,1.3,.38)
  }
  let lower=ring(foot,1.21)
  // The first ring sits inside the existing solid footing.
  function band(y,r,col,window=false){
    const upper=ring(y,r),first=p.length
    for(let i=0;i<6;i++){
      const j=(i+1)%6
      if(window&&i===4)glass(lower[i],lower[j],upper[j],upper[i])
      else quad(col,lower[i],upper[i],upper[j],lower[j])
    }
    if(!window)shade(first,(lower[0][1]+y)/2,.54,1.07)
    lower=upper
  }
  band(foot+.13,1.21,enamel)
  band(foot+.17,.68,rim)
  const start=p.length
  band(top-.49,.68,modern?0x75878b:brass?0x767870:0x627479)
  band(top-.435,1,modern?0x465960:dark)
  band(top-.393,1,rim)
  band(top-lip,1,enamel,true)
  band(top-lip*.58,peak,dark)
  band(top,taper,rim)
  cap(enamel,lower)
  return {start,end:p.length,base:foot+.17,point:[0,top-(.393+lip)/2,z-.92*w-.012],
    travel:modern?3.6:brass?1.9:2.6}
}

export function installMast(root,{start,end,base,point,travel}){
  const [mesh]=root.children
  const lens=new Object3D()
  lens.name='MastLens'
  lens.position.fromArray(point)
  mesh.add(lens)
  const g=mesh.geometry,position=g.attributes.position
  const rest=position.array.slice(start,end)
  // The complete sweep fits inside each boat's rest sphere (checked in
  // mast.test.js). Avoid rescanning the hull on every animation frame.
  g.computeBoundingSphere()
  let pose=0
  root.userData.setMast=fraction=>{
    if(!Number.isFinite(fraction))return
    const next=Math.max(0,Math.min(1,fraction))
    if(next===pose)return
    pose=next
    const lift=pose*travel
    lens.position.y=point[1]+lift
    for(let j=1;j<rest.length;j+=3){
      if(rest[j]>base+.001)position.array[start+j]=rest[j]+lift
    }
    // Grounding can change a disjoint set of vertices in the same frame.
    // Leave the upload unrestricted so neither change masks the other.
    position.needsUpdate=true
    g.boundingBox=null
  }
}
