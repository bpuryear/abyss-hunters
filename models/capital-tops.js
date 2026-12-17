// Each house and its three rifles have independent pivots. The fixed
// drum stays on deck when the house turns.
const dark=0x1b2930,shadow=0x37454c,steel=0x7d8c94,edge=0x9eabb1
const tau=2*Math.PI

export function capitalTop({quad,tri,block,rail,vertexCount,battery},z,y,r,sign,raised=false){
  const local=(x,h,d)=>[sign*x,y+h,z-sign*d]
  const join=(col,a,b)=>{
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length
      quad(col,a[i],b[i],b[j],a[j])
    }
  }
  // A round base, recessed shadow band and a wide, raked upper shell.
  const base=(h,f)=>Array.from({length:16},(_,i)=>
    local(Math.cos(tau*i/16)*f*r,h,-Math.sin(tau*i/16)*f*r))
  const plinth=base(0,.94)
  if(!raised)join(0x62594e,base(.027,1.05),base(.027,.937))
  const lip=base(.82,.94),under=base(1.38,.89)
  join(shadow,plinth,lip)
  join(dark,lip,under)
  // Close the top where the shell overlaps the round base.
  for(let i=0;i<16;i++)tri(shadow,under[i],local(0,1.38,0),under[(i+1)%16])
  const turret={pivot:local(0,1.38,0),ranges:[],rifles:[]}
  battery.push(turret)
  const start=vertexCount()
  const shell=(h,w,front,back)=>{
    const path=[[-.8,front],[.8,front],[1,front-.32],[1,-back+.18],
      [.8,-back],[-.8,-back],[-1,-back+.18],[-1,front-.32]]
    return path.map(([x,d])=>local(x*w*r,h,d*r))
  }
  let row=shell(1.19,1.01,1.04,1.1)
  for(let i=2;i<row.length;i++)tri(shadow,row[0],row[i-1],row[i])
  for(const [h,w,fore,aft,color] of [
    [1.51,1.035,1.08,1.105,shadow],[1.73,1.035,1.08,1.105,steel],
    [5.38,.926,.805,1.05,0x83939a],[5.7,.879,.745,1.01,edge],
    [5.84,.879,.745,1.01,shadow]]){
    const next=shell(h,w,fore,aft)
    join(color,row,next)
    row=next
  }
  for(let i=2;i<row.length;i++)tri(0x586973,row[0],row[i],row[i-1])

  if(battery.length===1){
    // Faded roof marking visible in the January 1987 Atlantic photograph.
    // The canton faces forward. Lay the paint forward of the two hatch covers.
    const stripe=(col,x0,x1,d0,d1,h=5.862)=>{
      const at=(x,d)=>local(x,h,d)
      quad(col,at(x0,d0),at(x1,d0),at(x1,d1),at(x0,d1))
    }
    const w=9.12,step=4.8/13,left=-w/2,top=4.31
    for(let j=0;j<13;j++)
      stripe(j%2?0xd9d5be:0x9a4037,j<7?left+.4*w:left,w/2,top-(j+1)*step,top-j*step)
    stripe(0x324860,left,left+.4*w,top-7*step,top)
    for(let j=0;j<9;j++)for(let i=0;i<6-j%2;i++){
      const x=left+(.5+i+.5*(j%2))*.4*w/6,d=top-(j+1)*7*step/10
      stripe(0xd2cfbc,x-.07,x+.07,d-.065,d+.065,5.874)
    }
  }
  turret.ranges.push([start,vertexCount()])
  for(const x of [-3.72,0,3.72]){
    const first=vertexCount(),n=10
    function circle(d,radius,fold=0,phase=0){
      return Array.from({length:n},(_,i)=>{
        const angle=tau*i/n+phase
        const k=radius+(i%2===0?fold:-fold)
        return local(x+Math.cos(angle)*k,3.56+Math.sin(angle)*k,d)
      })
    }
    // The dark pleated sleeves narrow to a stepped, pale chase.
    let ring=circle(4.7,1.41)
    for(const [d,size,col,fold] of [
      [7.64,1.35,0x202728,.095],[8.19,1.23,0x353c3d,.12],
      [8.3,1.14,0x151e23,.09],[8.77,1.09,0x384043,.10],
      [9.29,.98,0x1a2024,.04],[9.43,.965,shadow],[9.47,.92,edge],
      [13.47,.745,0x929fa3],[13.68,.565,edge],[23.8,.418,0x94a2a9],
      [23.97,.476,steel],[24.49,.476,0x829096],[24.56,.43,edge]]){
      const next=circle(d,size,fold)
      join(col,ring,next)
      ring=next
    }
    // A beveled crown around an open cavity. Flutes twist into shadow.
    const lip=circle(24.56,.289),throat=circle(24.48,.254,.024,.085)
    const bore=circle(23.72,.254,.024,.46)
    join(0x4f5c60,ring,lip)
    join(0x253033,lip,throat)
    for(let i=0;i<n;i++){
      const j=(i+1)%n
      quad(i%2?0x12191c:0x344143,throat[i],bore[i],bore[j],throat[j])
      tri(0x070c10,bore[i],local(x,3.56,23.72),bore[j])
    }
    turret.rifles.push({pivot:local(x,3.56,6),ranges:[[first,vertexCount()]]})
  }
  return ()=>{
    const first=vertexCount()
    // Small side galleries and contrasting roof panels break up the broad flats.
    for(const s of [-1,1]){
      const side=s*sign
      block(shadow,side*r*.965,y+3.76,z+sign*3.02,1.56,1.21,3.78,.4)
      block(steel,side*r*.965,y+4.07,z+sign*3.02,1.64,1.12,3.9,.42)
      block(edge,side*r*.965,y+5.19,z+sign*3.02,1.7,.13,3.96,.42)
      const x=side*(r*.965+.839),a=z+sign*3.02-side*1.08,b=a+side*2.16
      quad(dark,[x,y+4.38,a],[x,y+4.86,a],[x,y+4.86,b],[x,y+4.38,b])
      block(dark,side*3.1,y+5.84,z+sign*2.5,2.08,.11,2.21,.25)
      block(steel,side*3.1,y+5.95,z+sign*2.5,1.94,.19,2.05,.26)
      for(const dx of [-.56,.56])
        rail(edge,local(s*3.1+dx,6.14,-2.9),local(s*3.1+dx,6.14,-2.1),.063)
      for(const h of [2.12,2.45,2.78]){
        const u=side*(r*(1.035-.109*(h-1.73)/3.65)+.06)
        rail(shadow,[u,y+h,z+sign*.54],[u,y+h,z+sign*4.05],.061)
      }
    }
    turret.ranges.push([first,vertexCount()])
  }
}
