// Dnestr, 1987. The long recess below the deck edge is open between
// slanted webs. Preserve that shadow even when individual rails vanish.
export function keldaHull({quad,tri,pole,rail,block,vertexCount,closeOnly,screw}){
  const iron=0x202c32,grey=0x53616a,pale=0x9a9e96,deck=0x545957
  const red=0x783f34,black=0x262a2a,shade=0x35434a
  const stations=[
    [-81,.16],[-80,1],[-77.6,2.94],[-75,4.4],[-72,5.9],[-69,7.1],
    [-63,8.8],[-56,9.8],[-50,10.29],[-45,10.5],[-23,10.5],
    [-19,10.5],[-7,10.5],[17,10.5],[30,10.5],[34,10.5],[50,10.5],
    [60,10.37],[69,10.09],[74,9.6],[77.2,8.8],[79.6,7.25],[80.7,5.4],[81,3.6]
  ]
  const blends=[]
  const rows=stations.map(([z,w])=>{
    const h=6.4+.088*Math.max(-56-z,0)
    const aft=Math.max(0,(z-49)/32),bow=Math.max(0,(-z-60)/21)
    // Carry the stem down to a cutwater and lift the afterbody into
    // the counter. Narrow the keel well before the sides start to turn.
    const stem=bow**3,tail=aft**3,k=-7.8+4.1*tail+1.6*stem
    const low=w*(1-.92*aft*aft)
    return [[.54*low,k,z+3.1*stem-7.8*tail],
      [.76*low,k+.24,z+3*stem-7.5*tail],
      [.89*low,k+.91,z+3.1*stem-7.2*tail],
      [w*(.952-.63*aft*aft),k+1.94,z+3.64*stem-7.1*tail],
      [w*(.984-.42*tail),-3.14+1.59*tail,z+4.7*stem-6.68*tail],
      [w*(.996-.23*tail),-.56,z+5.25*stem-2.42*tail],
      [w*(.997-.21*tail),.22,z+5.33*stem-2.12*tail],
      [w*(.998-.17*tail),.62,z+5.22*stem-1.94*tail],
      [w*(1-.07*tail),3.12,z+3.64*stem-1.02*tail],
      [w,h-.32,z+.21*stem-.08*tail],[w,h,z]]
  })
  const side=(s,[x,y,z])=>[s*x,y,z]
  for(let i=1;i<rows.length;i++){
    const a=rows[i-1],b=rows[i],waist=a[10][2]>=-23&&b[10][2]<=34
    quad(red,side(-1,a[0]),a[0],b[0],side(-1,b[0]))
    quad(deck,a[10],side(-1,a[10]),side(-1,b[10]),b[10])
    for(const s of [-1,1]){
      const panel=(paint,p,q,r,t)=>{
        const v=[p,q,r,t].map(pt=>side(s,pt))
        quad(paint,...(s>0?v:v.reverse()))
      }
      const colors=[red,red,red,red,0x69352f,black,0x363f42,grey,grey,0x6d797c]
      for(let j=0;j<10;j++){
        if(j===8&&waist)continue
        if(j<8||!waist)blends.push([vertexCount(),j<4?0:j])
        panel(colors[j],a[j],a[j+1],b[j+1],b[j])
      }
      if(waist){
        const at=(level,r)=>[8.65,level,r[10][2]]
        panel(shade,a[8],at(3.12,a),at(3.12,b),b[8])
        panel(0x354349,at(3.12,a),at(6.08,a),at(6.08,b),at(3.12,b))
        panel(iron,at(6.08,a),a[9],b[9],at(6.08,b))
      }
      const [x,y,z]=a[10],[u,v,t]=b[10]
      if(z< -56||z>=69){
        panel(grey,a[10],[x,y+.86,z],[u,v+.86,t],b[10])
        panel(0x4a5457,[x-.11,y+.86,z],[x-.11,y,z],[u-.11,v,t],[u-.11,v+.86,t])
        panel(pale,[x,y+.86,z],[x-.11,y+.86,z],[u-.11,v+.86,t],[u,v+.86,t])
      }
      closeOnly(()=>{
        if(z< -56||z>=69)return
        const n=Math.ceil((t-z)/3.5)
        for(let j=0;j<n;j++){
          const f=j/n,X=s*(x+(u-x)*f-.12),Z=z+f*(t-z)
          rail(pale,[X,y,Z],[X,y+.94,Z],.047)
        }
        for(const dy of [.46,.94])
          rail(pale,[s*(x-.12),y+dy,z],[s*(u-.12),v+dy,t],.043)
      })
    }
  }
  for(const s of [-1,1]){
    const ring=s<0?rows[0]:rows.at(-1)
    for(let i=1;i<ring.length;i++){
      const a=ring[i-1],b=ring[i]
      quad(i<6?red:i===6?black:grey,side(-s,a),side(s,a),side(s,b),side(-s,b))
    }
    // Return the lower gallery into the forecastle and boat deck.
    for(const [z,d] of [[-23,1],[34,-1]]){
      const x=10.5*s,u=8.65*s
      const face=[[x,3.12,z],[x,6.08,z],[u,6.08,z],[u,3.12,z]]
      quad(shade,...(s===d?face:face.reverse()))
      const end=[[x,3.12,z],[x,6.08,z],[x,5.36,z+.22*d],
        [x,4.64,z+.68*d],[x,4.01,z+1.42*d],[x,3.44,z+2.49*d],[x,3.12,z+4*d]]
      if(s!==d)end.reverse()
      for(let i=1;i<end.length-1;i++)tri(grey,end[0],end[i],end[i+1])
    }
    for(const z of [-6.5,17.8]){
      block(grey,s*10.28,3.12,z+.45,.44,2.96,1.53,.04,-.64)
      block(0xb3b7b0,s*10.14,6.07,z,.83,.53,7.85,.09)
      const x=s*10.514
      for(const d of [-1,1]){
        const line=[[x,5.97,z+.15+d*.65],[x,6.08,z+.15+d*1.73],[x,5.05,z+.04+d*.67]]
        tri(grey,...(s===d?line.reverse():line))
      }
    }
    closeOnly(()=>{
      // Recess at the hawse, fitted to the same two flared bow frames.
      const face=(f,h,lift)=>{
        const lo=rows[4],hi=rows[5]
        const a=lo[8].map((v,k)=>v+h*(lo[9][k]-v))
        const b=hi[8].map((v,k)=>v+h*(hi[9][k]-v))
        const pt=a.map((v,k)=>v+f*(b[k]-v))
        pt[0]=s*(pt[0]+lift)
        return pt
      }
      const rim=(r,k,d)=>face(.48+r*.26*Math.cos(k*Math.PI/6),
        .62+r*.18*Math.sin(k*Math.PI/6),d)
      for(let i=0;i<12;i++){
        const j=i+s
        quad(0x788181,rim(1,j,.07),rim(1,i,.07),rim(.75,i,.105),rim(.75,j,.105))
        tri(iron,face(.48,.62,.06),rim(.75,j,.105),rim(.75,i,.105))
      }
      pole(iron,face(.48,.61,.14),face(.48,.22,.26),.14)
      for(const d of [-1,1])
        pole(iron,face(.48,.22,.26),face(.48+d*.31,.38,.26),.165)
      for(let z=-19;z<31;z+=3.4){
        rail(0x88938f,[s*10.06,3.12,z],[s*10.06,6.08,z],.093)
        rail(pale,[s*10.37,3.12,z],[s*10.37,4.04,z],.048)
      }
      for(const h of [3.6,4.04])rail(0xb2b7ab,[s*10.37,h,-21],[s*10.37,h,32],.056)
      for(const h of [4.78,5.22])pole(0x717875,[s*8.88,h,-23],[s*8.88,h,34],.143)
      for(const z of [-42,46])for(let j=0;j<9;j++){
        const x=s*10.527,y=.97+.24*j,w=j%2?.22:.44
        quad(0xd5d6c5,[x,y,z],[x,y+.092,z],[x,y+.092,z+w*s],[x,y,z+w*s])
      }
      for(const z of [36,37,41,45,46,49]){
        const x=s*10.523
        quad(iron,[x,4.9,z],[x,5.28,z],[x,5.28,z+.44*s],[x,4.9,z+.44*s])
      }
    })
  }
  stern({pole,rail,block,closeOnly,screw,quad,tri})
  // Share normals on each side of a paint course. Keep hard knuckles at
  // the deck edge, heel and waterline. Flat fittings retain their normals.
  return ({normal,position})=>{
    const sums=new Map()
    // The caller hands us aligned corner buffers.
    const p=position.array
    for(const [first,band] of blends)for(let j=first;j<first+6;j++){
      const k=band+' '+p[j*3]+' '+p[j*3+1]+' '+p[j*3+2]
      let group=sums.get(k)
      if(!group)sums.set(k,group=[])
      group.push(j)
    }
    for(const group of sums.values()){
      let x=0,y=0,z=0
      for(const i of group){x+=normal.getX(i);y+=normal.getY(i);z+=normal.getZ(i)}
      const r=Math.hypot(x,y,z)
      for(const i of group)normal.setXYZ(i,x/r,y/r,z/r)
    }
  }
}

function stern({pole,rail,block,closeOnly,screw,quad,tri}){
  const ink=0x202c32,steel=0x9a9e96,red=0x74372f
  // Rolled leading edge, thin trailing edge and a separate stock.
  const blade=(y,front,chord,w)=>{
    const edge=[[.0,0],[.86,.08],[1,.25],[.72,.55],[.11,1],[-.11,1],
      [-.72,.55],[-1,.25],[-.86,.08]]
    return edge.map(([x,t])=>[x*w,y,front+t*chord])
  }
  let first
  for(const spec of [[-7.36,76.47,2.85,.23],[-7.18,76.27,3.26,.31],
      [-3.28,76.29,3.48,.36],[-3.17,76.34,3.42,.36],[-1.64,76.44,3.4,.32]]){
    const next=blade(...spec)
    if(first)for(let i=0;i<next.length;i++){
      const j=(i+1)%next.length
      const color=spec[0]===-3.17?0x5f342e:i===0||i===8?0x85473a:red
      quad(color,first[i],next[i],next[j],first[j])
    }
    if(!first)for(let i=1;i<next.length-1;i++)tri(red,next[0],next[i],next[i+1])
    first=next
  }
  for(let i=1;i<first.length-1;i++)tri(red,first[0],first[i+1],first[i])
  pole(red,[0,-1.7,77.14],[0,.1,77.14],.34)
  pole(0x63362e,[0,-1.66,77.14],[0,-1.36,77.14],.52)
  for(const side of [-1,1])for(const y of [-6.78,-3.92,-2.14])
    block(0x927c65,side*.30,y,77.27,.18,.19,.48,.023)
  pole(red,[0,-4.68,64],[0,-4.68,74.98],.44)
  screw([0,-4.68,75.25],()=>propeller(quad,tri))
  for(const s of [-1,1]){
    const x=s*5.4
    block(ink,x,6.4,74,2.9,.28,2.66,.3)
    pole(steel,[x-1.1,7.19,74],[x+1.1,7.19,74],.65)
    for(const u of [-1,1]){
      const c=x+u*.91
      pole(ink,[c-.08,7.19,74],[c+.08,7.19,74],.8)
      block(0x596264,c,6.65,74,.35,.61,1.28,.13)
    }
    closeOnly(()=>{
      for(const z of [71,76]){
        block(ink,s*7.6,6.4,z,.92,.15,1.99)
        for(const d of [-.55,.55]){
          pole(ink,[s*7.6,6.55,z+d],[s*7.6,7.23,z+d],.24)
          pole(steel,[s*7.6,7.23,z+d],[s*7.6,7.33,z+d],.3)
        }
      }
    })
  }
  rail(steel,[0,6.4,80.4],[0,11.67,80.65],.094)
  for(const s of [-1,1])rail(steel,[s*1.36,6.4,79.5],[0,9.1,80.54],.052)
}

// Cast bronze. Each blade has two twisted faces with a rolled edge.
// The single shaft is attested, the blade count and pitch are illustrative.
function propeller(quad,tri){
  const point=(r,a,z)=>[r*Math.cos(a),-4.68+r*Math.sin(a),75.25+z]
  let ring
  for(const [z,r] of [[-.37,.41],[-.25,.57],[.32,.55],[.56,.43],[.71,.19]]){
    const next=Array.from({length:12},(_,i)=>point(r,i*Math.PI/6,z))
    for(let i=0;i<12;i++){
      const j=(i+1)%12
      if(ring)quad(z>.5?0x947854:0x806543,ring[i],ring[j],next[j],next[i])
      else tri(0x594938,point(0,0,z),next[j],next[i])
    }
    ring=next
  }
  for(let i=0;i<12;i++)tri(0xb89c6c,point(0,0,.74),ring[i],ring[(i+1)%12])
  for(let i=0;i<4;i++){
    let previous
    const a=i*Math.PI/2
    for(const [r,width,sweep,pitch,thickness] of [
      [.49,.45,0,.14,.086],[.79,.56,-.03,.22,.083],[1.32,.52,.04,.29,.074],
      [1.8,.43,.14,.25,.06],[2.18,.31,.25,.19,.047],[2.41,.17,.33,.11,.03]
    ]){
      const row=[[-1,0],[-.78,.72],[0,1],[.78,.7],[1,0],[.78,-.55],[0,-.76],[-.78,-.5]]
        .map(([u,v])=>point(r,a+sweep+width*u,.1+pitch*u+thickness*v))
      if(previous)for(let k=0;k<8;k++){
        const n=(k+1)%8
        quad(k===0||k===3?0xc7a977:k<4?0xa88d5c:0x84704c,previous[k],row[k],row[n],previous[n])
      }
      previous=row
    }
    for(let k=0;k<8;k++)tri(0xba9d6c,previous[k],point(2.49,a+.4,.1),previous[(k+1)%8])
  }
}
