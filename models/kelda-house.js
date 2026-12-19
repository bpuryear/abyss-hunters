// Dnestr, late 1980s. Open passage under the boat deck, wide bridge
// wings and a second, much smaller enclosed wheelhouse set well aft.
export function keldaHouse({block,pole,rail,quad,tri,closeOnly,rotor}){
  const wall=0xc6c7b8,deck=0x545957,steel=0x9a9e96,ink=0x202c32
  const shade=0x78817f,white=0xdbdbcc,glass=0x334852
  const sides=[-1,1]
  function house(y,front,end,width,height,cut,color=wall){
    const z=(front+end)/2
    block(color,0,y,z,width,height-.16,end-front,cut)
    block(deck,0,y+height-.16,z,width+.16,.16,end-front+.16,cut)
  }
  // Offset the glass behind a sloped reveal. Face along X for the side
  // runs and along Z for the forward and after bulkheads.
  function port(side,x,y,z,w=.44,h=.52){
    const sign=side||Math.sign(z-50)
    function corners(d,a,b){
      return [[-a,-b],[a,-b],[a,b],[-a,b]].map(([u,v])=>
        side?[x+d*sign,y+v,z-u*sign]:[x+u*sign,y+v,z+d*sign])
    }
    const pane=corners(.025,w/2,h/2)
    quad(w>.7?glass:ink,...pane)
    closeOnly(()=>{
      const lip=corners(.1,w/2+.07,h/2+.07)
      for(let i=0;i<4;i++){
        const j=(i+1)%4
        quad([steel,shade,ink,shade][i],lip[i],lip[j],pane[j],pane[i])
      }
    })
  }
  function fence(x,y,z,u,v){
    const n=Math.ceil(Math.hypot(u,v)/2.1)
    for(const h of [.5,.94])rail(steel,[x,y+h,z],[x+u,y+h,z+v],.037)
    for(let i=0;i<=n;i++){
      const a=x+i*u/n,b=z+i*v/n
      rail(steel,[a,y,b],[a,y+.96,b],.047)
    }
  }

  house(6.4,35,67,16,2.4,1,shade)
  house(8.8,34,68,19.6,2.7,1.25)
  house(11.5,34,40.5,19.6,2.7,1.25)
  house(11.5,40.74,62,11.4,2.7,.55,steel)
  house(14.2,38.6,47,10.8,2.65,1.3)
  house(16.85,41,46,6.3,1.85,.65)
  for(const s of sides){
    for(const z of [36.6,37.4,40.8,43,47.6,49.8,54,56.2,60.3,62.5,65.2]){
      port(s,9.8*s,10.35,z)
      if(z<38)port(s,9.8*s,13.05,z)
    }
    for(const z of [42,44.2,48,51,55,57.5,60])port(s,5.7*s,13,z)
    for(const z of [40.6,42.1,43.6,45])port(s,5.4*s,15.74,z,1.08,1.04)
    for(const x of [1,3,5,7]){
      port(0,x*s,10.37,34)
      port(0,x*s,12.95,34)
      port(0,x*s,10.37,68)
    }
    for(const z of [42.4,44.6])port(s,s*3.15,17.87,z,.78,.62)
    for(const x of [1,2.21])port(0,s*x,17.87,41,.86,.62)
    // Solid windbreak with an angled return and signal lamp locker.
    block(wall,s*9.57,14.2,37.6,.23,1.06,4.7)
    for(const d of [-.11,.11]){
      const a=[s*(8.5+d),14.2,34.15-d],b=[s*(9.57+d),14.2,35.3-d]
      const u=[a[0],15.26,a[2]],v=[b[0],15.26,b[2]]
      if(d*s>0)quad(wall,a,u,v,b)
      else quad(wall,b,v,u,a)
    }
    block(steel,s*8.75,14.2,35.8,.98,.92,1.06,.18)
    block(s>0?0x266352:0x9c382b,s*9.66,14.79,35.75,.21,.31,.7)
    closeOnly(()=>{
      for(let z=36;z<67;z+=3.8)rail(steel,[s*9.28,6.4,z],[s*9.28,8.8,z],.093)
      fence(s*9.63,11.5,41,0,25.6)
      fence(s*5.63,14.2,40.7,0,20.5)
      fence(s*5.18,16.85,40,0,5.6)
      fence(s*9.5,14.2,39.85,-s*4.1,0)
      for(const z of [45,52.8,59]){
        block(shade,s*5.76,11.55,z,.14,2.07,1.14)
        block(wall,s*5.85,11.62,z,.1,1.94,.98)
        block(ink,s*5.93,12.5,z+.29,.1,.08,.24)
      }
      for(const z of [52.45,59.9]){
        block(shade,s*4.62,14.31,z,.28,.9,2.58)
        for(let i=0;i<4;i++)block(ink,s*4.78,14.39+i*.2,z,.09,.104,2.4)
        block(steel,s*4.62,14.2,z,.75,.12,2.76)
      }
      pole(steel,[s*4,16.85,40],[s*4,17.62,40],.18)
      pole(wall,[s*4,17.62,40.3],[s*4,17.62,39.6],.4)
      pole(glass,[s*4,17.62,39.6],[s*4,17.62,39.55],.32)
    })
  }
  block(wall,0,14.2,34.12,17.12,1.06,.24)
  block(white,0,16.61,38.4,8.36,.19,.67)
  for(let i=-3;i<=3;i++)port(0,i*1.14,15.74,38.6,.95,1.04)
  closeOnly(()=>{
    fence(-8.42,11.5,67.84,16.84,0)
    fence(-4,16.85,38.77,8,0)
    fence(-3,14.2,61.8,6,0)
  })

  // Inclined ladders with paired handrails. The landings sit just
  // outside the upper deck edge to leave headroom along the flight.
  function stairs(x,y,z,direction){
    for(const t of sides){
      const a=x+t*.54
      for(const h of [0,.92])rail(steel,[a,y+h,z],[a,y+h+2.7,z+direction*3.1],h ? .044 : .089)
      for(let i=0;i<4;i++){
        const at=z+direction*i*3.1/3
        rail(steel,[a,y+.9*i,at],[a,y+.9*i+.92,at],.043)
      }
    }
    for(let i=1;i<=11;i++)block(steel,x,y+2.7*i/11-.08,z+direction*3.1*i/11,1.08,.08,.27)
  }
  closeOnly(()=>{
    for(const s of sides){
      stairs(s*7.28,11.5,43.61,-1)
      stairs(s*3.68,11.5,65.14,-1)
      for(const z of [39.6,52,63.25]){
        rail(steel,[s*9.84,8.76,z],[s*9.84,11.49,z],.071)
        for(const h of [9.07,11.18])rail(shade,[s*9.8,h,z-.16],[s*9.89,h,z+.16],.041)
      }
      // Boat deck winch and spare raft canisters.
      block(shade,s*7.87,11.5,52.9,1.92,.43,1)
      pole(steel,[s*7.14,12.3,52.9],[s*8.6,12.3,52.9],.39)
      for(const u of [7.19,7.68,8.1,8.54])
        pole(deck,[s*u,12.3,52.9],[s*(u+.07),12.3,52.9],.47)
      for(const z of [63.08,64.4,65.72]){
        block(shade,s*8.37,11.5,z,1.56,.25,.77)
        pole(white,[s*7.44,12.16,z],[s*9.3,12.16,z],.49)
        for(const u of [7.8,8.82])pole(steel,[s*u,12.16,z],[s*(u+.1),12.16,z],.515)
      }
      // Exhaust uptakes abaft the chartroom, with louvred sides.
      block(steel,s*2.31,14.2,49.89,3.91,1.66,4.8,.27)
      block(deck,s*2.31,15.86,49.89,4.02,.12,4.88,.27)
      for(const z of [48.82,50.96]){
        block(ink,s*4.29,14.56,z,.07,1.06,1.72)
        for(let i=0;i<4;i++)block(shade,s*4.36,14.67+.25*i,z,.18,.099,1.8)
      }
    }
  })

  // Canvas-covered boats hung between gravity davits. Narrow floors
  // widen to the gunwale, with the sheer rising at both ends.
  for(const s of sides)for(const z of [47.87,57.93]){
    const x=s*8.07
    let prev
    for(const [offset,b,rise] of [[-4,.08,.5],[-3,.82,.22],[-1.6,1.13,.04],[1.85,1.11,0],[3.45,.78,.12],[4,.42,.28]]){
      const y=13.26+rise
      const section=[[-b*.45,y-.92],[-b,y-.14],[-b,y],[0,y+.27],[b,y],[b,y-.14],[b*.45,y-.92]]
        .map(([u,h])=>[x+u,h,z+offset])
      if(prev){
        for(let i=0;i<7;i++){
          const j=(i+1)%7
          quad([0xa0694c,wall,0x817966,0x817966,wall,0xa0694c,shade][i],prev[i],section[i],section[j],prev[j])
        }
      }
      if(Math.abs(offset)===4)for(let i=1;i<6;i++){
        if(offset<0)tri(steel,section[0],section[i],section[i+1])
        else tri(steel,section[0],section[i+1],section[i])
      }
      prev=section
    }
    for(const end of sides){
      const a=z+end*3.27
      rail(steel,[s*6.36,11.5,a],[s*6.74,14.59,a],.21)
      rail(wall,[s*6.68,14.49,a],[x,15.09,a],.18)
      closeOnly(()=>{
        rail(ink,[x,15.09,a],[x,13.68,a],.051)
        rail(steel,[s*6.42,13.39,a],[x,15.09,a],.09)
        rail(shade,[s*8.75,11.5,a],[s*8.18,12.75,a],.13)
        block(shade,s*6.44,11.5,a,.75,.43,.62)
        pole(steel,[x,15.06,a-.15],[x,15.06,a+.15],.22)
      })
    }
  }

  // Elliptical trunk with a slight rake, broad red band and soot cap.
  const band=0xa74331,gold=0xe0b65f
  let ring
  for(const [y,w,l,z,color] of [
    [14.2,2.82,3.75,56.65],[18.5,2.33,3.32,57.23,wall],
    [20.56,2.15,3.14,57.54,band],[21.62,2.06,3.04,57.7,white],
    [22,2.06,3.04,57.7,ink]
  ]){
    const next=Array.from({length:20},(_,i)=>[w*Math.cos(i*Math.PI/10),y,z+l*Math.sin(i*Math.PI/10)])
    for(let i=0;i<20;i++){
      const j=(i+1)%20
      if(ring)quad(color,ring[i],next[i],next[j],ring[j])
      if(y===22)tri(ink,[0,y,z],next[j],next[i])
    }
    ring=next
  }
  closeOnly(()=>{
    for(const s of sides){
      const point=(u,v)=>[s*(2.31-v*.09-u*u*.12),19.49+v,57.39-s*u]
      rail(gold,point(-.43,.38),point(.42,-.43),.082)
      rail(gold,point(-.51,.17),point(-.13,.53),.152)
      rail(gold,point(-.56,-.57),point(-.22,-.24),.096)
      let last=point(-.42,-.16)
      for(const p of [[-.15,-.39],[.24,-.41],[.48,-.15],[.47,.19],[.27,.47],[-.02,.65]]){
        rail(gold,last,point(...p),.08)
        last=point(...p)
      }
      pole(ink,[s*.84,21.98,57.7],[s*.84,22.29,57.7],.7)
    }
  })

  closeOnly(()=>{
    for(const s of sides){
      rail(steel,[s*.28,18.7,44.3],[s*.28,25.7,44.8],.043)
      for(const y of [19,21,23,25])rail(shade,[s*.28,y,43.88+(y-19)*.071],[s*.28,y,44.32+(y-19)*.071],.044)
      rail(shade,[s*.32,14.2,60.58],[s*.32,21.83,60.96],.047)
      for(const x of [1.3,2.5]){
        const a=s*x
        pole(steel,[a,18.7,42],[a,19.4,42],.16)
        rail(ink,[a,19.4,42],[a,21.7,42],.039)
      }
    }
    for(let i=0;i<21;i++){
      const y=18.95+.32*i,z=44.31+i*.32/14
      rail(steel,[-.28,y,z],[.28,y,z],.035)
      rail(steel,[-.32,14.46+.35*i,60.59+.0175*i],[.32,14.46+.35*i,60.59+.0175*i],.035)
    }
    pole(ink,[0,31.2,44.52],[0,31.43,44.52],.17)
  })

  // Tripod carries the forward scanner clear of the shrouds through
  // a full turn. Only the aerial and its hub turn with the spindle.
  pole(wall,[0,18.7,43.8],[0,25.7,44.3],.36)
  pole(steel,[0,25.7,44.3],[0,31.2,44.52],.147)
  block(steel,0,22.53,42.59,2.18,.25,5.58,.58)
  block(deck,0,22.78,42.59,2.16,.08,5.54,.57)
  pole(wall,[0,22.86,40.6],[0,23.84,40.6],.32)
  rotor('Scanner',[0,23.84,40.6],1,()=>{
    block(steel,0,23.84,40.6,.94,.33,.7)
    block(white,0,24.17,40.6,4.8,.41,.4)
    block(shade,0,24.22,40.38,4.66,.28,.055)
  })
  for(const s of sides){
    rail(wall,[s*2.62,18.7,45.44],[0,25.33,44.3],.18)
    rail(steel,[0,20.09,43.9],[s*.74,22.56,40.32],.14)
    rail(wall,[0,25.46,44.27],[s*5.32,25.46,44.27],.13)
    rail(steel,[0,23.94,44.27],[s*4.69,25.46,44.27],.091)
    closeOnly(()=>{
      fence(s*.98,22.86,41.2,0,3.46)
      for(const u of [1.96,3.67,5.16]){
        rail(steel,[s*u,25.46,44.27],[s*u,26.4,44.27],.055)
        rail(shade,[s*u,25.46,44.27],[s*4.8,16.85,45],.021)
      }
      rail(shade,[0,29.41,44.44],[s*5.25,25.46,44.27],.025)
      rail(steel,[0,28.67,44.44],[s*1.55,28.67,44.44],.085)
      pole(white,[s*1.55,28.67,44.44],[s*1.55,29.09,44.44],.13)
      rail(shade,[s*4.48,16.85,43.64],[s*4.89,22.53,43.64],.045)
    })
  }
}
