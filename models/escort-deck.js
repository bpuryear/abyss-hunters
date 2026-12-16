import {escortGlass,bridgeTrim} from './escort-glass.js'

// C06. Heights above the weather deck, bow at -Z.
export function escortDeck({block,quad,tri,pole,near,gradient},L,B,y){
  const pale=0xbcc6c1, fog=0x9aaeb1, steel=0x788e98, seam=0x536870
  const tread=0x465b60, iron=0x35484f, soot=0x212d32, glass=0x1d3946
  const chalk=0xd7d7c3, faded=0x9baba4, ember=0xbb542e, ochre=0xce9648
  const sides=[-1,1]
  const p=(x,h,z)=>[x,y+h,z]
  const box=(c,x,h,z,...dims)=>block(c,x,y+h,z,...dims)
  const rod=(c,a,b,r)=>pole(c,p(...a),p(...b),r)

  // Each station gives height, half beam, fore and aft limits and corner cut.
  function tier(c,top,lo,hi,x=0,closeBase=true){
    function ring([h,w,f,a,k]){
      return [[w-k,f],[w,f+k],[w,a-k],[w-k,a],[k-w,a],[-w,a-k],[-w,f+k],[k-w,f]]
        .map(([u,z])=>p(x+u,h,z))
    }
    const b=ring(lo),t=ring(hi)
    for(let i=0;i<8;i++){
      const j=(i+1)%8
      if(c===fog||c===steel){
        const base=c===fog?0x71868b:0x526971
        gradient([b[i],base],[t[i],c],[t[j],c])
        gradient([b[i],base],[t[j],c],[b[j],base])
      }else quad(c,b[i],t[i],t[j],b[j])
      if(i>0&&i<7){
        tri(top,t[0],t[j],t[i])
        if(closeBase)tri(seam,b[0],b[i],b[j])
      }
    }
  }

  // Long forecastle, anchor runs, twin warping drums and a low breakwater.
  for(const s of sides){
    near(()=>{
      for(const [x,z] of [[2.3,-51],[4,-43],[4.6,51],[3,58]]){
        box(seam,s*x,0,z,.85,.13,1.9)
        for(const dz of [-.46,.46]){
          rod(iron,[s*x,.13,z+dz],[s*x,.8,z+dz],.22)
          box(steel,s*x,.78,z+dz,.58,.09,.58)
        }
      }
    })
    rod(iron,[s*.9,.12,-54],[s*1.65,.12,-47],.16)
    box(steel,s*1.65,0,-46.8,1.58,.5,1.9,.26)
    rod(iron,[s*1.65,.5,-46.8],[s*1.65,1.12,-46.8],.53)
    rod(fog,[s*1.65,1.12,-46.8],[s*1.65,1.26,-46.8],.64)
    for(const h of [0,.96])rod(h?fog:steel,[0,h+.13,-43],[s*4.8,h+.13,-40.7],.12)
    const a=p(0,0,-43),b=p(0,1,-43),d=p(s*4.8,1,-40.7),e=p(s*4.8,0,-40.7)
    quad(steel,a,b,d,e)
    quad(seam,e,d,b,a)
    for(let i=1;i<=4;i++)rod(fog,[s*i,.96,-43+i*.48],[s*i,.09,-42+i*.48],.07)
  }
  box(steel,0,0,-37,5.5,.82,6.4,.85)
  box(tread,0,.82,-37,5.75,.16,6.6,.95)
  near(()=>{
    for(let j=0;j<5;j++)box(seam,0,.98,-39.3+j*1.14,4.85,.08,.97)
  })
  rod(fog,[0,0,-56],[0,3,-56],.105)

  tier(fog,tread,[0,5.85,-32,12,2.2],[3.3,5.65,-30,12,2])
  box(0x895a47,0,3.3,-9,11.75,.18,42.5,2.1)
  tier(fog,tread,[3.48,4.95,-26,-5,1.5],[6.64,4.64,-24.85,-5,1.5])
  box(seam,0,6.64,-17,13.3,.27,14.5,1.65)
  box(0x95a7a6,0,6.91,-17,13.4,.16,14.6,1.65)
  tier(fog,pale,[7.07,4.82,-23.6,-12,1.52],[8.33,4.82,-23.6,-12,1.52])
  escortGlass({quad,gradient},y)
  near(()=>bridgeTrim({quad,pole},y))
  box(pale,0,9.61,-18,10.85,.26,12.6,1.9)
  box(0x714f43,0,9.87,-18,10.38,.07,12.15,1.86)
  for(const s of sides){
    box(fog,s*6.55,7.07,-16.8,.25,1,11.2)
    box(fog,s*5.47,7.07,-22.36,2.1,1,.19)
    for(const z of [-21,-15,-11])rod(steel,[s*4.68,6.02,z],[s*6.46,6.7,z],.12)
    for(const z of [-22,-20,-18,-16,-12,-10,-8]){
      // Seat the lower lights against the sloped wall beneath the bridge.
      const pane=(h,u)=>p(s*(4.95-(h-3.48)*.31/3.16+.026),h,z+s*u)
      const a=pane(5.1,-.53),b=pane(5.76,-.53),c=pane(5.76,.53),d=pane(5.1,.53)
      gradient([a,0x39535e],[b,glass],[c,glass])
      gradient([a,0x39535e],[c,glass],[d,0x39535e])
      near(()=>box(pale,s*4.78,5.8,z,.24,.09,1.27))
    }
    for(const z of [-26,-19,-8,8]){
      box(seam,s*5.8,.28,z,.14,2.16,1.13)
      near(()=>{
        box(steel,s*5.89,.35,z,.08,2.01,.98)
        box(iron,s*5.95,1.36,z+.31,.07,.09,.3)
      })
    }
    near(()=>{
      for(const z of [-23,-21,-16,-14,-12,-5,-3,-1,2,4])
        box(iron,s*5.78,1.86,z,.11,.44,.54)
    })
    rod(steel,[s*4.7,9.9,-14],[s*5.6,15.4,-13.7],.055)
  }

  // Tapered lattice tower with two levels of signal yards and a bare flagstaff.
  const foot=[6.6,2.88,-11.6], head=[22,.68,-9.1]
  function leg([h,w,z],i){
    return [i===0||i===3?w:-w,h,z+(i<2?-w:w)]
  }
  for(let i=0;i<4;i++){
    rod(steel,leg(foot,i),leg(head,i),.23)
    let prev=foot
    for(let j=1;j<=5;j++){
      const next=foot.map((v,k)=>v+(head[k]-v)*j/5)
      const n=(i+1)%4
      rod(fog,leg(next,i),leg(next,n),.106)
      rod(steel,leg(prev,j%2?i:n),leg(next,j%2?n:i),.12)
      prev=next
    }
  }
  for(const [h,w,z] of [[16,6.9,-10.1],[22,4.1,-9.1]]){
    box(iron,0,h,z,w*2,.26,.51)
    box(fog,0,h,z,4,.42,3.3,.48)
    for(const s of sides){
      rod(steel,[s*1,h-2.6,z-.5],[s*(w-.3),h,z],.14)
      rod(iron,[s*w,h,z],[s*w,h+1.1,z],.067)
      rod(seam,[s*w,h,z],[s*6.4,7.95,-12],.032)
    }
  }
  rod(iron,[0,22,-9.1],[0,27.2,-9.1],.135)
  rod(pale,[0,26.8,-9.1],[0,27.24,-9.1],.155)

  // Raked uptake, salt-faded band and recessed twin exhausts.
  tier(steel,seam,[3.48,3.94,-4.7,6,1.6],[6,3.8,-4.4,6,1.5])
  tier(fog,steel,[6,3.42,-4,5.3,1.5],[12.7,2.8,-1.4,6.2,1.28])
  tier(faded,seam,[12.7,2.8,-1.4,6.2,1.28],[13.38,2.74,-1.14,6.3,1.25],0,false)
  tier(iron,soot,[13.38,2.74,-1.14,6.3,1.25],[15,2.62,-.5,6.54,1.23],0,false)
  for(const s of sides){
    rod(iron,[s*1.13,15,3],[s*1.13,15.43,3.1],1.06)
    rod(soot,[s*1.13,15.41,3.1],[s*1.13,15.47,3.1],.87)
    box(iron,s*3.89,3.92,.4,.18,1.78,6)
    near(()=>{
      for(let i=0;i<6;i++)box(steel,s*4,4.05+i*.29,.4,.19,.09,6.14)
    })
    for(const z of [7.6,9.35]){
      box(iron,s*4.4,3.48,z,1.95,.37,1.43)
      rod(faded,[s*3.44,4.29,z],[s*5.36,4.29,z],.56)
      rod(seam,[s*4.31,4.29,z],[s*4.49,4.29,z],.58)
    }
  }

  // Boat recess between deckhouses. The two davits cradle a clinker launch.
  box(steel,0,0,16.6,5.4,3.48,10,.7)
  box(seam,0,3.48,16.6,5.63,.15,10.4,.84)
  for(const s of sides){
    const x=s*4.77
    for(const z of [14.4,19.4]){
      rod(fog,[s*3.17,0,z],[s*3.17,4.56,z],.22)
      rod(fog,[s*3.17,4.56,z],[x,5.53,z],.19)
      rod(iron,[x,5.53,z],[x,2.43,z],.055)
      rod(steel,[s*3.17,3.31,z],[x,5.53,z],.12)
    }
    tier(iron,ember,[1.28,.57,13.8,20,.35],[2.27,1.19,12.82,20.63,1.07],x)
    box(ember,x,2.27,16.73,2.47,.26,8.03,1.12)
    box(tread,x,2.53,16.73,1.87,.09,7.33,.87)
    box(fog,x,2.62,16.4,1.72,.56,3.04,.38)
    box(glass,x,3.18,16.4,1.6,.61,2.82,.33)
    box(faded,x,3.79,16.4,1.83,.18,3.15,.4)
  }

  tier(steel,tread,[0,5.74,21,37,1.43],[5.89,5.4,22.2,37,1.16])
  box(fog,0,5.89,29.6,11.25,.27,15.65,1.25)
  box(0x805444,0,6.16,29.6,10.88,.08,15.18,1.16)
  box(iron,0,.12,37.05,8.02,5.36,.13)
  near(()=>{
    for(let j=0;j<15;j++)box(j%4===0?steel:seam,0,.25+j*.34,37.14,7.59,.29,.09)
  })
  box(fog,0,6.24,25.7,6.9,1.55,5.79,.8)
  box(seam,0,7.79,25.7,7.12,.19,6.04,.87)
  rod(steel,[0,7.98,25],[0,14.61,26.2],.24)
  rod(iron,[-3.8,12.93,25.9],[3.8,12.93,25.9],.14)
  for(const s of sides){
    rod(fog,[s*3,7.98,24],[0,13,25.9],.15)
    rod(iron,[s*3.75,13,25.9],[s*3.84,22,-9.1],.045)
    rod(iron,[s*3.75,13,25.9],[s*5,6.24,36],.045)
    box(iron,s*5.57,3,26,.25,1.82,4.37)
    near(()=>{
      for(let j=0;j<5;j++)box(fog,s*5.75,3.18+j*.36,26,.15,.12,4.5)
    })
    for(const z of [30,33]){
      box(seam,s*5.71,.08,z,.18,5.75,.22)
      near(()=>{
        box(steel,s*5.86,1,z,.29,2.45,1.86)
        box(pale,s*5.86,3.45,z,.42,.1,1.96)
      })
    }
    // Paired slashes echo the patrol fleet's painted house mark.
    for(const z of [30,31.23]){
      const panel=(h,d)=>p(s*(5.76-h*.057),h,z+d)
      const a=panel(3.8,.87),b=panel(5.46,0),c=panel(5.46,.61),d=panel(3.8,1.48)
      if(s===1)quad(chalk,a,b,c,d)
      else quad(chalk,d,c,b,a)
    }
    for(let i=0;i<=6;i++){
      const z=23+2.1*i
      rod(steel,[s*5.18,6.2,z],[s*5.18,7.2,z],.047)
    }
    for(const h of [6.72,7.2])rod(fog,[s*5.18,h,23],[s*5.18,h,35.6],.045)
  }

  // Worn service apron. Slight changes of paint and gaps in the ring survive
  // the low sun better than a continuous bright white decal.
  const aft=L*.39
  box(tread,0,0,aft,B*.59,.07,19.5,.72)
  for(const s of sides){
    box(faded,s*3.84,.07,aft,.14,.025,18.2)
    near(()=>{
      for(let i=0;i<8;i++)box(i%3?ochre:faded,s*2.92,.07,aft-8.4+i*2.4,.46,.025,.16)
    })
    box(faded,0,.07,aft+s*8.98,7.64,.026,.16)
    box(chalk,0,.07,aft+s*5.6,.2,.027,3.4)
  }
  function mark(i,r){
    const angle=i*Math.PI/18
    return p(r*Math.cos(angle),.103,aft+r*Math.sin(angle))
  }
  for(let i=0;i<36;i++){
    if(i===14||i===31)continue
    quad(i%5?chalk:faded,mark(i,3.37),mark(i,3.14),mark(i+1,3.14),mark(i+1,3.37))
  }
  box(faded,0,.07,aft,4,.029,.2)
  box(faded,0,.07,aft,.2,.032,4)
  return p(0,27.24,-9.1)
}
