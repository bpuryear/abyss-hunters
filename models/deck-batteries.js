import {DynamicDrawUsage} from 'three'

// Blender bakes the same horizontal Bezier handles into the inspection GLB.
// Each bearing has its own phase and dwell, driven only by the patrol clock.
function pose(keys,t,out){
  let i=1
  while(i<keys.length-1&&t>keys[i][0])i++
  const a=keys[i-1],b=keys[i]
  const k=(t-a[0])/(b[0]-a[0]),s=k*k*(3-2*k)
  out.yaw=(a[1]+(b[1]-a[1])*s)*Math.PI/180
  out.pitch=(a[2]+(b[2]-a[2])*s)*Math.PI/180
}

export function deckBatteries(root,geometry,mounts,scanners=[]){
  const {position,normal}=geometry.attributes
  const first=(mounts[0]??scanners[0]).range[0]*3
  const p=position.array.slice(first),n=normal.array.slice(first)
  const clamp=x=>Math.max(-32767,Math.min(32767,Math.round(x)))
  const attrs=[position,normal]
  const uploads=attrs.map(attr=>{
    attr.setUsage(DynamicDrawUsage)
    return {start:first,count:p.length}
  })
  // A scanner is a yaw-only bearing with no vertices in the barrel range.
  const parts=mounts.map(m=>({...m,yaw:0,pitch:0}))
  for(const {base,turns,range:[start,end]} of scanners){
    parts.push({base,turns,range:[start,end,end],joint:[0,0,0],yaw:0,pitch:0})
  }
  let last=0
  root.userData.animateDeck=(time,speed,storm,near,loss)=>{
    const t=near&&!loss?time%12:0
    if(last===t)return
    last=t
    let changed=false
    for(let k=0;k<parts.length;k++){
      const part=parts[k],{base,joint,keys,range,side}=part
      const oldYaw=part.yaw,oldPitch=part.pitch
      if(keys)pose(keys,t,part)
      else part.yaw=(t*part.turns%12)*Math.PI/6
      const {yaw,pitch}=part
      if(yaw===oldYaw&&pitch===oldPitch)continue
      changed=true
      const x=base[0],y=base[1],z=base[2],l=joint[0],h=joint[1],d=joint[2]
      const c=Math.cos(yaw),s=Math.sin(yaw),a=Math.cos(pitch),b=Math.sin(pitch)
      const start=range[0],barrel=range[1],end=range[2]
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
    if(changed)for(let i=0;i<attrs.length;i++){
      const attr=attrs[i]
      attr.clearUpdateRanges()
      attr.updateRanges.push(uploads[i])
      attr.needsUpdate=true
    }
  }
}
