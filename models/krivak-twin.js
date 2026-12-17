// Aft-facing AK-726. Rounded shoulders and deep paired slots after the
// 1987 photograph aboard Zharkiy (Wikimedia Commons, File:AK-726.jpg).
export function sternTwin({quad,tri,pole,block,vertexCount},deckY,z){
  const at=(x,y,v)=>[x,deckY+y,z+v]
  const grey=0x929fa2,edge=0xb7c1c0,shade=0x657579,seal=0x2e3a3e,black=0x141f24
  function band(col,a,b,closed=true){
    for(let i=0;i<a.length-(closed?0:1);i++){
      const j=(i+1)%a.length
      quad(col,a[i],b[i],b[j],a[j])
    }
  }
  function cap(col,a){
    for(let i=2;i<a.length;i++)tri(col,a[0],a[i],a[i-1])
  }
  const ring=(n,point)=>Array.from({length:n},(_,i)=>{
    const t=i*2*Math.PI/n
    return point(Math.cos(t),Math.sin(t))
  })
  const drum=(h,r)=>ring(20,(u,v)=>at(u*r,h,v*r))
  let base=drum(0,1.79)
  for(const [h,r,col] of [[.09,1.79,shade],[.15,1.63,grey],[.29,1.63,shade],
    [.31,1.54,seal],[.43,1.54,seal]]){
    const next=drum(h,r)
    band(col,base,next)
    base=next
  }
  const house={pivot:at(0,.43,0),ranges:[],rifles:[]}
  const first=vertexCount()
  band(edge,drum(.38,1.59),drum(.44,1.62))

  // Traverse from the port lip around the rounded back to the opposite
  // lip. The forward edge recedes as the shoulders roll into the roof.
  const levels=[
    // height, face, half breadth, back, corner radius, colour
    [.43,2.11,1.76,-2.11,.73],
    [.54,2.2,1.85,-2.2,.8,shade],
    [1.17,2.2,1.85,-2.2,.8,0x849295],
    [1.66,2.05,1.85,-2.2,.8,grey],
    [2.66,1.02,1.85,-2.2,.8,grey],
    [2.94,.69,1.76,-2.12,.71,0x9eacae],
    [3.12,.43,1.57,-1.95,.52,0xaeb9b9],
    [3.2,.22,1.34,-1.72,.29,edge]
  ]
  const shell=levels.map(([h,f,w,b,r])=>{
    const side=[at(1.05,h,f)]
    for(let i=1;i<=4;i++){
      const t=i*Math.PI/8
      side.push(at(1.05+r*Math.sin(t),h,f-r+r*Math.cos(t)))
    }
    for(let i=0;i<=5;i++){
      const t=i*Math.PI/10
      side.push(at(w-.98*(1-Math.cos(t)),h,b+.98*(1-Math.sin(t))))
    }
    return side.map(([x,y,v])=>[-x,y,v]).concat(side.reverse())
  })
  for(let i=1;i<shell.length;i++){
    const a=shell[i-1],b=shell[i],col=levels[i][5]
    band(col,a,b,false)
    if(i<=2)quad(col,a.at(-1),b.at(-1),b[0],a[0])
  }
  cap(shade,shell[0].slice().reverse())
  const roof=shell.at(-1)
  // Terminate the slots on a transverse seam partway along the roof.
  const seam=x=>at(x,3.2,-.74)
  const mid=roof.slice(5,-5)
  cap(0xa2afb1,mid)
  for(const s of [-1,1]){
    const cheek=s<0?roof.slice(0,6):roof.slice(-6).reverse()
    const plate=[seam(s*1.05),...cheek]
    cap(0xa2afb1,s<0?plate:plate.reverse())
  }

  const lip=x=>[...levels.slice(2).map(([h,f])=>at(x,h,f)),seam(x)]
  const slot=x=>[[1.17,1.81],[1.66,1.61],[2.41,.82],[2.64,.51],
    [2.79,.28],[2.84,.09],[2.84,-.74]].map(([h,v])=>at(x,h,v))
  for(const [x,u] of [[-1.05,-.94],[-.22,.22],[.94,1.05]]){
    band(x===-.22?grey:edge,lip(x),lip(u),false)
  }
  for(const s of [-1,1]){
    const l=s*.58-.36,r=s*.58+.36
    const a=lip(l),b=lip(r),c=slot(l),d=slot(r)
    band(seal,c,d,false)
    band(shade,a,c,false)
    band(shade,d,b,false)
    quad(shade,a[0],b[0],d[0],c[0])
    quad(shade,a.at(-1),c.at(-1),d.at(-1),b.at(-1))

    // Oval inspection cover, kick plate, paired hinges and grab irons.
    const oval=(depth,r)=>ring(12,(u,v)=>at(s*(1.85+depth),1.89+.5*u*r,-.35-s*.36*v*r))
    band(seal,oval(-.01,1),oval(.035,1))
    band(edge,oval(.035,1),oval(.068,.9))
    cap(0x88979a,oval(.068,.9))
    block(shade,...at(s*1.86,.55,-.35),.06,.84,.34)
    for(const h of [1.65,2.05])block(grey,...at(s*1.91,h,-.68),.09,.095,.17)
    for(const v of [-1.07,.78]){
      const grip=(x,d)=>at(s*x,1.53,v+d)
      pole(edge,grip(1.93,-.22),grip(1.93,.22),.028)
      for(const d of [-.2,.2])pole(grey,grip(1.84,d),grip(1.93,d),.033)
    }
  }
  block(shade,...at(0,3.19,-1.12),1.44,.045,.66,.11)
  block(grey,...at(0,3.235,-1.12),1.36,.04,.58,.09)
  house.ranges.push([first,vertexCount()])

  for(const x of [-.58,.58]){
    const start=vertexCount()
    const section=(v,r)=>ring(10,(a,b)=>at(x+a*r,1.8-b*r,v))
    let prev=section(1.13,.31)
    // Flexible boot, jacket, chase, raised muzzle ring and bore.
    for(const [v,r,col] of [[1.87,.29,0x414e50],[2.01,.22,shade],[2.04,.19,seal],
      [2.42,.172,grey],[2.49,.136,edge],[3.82,.119,0x99a5a6],[3.89,.098,shade],
      [6.42,.081,0x869599],[6.46,.099,seal],[6.77,.099,shade],[6.8,.09,grey],
      [6.8,.057,edge],[6.46,.057,black]]){
      const next=section(v,r)
      band(col,prev,next)
      prev=next
    }
    cap(0x090e11,prev)
    house.rifles.push({pivot:at(x,1.8,1.48),ranges:[[start,vertexCount()]]})
  }
  return house
}
