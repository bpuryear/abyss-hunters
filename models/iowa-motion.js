// A display animation for the 1987 crossing. Game time drives the whole
// cycle. A reload starts at the saved whole second.
export function batteryPose(seconds){
  const phase=(seconds%24)*Math.PI/12
  return [0,1,2].map(i=>{
    const bow=i!==2,t=phase-i*.29
    return {
      yaw:(bow?-.39:.34)*Math.sin(t),
      pitch:[0,1,2].map(j=>(bow?1:-1)*
        ((i===1?.185:.092)+.052*Math.cos(2*t-j*.51)))
    }
  })
}

// Each side trains outboard, with the after pair looking astern.
// Stagger the two tubes slightly as the houses change elevation.
export function secondaryPose(seconds){
  const phase=(seconds%24)*Math.PI/12
  return [-1,1].flatMap(side=>[0,1,2].map(i=>{
    const t=phase-i*.61+side*.45
    const spread=.36+.16*Math.sin(t)
    return {
      yaw:-side*(i===2?Math.PI-spread:spread),
      pitch:[0,1].map(j=>.27+.16*Math.cos(2*t-j*.38))
    }
  }))
}

// Display sweeps with a short dwell at either end. Offset the four
// mounts so they do not turn in unison.
export function guardPose(seconds){
  const phase=(seconds%24)*Math.PI/12
  return [-1,1].flatMap(s=>[0,1].map(i=>{
    const t=phase*(i+2)+s*.83+i*1.64
    const pan=Math.tanh(1.65*Math.sin(t))
    return {
      yaw:-s*(Math.PI/2+(i?.24:-.24)+.44*pan),
      pitch:[.24+.17*Math.cos(2*t+.58)]
    }
  }))
}

// Each vertex belongs to exactly one moving part or the fixed hull.
// Keep only the moving spans in rest space. The same spans supply the
// Blender hierarchy and the game's single indexed hull draw.
export function rigBattery(geometry,battery){
  const {position,normal}=geometry.attributes
  function save(part){
    return part.ranges.map(([first,end])=>({
      start:3*first,p:position.array.slice(3*first,3*end),n:normal.array.slice(3*first,3*end)
    }))
  }
  const rest=battery.map(t=>[save(t),...t.rifles.map(save)])
  function transform(spans,pivot,parent,sy,cy,pitch){
    const sx=Math.sin(pitch),cx=Math.cos(pitch)
    const [ox,oy,oz]=pivot,dx=ox-parent[0],dz=oz-parent[2]
    const tx=parent[0]+cy*dx+sy*dz,tz=parent[2]+cy*dz-sy*dx
    const put=(dest,i,x,y,z,a,b,c)=>{
      const v=sx*y+cx*z
      dest[i]=a+cy*x+sy*v
      dest[i+1]=b+cx*y-sx*z
      dest[i+2]=c+cy*v-sy*x
    }
    for(const {start,p,n} of spans){
      for(let k=0;k<p.length;k+=3){
        put(position.array,start+k,p[k]-ox,p[k+1]-oy,p[k+2]-oz,tx,oy,tz)
        put(normal.array,start+k,n[k],n[k+1],n[k+2],0,0,0)
      }
      position.addUpdateRange(start,p.length)
      normal.addUpdateRange(start,p.length)
    }
  }
  return poses=>{
    for(let i=0;i<battery.length;i++){
      const {pivot,rifles}=battery[i],{yaw,pitch}=poses[i]
      const sy=Math.sin(yaw),cy=Math.cos(yaw)
      transform(rest[i][0],pivot,pivot,sy,cy,0)
      rifles.forEach((r,j)=>transform(rest[i][j+1],r.pivot,pivot,sy,cy,pitch[j]))
    }
    position.needsUpdate=normal.needsUpdate=true
  }
}
