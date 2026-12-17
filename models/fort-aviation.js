// Fort Grange, mid-1980s. The forward landing spot is on the hangar roof.
export function fortAviation({block,quad,tri,pole,rail,closeOnly}){
  const grey=0x88959f,pale=0xabb5ba,shade=0x657580,deep=0x303f49
  const steel=0x495862,deck=0x555a5d,paint=0xeae5cf
  const beam=z=>12-Math.max(0,z-78)*1.6/14.5
  function face(c,z,l,r,b,t){
    if((l>r)!==(z<48))[l,r]=[r,l]
    quad(c,[l,b,z],[r,b,z],[r,t,z],[l,t,z])
  }
  function stripe(c,y,l,r,a,b){
    if(l>r)[l,r]=[r,l]
    quad(c,[l,y,a],[l,y,b],[r,y,b],[r,y,a])
  }

  // Two open working galleries. Carry the reveals around the change in
  // plan at frame z=78 so the last bays follow the transom taper.
  block(grey,0,6,43.5,18.4,5.6,7)
  for(const [a,b] of [[47,78],[78,92.5]]){
    const u=beam(a),v=beam(b)
    quad(deck,[-u,11.6,a],[-v,11.6,b],[v,11.6,b],[u,11.6,a])
  }
  face(grey,92.5,-10.4,10.4,6,11.6)
  for(const x of [-7,0,7]){
    face(deep,92.52,x-2.8,x+2.8,6.85,8.25)
    face(deep,92.52,x-2.8,x+2.8,9.84,10.97)
  }
  block(grey,0,11.6,51,18.4,7.85,22)
  block(pale,0,19.45,51,19.2,.35,22.8,.85)
  stripe(0x707577,19.81,-9.55,9.55,40.5,61.5)
  for(const s of [-1,1]){
    const point=(z,y,d=0)=>[s*(beam(z)-d),y,z]
    function side(c,a,b,y,t,d=0){
      if(s<0)[a,b]=[b,a]
      quad(c,point(a,y,d),point(a,t,d),point(b,t,d),point(b,y,d))
    }
    face(grey,47,s*9.2,s*12,6,11.6)
    for(const [a,b] of [[47,51],[51,59],[59,66],[66,73],[73,78],[78,85],[85,89.5],[89.5,92.5]]){
      side(grey,a,b,6,6.87)
      side(grey,a,b,8.32,9.88)
      side(pale,a,b,11.03,11.6)
      for(const [y,t] of [[6.87,8.32],[9.88,11.03]]){
        const l=a+.38,r=b-.38
        side(grey,a,l,y,t)
        side(grey,r,b,y,t)
        side(deep,l,r,y,t,.58)
        for(const z of [l,r]){
          const wall=[point(z,y),point(z,t),point(z,t,.58),point(z,y,.58)]
          quad(shade,...((z===l)===(s>0)?wall:wall.reverse()))
        }
        for(const h of [y,t]){
          const lip=[point(l,h),point(r,h),point(r,h,.58),point(l,h,.58)]
          quad(h===y?shade:steel,...((h===t)===(s>0)?lip:lip.reverse()))
        }
        closeOnly(()=>{
          if(b-a>4){
            const m=(a+b)/2
            side(shade,m-.68,m+.68,y,y+.6,.49)
            side(pale,m-.46,m+.46,y+.12,y+.54,.46)
          }
        })
      }
    }

    // Projecting aft shoulders and the stepped access landings forward.
    block(grey,s*10.55,11.6,56.85,2.9,7.83,10.3)
    block(pale,s*10.62,19.43,56.85,3.35,.37,10.9,.42)
    stripe(shade,19.82,s*9.6,s*12.23,51.85,61.85)
    block(grey,s*10.55,11.6,49.85,2.72,3,3.7)
    block(pale,s*10.55,14.6,49.75,3,.18,3.9)
    block(pale,s*10.55,8.85,43.5,3,.25,7.25)
    closeOnly(()=>block(grey,s*10.4,16.8,50,2.65,.24,3.6))
    side(deep,49.35,50.2,17.04,18.95,2.77)
    closeOnly(()=>{
      // Short net panels wrap the shoulders and the roof overhang.
      for(const [a,b,x] of [[51.8,56.8,12.27],[56.8,61.9,12.27]]){
        rail(shade,[s*(x+.84),19.55,a],[s*(x+.84),19.55,b],.06)
        for(let i=0;i<6;i++){
          const z=a+(b-a)*i/6,w=a+(b-a)*(i+1)/6
          rail(shade,[s*x,19.77,z],[s*(x+.84),19.55,w],.034)
          rail(shade,[s*x,19.77,w],[s*(x+.84),19.55,z],.034)
        }
      }
      rail(shade,[0,19.5,63.35],[s*9,19.5,63.35],.06)
      for(let j=0;j<11;j++){
        const x=s*9*j/11,w=s*9*(j+1)/11
        rail(shade,[x,19.77,62.4],[w,19.5,63.35],.033)
        rail(shade,[w,19.77,62.4],[x,19.5,63.35],.033)
      }
      for(const z of [53.2,56.5,60.1]){
        for(const h of [13,16.5])side(deep,z,z+.32,h,h+.32,-.035)
        tri(shade,[s*12,18.48,z],[s*12.32,19.43,z],[s*12,19.43,z])
      }
      for(const [x,a,b,y] of [[12,40,47,9.1],[11.74,48.2,51.7,17.04],[9.55,41,51.5,19.8]]){
        rail(pale,[s*x,y+.85,a],[s*x,y+.85,b],.045)
        for(let i=0;i<=4;i++){
          const z=a+(b-a)*i/4
          rail(pale,[s*x,y,z],[s*x,y+.85,z],.04)
        }
      }
      for(const x of [9.5,10.4])
        rail(pale,[s*x,9.1,44],[s*x,11.7,47.3],.065)
      for(let i=0;i<9;i++)
        block(shade,s*9.95,9.1+.29*i,44.2+.36*i,.88,.12,.4)
      for(const z of [42,45.5]){
        side(steel,z,z+1.12,9.12,11.24,2.76)
        side(pale,z+.1,z+1,9.25,11.15,2.73)
      }
    })

    // Lower deck perimeter safety nets, canted down outside the deck.
    for(const [a,b] of [[62,70],[70,78],[78,85],[85,92.5]]){
      const edge=z=>point(z,11.23,-1.13)
      rail(shade,edge(a),edge(b),.075)
      closeOnly(()=>rail(pale,point(a,11.55),edge(a),.065))
      closeOnly(()=>{
        rail(steel,point(a,11.4,-.57),point(b,11.4,-.57),.035)
        for(let i=0;i<6;i++){
          const z=a+(b-a)*i/6,w=a+(b-a)*(i+1)/6
          rail(shade,point(z,11.55),edge(w),.028)
          rail(shade,point(w,11.55),edge(z),.028)
        }
      })
    }
    rail(pale,point(92.5,11.55),point(92.5,11.23,-1.13),.065)
  }

  // Forward galleries, vents, and shutters facing the main landing deck.
  block(pale,0,11.48,39.73,18.5,.22,.7)
  block(pale,0,16.75,39.73,18.5,.25,.7)
  face(deep,62.03,-8.78,8.78,11.61,18.68)
  block(shade,0,18.68,62.25,18,.55,.68)
  for(const x of [-4.25,4.25]){
    face(0x75858e,62.06,x-4.14,x+4.14,11.65,18.44)
    closeOnly(()=>{
      for(let i=1;i<14;i++){
        const y=11.63+i*.48
        face(steel,62.1,x-4.14,x+4.14,y,y+.053)
      }
      for(const u of [-3,0,3])face(pale,62.13,x+u-.05,x+u+.05,11.7,18.45)
    })
  }
  for(let x=-8;x<=8;x+=2)face(deep,39.96,x-.53,x+.53,15.75,16.18)
  closeOnly(()=>{
    for(const y of [11.7,17]){
      for(const h of [.45,.91])rail(pale,[-9,y+h,39.42],[9,y+h,39.42],.045)
      for(let x=-9;x<=9;x+=1.8)rail(pale,[x,y,39.42],[x,y+.91,39.42],.04)
    }
    for(const x of [-7,-4,1,5,8]){
      face(shade,39.94,x-.75,x+.75,12.45,15.02)
      for(let i=0;i<7;i++)face(grey,39.9,x-.73,x+.73,12.63+i*.35,12.76+i*.35)
    }
    for(const s of [-1,1]){
      face(deep,62.04,s*9.66,s*10.74,11.66,13.86)
      face(pale,62.07,s*9.75,s*10.65,11.7,13.76)
      block(0xa84936,s*11.3,12,62.24,.58,.78,.48)
      for(let j=0;j<3;j++)face(deep,62.04,s*(9.4+j*.83),s*(10.08+j*.83),16.4,17.35)
    }
  })
  // White concentric landing circles and transverse approach lines.
  for(const [y,z,r] of [[19.86,51.8,5.55],[11.67,80.1,6.55]]){
    for(const radius of [r,r*.68]){
      const at=(i,d)=>[d*Math.cos(i*Math.PI/16),y,z+d*Math.sin(i*Math.PI/16)]
      for(let i=0;i<32;i++)
        quad(paint,at(i,radius),at(i,radius-.29),at(i+1,radius-.29),at(i+1,radius))
    }
    for(const s of [-1,1])stripe(paint,y+.01,s*r,s*9.4,z-.1,z+.1)
    stripe(paint,y+.01,-.1,.1,z-r-5.45,z-r)
  }
  closeOnly(()=>{
    for(const s of [-1,1]){
      stripe(paint,11.65,s*9.65,s*9.8,62.4,90.45)
      stripe(paint,11.65,s*.34,s*9.45,68.12,68.3)
      for(let z=63;z<74;z+=1.22)stripe(paint,11.69,s*.72,s*1.35,z,z+.19)
      for(let z=64;z<90;z+=2.1)
        for(let x=2.7;x<9;x+=2.55)stripe(steel,11.62,s*x,s*(x+.16),z,z+.16)
    }
    stripe(paint,11.65,-9.8,9.8,90.45,90.62)
  })
  pole(pale,[0,11.6,92],[0,16.22,92],.094)
  for(const s of [-1,1])rail(pale,[s*1.45,11.6,91.7],[0,13.94,92],.055)
  // Blue ensign blowing across the stern. Folded cloth stays within
  // the register length used by the camera and comparison tool.
  closeOnly(()=>{
    const flag=(paint,a,b,h,k,d=0)=>{
      const at=(x,y)=>[x,15.05+y-.06*x,92+.22*x+d]
      const points=[at(a,h),at(b,h),at(b,k),at(a,k)]
      quad(paint,...points)
      quad(paint,...points.reverse().map(([x,y,z])=>[x,y,z-2*d]))
    }
    flag(0x1a314d,0,1.82,0,.91)
    flag(0xc6c5b9,0,.89,.45,.91,.01)
    for(const [a,b] of [[0,.37],[.52,.89]])for(const [h,k] of [[.45,.61],[.74,.91]])
      flag(0x223553,a,b,h,k,.02)
    flag(0xa5413e,0,.89,.64,.71,.03)
    flag(0xa5413e,.41,.48,.45,.91,.04)
  })
}
