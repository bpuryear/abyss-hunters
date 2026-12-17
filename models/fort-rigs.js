// Replenishment gantries and cargo gear in the two open wells.
export function fortRigs({block,quad,tri,pole,rail,closeOnly,moving}){
  const grey=0x88959f,pale=0xabb5ba,steel=0x637580,recess=0x303f49
  const wire=0x39474c,cream=0xd4d4c7,sides=[-1,1]

  // Broad tapered casing with a rolled shoulder and soot-black crown.
  block(grey,0,6,19,12,7.9,16,1)
  block(steel,0,13.9,19,12.5,.32,16.6,.8)
  block(grey,0,14.22,19,8.4,2.45,11,1.35)
  block(pale,0,16.67,19,8.8,.27,11.4,1.45)
  function oval(y,z,w,l){
    return Array.from({length:16},(_,i)=>{
      const a=i*Math.PI/8
      return [w*Math.cos(a),y,z+l*Math.sin(a)]
    })
  }
  let ring=oval(16.94,19,3.96,5.23)
  for(const [paint,next] of [
    [grey,oval(26.8,18.48,3.18,4.1)],
    [pale,oval(27.48,18.45,2.88,3.75)],
    [cream,oval(27.83,18.45,2.34,3.22)],
    [steel,oval(27.94,18.45,1.94,2.7)]
  ]){
    for(let i=0;i<16;i++){
      const j=(i+1)%16
      quad(paint,ring[i],next[i],next[j],ring[j])
    }
    ring=next
  }
  for(let i=1;i<15;i++)tri(0x25292a,ring[0],ring[i+1],ring[i])

  for(const s of sides){
    const z=18.45+s*1.03
    pole(0x202427,[0,27.94,z],[0,29.93,z],.79,'base')
    closeOnly(()=>{
      pole(0x12191c,[0,29.93,z],[0,30.04,z],.84,'base')
      for(const h of [17.4,18.04]){
        rail(pale,[s*4.08,h,15],[s*4.08,h,23],.045)
      }
      for(let d=15;d<=23;d+=2)
        rail(grey,[s*4.08,16.94,d],[s*4.08,18.04,d],.054)
      for(const d of [13,16,19,22,25]){
        block(recess,s*6,10.72,d,.07,1.96,2.32)
        for(let j=0;j<4;j++)
          rail(grey,[s*6.07,11+j*.42,d-1.17],[s*6.07,11+j*.42,d+1.17],.088)
      }
    })
    // Paired banks of hooded air intakes flanking the uptake.
    for(const d of [11.95,26.05]){
      const dir=Math.sign(d-19)
      block(grey,s*2.87,14.22,d,4.5,1.8,1.7)
      block(recess,s*2.87,15.04,d+dir*.87,4.26,.92,.1)
      block(pale,s*2.87,16.02,d+dir*.24,4.72,.2,2.24)
      closeOnly(()=>{
        for(let i=-1;i<=1;i++)
          block(grey,s*2.87+i*1.08,15,d+dir*1.08,.14,1.02,.48)
      })
    }
  }

  function station(z,dir){
    block(grey,0,6,z,11,2.76,4.4)
    block(steel,0,8.76,z,12,.23,4.76)
    block(grey,0,16.34,z,19.8,1.36,1.08)
    block(pale,0,17.7,z,20.2,.18,1.55)
    for(const s of sides){
      const x=s*9.5
      block(steel,x,6,z,2.14,.56,3.8)
      block(grey,x,6.56,z,1,13.32,1.23)
      block(recess,x+s*.5,7,z,.096,10.88,.52)
      block(pale,x,18.12,z,2.26,.27,1.78)
      block(steel,x,7,z+dir*1.43,.72,10.26,.76)
      rail(grey,[s*5,8.9,z],[x,16.55,z],.21)
      block(grey,s*7.47,6,z+dir*.94,2.82,3.5,2.3)
      closeOnly(()=>{
        for(const h of [8,11.2,14.4,16.82]){
          block(pale,x,h,z+dir*.82,1.27,.21,2.32)
          rail(wire,[x+s*.52,h,z+.4*dir],[x+s*.52,h+1.25,z+1.43*dir],.062)
        }
        rail(wire,[x,19.68,z],[s*1.5,17.86,z],.046)
        rail(pale,[x,19.82,z],[x,21.02,z],.07)
        rail(pale,[0,18.84,z],[x,18.84,z],.054)
        for(let i=s<0?0:1;i<4;i++){
          const u=s*i*2.4
          rail(grey,[u,17.88,z],[u,18.84,z],.05)
        }
        pole(steel,[s*6.4,10.18,z+dir],[s*8.5,10.18,z+dir],.68)
        for(const u of [6.53,8.37])
          pole(pale,[s*u,10.18,z+dir],[s*(u+.15),10.18,z+dir],.82)
      })
    }
  }
  station(-46.55,1)
  station(2.6,1)
  station(37,-1)

  // The short forward derrick reaches over the forward gantry.
  block(grey,0,6,-39.78,4.26,3.17,4.44,.4)
  pole(steel,[0,9.17,-39.78],[0,9.85,-39.78],1.7,'base')
  block(grey,0,9.85,-39.48,2.72,3.57,2.3)
  block(recess,0,12.36,-39.48,2.78,.84,2.36)
  const end=[0,23.56,-48.38]
  for(const s of sides){
    rail(pale,[s*1.12,10.21,-40.5],end,.19)
    rail(grey,[s*.76,13.4,-39.68],end,.12)
  }
  pole(steel,[-.43,23.56,-48.38],[.43,23.56,-48.38],.31)
  for(const z of [8.24,29.76]){
    block(steel,0,6,z,11.6,1.13,5.18)
    block(pale,0,7.13,z,11.94,.28,5.36)
    closeOnly(()=>{
      for(let i=-3;i<=3;i++)
        block(grey,i*1.56,7.41,z,1.48,.13,4.78)
      for(const s of sides){
        const u=s*11.25
        rail(pale,[u,7.06,z-2.5],[u,7.06,z+2.5],.05)
        for(const a of [-2.5,0,2.5])rail(grey,[u,6,z+a],[u,7.06,z+a],.06)
      }
    })
  }

  // Open launches on the projecting platforms either side of the casing.
  for(const s of sides){
    const x=s*8.56
    block(steel,s*8.25,9.26,19,4.5,.27,7.12)
    for(const d of [17.72,20.58]){
      rail(grey,[s*6,6.5,d],[s*10.32,9.32,d],.18)
      block(grey,x,9.53,d,2.74,.64,.33)
    }
    const plan=[[0,-3.44,.56],[.92,-2.16,.18],[1.23,-.65,.03],
      [1.2,1.6,0],[.91,3.12,.09],[-.91,3.12,.09],[-1.2,1.6,0],
      [-1.23,-.65,.03],[-.92,-2.16,.18]]
    const course=(y,w,l)=>plan.map(([u,v,r])=>[x+u*w,y+r,19+v*l])
    let edge=course(10.04,.48,.84)
    for(let i=1;i<edge.length-1;i++)tri(recess,edge[0],edge[i],edge[i+1])
    for(const [paint,next] of [
      [recess,course(10.48,.86,.94)],
      [pale,course(11.02,1,1)],
      [0x574a3b,course(11.16,1,1)],
      [0xb7976e,course(11.16,.86,.92)],
      [steel,course(10.55,.76,.85)]
    ]){
      for(let i=0;i<edge.length;i++){
        const j=(i+1)%edge.length
        quad(paint,edge[i],next[i],next[j],edge[j])
      }
      edge=next
    }
    for(let i=1;i<edge.length-1;i++)tri(recess,edge[0],edge[i+1],edge[i])
    closeOnly(()=>{
      for(const d of [17.68,19,20.64])block(0x957b59,x,10.89,d,2,.13,.38)
      block(steel,x,10.55,21.32,1.17,.71,.78)
      for(const d of [17.72,20.58])for(const a of sides){
        rail(grey,[x+a*.95,10,d],[x+a*1.36,10.87,d],.11)
        rail(wire,[x+a*1.32,10.83,d],[x,11.27,d],.043)
      }
    })
  }

  function crane(s,dir){
    const x=s*8.26,z=19+dir*5.92,tip=z+dir*8.36
    block(grey,x,6,z,4.46,3.54,4.64,.46)
    const walk=x+s*2.22
    block(pale,walk,9.35,z,1.82,.23,4.52)
    closeOnly(()=>{
      const rim=walk+s*.85
      for(const d of [-1.97,0,1.97]){
        rail(grey,[walk,8.53,z+d],[rim,9.43,z+d],.102)
        rail(grey,[rim,9.58,z+d],[rim,10.57,z+d],.052)
      }
      for(const y of [10.04,10.57])
        rail(pale,[rim,y,z-2],[rim,y,z+2],.045)
      const u=walk+s*.18
      pole(wire,[u,10.08,z-.66],[u,10.08,z+.66],.36,'both')
      for(const a of sides){
        block(steel,u,9.58,z+a*.66,.82,.52,.16)
        pole(grey,[u,10.08,z+a*.6],[u,10.08,z+a*.75],.48)
      }
      block(recess,walk,6.34,z+dir*.88,.1,2.12,1.04)
      block(steel,walk+s*.06,6.43,z+dir*.88,.08,1.93,.83)
      for(const a of sides)rail(grey,[walk+s*.17,6.2,z-dir+a*.31],
        [walk+s*.17,9.35,z-dir+a*.31],.064)
      for(let i=0;i<8;i++)
        rail(pale,[walk+s*.17,6.53+i*.36,z-dir-.31],[walk+s*.17,6.53+i*.36,z-dir+.31],.053)
    })
    pole(steel,[x,9.54,z],[x,12.08,z],1.46,'both')
    pole(pale,[x,12.08,z],[x,12.48,z],1.92,'base')
    block(grey,x,12.48,z-dir*.44,2.48,2.54,2.36)
    block(recess,x,14.4,z-dir*.44,2.57,.7,2.45)
    block(pale,x,15.1,z-dir*.44,2.74,.15,2.63)
    const peak=[x,17.62,z-dir*1.1]
    const head=[x,21.65,tip]
    rail(grey,[x,15.2,z-dir*1.1],peak,.24)
    rail(wire,peak,head,.075)
    pole(steel,[x-.53,21.65,tip],[x+.53,21.65,tip],.37)
    // Two tapered side trusses joined across the underside of the jib.
    const chord=(a,u,top)=>[
      x+a*(1.03-.55*u),
      13.02+8.63*u+top*1.78*(1-u),
      z+dir*(.7+7.66*u-top*.48*(1-u))
    ]
    for(const a of sides){
      for(const top of [0,1])
        rail(pale,chord(a,0,top),chord(a,1,top),top?.137:.189)
      closeOnly(()=>{
        rail(steel,[x+a*.9,15.2,z+dir*.2],peak,.098)
        for(let i=0;i<6;i++)
          rail(grey,chord(a,i/6,i%2),chord(a,(i+1)/6,1-i%2),.089)
        for(const u of [.12,.45,.76])
          rail(pale,chord(a,u,0),chord(-a,u+.17,0),.078)
      })
    }
    if(dir<0)return
    moving(s<0?'HookPort':'HookStarboard',head,'x',t=>.06*Math.sin(t*Math.PI/2),()=>{
      for(const a of sides)
        rail(wire,[x+a*.19,21.65,tip],[x+a*.19,15.48,tip],.056)
      block(0xbe8940,x,14.77,tip,.67,.78,.54,.1)
      block(recess,x,15.06,tip,.7,.17,.58)
      const hook=[[0,14.77],[0,14.53],[-.23,14.31],[-.11,14.02],[.21,14.05],[.3,14.29]]
      for(let i=1;i<hook.length;i++){
        const point=([d,h])=>[x,h,tip+d]
        rail(wire,point(hook[i-1]),point(hook[i]),.098)
      }
    })
  }
  for(const s of sides)for(const dir of sides)crane(s,dir)
}
