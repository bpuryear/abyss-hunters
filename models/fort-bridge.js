const steel=0x88959f,pale=0xabb5ba,shade=0x54636d,dark=0x303f49
const glass=0x21343d,cream=0xd9d9c9,wood=0xbf9f77

// Trace the forward facets from the port wing around to starboard.
// The same outline carries the glazing and the lip of the compass deck.
function house({quad,tri,block,rail,closeOnly}){
  const face=[[-12,-33],[-8,-35.5],[0,-36.7],[8,-35.5],[12,-33]]
  function tier(path,y,h,color,top,underside=false){
    const low=path.map(([x,z])=>[x,y,z])
    const high=path.map(([x,z])=>[x,y+h,z])
    for(let i=0;i<path.length;i++){
      const j=(i+1)%path.length
      // The long sides of the lower house are open galleries.
      if(path!==lower||low[i][0]!==low[j][0])
        quad(color,low[i],high[i],high[j],low[j])
      if(i>0&&j){
        tri(top,high[0],high[j],high[i])
        if(underside && (y!==19.2 || i>=4))tri(shade,low[0],low[i],low[j])
      }
    }
  }
  const lower=[...face,[12,-.6],[11.4,0],[-11.4,0],[-12,-.6]]
  tier(lower,6,8.4,steel,shade)
  // Recessed boat deck, with the outboard bridge wings spanning the first falls.
  block(0x687882,0,14.4,-15.7,15.5,4.8,31.4,.55)
  const front=[...face,[12,-30],[10,-29.3],[-10,-29.3],[-12,-30]]
  tier(front,14.4,4.8,steel,steel)
  block(pale,0,19.2,-15.8,16.5,.39,31.6,.65)
  const bridge=[...face,[12,-28.5],[10,-27.2],[-10,-27.2],[-12,-28.5]]
  tier(bridge,19.2,2.48,pale,shade,true)
  const lip=bridge.map(([x,z])=>[x*1.018,z+(z+31)*.042])
  tier(lip,21.68,.32,steel,wood,true)
  for(let i=1;i<face.length;i++){
    const [x,z]=face[i-1],[u,v]=face[i],n=i===1||i===4?3:6
    const at=(t,y,d)=>[x+(u-x)*t+(v-z)*d,y,z+(v-z)*t-(u-x)*d]
    function panel(col,a,b,y,h,d=.006){
      quad(col,at(a,y,d),at(a,y+h,d),at(b,y+h,d),at(b,y,d))
    }
    panel(shade,0,1,21.46,.21)
    panel(shade,0,1,19.02,.18)
    for(let j=0;j<n;j++){
      const a=(j+.065)/n,b=(j+.935)/n
      panel(j%3?glass:dark,a,b,20.31,1.12)
      closeOnly(()=>{
        panel(0x48636e,a,b,21.19,.24,.011)
        panel(cream,a,b,20.2,.085)
      })
    }
    closeOnly(()=>{
      for(const h of [8.6,11.4,14.2,17])
        panel(0x74818a,0,1,h,.09)
      for(const y of [10,15.7,18.25])for(const t of [.25,.75])
        panel(dark,t-.027,t+.027,y,.33)
      const [a,b]=lip[i-1],[c,d]=lip[i]
      rail(pale,[a,22.97,b],[c,22.97,d],.055)
      for(let j=0;j<n;j+=2){
        const p=a+(c-a)*j/n,q=b+(d-b)*j/n
        rail(steel,[p,22,q],[p,22.97,q],.054)
      }
    })
  }
  for(const s of [-1,1]){
    const panel=(col,x,y,z,l,h)=>{
      const a=z-s*l/2,b=z+s*l/2
      quad(col,[s*x,y,a],[s*x,y+h,a],[s*x,y+h,b],[s*x,y,b])
    }
    // Continuous shadow bulkhead behind three open walks. Keep the
    // plating and piers at distance, add the sloping returns up close.
    panel(0x25343c,11.54,6,-16.8,32.4,8.4)
    const widths=[2.12,2.28,2.22,2.98,1.77,2.19,2.32,2.19,1.77,2.98,2.22,2.12]
    for(let r=0;r<3;r++){
      const y=6.76+2.8*r,h=1.34
      panel(steel,12,r?y-1.46:6,-16.8,32.4,r?1.46:.76)
      let start=-33
      for(let j=0;j<widths.length;j++){
        const l=widths[j],gap=j?.35:.72,z=start+gap+l/2
        panel(steel,12,y,start+gap/2,gap,h)
        start+=gap+l
        const at=(u,v,d=0)=>[s*(12-d),y+v,z+s*u]
        const w=l/2
        closeOnly(()=>{
          const a=at(-w,0),b=at(-w,h),c=at(w,h),d=at(w,0)
          const u=at(.1-w,.13,.46),v=at(.1-w,h-.11,.46)
          const m=at(w-.1,h-.11,.46),n=at(w-.1,.13,.46)
          quad(shade,a,b,v,u)
          quad(0x192832,b,c,m,v)
          quad(0x495961,c,d,n,m)
          quad(0x75838a,d,a,u,n)
          // Small triangular knees under the deckhead.
          tri(steel,b,at(.21-w,h),at(-w,h-.22))
          tri(steel,c,at(w,h-.22),at(w-.21,h))
          const fit=(j+2*r)%5
          if(fit===0||fit===3){
            panel(0x44535b,11.64,y+.14,z-.21,1.04,.58)
            panel(0x65727a,11.67,y+.69,z-.21,1.11,.09)
          }else if(fit===1){
            panel(shade,11.67,y+.14,z+.29,.13,1.09)
          }
          panel(0x55616a,11.83,y+.43,z,l-.1,.073)
        })
      }
      panel(steel,12,y,(start-.6)/2,-.6-start,h)
    }
    panel(steel,12,13.7,-16.8,32.4,.7)
    panel(shade,12.04,14.12,-16.8,32.32,.19)
    for(let i=0;i<3;i++)panel(glass,12.04,20.31,-32.25+i*1.43,1.26,1.12)
    block(steel,5.38*s,19.59,-14,3.8,1.96,12,.45)
    block(pale,5.38*s,21.55,-14,4.06,.19,12.24,.48)
    closeOnly(()=>{
      rail(pale,[s*11.94,15.34,-29.9],[s*11.94,15.34,-.64],.052)
      for(let j=0;j<13;j++){
        const t=-29.9+2.43*j
        rail(steel,[s*11.94,14.4,t],[s*11.94,15.34,t],.05)
      }
      for(let j=0;j<9;j++)panel(dark,7.79,17.66,-26.8+j*3,.55,.48)
      for(let j=0;j<4;j++)panel(shade,7.31,20.14,-18.5+j*2.8,1.47,.86)
      for(const x of [7.98,12.1]){
        const y=x>10?22:19.59,z=x>10?-33:-27,end=x>10?-28.6:-.8
        rail(pale,[s*x,y+1,z],[s*x,y+1,end],.05)
        for(let t=z;t<=end;t+=2.14)rail(steel,[s*x,y,t],[s*x,y+1,t],.05)
      }
      rail(steel,[s*11,22,-31],[s*11,28.6,-31],.064)
      block(s>0?0x318262:0x9f4436,s*11.97,19.68,-29.3,.28,.35,.66)
    })
  }
}

// Open double-ended boats. Stations give distance along the keel,
// half-breadth and rise of the gunwale at the ends.
function boat({quad,rail,block,closeOnly},s,z){
  const x=s*10.3
  const stations=[[-4.64,.09,.46],[-3.28,1.19,.12],[-1.7,1.51,0],
    [1.85,1.51,0],[3.48,1.08,.12],[4.64,.12,.35]]
  const ring=stations.concat(stations.map(([t,b,h])=>[t,-b,h]).reverse())
  const row=(y,w,l)=>ring.map(([t,b,h])=>[x+w*b,y+h,z+t*l])
  const keel=row(15.1,.23,.77),bilge=row(15.72,.84,.93),rim=row(16.85,1,1)
  const well=row(17.03,.86,.94),floor=row(16.45,.71,.87)
  for(let i=0;i<ring.length;i++){
    const j=(i+1)%ring.length
    quad(0x687884,keel[i],bilge[i],bilge[j],keel[j])
    quad(pale,bilge[i],rim[i],rim[j],bilge[j])
    quad(0xff8a25,rim[i],well[i],well[j],rim[j])
    quad(0xe85e11,well[i],floor[i],floor[j],well[j])
  }
  for(let i=0;i<5;i++){
    quad(0xf47917,floor[i],floor[11-i],floor[10-i],floor[i+1])
    quad(shade,keel[i],keel[i+1],keel[10-i],keel[11-i])
  }
  closeOnly(()=>{
    for(let i=0;i<ring.length;i++)rail(0xef8a28,rim[i],rim[(i+1)%ring.length],.064)
    for(const t of [-2.64,-1.32,0,1.32,2.64]){
      const w=Math.abs(t)>2?1:1.17
      quad(0xffaf39,[x+w,16.92,z+t-.17],[x-w,16.92,z+t-.17],
        [x-w,16.92,z+t+.17],[x+w,16.92,z+t+.17])
    }
  })
  // Splayed davits stand outside the stems. Each lifting fall leads
  // inboard over a sheave to the bridle inside the boat.
  for(const t of [-4,4]){
    const foot=[s*11.55,14.4,z+t],bend=[s*11.97,17.61,z+t*.91]
    const head=[x,18.83,z+t*.79],hook=[x,17.48,z+t*.79]
    rail(steel,foot,bend,.27)
    rail(pale,bend,head,.245)
    rail(dark,head,hook,.082)
    block(shade,x,18.62,head[2],.44,.39,.49)
    const stay=[s*8.38,17.79,z+t*.89]
    rail(shade,[s*8.28,14.4,z+t],stay,.17)
    rail(steel,stay,head,.17)
    closeOnly(()=>{
      rail(shade,[s*11.65,14.4,z+t*.73],[x,15.29,z+t*.71],.17)
      rail(shade,foot,[s*9.21,14.4,z+t],.16)
      block(steel,foot[0],14.4,foot[2],.68,.5,.67)
      for(const sign of [-1,1]){
        rail(cream,hook,[x+.84*sign,16.95,z+t*.72],.059)
        rail(pale,[x,18.7,head[2]+sign*.145],hook,.043)
      }
    })
  }
}

function signals({block,pole,rail,rotor,closeOnly}){
  block(steel,0,19.59,-23.3,7.6,2.41,7.8,.71)
  block(pale,0,22,-23.4,6.75,2.46,6.47,.52)
  block(steel,0,24.46,-23.4,7.04,.21,6.72,.54)
  // Twin backstays above the deckhouse and a forward radar balcony.
  block(steel,0,24.67,-23.8,1.5,9.02,1.32,.23,.48)
  for(const s of [-1,1]){
    rail(steel,[s*2.63,24.67,-21.16],[s*.49,32.71,-23.18],.25)
    rail(pale,[0,31.84,-23.36],[s*5.63,34.12,-23.36],.145)
    rail(steel,[0,33.5,-23.36],[s*4.08,33.5,-23.36],.105)
    rail(pale,[s*4,33.5,-23.36],[s*4,35.02,-23.36],.061)
    rail(steel,[s*7,21.74,-9],[s*7,30.4,-9],.069)
  }
  block(steel,0,33.62,-24.48,3.39,.26,4.92,.49)
  pole(shade,[0,33.88,-25.87],[0,35.63,-25.87],.31)
  rotor('BridgeRadar',[0,35.63,-25.87],2,()=>{
    block(dark,0,35.63,-25.87,.75,.54,.63)
    block(glass,0,36.17,-25.87,4.26,.33,.34)
  })
  pole(steel,[0,33.88,-22.73],[0,39.5,-22.73],.129)
  block(pale,0,19.59,-5.11,8.8,1.84,4.88,.53)
  pole(steel,[0,21.43,-5.1],[0,23.05,-5.1],.67)
  block(shade,0,23.05,-5.1,3.3,.96,1.66,.24)
  closeOnly(()=>{
    for(let j=0;j<15;j++){
      const y=25+j*.53,z=-24.53+(y-24.67)*.053
      rail(shade,[-.39,y,z],[.39,y,z],.053)
    }
    for(const y of [35.21,37.53,38.76])
      rail(pale,[-.94,y,-22.73],[.94,y,-22.73],.077)
    for(const s of [-1,1]){
      // Signal yard, halyards and aerial spreaders behind the radar sweep.
      rail(steel,[0,28.58,-23.75],[s*4.45,28.58,-23.75],.107)
      rail(steel,[s*.52,27.06,-23.75],[s*3.72,28.58,-23.75],.063)
      for(const x of [3.68,4.27]){
        rail(shade,[s*x,28.58,-23.75],[s*(x+1.28),21.75,-18.5],.038)
        rail(steel,[s*x,28.58,-23.75],[s*x,29.88,-23.75],.053)
      }
      rail(shade,[s*5.63,34.12,-23.36],[s*6.89,21.74,-12],.041)
      rail(shade,[0,38.66,-22.73],[s*6.94,30.38,-9],.034)
      rail(pale,[s*.72,33.88,-22.73],[s*.72,39,-22.73],.043)
      rail(steel,[s*2.49,24.67,-25],[s*2.49,29.36,-25],.063)
      rail(shade,[s*2.23,24.67,-21.36],[s*5.63,34.12,-23.36],.039)
      rail(pale,[s*.59,31.44,-23.44],[s*3.54,31.44,-23.44],.096)
      for(let j=0;j<3;j++){
        const x=s*(2.21+.55*j)
        rail(steel,[x,31.44,-23.44],[x,30.37,-23.44],.054)
        pole(j===1?cream:dark,[x,30.37,-23.44],[x,30.74,-23.44],.168)
      }
      block(shade,s*2.16,22.3,-26.66,1.3,1.81,.11)
      block(steel,s*2.16,22.35,-26.73,1.12,1.68,.09)
      pole(pale,[s*5.29,22,-28.91],[s*5.29,23.83,-28.91],.13)
      pole(cream,[s*5.29,23.83,-28.91],[s*5.29,24.56,-28.91],.51)
      for(let j=0;j<3;j++)
        pole(cream,[s*1.9,20.51,-17+j*1.58],[s*3.49,20.51,-17+j*1.58],.64)
    }
  })
}

export function fortBridge(tools){
  house(tools)
  for(const s of [-1,1])for(const z of [-24.42,-14.78,-5.14])boat(tools,s,z)
  signals(tools)
}
