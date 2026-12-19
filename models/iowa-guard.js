// Early close-in mount. Local forward is -Z, with the foot on the
// platform. Keep the ivory radome on the rotating house during elevation.
export function guard({tri,quad,rail,vertexCount},pivot,side){
  const [x,y,z]=pivot
  const at=(u,h,v)=>[x+u,y+h,z+v]
  const steel=0x89999f,edge=0xb8c3c5,slate=0x52646d,well=0x202c34
  const ivory=0xeeeadd
  function band(col,a,b){
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length
      quad(col,a[i],b[i],b[j],a[j])
    }
  }
  function cap(col,a){
    for(let i=2;i<a.length;i++)tri(col,a[0],a[i],a[i-1])
  }
  function circle(n,point){
    return Array.from({length:n},(_,i)=>{
      const a=2*Math.PI*i/n
      return point(Math.cos(a),Math.sin(a))
    })
  }
  const ring=(h,r,v=0,n=8)=>circle(n,(c,s)=>at(r*c,h,v+r*s))
  function box(col,u,h,v,w,d,l){
    const corners=t=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([a,b])=>at(u+a*w/2,t,v+b*l/2))
    const a=corners(h),b=corners(h+d)
    band(col,a,b)
    cap(col,b)
    cap(col,a.reverse())
  }

  // Fixed foot, bevel and dark bearing.
  band(slate,ring(0,1.04),ring(.11,1.04))
  band(edge,ring(.11,1.04),ring(.16,.9))
  band(well,ring(.16,.9),ring(.24,.9))
  cap(well,ring(.24,.9))

  const first=vertexCount()
  const deck=ring(.246,.95)
  cap(slate,deck.slice().reverse())
  band(steel,deck,ring(.36,.95))
  cap(edge,ring(.36,.95))
  box(slate,0,.36,.05,1.45,.11,1.49)
  box(steel,0,.47,.22,1.4,1.04,1.09)
  box(slate,0,1.51,.22,1.29,.045,1.02)
  box(steel,0,1.555,.18,1.32,.64,1.08)

  // Sloping cheeks flank the exposed drum. Step irons stand proud of
  // both faces. The return at the top leaves an open slot for the tubes.
  for(const s of [-1,1]){
    const profile=[[.47,-.78],[.98,-.78],[1.52,-.54],[2.195,-.51],[2.195,-.36],[.47,-.325]]
    const plate=u=>profile.map(([h,v])=>at(u,h,v))
    const a=plate(.55*s-.15),b=plate(.55*s+.15)
    band(steel,b,a)
    cap(steel,a)
    cap(steel,b.reverse())
  }
  box(well,0,1.36,-.37,.8,.79,.08)

  // Short forward drum with two rolled hoops and an inset end plate.
  const drum=(v,r)=>circle(10,(c,s)=>at(r*c,1.02+r*s,v))
  band(steel,drum(-.32,.327),drum(-1.01,.327))
  cap(slate,drum(-1.01,.327))

  const dome=(h,r)=>ring(h,r,.105,10)
  band(slate,dome(2.195,.62),dome(2.33,.61))
  const crown=vertexCount()
  band(0xdad8ca,dome(2.33,.61),dome(2.43,.61))
  band(ivory,dome(2.43,.61),dome(4.05,.61))
  band(0x9d9e99,dome(4.05,.61),dome(4.07,.61))
  let last=dome(4.07,.61)
  for(let i=1;i<=2;i++){
    const angle=i*Math.PI/6
    const next=dome(4.07+.61*Math.sin(angle),.61*Math.cos(angle))
    band(ivory,last,next)
    last=next
  }
  for(let i=0;i<last.length;i++)tri(ivory,last[i],at(0,4.68,.105),last[(i+1)%last.length])

  const end=vertexCount()
  function finish({attributes:{position:p,normal:n}}){
    // Use the normals of a cylinder capped by a hemisphere. Leave the
    // painted joint in the ring and the metal skirt's hard edge intact.
    for(let i=crown;i<end;i++){
      const u=p.getX(i)-x,h=Math.max(0,p.getY(i)-y-4.07),v=p.getZ(i)-z-.105
      const r=Math.hypot(u,h,v)
      n.setXYZ(i,u/r,h/r,v/r)
    }
  }

  const begin=vertexCount()
  const tube=(v,r,u=0,h=0,n=8)=>circle(n,(c,s)=>at(u+r*c,1.74+h+r*s,v))
  band(well,tube(-.38,.064,0,0,6),tube(-2.41,.053,0,0,6))
  cap(well,tube(-2.41,.053,0,0,6))
  const rifle={pivot:at(0,1.74,-.56),ranges:[[begin,vertexCount()]]}
  const ranges=[[first,begin]]

  // Economy keeps the core silhouette. Append fittings and the six
  // separate tubes only once all four houses have been built.
  function detail(){
    if(ranges.length>1)return
    const start=vertexCount()
    for(const s of [-1,1]){
      for(let i=0;i<3;i++){
        const h=.81+i*.41,v=[-.78,-.67,-.53][i]
        // Narrow bent step irons and the smaller handholds on the dome.
        const iron=(col,u,h,v,w,d,r)=>{
          const a=at(u-w,h,v-d),b=at(u+w,h,v-d)
          rail(col,a,b,r)
          rail(col,at(u-w,h+.025,v),a,r)
          rail(col,b,at(u+w,h+.025,v),r)
        }
        iron(edge,s*.55,h,v+.035,.106,.165,.024)
        iron(0xc9c9c0,s*.406,2.68+i*.48,-.20,.072,.30,.017)
      }
      box(slate,s*.7,.62,.21,.03,.72,.86)
      box(0x9dabae,s*.722,.65,.21,.028,.66,.8)
      box(slate,s*.746,1.15,.21,.03,.054,.19)
    }
    box(edge,0,2.12,-.45,.8,.075,.18)
    box(slate,0,.64,.774,1.11,.69,.045)
    for(let i=0;i<5;i++)box(steel,0,.74+i*.12,.816,1.02,.045,.08)
    box(edge,side*.57,1.65,.756,.15,.36,.1)

    band(edge,drum(-.43,.327),drum(-.45,.344))
    band(edge,drum(-.5,.344),drum(-.52,.327))
    band(edge,drum(-.45,.344),drum(-.5,.344))
    band(edge,drum(-.99,.327),drum(-1.06,.37))
    band(edge,drum(-1.06,.37),drum(-1.06,.295))
    band(slate,drum(-1.06,.295),drum(-1.02,.295))
    cap(slate,drum(-1.02,.295))
    box(0xa8b2b0,0,.92,-1.06,.32,.2,.1)
    ranges.push([start,vertexCount()])
    const barrels=vertexCount()
    band(slate,tube(-.39,.24),tube(-.68,.19))
    cap(well,tube(-.68,.19))
    for(const v of [-1.22,-2.33]){
      band(0x39464e,tube(v,.149),tube(v-.089,.149))
      cap(slate,tube(v-.089,.149))
      cap(well,tube(v,.149).reverse())
    }
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3
      const bore=(v,r)=>tube(v,r,.092*Math.cos(a),.092*Math.sin(a),5)
      const lip=bore(-2.5,.038),mouth=bore(-2.5,.024)
      band(0x33414a,bore(-.67,.038),lip)
      band(edge,lip,mouth)
      band(well,mouth,bore(-2.46,.024))
      cap(0x10171a,bore(-2.46,.024))
    }
    rifle.ranges.push([barrels,vertexCount()])
  }
  return {pivot,ranges,rifles:[rifle],detail,finish}
}
