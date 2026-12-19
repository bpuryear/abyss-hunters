// Parked Fleet Air Arm FRS.1. Local origin on deck, nose towards -Z.
export function seaHarrier({quad,tri,pole,near,gradient,footprint},x,y,z,yaw=0){
  const c=Math.cos(yaw),s=Math.sin(yaw)
  const p=(u,h,v)=>[x+c*u+s*v,y+h,z+c*v-s*u]
  const grey=0x83909b,light=0x9eacb5,edge=0xb5bfc4,shadow=0x566370,belly=0x3e4c59
  const tyre=0x1b2229,black=0x10171f,steel=0x69737a,blue=0x344e70,red=0xa94840
  // Each section winds outwards on the first cap.
  function loft(rings,paint,front,back){
    const a=rings[0],b=rings.at(-1)
    for(let i=1;i<rings.length;i++){
      const lo=rings[i-1],hi=rings[i]
      lo.forEach((v,j)=>{
        const k=(j+1)%lo.length
        quad(paint(i,j),v,hi[j],hi[k],lo[k])
      })
    }
    for(let i=2;i<a.length;i++){
      tri(front,a[0],a[i-1],a[i])
      tri(back,b[0],b[i],b[i-1])
    }
  }
  const circle=(n,f)=>Array.from({length:n},(_,i)=>{
    const t=i*2*Math.PI/n
    return f(Math.sin(t),Math.cos(t))
  })
  // Station, centre height, radii. The belly rises sharply behind the mains.
  loft([[-6.83,1.88,.035,.035],[-6.42,1.91,.29,.24],[-5.75,1.96,.51,.46],
    [-5,1.98,.56,.58],[-3.45,1.98,.61,.76],[-2.56,1.99,.64,.87],
    [-1.42,1.94,1.05,.97],[.42,1.93,.98,.93],[1.71,1.96,.78,.8],
    [2.8,2.08,.59,.56],[4.6,2.21,.4,.37],[5.89,2.26,.24,.22],
    [6.91,2.29,.115,.108]].map(([v,h,w,r])=>circle(12,(a,b)=>p(w*a,h+r*b,v))),
    (i,j)=>i<=2?(j<3||j>8?0x303942:tyre):[light,grey,grey,shadow,shadow,belly][Math.min(j,11-j)],black,steel)
  pole(steel,p(0,2.42,-5.56),p(0,2.47,-7.09),.023)

  // Windscreen, narrow bow, sliding hood and spine.
  const arch=[[0,1],[.62,.91],[.95,.59],[1,0],[.52,-.18],[-.52,-.18],[-1,0],[-.95,.59],[-.62,.91]]
  loft([[-5.27,2.37,.3,.18],[-4.51,2.42,.47,.71],[-4.42,2.42,.48,.75],
    [-3.89,2.46,.5,.83],[-3.04,2.52,.53,.61],[-2.95,2.52,.53,.58],
    [-1.35,2.6,.45,.37],[1.67,2.48,.29,.13]].map(([v,h,w,r])=>arch.map(([a,b])=>p(w*a,h+r*b,v))),
    (i,j)=>i===2||i===5?edge:i>5||j>=3&&j<=5?grey:
      j===0||j===8?0x7296a9:j===1||j===7?0x33596e:0x132e40,grey,shadow)

  // Swept, fixed wings with anhedral and separate trailing control surfaces.
  function planes(stations){
    const span=stations.slice(1).reverse().map(([u,...rest])=>[-u,...rest]).concat(stations)
    loft(span.map(([u,h,a,b,r])=>{
      const d=b-a
      return [[0,0],[.24,-.68],[.74,-.49],[1,-.28],[.74,.42],[.24,1],[.045,.59]]
        .map(([t,k])=>p(u,h+r*k,a+d*t))
    }),(i,j)=>[shadow,belly,shadow,grey,light,grey,edge][j],grey,grey)
  }
  planes([[0,2.69,-1.9,2.13,.24],[1.02,2.54,-1.18,2.22,.2],
    [3.31,1.86,.7,2.45,.112],[3.85,1.7,1.16,2.41,.078]])
  planes([[0,2.36,3.78,6.11,.13],[2.17,1.95,5.65,6.78,.066]])
  // Swept fin, rudder and dark cap.
  loft([[2.38,2.85,6.27,.155],[2.85,4.01,6.26,.14],[4.27,5.19,6.19,.089],
    [4.42,5.44,6.17,.072]].map(([h,a,b,w])=>
    [p(0,h,a),p(w,h,a+.32*(b-a)),p(w,h,b-.31),p(0,h,b),p(-w,h,b-.31),p(-w,h,a+.32*(b-a))]),
    (i,j)=>i===3?belly:[light,grey,shadow,shadow,grey,light][j],shadow,steel)

  pole(grey,p(0,3.86,5.88),p(0,3.86,6.52),.119)

  function wheel(u,v,r){
    loft([[-.4,.49],[-.31,1],[.31,1],[.4,.49]].map(([offset,k])=>
      circle(8,(a,b)=>p(u+r*offset,r+r*k*b,v-r*k*a))),
      i=>i===2?black:tyre,edge,edge)
  }
  function contact(u,v,w,l){
    const rim=circle(10,(a,b)=>p(u+w*a,.014,v+l*b))
    footprint(()=>rim.forEach((a,i)=>gradient([p(u,.014,v),black],[a,0x465156],[rim[(i+1)%10],0x465156])))
  }
  pole(edge,p(0,1.45,-3.49),p(0,.297,-3.75),.085)
  pole(steel,p(0,1.03,.69),p(0,.36,.95),.118)
  wheel(0,-3.75,.297)
  contact(0,-3.75,.55,.76)
  contact(0,.95,.9,1.06)
  for(const side of [-1,1]){
    const q=(u,h,v)=>p(side*u,h,v)
    const mirror=ring=>side>0?ring:ring.reverse()
    wheel(side*.15,.95,.36)
    // Duct lips turn inward to a recessed intake face.
    const duct=[[0,.96],[.45,1],[.84,.77],[1,.33],[1,-.33],[.84,-.77],[.45,-1],[0,-.96]]
    loft([[-2.59,.72],[-2.89,.89],[-2.81,1],[-2.06,1.02],[-1.89,1.015],[-1.48,.91],[-.66,.61]]
      .map(([v,k])=>mirror(duct.map(([a,b])=>q(.835+(a-.5)*.74*k,1.94+.806*k*b,v+.125*b)))),
      (i,j)=>{
        const k=side>0?j:(14-j)%8
        if(i===4&&[0,1,2].includes(k))return tyre
        return i===1?tyre:i===2?edge:k>=4?shadow:grey
      },black,belly)
    // Paired rotating Pegasus nozzles, set aft. Dark mouths inside rolled rims.
    for(const [v,u] of [[-.92,1.02],[1.12,.866]]){
      loft([[-.33,-.24,.2],[-.09,.036,.325],[.35,.12,.29],[.37,.12,.224]].map(
        ([dv,du,r])=>mirror(circle(8,(a,b)=>q(u+du+r*a,1.65+r*b,v+dv)))),
        i=>i===3?light:i===2?steel:shadow,shadow,black)
    }
    // Wingtip outrigger housing and fork.
    loft([[.59,.04],[1.08,.165],[1.85,.15],[2.62,.038]].map(([v,r])=>
      circle(6,(a,b)=>p(side*3.38+r*a,1.73+r*1.35*b,v))),i=>i===2?grey:shadow,light,shadow)
    pole(edge,q(3.38,1.68,1.43),q(3.38,.197,1.26),.064)
    pole(steel,q(3.38,1.59,1.05),q(3.38,.91,1.35),.042)
    wheel(side*3.38,1.26,.197)
    contact(side*3.38,1.26,.375,.53)
    near(()=>{
      // Low visibility roundels on the flat outer cheek of each intake.
      for(const [r,u,col] of [[.24,1.225,blue],[.114,1.238,red]]){
        const rim=mirror(circle(12,(a,b)=>q(u,1.94+r*b,-2.43+r*a)))
        for(let i=2;i<rim.length;i++)tri(col,rim[0],rim[i-1],rim[i])
      }
      const panel=(col,...points)=>quad(col,...mirror(points.map(a=>q(...a))))
      // Spanwise paint follows the slope and chordwise camber of the upper skin.
      for(const [r,offset,col] of [[.277,.024,blue],[.132,.036,red]]){
        const rim=mirror(circle(12,(a,b)=>{
          const u=2.81+r*a,v=1.305+r*b
          return q(u,2.74-.292*(u-1.02)-.07*(v+.364)+offset,v)
        }))
        for(let i=2;i<rim.length;i++)tri(col,rim[0],rim[i-1],rim[i])
      }
      panel(red,[1.21,2.578,1.365],[1.26,2.562,1.379],[1.26,2.674,-.208],[1.21,2.69,-.24])
      panel(red,[1.21,2.69,-.24],[1.26,2.674,-.208],[1.26,2.594,-.834],[1.21,2.61,-.874])
      // Dark crossed strokes on the fin.
      panel(belly,[.134,3.72,5.04],[.134,3.72,5.133],[.154,3.09,5.7],[.154,3.09,5.607])
      panel(belly,[.134,3.72,5.607],[.134,3.72,5.7],[.154,3.09,5.133],[.154,3.09,5.04])
      panel(shadow,[3.45,1.63,1.19],[3.45,1.63,1.77],[3.45,.8,1.61],[3.45,.7,1.31])
      pole(light,q(.44,2.46,-4.55),q(.46,2.55,-3.02),.035)
    })
  }
}
