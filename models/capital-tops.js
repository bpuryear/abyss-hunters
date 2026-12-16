// Fictional, static silhouettes baked into the ship's vertex colours.
// All forms share the same art transform, including their painted end faces.
const dark=0x1b2930,shadow=0x37454c,steel=0x7d8c94,edge=0x9eabb1
const tau=2*Math.PI

export function capitalTop({quad,tri,block,detailPole:pole,lights,tops,vertexCount},z,y,r,sign,raised=false){
  const local=(x,h,d)=>[sign*x,y+h,z-sign*d]
  const join=(col,a,b)=>{
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length
      quad(col,a[i],b[i],b[j],a[j])
    }
  }
  // A round base, recessed shadow band and a wide, raked upper shell.
  const base=(h,f)=>Array.from({length:20},(_,i)=>
    local(Math.cos(tau*i/20)*f*r,h,-Math.sin(tau*i/20)*f*r))
  const plinth=base(0,.94)
  if(!raised)join(0x62594e,base(.027,1.05),base(.027,.937))
  const lip=base(.82,.94),under=base(1.38,.89)
  join(shadow,plinth,lip)
  join(dark,lip,under)
  // Close the top where the shell overlaps the round base.
  for(let i=0;i<20;i++)tri(shadow,under[i],local(0,1.38,0),under[(i+1)%20])
  const shell=(h,w,front,back)=>{
    const path=[[-.8,front],[.8,front],[1,front-.32],[1,-back+.18],
      [.8,-back],[-.8,-back],[-1,-back+.18],[-1,front-.32]]
    return path.map(([x,d])=>local(x*w*r,h,d*r))
  }
  const start=vertexCount()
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

  // Paint broad folds in the canvas and taper the three long silhouettes.
  // The dark spiral at each tip is a flat graphic with no modeled interior.
  for(const x of [-3.72,0,3.72]){
    const n=12
    function circle(d,radius,fold=0,phase=0){
      return Array.from({length:n},(_,i)=>{
        const angle=tau*i/n+phase
        const k=radius+(i%2===0?fold:-fold)
        return local(x+Math.cos(angle)*k,3.56+Math.sin(angle)*k+(d-7)*(raised?.145:.098),d)
      })
    }
    let ring=circle(4.7,1.38)
    for(const [d,size,col,fold] of [
      [7.98,1.34,shadow,.13],[8.89,1.15,0x5e6564,.12],[9.47,.97,0x454f51,.1],
      [9.72,.95,dark],[10.12,.9,steel],[13.85,.8,0x778991],
      [14.38,.68,edge],[23.65,.52,0x82949d],[23.78,.6,shadow],
      [24.47,.6,0x52636c],[24.56,.55,edge]]){
      const next=circle(d,size,fold)
      join(col,ring,next)
      ring=next
    }
    const rim=circle(24.56,.418),paint=circle(24.56,.308,0,.28)
    join(0x59656a,ring,rim)
    const center=local(x,3.56+17.56*(raised?.145:.098),24.56)
    lights.push(center)
    for(let i=0;i<n;i++){
      const j=(i+1)%n
      quad(i%2?0x243037:0x111b21,rim[i],paint[i],paint[j],rim[j])
      tri(0x091116,paint[i],center,paint[j])
    }
  }
  const ranges=[[start,vertexCount()]]
  tops.push({z,sign,ranges})
  return ()=>{
    const detailStart=vertexCount()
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
        pole(edge,local(s*3.1+dx,6.14,-2.9),local(s*3.1+dx,6.14,-2.1),.063)
      for(const h of [2.12,2.45,2.78]){
        const u=side*(r*(1.035-.109*(h-1.73)/3.65)+.06)
        pole(shadow,[u,y+h,z+sign*.54],[u,y+h,z+sign*4.05],.061)
      }
    }
    ranges.push([detailStart,vertexCount()])
  }
}
