import {DynamicDrawUsage} from 'three'

// Blender bakes the same horizontal Bezier handles into the inspection GLB.
// Each bearing has its own phase and dwell, driven only by the patrol clock.
function pose(keys,t){
  let i=1
  while(i<keys.length-1&&t>keys[i][0])i++
  const [a,x,y]=keys[i-1],[b,u,v]=keys[i]
  const k=(t-a)/(b-a),s=k*k*(3-2*k)
  return [(x+(u-x)*s)*Math.PI/180,(y+(v-y)*s)*Math.PI/180]
}

export function easternBatteries(root,geometry,mounts){
  const {position,normal}=geometry.attributes
  const first=mounts[0].range[0]*3
  const p=position.array.slice(first),n=normal.array.slice(first)
  const clamp=x=>Math.max(-32767,Math.min(32767,Math.round(x)))
  for(const attr of [position,normal])attr.setUsage(DynamicDrawUsage)
  const previous=mounts.map(()=>[0,0])
  let last=0
  root.userData.animateDeck=(time,speed,storm,near,loss)=>{
    const t=near&&!loss?time%12:0
    if(last===t)return
    last=t
    let changed=false
    for(const [k,{base,joint,keys,range,side}] of mounts.entries()){
      const [yaw,pitch]=pose(keys,t)
      if(yaw===previous[k][0]&&pitch===previous[k][1])continue
      previous[k]=[yaw,pitch]
      changed=true
      const [x,y,z]=base,[l,h,d]=joint
      const c=Math.cos(yaw),s=Math.sin(yaw),a=Math.cos(pitch),b=Math.sin(pitch)
      const [start,barrel,end]=range
      // Elevate in house space first. Then turn both about the deck bearing.
      for(let i=start*3;i<end*3;i+=3){
        const j=i-first
        let u=p[j]-x,v=p[j+1]-y,w=p[j+2]-z
        let nx=n[j],ny=n[j+1],nz=n[j+2]
        if(side&&i>=barrel*3){
          // The four outboard mounts have their trunnions parallel to Z.
          const r=u-l,q=v-h,m=nx
          u=l+a*r-b*q
          v=h+b*r+a*q
          nx=a*m-b*ny
          ny=b*m+a*ny
        }else if(i>=barrel*3){
          const r=v-h,q=w-d,m=ny
          v=h+a*r-b*q
          w=d+b*r+a*q
          ny=a*m-b*nz
          nz=b*m+a*nz
        }
        position.array[i]=x+c*u+s*w
        position.array[i+1]=y+v
        position.array[i+2]=z-s*u+c*w
        normal.array[i]=clamp(c*nx+s*nz)
        normal.array[i+1]=clamp(ny)
        normal.array[i+2]=clamp(-s*nx+c*nz)
      }
    }
    if(changed)for(const attr of [position,normal]){
      attr.clearUpdateRanges()
      attr.addUpdateRange(first,p.length)
      attr.needsUpdate=true
    }
  }
}
