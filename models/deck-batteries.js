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

export function deckBatteries(root,geometry,mounts,scanners=[],lift){
  const {position,normal}=geometry.attributes
  const first=(mounts[0]??scanners[0]).range[0]*3
  const p=position.array.slice(first),n=normal.array.slice(first)
  const pos=position.array,norm=normal.array
  // Integer output makes signed zero irrelevant. Keep half ties toward +infinity.
  function clamp(value){
    // Floor in half units, then round odd counts up (also for negatives).
    // Even a rotated full-range Int16 vector stays well inside int32.
    const rounded=(Math.floor(value*2)+1)>>1
    return rounded>32767?32767:rounded< -32767?-32767:rounded
  }
  // One contiguous bufferSubData per attribute at most. Three clears the
  // range after upload. If a draw was skipped, include that pending work.
  function uploader(attr){
    attr.setUsage(DynamicDrawUsage)
    const range={start:0,count:0}
    return (start,end)=>{
      if(attr.updateRanges.length){
        start=Math.min(start,range.start)
        end=Math.max(end,range.start+range.count)
      }else attr.updateRanges.push(range)
      range.start=start
      range.count=end-start
      attr.needsUpdate=true
    }
  }
  const move=uploader(position),rotate=uploader(normal)
  // A scanner is a yaw-only bearing with no vertices in the barrel range.
  const parts=mounts.map(m=>({...m,yaw:0,pitch:0}))
  for(const {base,turns,range:[start,end]} of scanners){
    parts.push({base,turns,range:[start,end,end],joint:[0,0,0],yaw:0,pitch:0})
  }
  let last=0,height=0
  root.userData.animateDeck=(time,speed,storm,near,loss)=>{
    const t=near&&!loss?time%12:0
    if(last===t)return
    last=t
    let low=pos.length,high=0
    for(let k=0;k<parts.length;k++){
      const part=parts[k],{base,joint,keys,range,side}=part
      const oldYaw=part.yaw,oldPitch=part.pitch
      if(keys)pose(keys,t,part)
      else part.yaw=(t*part.turns%12)*Math.PI/6
      const {yaw,pitch}=part
      if(yaw===oldYaw&&pitch===oldPitch)continue
      const x=base[0],y=base[1],z=base[2],l=joint[0],h=joint[1],d=joint[2]
      const c=Math.cos(yaw),s=Math.sin(yaw),a=Math.cos(pitch),b=Math.sin(pitch)
      const barrel=range[1],end=range[2]
      const start=yaw===oldYaw?barrel:range[0]
      low=Math.min(low,start*3)
      high=Math.max(high,end*3)
      // The house and scanner only yaw. Their signed 16-bit vertical
      // normals stay at rest. Preserve the original pivot arithmetic.
      for(let i=start*3;i<barrel*3;i+=3){
        const j=i-first
        const u=p[j]-x,w=p[j+2]-z,nx=n[j],nz=n[j+2]
        pos[i]=x+c*u+s*w
        pos[i+1]=y+(p[j+1]-y)
        pos[i+2]=z-s*u+c*w
        norm[i]=clamp(c*nx+s*nz)
        norm[i+2]=clamp(-s*nx+c*nz)
      }
      // Elevate the barrel in house space before applying the same yaw.
      for(let i=barrel*3;i<end*3;i+=3){
        const j=i-first
        let u=p[j]-x,v=p[j+1]-y,w=p[j+2]-z
        let nx=n[j],ny=n[j+1],nz=n[j+2]
        if(side){
          // Outboard mounts have their trunnions parallel to Z.
          const r=u-l,q=v-h,m=nx
          u=l+a*r-b*q
          v=h+b*r+a*q
          nx=a*m-b*ny
          ny=b*m+a*ny
        }else{
          const r=v-h,q=w-d,m=ny
          v=h+a*r-b*q
          w=d+b*r+a*q
          ny=a*m-b*nz
          nz=b*m+a*nz
        }
        pos[i]=x+c*u+s*w
        pos[i+1]=y+v
        pos[i+2]=z-s*u+c*w
        norm[i]=clamp(c*nx+s*nz)
        norm[i+1]=clamp(ny)
        norm[i+2]=clamp(-s*nx+c*nz)
      }
    }
    if(low<high)rotate(low,high)
    // The deck-edge platform and its load share a single translation.
    // Always sample the rest positions, including after pause and LOD changes.
    if(lift){
      const {keys,range:[start,end]}=lift
      let i=1
      while(i<keys.length-1&&t>keys[i][0])i++
      const [t0,h0]=keys[i-1],[t1,h1]=keys[i]
      const f=(t-t0)/(t1-t0),dy=h0+(h1-h0)*f*f*(3-2*f)
      if(height!==dy){
        height=dy
        for(let j=3*start+1;j<3*end;j+=3)pos[j]=p[j-first]+dy
        low=Math.min(low,3*start)
        high=Math.max(high,3*end)
      }
    }
    if(low<high)move(low,high)
  }
  return parts
}
