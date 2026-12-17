// Fort Grange, A385. Approximate frame sections from the 1986 views,
// fitted to the game's existing 185 × 24 m envelope. Waterline at y=0.
const stations=[
  [-92.5,.22],[-90,2.6],[-86,5.25],[-81,7.46],[-75,9.44],[-68,10.84],
  [-60,11.7],[-54,11.95],[-49,12],[-37,12],[-18,12],[0,12],[19,12],
  [40,12],[51,12],[62,12],[70,12],[78,12],[83,11.84],[87,11.54],
  [90,11.15],[91.8,10.78],[92.5,10.4]
]
function width(z){
  for(let i=1;i<stations.length;i++){
    const [a,w]=stations[i-1],[b,v]=stations[i]
    if(z<=b)return w+(v-w)*(z-a)/(b-a)
  }
  return stations.at(-1)[1]
}
const rake=z=>Math.max(0,(-86-z)/6.5)**2
const deck=z=>9+Math.max(0,-z-68)*.085
const red=0x7d3933,iron=0x273339,grey=0x85939d,edge=0x9ba7ad
const side=(s,[x,y,z])=>[s*x,y,z]

export function fortHull(kit){
  const {quad,vertexCount,rail,closeOnly}=kit
  // Average only along the same course, preserving the hard chines,
  // paint boundaries and transom. Blade faces get separate smoothing.
  const runs=[]
  function curved(band,paint,...points){
    runs.push([vertexCount(),band])
    quad(paint,...points)
  }
  const rows=stations.map(([z,w])=>{
    const tail=Math.max(0,(z-51)/41.5),stern=tail**3
    const bow=Math.max(0,(-z-60)/32.5)**3
    const keel=-8.35+1.61*bow+5.4*stern
    const low=w*(1-.935*tail**2)
    return [[low*.51,keel,z+5.4*bow-10.75*stern],
      [low*.76,keel+.31,z+5.6*bow-10.57*stern],
      [low*.89,keel+1.18,z+6.1*bow-10.31*stern],
      [w*(.95-.69*tail**2),keel+2.05,z+6.5*bow-9.75*stern],
      [w*(.98-.41*stern),-3.45+2.86*stern,z+7.16*bow-8.34*stern],
      [w*(.996-.23*stern),-.47,z+6.98*bow-3.7*stern],
      [w*(.997-.19*stern),.36,z+6.68*bow-3.18*stern],
      [w*(.998-.08*stern),3.47,z+4.3*bow-1.04*stern],
      [w,5.78,z+2.64*rake(z)],[w,6,z+2.51*rake(z)]]
  })
  const colors=[red,red,red,red,0x6e332f,0x21292c,grey,grey,edge]
  for(let i=1;i<rows.length;i++){
    const a=rows[i-1],b=rows[i]
    const [z,w]=stations[i-1],[t,v]=stations[i],fore=t<=-49
    const h=fore?deck(z):6,k=fore?deck(t):6
    quad(red,side(-1,a[0]),a[0],b[0],side(-1,b[0]))
    quad(0x575f64,[w,h,z],[-w,h,z],[-v,k,t],[v,k,t])
    for(const s of [-1,1]){
      for(let j=0;j<9;j++){
        const pts=[a[j],a[j+1],b[j+1],b[j]].map(p=>side(s,p))
        curved(j<4?0:j,colors[j],...(s===1?pts:pts.reverse()))
      }
      if(fore){
        const panel=(col,...pts)=>quad(col,...(s>0?pts:pts.reverse()))
        const p=(x,y,l)=>[s*x,y,l]
        panel(grey,side(s,a[9]),p(w,h+.92,z),p(v,k+.92,t),side(s,b[9]))
        panel(0x526069,p(w-.14,h+.92,z),p(w-.14,h,z),p(v-.14,k,t),p(v-.14,k+.92,t))
        panel(edge,p(w-.14,h+.92,z),p(w,h+.92,z),p(v,k+.92,t),p(v-.14,k+.92,t))
      }else if(z===-49||z>=0&&t<=40){
        closeOnly(()=>{
          const x=s*11.9
          for(const y of [6.5,7.01])rail(edge,[x,y,z],[x,y,t],.045)
          const n=Math.ceil((t-z)/2.75)
          for(let j=0;j<n;j++){
            const u=z+j*(t-z)/n
            rail(edge,[x,6,u],[x,7.01,u],.048)
          }
        })
      }
    }
  }
  for(const s of [-1,1]){
    const end=s<0?rows[0]:rows.at(-1)
    for(let i=1;i<end.length;i++){
      const a=end[i-1],b=end[i]
      quad(colors[i-1],side(-s,a),side(s,a),side(s,b),side(-s,b))
    }
    // Bilge keel, inside the maximum beam.
    const out=[s*11.97,-7.01],root=[s*10.34,-6.37]
    for(const y of [-.055,.055]){
      const strip=[[...root,-39],[...out,-36],[...out,38],[...root,42]]
        .map(([x,h,z])=>[x,h+y,z])
      quad(red,...(s*y>0?strip.reverse():strip))
    }
    const lip=[[out[0],-7.065,-36],[out[0],-6.955,-36],
      [out[0],-6.955,38],[out[0],-7.065,38]]
    quad(0x632d29,...(s>0?lip:lip.reverse()))
    closeOnly(()=>markings(kit,s,rows))
  }
  quad(grey,rows[0][9],side(-1,rows[0][9]),[-.22,deck(-92.5)+.92,-92.5],[.22,deck(-92.5)+.92,-92.5])
  quad(0x75828a,[-12,6,-49],[12,6,-49],[12,9,-49],[-12,9,-49])
  stern(kit,curved)
  return {width,deck,smooth({position,normal}){
    const groups=new Map()
    for(const [first,band] of runs)for(let i=first;i<first+6;i++){
      const key=band+' '+position.getX(i)+' '+position.getY(i)+' '+position.getZ(i)
      let group=groups.get(key)
      if(!group)groups.set(key,group=[])
      group.push(i)
    }
    for(const ids of groups.values()){
      let x=0,y=0,z=0
      for(const i of ids){x+=normal.getX(i);y+=normal.getY(i);z+=normal.getZ(i)}
      const r=Math.hypot(x,y,z)
      for(const i of ids)normal.setXYZ(i,x/r,y/r,z/r)
    }
  }}
}

// Paint the pennant on the vertical topside and fit the hawse and
// transverse thruster grille to the flared shell at their own frames.
function markings({quad,tri,pole,rail},s,rows){
  // A385 from the starboard broadside. Angled A, open 3 and clipped
  // corners distinguish the painted strokes from a numeric display.
  const glyphs=[
    '00 38 58 80/14 74',
    '07 18 68 77 75 64 34/64 73 71 60 10 01',
    '24 15 17 28 58 67 65 54 24 13 11 20 50 61 63 54',
    '78 18 14 64 73 71 60 20 11'
  ]
  glyphs.forEach((code,i)=>{
    for(const segment of code.split('/')){
      const path=segment.split(' ').map(k=>[Number(k[0]),Number(k[1])])
      for(let j=1;j<path.length;j++){
        const [a,b]=path[j-1],[c,d]=path[j],scale=.31/Math.hypot(c-a,d-b)
        const u=(c-a)*scale,v=(d-b)*scale
        const at=(x,y)=>[s*12.022,2.63+y*.256,-32.7-s*((i-1.5)*1.88+(x-3.7)*.192)]
        quad(iron,at(a-u+v,b-v-u),at(c+u+v,d+v-u),at(c+u-v,d+v+u),at(a-u-v,b-v+u))
      }
    }
  })
  function plate(frame,level,f,h,lift){
    const r=rows[frame],t=rows[frame+1]
    const p=r[level].map((v,i)=>{
      const a=v+h*(r[level+1][i]-v),b=t[level][i]+h*(t[level+1][i]-t[level][i])
      return a+f*(b-a)
    })
    return [s*(p[0]+lift),p[1],p[2]]
  }
  for(const fore of [true,false]){
    // Above the shoulder the plating rises vertically.
    const point=(x,y,d)=>{
      if(!fore)return plate(3,3,.45+.196*x,.56+.36*y,d)
      const z=-84.5+.98*x
      return [s*(width(z)+d),6.81+.77*y,z]
    }
    const rim=(i,r,d)=>point(r*Math.cos(i*Math.PI/8),r*Math.sin(i*Math.PI/8),d)
    for(let i=0;i<16;i++){
      const lip=[rim(i,1.17,.025),rim(i,1,.12),rim(i+1,1,.12),rim(i+1,1.17,.025)]
      quad(fore?edge:0x944a3d,...(s===1?lip:lip.reverse()))
      const disk=[point(0,0,.078),rim(i+1,1,.12),rim(i,1,.12)]
      tri(0x1c2429,...(s===1?disk:disk.reverse()))
    }
    if(!fore)for(const x of [-.74,-.37,0,.37,.74]){
      const y=Math.sqrt(1-x*x)
      rail(0x733a32,point(x,-y,.14),point(x,y,.14),.063)
    }
  }
  const eye=[s*(width(-84.5)+.2),6.81,-84.5]
  pole(iron,eye,[s*6.65,5.17,-84.39],.22)
  pole(iron,[s*6.31,5.27,-85.28],[s*7.1,5.27,-83.5],.17)
  for(const d of [-1,1]){
    const z=-84.39+d*.82,x=width(z)+.76
    pole(iron,[s*x,5.27,z],[s*(x+.19),6.02,z+.23*d],.23)
  }
}

function stern({quad,tri,pole,moving,block,closeOnly},curved){
  const shape=[[0,0],[.77,.058],[1,.23],[.83,.51],[.09,1],[-.09,1],[-.83,.51],[-1,.23],[-.77,.058]]
  let row
  for(const [y,z,w,l] of [[-8.11,87.21,.26,3.17],[-7.8,87.04,.38,3.51],
    [-3,86.99,.41,3.71],[-2.84,86.99,.41,3.71],[-1.32,87.24,.39,3.43]]){
    const next=shape.map(([x,f])=>[x*w,y,z+l*f])
    if(row)for(let i=0;i<9;i++){
      const j=(i+1)%9
      quad(y===-2.84?0x602f26:red,row[i],next[i],next[j],row[j])
    }
    else for(let i=1;i<8;i++)tri(red,next[0],next[i],next[i+1])
    row=next
  }
  for(let i=1;i<8;i++)tri(red,row[0],row[i+1],row[i])
  pole(red,[0,-1.51,88],[0,.1,88],.42)
  pole(0x552921,[0,-1.42,88],[0,-1.12,88],.55)
  pole(0x75322b,[0,-5.1,71],[0,-5.1,85.29],.43)
  closeOnly(()=>{
    for(const s of [-1,1])for(const y of [-7.23,-5.91,-3.81,-2.17])
      block(0xa28f79,s*.365,y,87.99,.16,.19,.52,.045)
  })
  // MOD survey specifies a 6 m, four-bladed bronze wheel. Shape and
  // display rate are illustrative. Round the two faces independently.
  moving('Screw',[0,-5.1,85.6],'z',t=>3*t*Math.PI/4,()=>{
    const point=(r,a,z)=>[r*Math.cos(a),-5.1+r*Math.sin(a),85.6+z]
    let hub
    for(const [z,r] of [[-.38,.47],[-.28,.64],[.32,.61],[.57,.52],[.82,.22]]){
      const ring=Array.from({length:16},(_,i)=>point(r,i*Math.PI/8,z))
      for(let i=0;i<16;i++){
        const j=(i+1)%16
        if(hub)curved(11,0x856944,hub[i],hub[j],ring[j],ring[i])
        else tri(0x664b36,point(0,0,z),ring[j],ring[i])
      }
      hub=ring
    }
    for(let i=0;i<16;i++)tri(0x987453,point(0,0,.87),hub[i],hub[(i+1)%16])
    for(let i=0;i<4;i++){
      let last
      const a=i*Math.PI/2
      for(const [r,sweep,w,pitch,h] of [[.55,.01,.42,.13,.102],[.86,-.05,.55,.26,.1],
          [1.34,-.07,.53,.34,.093],[1.93,.01,.47,.34,.081],[2.39,.13,.38,.26,.063],
          [2.73,.24,.28,.19,.048],[2.92,.32,.16,.11,.032],[2.98,.36,.08,.051,.018]]){
        const ring=[[-1,0],[-.79,.78],[0,1],[.68,.64],[1,0],[.68,-.58],[0,-.74],[-.79,-.61]]
          .map(([u,v])=>point(r,a+sweep+w*u,.14+pitch*u+h*v))
        if(last)for(let k=0;k<8;k++){
          const j=(k+1)%8
          curved(k<4?12:13,k===0||k===3?0xb79a6b:k<4?0xab8c56:0x8e7148,last[k],ring[k],ring[j],last[j])
        }
        last=ring
      }
      for(let k=0;k<8;k++)tri(0xc7a16a,last[k],point(3,a+.39,.14),last[(k+1)%8])
    }
  })
}
