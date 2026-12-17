// Six enclosed twin 5-inch mounts retained after modernization. The
// second pair stands one deck higher, just inboard of the first.
export function secondaries({quad,tri,vertexCount},deckY){
  const mounts=[]
  const steel=0x9aa7a9,edge=0xbcc5c5,slate=0x53656a,shadow=0x1c262c
  function band(col,a,b){
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length
      quad(col,a[i],b[i],b[j],a[j])
    }
  }
  function cap(col,ring){
    for(let i=2;i<ring.length;i++)tri(col,ring[0],ring[i-1],ring[i])
  }
  function mount(x,z,lift){
    const y=deckY+lift
    const at=(u,h,v)=>[x+u,y+h,z+v]
    const drum=(h,r)=>Array.from({length:8},(_,i)=>{
      const a=(i+.5)*Math.PI/4
      return at(r*Math.cos(a),h,r*Math.sin(a))
    })
    const base=drum(.15,2.16),race=drum(.28,1.91)
    if(lift){
      const rim=drum(-.08,2.16)
      band(steel,drum(-lift,2.16),rim)
      band(slate,rim,base)
    }else band(slate,drum(0,2.16),base)
    band(edge,base,race)
    band(shadow,race,drum(.53,1.91))

    const house={pivot:at(0,.53,0),ranges:[],rifles:[]}
    mounts.push(house)
    const first=vertexCount()
    // Side plates follow the knuckle in the front shield. Leave two
    // dark elevation slots running up over the sloping shoulders.
    const profile=[[.53,-2.04],[1.36,-2.04],[2.46,-2.04],[3.53,-.88],
      [3.53,1.83],[3.53,2.53],[.53,2.53]]
    const wall=u=>profile.map(([h,v])=>at(v===2.53?u*.68:u,h,v))
    const left=wall(-2.36),right=wall(2.36)
    for(const side of [-1,1]){
      const wallSide=side<0?left:right
      const turn=at(side*2.36,.53,1.83)
      const plate=wallSide.slice(0,5).concat([turn])
      const corner=[wallSide[4],wallSide[5],wallSide[6],turn]
      cap(steel,side>0?plate.slice(3).concat(plate.slice(0,3)):plate.reverse())
      quad(0x8d999c,...(side>0?corner:corner.reverse()))
    }
    const panel=(col,a,b,i)=>{
      const j=(i+1)%a.length
      quad(col,a[i],a[j],b[j],b[i])
    }
    panel(steel,left,right,0)
    panel(0x738287,left,right,4)
    panel(steel,left,right,5)
    const floor=[left[0],at(-2.36,.53,1.83),left[6],right[6],at(2.36,.53,1.83),right[0]]
    cap(shadow,floor.reverse())

    // Return the edges of both slots into the shield and roof.
    const strip=u=>{
      const a=wall(u)
      return [a[1],a[2],a[3],at(u,3.53,-.28)]
    }
    const channel=u=>[at(u,1.36,-1.83),at(u,2.42,-1.83),
      at(u,3.33,-.83),at(u,3.33,-.28)]
    let prev=strip(-2.36)
    for(const u of [-1.27,-.63,.63,1.27,2.36]){
      const next=strip(u)
      if(u===-.63||u===1.27){
        const a=channel(u-.64),b=channel(u)
        for(let i=0;i<3;i++){
          panel(steel,prev,a,i)
          panel(steel,b,next,i)
          panel(i?slate:shadow,a,b,i)
        }
        quad(slate,prev[0],a[0],b[0],next[0])
        quad(steel,a[3],prev[3],next[3],b[3])
      }else{
        panel(steel,prev,next,0)
        panel(edge,prev,next,1)
        panel(0x738287,prev,next,2)
      }
      prev=next
    }

    quad(0x738287,strip(-2.36)[3],left[4],right[4],strip(2.36)[3])
    // Raised sight hood on the after half of the roof.
    const hood=(w,h)=>[[w,.58],[w,1.66],[-w,1.66],[-w,.58]].map(([u,v])=>at(u,h,v))
    const slit=hood(.58,3.79),lid=hood(.62,3.92)
    band(steel,hood(.62,3.53),slit)
    band(shadow,slit,lid)
    cap(edge,lid.slice().reverse())

    // Paired cheek hoods and steps on the exposed side.
    const out=Math.sign(x)*(z<0?1:-1)
    const face=(col,...points)=>quad(col,...(out>0?points:points.reverse()))
    const cheek=(h,v,w=0)=>at(out*(2.36+w),h,v)
    for(const [h,v] of [[2.31,-1.52],[2.91,-.86]]){
      const a=cheek(h-.19,v-.21),b=cheek(h+.21,v-.21),c=cheek(h+.21,v+.21),d=cheek(h-.19,v+.21)
      const u=cheek(h-.12,v,.2),w=cheek(h+.13,v,.2)
      face(steel,a,b,w,u)
      face(edge,u,w,c,d)
      tri(edge,...(out>0?[b,c,w]:[b,w,c]))
      tri(slate,...(out>0?[a,u,d]:[a,d,u]))
    }
    // Ladder feet wrap back into the side plate at top and bottom.
    for(const v of [1.18,1.61]){
      const rail=(h,w)=>[cheek(h,v,w),cheek(h,v+.06,w)]
      const edgeAt=[rail(.64,0),rail(.79,.08),rail(3.28,.08),rail(3.43,0)]
      for(let k=0;k<3;k++){
        const [a,b]=edgeAt[k],[c,d]=edgeAt[k+1]
        face(steel,a,c,d,b)
      }
    }
    for(let i=0;i<7;i++){
      const h=.91+i*.36
      face(slate,cheek(h,1.18,.06),cheek(h+.065,1.18,.12),cheek(h+.065,1.67,.12),cheek(h,1.67,.06))
    }
    house.ranges.push([first,vertexCount()])

    // Six-sided tapered jackets, rolled lips and recessed bores.
    for(const u of [-.95,.95]){
      const begin=vertexCount()
      const section=(d,r)=>Array.from({length:6},(_,i)=>{
        const a=i*Math.PI/3,h=r*Math.sin(a)
        return at(u+r*Math.cos(a),1.98+h,-2.04-d)
      })
      const boot=section(.24,.23),root=section(.43,.213)
      const mouth=section(4.08,.135),lip=section(4.08,.085),bore=section(3.76,.085)
      band(0x434949,section(-.41,.28),boot)
      band(0x987d58,boot,root)
      band(0xa6b0b3,root,mouth)
      band(edge,mouth,lip)
      band(0x172127,lip,bore)
      cap(0x0e151b,bore.slice().reverse())
      house.rifles.push({pivot:at(u,1.98,-2.04),ranges:[[begin,vertexCount()]]})
    }
  }
  for(const side of [-1,1]){
    mount(side*12.63,-29,0)
    mount(side*12.51,-19,3.4)
    mount(side*12.4,23,0)
  }
  return mounts
}
