// Dnestr's paired kingposts. The broad T heads run fore and aft.
export function keldaTransfer({block,pole,rail,quad,closeOnly,hose}){
  const pale=0xc6c7b8,deck=0x545957,steel=0x9a9e96,ink=0x202c32,grey=0x53616a
  const sides=[-1,1]
  function fence(a,b,n){
    const at=(t,h)=>[a[0]+(b[0]-a[0])*t,a[1]+h,a[2]+(b[2]-a[2])*t]
    for(const h of [.45,.92])rail(steel,at(0,h),at(1,h),.041)
    for(let i=0;i<n;i++)rail(steel,at(i/n,0),at(i/n,.94),.05)
  }
  // Continuous bent rubber tube, with both flanges on the swing axis.
  function loop(name,s,z){
    const mid=s*5.15
    const path=[[-.89,19.1],[-.89,17.85],[-.83,11.56],[-.61,10.85],[0,10.56]]
    path.push(...path.slice(0,-1).reverse().map(([x,y])=>[-x,y]))
    hose(name,[mid,19.1,z],()=>{
      let last
      for(const [i,[x,y]] of path.entries()){
        const [u,v]=path[i-1]??path[i],[p,q]=path[i+1]??path[i]
        const scale=.176/Math.hypot(q-v,p-u)
        const ring=Array.from({length:6},(_,k)=>{
          const t=k*Math.PI/3,r=scale*Math.cos(t)
          return [mid+x+(q-v)*r,y-(p-u)*r,z+.176*Math.sin(t)]
        })
        if(last)for(let k=0;k<6;k++){
          const j=(k+1)%6
          quad(ink,last[k],ring[k],ring[j],last[j])
        }
        last=ring
      }
      for(const d of sides){
        const x=mid+d*.89
        pole(grey,[x,18.55,z],[x,19.1,z],.24,'both')
        pole(steel,[x,18.47,z],[x,18.65,z],.28)
      }
    })
  }
  function head(x,z){
    // Taper the web under each arm towards the outer sheaves.
    for(const d of sides){
      const a=z+d*.45,b=z+d*3.25
      const edge=s=>[[x+s*.48,19.26,a],[x+s*.48,20.58,a],
        [x+s*.48,20.58,b],[x+s*.48,20,b]]
      const l=edge(-d),r=edge(d)
      quad(pale,...r)
      quad(pale,...l.reverse())
      quad(steel,r[0],r[3],l[0],l[3])
      quad(pale,r[3],r[2],l[1],l[0])
      block(grey,x,19.56,z+d*2.45,.54,.49,.55)
    }
    block(pale,x,20.55,z,1.52,.25,6.7)
    block(deck,x,20.77,z,1.37,.07,6.56)
    closeOnly(()=>{
      for(const d of sides){
        fence([x+d*.69,20.84,z-d*3.25],[x+d*.69,20.84,z+d*3.25],5)
        fence([x+d*.69,20.84,z+d*3.25],[x-d*.69,20.84,z+d*3.25],1)
        for(const h of [1.3,2.98]){
          const w=z+d*h
          pole(steel,[x-.37,19.83,w],[x+.37,19.83,w],.24)
        }
      }
    })
  }
  for(const [index,z] of [-6.5,17.8].entries()){
    block(pale,0,13.9,z,13.3,.46,1.46)
    block(deck,0,14.34,z,13.2,.09,1.38)
    for(const s of sides){
      const x=s*6.6
      block(pale,x,6.4,z,2.6,3.1,4.65,.5)
      block(deck,x,9.5,z,2.46,.11,4.47,.47)
      block(pale,x,9.6,z,1.2,10.96,1.16)
      head(x,z)
      pole(pale,[x-s*.4,12,z],[x-s*2.6,14,z],.19,'both')
      const w=z+s*2.45
      block(steel,0,20.15,w,13.2,.33,.39)
      block(grey,0,19.98,w,11.4,.18,.53)
      // The inboard coupling feeds from a fixed riser. Keep the bight
      // above the pedestal and clear of the transverse service walkway.
      const feed=s*3.64
      pole(grey,[feed,7.05,w],[feed,19.24,w],.19,'base')
      pole(steel,[s*4.26,19.2,w],[feed,19.2,w],.22,'base')
      for(const hanger of [s*4.26,s*6.04])
        block(steel,hanger,18.92,w,.58,1.25,.62)
      loop('Hose'+(index*2+(s===1?2:1)),s,w)
      closeOnly(()=>{
        pole(steel,[feed,7.16,w],[feed,7.8,w],.32,'base')
        for(const y of [9.04,14.12]){
          pole(steel,[feed,y-.14,w],[feed,y+.14,w],.28)
          if(y<10)block(steel,s*4.6,y-.1,w-s*.4,2.12,.19,.8)
          else block(steel,feed,y-.1,z+s*1.41,.26,.19,2.12)
        }
        for(const hanger of [s*4.26,s*6.04])
          pole(grey,[hanger,19.5,w-.38],[hanger,19.5,w+.38],.225)

        fence([-6,14.43,z+s*.68],[6,14.43,z+s*.68],9)
        // Outboard access ladder and stiffeners on the pedestal.
        for(const d of sides){
          rail(steel,[x+s*.79,9.6,z+d*.26],[x+s*.79,20.8,z+d*.26],.056)
          for(const h of [10.4,13.4,16.4,19.4])
            rail(steel,[x+s*.56,h,z+d*.26],[x+s*.79,h,z+d*.26],.061)
          for(const off of [.7,1.5])
            block(steel,x+s*1.31,6.52,z+d*off,.14,2.97,.12)
          rail(pale,[x,9.42,z+d*2],[x,8.1,z+d*3.8],.12)
          rail(pale,[x,8.1,z+d*3.8],[x,6.4,z+d*3.8],.12)
          block(grey,x,8,z+d*2.335,1.26,.72,.07)
        }
        for(let i=0;i<26;i++){
          const y=9.91+i*.42
          rail(steel,[x+s*.79,y,z-.26],[x+s*.79,y,z+.26],.042)
        }
        for(const k of [-1,1])rail(steel,[x,17.8,z],[x,20,z+k*2.62],.084)
      })
    }
  }
  // Recessed between the pipe runs, the two winches pay out across the deck.
  for(const z of [-6.5,17.8]){
    block(grey,0,6.4,z,4.1,.39,2.32)
    for(const s of sides){
      const x=s*1.09
      pole(ink,[x,7.35,z-.72],[x,7.35,z+.72],.56,'both')
      for(const d of sides){
        const w=z+d*.73
        block(steel,x,6.78,w,1.44,.74,.19)
        pole(steel,[x,7.35,w-.11],[x,7.35,w+.11],.73)
        closeOnly(()=>pole(grey,[x,7.35,w],[x,7.35,w+d*.24],.21,'base'))
      }
    }
  }
  for(const z of [-17,5.6]){
    block(grey,0,6.4,z,4.62,.59,5.75,.4)
    block(steel,0,6.99,z,4.93,.17,5.93,.43)
    closeOnly(()=>{
      for(let i=-3;i<=3;i++)
        block(deck,0,7.16,z+i*.78,4.64,.075,.084)
    })
  }
  // Pump control shelter with a shallow roof gallery.
  block(grey,0,6.4,26,4.3,.85,3.9)
  block(pale,0,7.25,26,5.1,2.16,4.55,.71)
  block(deck,0,9.41,26,5.44,.19,4.86,.78)
  for(const s of sides){
    block(ink,s*2.55,8.35,25.16,.06,.78,.94)
    block(ink,s*1.03,8.35,23.72,1.56,.78,.06)
    for(const z of [24,31.5]){
      const x=s*5
      pole(pale,[x,6.4,z],[x,8.46,z],.4,'both')
      pole(ink,[x,8.4,z],[x,8.83,z],.49,'both')
      pole(pale,[x,8.72,z],[x,9.13,z],.61)
    }
    for(const x of [2.97,3.64,4.21])
      pole(x===3.64?grey:steel,[s*x,7.05,-23],[s*x,7.05,33.9],x===4.21?.18:.27)
    closeOnly(()=>{
      fence([s*2.45,9.6,24.4],[s*2.45,9.6,27.6],3)
      fence([-1.85,9.6,26+s*2.28],[1.85,9.6,26+s*2.28],3)
      for(const d of sides)
        rail(steel,[s*2.45,10.52,26+d*1.6],[s*1.85,10.52,26+d*2.28],.041)
      block(steel,s*2.55,7.31,26.76,.08,1.88,.94)
      block(ink,s*2.6,8.43,26.76,.06,.46,.53)
      for(let z=-21;z<34;z+=4.5)
        block(grey,s*3.56,6.4,z,1.98,.47,.32)
      for(const z of [-15,1,10,28]){
        const x=s*3.64
        pole(steel,[x,7.05,z-.25],[x,7.05,z+.25],.36)
        pole(grey,[x,7.05,z],[x,7.84,z],.12,'both')
        pole(0x93533e,[x,7.77,z],[x,7.89,z],.32)
      }
    })
  }
}
