// Parked rescue helicopter on the P5. The origin is on deck below the rotor head.
export function deckRescue({block,pole,quad,tri,near,rotor},x,y,z){
  const navy=0x354e62,blue=0x476176,roof=0x728894,keel=0x283d50,metal=0x96a6a8
  const orange=0xe96830,cream=0xeee1c3,rubber=0x1a242b,glass=0x102a37,sky=0x365868
  const p=(u,h,v)=>[x+u,y+h,z+v]
  // Section winding gives the outward normal on the starting cap.
  function loft(rings,paint,front,back){
    for(let i=1;i<rings.length;i++){
      const a=rings[i-1],b=rings[i]
      a.forEach((v,j)=>{
        const k=(j+1)%a.length
        quad(paint(i,j),v,b[j],b[k],a[k])
      })
    }
    const a=rings[0],b=rings.at(-1)
    for(let i=2;i<a.length;i++){
      tri(front,a[0],a[i-1],a[i])
      tri(back,b[0],b[i],b[i-1])
    }
  }
  // A broad flat cabin side between rounded shoulders and a canoe belly.
  const profile=[[0,1],[.55,.97],[.86,.82],[1,.55],[1,-.16],[.94,-.59],
    [.72,-.87],[.42,-.97],[0,-1]]
  const section=profile.concat(profile.slice(1,-1).reverse().map(([u,h])=>[-u,h]))
  // Station, centre height, half beam, half depth.
  const body=[
    [-4.98,1.55,.49,.34],[-4.66,1.59,.88,.54],[-4.08,1.71,1.12,.86],
    [-3.4,1.93,1.31,1.24],[-2.72,2,1.36,1.4],[-1.57,2,1.36,1.4],
    [1.18,2,1.36,1.4],[1.3,2,1.36,1.4],[2.16,2.04,1.33,1.34],
    [2.28,2.05,1.31,1.31],[2.87,2.17,1.14,1.1],[3.64,2.38,.77,.76],
    [4.35,2.53,.49,.51],[7.12,2.8,.28,.31],[7.29,2.82,.27,.3],
    [8.7,2.96,.2,.23],[9.17,3.05,.12,.16]
  ].map(([v,h,w,r])=>section.map(([a,b])=>p(a*w,h+b*r,v)))
  loft(body,(i,j)=>{
    const k=Math.min(j,15-j)
    if(i===8||i===15)return orange
    if([7,9,14].includes(i))return cream
    if(i>=2&&i<=5&&k<=3&&(i<4||k>0))return k<2?0x527581:k===2?sky:glass
    return k<2?roof:k<3?blue:k<5?navy:keel
  },navy,keel)
  function frame(a,b){pole(roof,a,b,.042)}
  for(let i=1;i<=4;i++)frame(body[i][0],body[i-1][0])
  for(const s of [-1,1]){
    const rib=(i,j)=>body[i][s>0?j:(16-j)%16]
    for(let i=2;i<=5;i++)frame(rib(i-1,4),rib(i,4))
    for(let j=1;j<=4;j++)frame(rib(3,j-1),rib(3,j))
    frame(rib(5,1),rib(5,4))
    // Sliding doors, chamfered rubber window surrounds and bright catches.
    function patch(color,u,h,v,w,t,c=0){
      const a=w/2,b=t/2
      const corners=c?[[-a+c,b],[a-c,b],[a,b-c],[a,-b+c],[a-c,-b],[-a+c,-b],[-a,-b+c],[-a,b-c]]:
        [[-a,b],[a,b],[a,-b],[-a,-b]]
      const points=corners.map(([dv,dh])=>p(s*u,h+dh,v+dv))
      if(s<0)points.reverse()
      if(u===1.376){
        const inset=points.map(([,h,v])=>[x+s*1.17,h,v])
        points.forEach((a,i)=>{
          const j=(i+1)%points.length
          quad(keel,a,inset[i],inset[j],points[j])
        })
      }
      for(let i=2;i<points.length;i++)tri(color,points[0],points[i-1],points[i])
    }
    // Keep the seal, orange panel and glazing in paint order. At range
    // their depth values can coincide, so drawing the seal last masks the door.
    patch(keel,1.376,2.01,-.15,2.43,1.93,.14)
    patch(orange,1.392,2.01,-.15,2.34,1.84,.12)
    for(const v of [-.69,.39]){
      patch(rubber,1.409,2.31,v,.94,.88,.16)
      patch(glass,1.425,2.31,v,.84,.78,.14)
    }
    near(()=>{
      // Cream sill and a dark inset step. The stop at the aft end of
      // the door keeps the paint clear of the projecting wheel fairing.
      patch(cream,1.407,1.225,-.18,2.18,.092)
      patch(keel,1.41,1.365,-.91,.53,.105,.04)
      // Stencilled rescue number. Reverse the layout on the other side
      // to read from left to right when viewed from outside the cabin.
      const mark=(u,h,w,t)=>patch(cream,1.415,h-.065,-.17-s*u,w,t)
      for(const h of [1.47,1.81])mark(-.18,h,.255,.065)
      for(const u of [-.275,-.085])mark(u,1.64,.065,.275)
      mark(.166,1.81,.28,.065)
      const seven=(u,h)=>p(s*1.415,h-.065,-.17-s*u)
      quad(cream,seven(.06,1.4375),seven(.15,1.4375),seven(.30,1.7775),seven(.21,1.7775))
      for(const v of [-.69,.39])patch(sky,1.44,2.54,v,.74,.18,.08)
      patch(keel,1.41,1.68,-1.04,.38,.14,.045)
      patch(cream,1.42,1.68,-1.04,.31,.071)
      patch(cream,1.38,1.68,-1.93,.24,.067)
      block(metal,x+s*1.37,y+2.91,z-.15,.115,.073,2.55)
      // Paired roof fairings and short cheek fairings above the main wheels.
      function fairing(offset,stations,start,end){
        const rings=stations.map(([v,h,w,r])=>Array.from({length:8},(_,i)=>{
          const a=(i+.5)*Math.PI/4
          return p(s*offset+w*Math.sin(a),h+r*Math.cos(a),v)
        }))
        loft(rings,(i,j)=>i===1?metal:j===7?roof:j>=2&&j<=4?keel:blue,start,end)
      }
      fairing(.65,[[-1.69,3.47,.32,.29],[-1.46,3.48,.48,.43],[.44,3.53,.53,.51],
        [1.72,3.43,.47,.42],[2.61,3.31,.28,.26]],rubber,keel)
      fairing(1.39,[[.17,1.12,.09,.1],[.82,1.15,.4,.3],[1.67,1.19,.42,.34],
        [2.47,1.31,.14,.14]],navy,blue)
      pole(metal,p(s*1.43,1.15,1.1),p(s*1.74,.35,1.4),.108)
      pole(keel,p(s*1.04,.97,1.76),p(s*1.74,.35,1.4),.069)
    })
  }
  function wheel(u,v,r){
    const rings=[[-.39,.45],[-.37,.76],[-.23,1],[.23,1],[.37,.76],[.39,.45]].map(([a,b])=>
      Array.from({length:10},(_,i)=>{
        const t=i*Math.PI/5
        return p(u+a*r,r+b*r*Math.cos(t),v-b*r*Math.sin(t))
      }))
    loft(rings,(i)=>i===1||i===5?keel:rubber,metal,metal)
  }
  near(()=>{
    for(const s of [-1,1])wheel(s*1.78,1.4,.36)
    // Paired tyres straddle the oleo. Keep the axle level with the hubs.
    pole(metal,p(0,1.12,-3.06),p(0,.28,-3.35),.085)
    pole(keel,p(-.18,.28,-3.35),p(.18,.28,-3.35),.094)
    for(const s of [-1,1])wheel(s*.154,-3.35,.28)
    block(keel,x,y+1.46,z-4.965,.68,.24,.21,.038)
    block(rubber,x,y+1.51,z-5.08,.46,.145,.06)
    for(const s of [-1,1]){
      // Windshield wipers on the sloping front panes.
      pole(rubber,p(s*.12,2.67,-4.04),p(s*.54,2.87,-3.70),.025)
      pole(keel,p(s*.3,2.68,-4.02),p(s*.68,3.01,-3.44),.035)
    }
    // Starboard rescue winch, braced above the sliding door. Short cable
    // and stowed hook are part of the airframe, clear of the rotor disc.
    for(const v of [-.97,-.32]){
      pole(roof,p(.96,3.17,v),p(1.93,3.29,v),.086)
      pole(metal,p(1.23,2.81,v),p(1.81,3.26,v),.052)
    }
    block(blue,x+1.93,y+3.11,z-.64,.57,.39,.93,.11)
    block(roof,x+1.93,y+3.49,z-.64,.53,.07,.87,.09)
    pole(keel,p(2.05,3.18,-1.06),p(2.05,3.18,-.23),.17)
    pole(metal,p(2.05,3.18,-1.14),p(2.05,3.18,-1.05),.104)
    pole(rubber,p(2.06,3.13,-.7),p(2.06,2.84,-.7),.024)
    pole(0xd69d32,p(2.06,2.86,-.7),p(2.06,2.73,-.7),.076)
    pole(keel,p(2.06,2.73,-.7),p(2.06,2.57,-.7),.032)
    pole(keel,p(2.06,2.57,-.7),p(2.06,2.55,-.58),.032)
    pole(keel,p(2.06,2.55,-.58),p(2.06,2.65,-.55),.032)
  })
  // Swept fin and small stabilizer. Stations run up the fin, then across the tail.
  loft([[2.86,8.1,9.09,.17],[4.65,8.68,9.48,.106],[5.18,8.9,9.58,.08]].map(
    ([h,a,b,w])=>[p(w,h,a),p(w,h,b),p(-w,h,b),p(-w,h,a)]),
    i=>i===2?orange:blue,keel,cream)
  loft([-1.89,-1.62,0,1.62,1.89].map(u=>{
    const a=7.51+Math.abs(u)*.23,b=8.42+Math.abs(u)*.12,h=2.85+Math.abs(u)*.06
    return [p(u,h+.07,a),p(u,h-.04,a),p(u,h-.04,b),p(u,h+.07,b)]
  }),i=>i===1||i===4?orange:blue,cream,cream)
  near(()=>{
    pole(metal,p(.04,4.09,8.99),p(.42,4.09,8.99),.147)
    rotor('tail',()=>{
      for(let i=0;i<4;i++){
        const angle=.57+i*Math.PI/2
        const point=(u,r,w)=>p(u,4.09+r*Math.cos(angle)-w*Math.sin(angle),
          8.99+r*Math.sin(angle)+w*Math.cos(angle))
        loft([.06,.86,1.03].map(r=>[point(.32,r,-.075),point(.32,r,.075),
          point(.38,r,.075),point(.38,r,-.075)]),i=>i===2?cream:rubber,rubber,orange)
      }
    },{y:4.09,z:8.99})
  })
  // Two pairs of folded blades. Stagger the inner pair above the outer pair.
  pole(keel,p(0,3.25,0),p(0,4.27,0),.31)
  pole(metal,p(0,4.24,0),p(0,4.77,0),.168)
  pole(keel,p(0,4.48,0),p(0,4.81,0),.4)
  near(()=>{
    // Capped rotor crown and folded blade hinges.
    pole(metal,p(0,4.79,0),p(0,4.87,0),.36)
    pole(roof,p(0,4.87,0),p(0,4.98,0),.23)
  })
  for(const s of [-1,1])for(const inner of [false,true]){
    const u=inner?.34:.82,h=inner?4.72:4.54,v=inner?.35:-.22
    rotor('hub',()=>pole(metal,p(0,h,0),p(s*u,h,v),.102))
    near(()=>rotor('hub',()=>{
      pole(keel,p(s*u,h-.13,v),p(s*u,h+.13,v),.15)
      block(orange,x+s*u,y+h+.075,z+v,.18,.065,.19,.03)
    }))
    const blade=[[v,u,.09,h],[v+.81,u+.16,.184,h-.02],
      [v+6.85,u+.52,.156,h-.32],[v+7.21,u+.53,.146,h-.36]]
    // Each blade swings out about its own hinge before the head turns.
    const angle=s*((inner?1:3)*Math.PI/4-Math.atan2(.53,7.21))
    rotor('blade',()=>loft(blade.map(([d,a,w,b])=>[p(s*a-w,b+.036,d),p(s*a+w,b+.036,d),
      p(s*a+w,b-.036,d),p(s*a-w,b-.036,d)]),
      (i,j)=>i===3?0xf5bd52:j===0?0x39474f:rubber,metal,cream),{x:s*u,y:h,z:v,angle})
  }
}
