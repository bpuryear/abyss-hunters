// Closed box on the gallery. The caller places its foot and turns -Z
// outboard. Keep the pale end and the joint visible even at patrol scale.
export function armoredBox({quad,tri},details,point){
  const shade=0x1e2931,slate=0x53646f,steel=0x87969f,edge=0xb7c1c3
  const section=v=>[
    point(-1.17,.21,v),point(1.17,.21,v),
    point(1.17,1.73,v),point(.94,1.96,v),
    point(-.94,1.96,v),point(-1.17,1.73,v)
  ]
  const front=section(-3.7),lip=section(-3.08),shell=section(-3),back=section(3.7)
  for(let i=1;i<6;i++){
    const j=(i+1)%6
    quad(i===3?0xa5adaf:edge,front[i],front[j],lip[j],lip[i])
    quad(slate,lip[i],lip[j],shell[j],shell[i])
    quad([0,steel,edge,0x9aa9ae,edge,steel][i],shell[i],shell[j],back[j],back[i])
  }
  quad(shade,front[0],front[1],back[1],back[0])
  for(let i=2;i<6;i++){
    tri(0x73848d,front[0],front[i],front[i-1])
  }
  for(let i=2;i<6;i++){
    tri(slate,back[0],back[i-1],back[i])
  }
  const foot=[[-1,-3.35],[1,-3.35],[1,3.35],[-1,3.35]]
  for(let i=0;i<4;i++){
    const [u,v]=foot[i],[x,z]=foot[(i+1)%4]
    quad(shade,point(u,0,v),point(u,.21,v),point(x,.21,z),point(x,0,z))
  }

  details.push(()=>{
    // A soft black shoe and narrow bright runner below the cover.
    const pad=(w,d,h)=>[[-w,-d],[-w,d],[w,d],[w,-d]].map(([u,v])=>point(u,h,v))
    quad(0x29343b,...pad(1.21,3.64,.012))
    quad(0x19242a,...pad(1.12,3.54,.022))
    for(const s of [-1,1]){
      const a=-3.34*s
      quad(0x667680,point(1.012*s,.09,a),point(1.012*s,.16,a),point(1.012*s,.16,-a),point(1.012*s,.09,-a))
    }
    // The closed face has a rolled edge, a recessed panel and two catches.
    const inset=(w,b,t,v)=>[point(-w,b,v),point(-w,t,v),point(w,t,v),point(w,b,v)]
    quad(0x43535c,...inset(.98,.34,1.63,-3.712))
    quad(0x88969b,...inset(.936,.38,1.585,-3.725))
    for(const u of [-.76,.76])
      quad(0x3c4c56,point(u-.1,.43,-3.74),point(u-.1,.5,-3.74),
           point(u+.1,.5,-3.74),point(u+.1,.43,-3.74))
    // Shallow covers with a shadow line around the raised top plates.
    for(const v of [-1.36,1.94]){
      const plate=(w,h,d)=>[[-w,-d],[-w,d],[w,d],[w,-d]].map(([x,z])=>point(x,h,v+z))
      const a=plate(.84,1.96,1.5),b=plate(.79,2,1.45)
      for(let i=0;i<4;i++){
        const j=(i+1)%4
        quad(i===3?edge:slate,a[i],a[j],b[j],b[i])
      }
      quad(0x909da0,...b)
    }
    for(const s of [-1,1]){
      // Reverse each side profile on the port cheek to keep outward normals.
      const profile=(u,pairs)=>{
        const points=pairs.map(([h,v])=>point(s*u,h,v))
        return s<0?points.reverse():points
      }
      const cheek=[[.13,1.59],[1.34,2.07],[1.34,2.79],[.13,3.17]]
      const root=profile(.99,cheek),face=profile(1.27,cheek)
      const rim=[],boss=[]
      for(let i=0;i<6;i++){
        const a=i*Math.PI/3
        const pin=(u,r)=>point(s*u,.94+r*Math.cos(a),2.43+s*r*Math.sin(a))
        rim.push(pin(1.27,.34))
        boss.push(pin(1.35,.25))
      }
      quad(slate,...face)
      for(let i=0;i<4;i++){
        const j=(i+1)%4
        quad(i===1?edge:steel,root[i],root[j],face[j],face[i])
      }
      for(let i=0;i<6;i++){
        const j=(i+1)%6
        quad(shade,rim[i],rim[j],boss[j],boss[i])
        if(i>=2)tri(edge,boss[0],boss[i-1],boss[i])
      }
      quad(slate,...profile(1.19,[[.38,-2.86],[.48,-2.86],[.48,1.62],[.38,1.62]]))
      quad(edge,...profile(1.19,[[.48,-2.86],[.56,-2.86],[.56,1.62],[.48,1.62]]))
      quad(shade,...profile(1.19,[[.56,.24],[1.73,.24],[1.73,.31],[.56,.31]]))
    }
  })
}
