import {quarterdeck} from './krivak-quarter.js'
import {foredeck} from './krivak-bow.js'
import {escortGlass,bridgeTrim} from './escort-glass.js'

// C06. Heights above the weather deck, bow at -Z.
export function escortDeck({block,quad,tri,pole,near,gradient},L,B,y){
  const pale=0xbcc6c1, fog=0x9aaeb1, steel=0x788e98, seam=0x536870
  const tread=0x465b60, iron=0x35484f, soot=0x212d32, glass=0x1d3946
  const faded=0x9baba4, ember=0xbb542e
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
    // Raised hawse lip and inset throat where the chain leaves the deck.
    rod(steel,[s*.9,0,-54],[s*.9,.21,-54],.5)
    rod(soot,[s*.9,.21,-54],[s*.9,.23,-54],.365)
    rod(iron,[s*.9,.22,-54],[s*1.65,.12,-47],.16)
    box(steel,s*1.65,0,-46.8,1.58,.5,1.9,.26)
    rod(iron,[s*1.65,.5,-46.8],[s*1.65,1.12,-46.8],.53)
    rod(fog,[s*1.65,1.12,-46.8],[s*1.65,1.26,-46.8],.64)
    for(const h of [0,.96])rod(h?fog:steel,[0,h+.13,-43],[s*4.8,h+.13,-40.7],.12)
    const a=p(0,0,-43),b=p(0,1,-43),d=p(s*4.8,1,-40.7),e=p(s*4.8,0,-40.7)
    quad(steel,a,b,d,e)
    quad(seam,e,d,b,a)
    for(let i=1;i<=4;i++)rod(fog,[s*i,.96,-43+i*.48],[s*i,.09,-42+i*.48],.07)
  }
  foredeck({box,rod,near,quad,tri,y})
  rod(fog,[0,0,-56],[0,3,-56],.105)

  tier(fog,tread,[0,5.85,-32,12,2.2],[3.3,5.65,-30,12,2])
  box(0x795342,0,3.3,-9,11.75,.18,42.5,2.1)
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

  // Tapered lattice tower with two levels of signal yards.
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
      if(h===16){
        for(let i=2;i<=6;i++){
          rod(iron,[s*i,h,z],[s*i,h-.48,z],.061)
          rod(iron,[s*i,h-.48,z],[s*(i+.85),h,z],.042)
        }
        rod(seam,[s*2,h-.48,z],[s*6,h-.48,z],.065)
        for(const x of [4.24,5.74])rod(iron,[s*x,h,z],[s*(x+.21),h-3.42,z-.1],.043)
      }
      rod(iron,[s*w,h,z],[s*w,h+1.1,z],.067)
      rod(seam,[s*w,h,z],[s*6.4,7.95,-12],.032)
    }
  }
  instruments({box,rod,near,quad,y})

  // Raked uptake, salt-faded band and recessed twin exhausts.
  tier(steel,seam,[3.48,3.94,-4.7,6,1.6],[6,3.8,-4.4,6,1.5])
  tier(fog,steel,[6,3.55,-4.31,5.95,1.5],[9.68,3.26,-3.3,6.25,1.28])
  tier(faded,seam,[9.68,3.26,-3.3,6.25,1.28],[10.03,3.23,-3.22,6.3,1.25],0,false)
  tier(iron,soot,[10.03,3.23,-3.22,6.3,1.25],[11.25,3.15,-2.9,6.54,1.23],0,false)
  for(const s of sides){
    rod(iron,[s*1.26,11.25,2.1],[s*1.26,11.58,2.18],1.06)
    rod(soot,[s*1.26,11.57,2.18],[s*1.26,11.61,2.18],.87)
    box(iron,s*3.89,3.92,.4,.18,1.78,6)
    near(()=>{
      for(let i=0;i<6;i++)box(steel,s*4,4.05+i*.29,.4,.19,.09,6.14)
    })
    // External casing pipes and narrow access ladder follow the rake.
    rod(seam,[s*3.61,6,3.42],[s*3.34,9.68,3.71],.116)
    near(()=>{
      for(const z of [.42,1.03])rod(iron,[s*3.66,6,z],[s*3.34,10.03,z+.76],.055)
      for(let i=0;i<=10;i++){
        const x=s*(3.66-.32*i/10),h=6.04+.39*i,z=.42+.76*i/10
        rod(steel,[x,h,z],[x,h,z+.61],.045)
      }
    })
    for(const z of [7.6,9.35]){
      box(iron,s*4.4,3.48,z,1.95,.37,1.43)
      rod(faded,[s*3.44,4.29,z],[s*5.36,4.29,z],.56)
      rod(seam,[s*4.31,4.29,z],[s*4.49,4.29,z],.58)
    }
  }

  // Raked pole and short yard abaft the main array, as seen on Retivyy.
  rod(steel,[0,3.48,7.5],[0,17.1,9.4],.172)
  rod(iron,[0,17.1,9.4],[0,21.7,10.03],.105)
  rod(steel,[-3.64,14,8.97],[3.64,14,8.97],.126)
  for(const s of sides){
    rod(steel,[s*2.51,3.48,8.48],[0,14,8.97],.119)
    rod(iron,[s*3.54,14,8.97],[0,11.72,8.65],.073)
    rod(iron,[s*3.54,14,8.97],[s*3.05,3.48,11.3],.041)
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

  // One continuous roof carries the upper mount and the ensign staff.
  tier(fog,tread,[0,5.74,21,37,1.43],[3.22,5.4,21.7,37,1.16])
  box(steel,0,3.22,29.4,11.2,.16,15.6,.84)
  box(0x785344,0,3.38,29.4,10.92,.1,15.42,.8)
  box(fog,0,3.48,24.6,6.9,2.18,5.4,.8)
  box(seam,0,5.66,24.6,7.12,.19,5.64,.87)
  rod(steel,[0,5.85,24],[0,12.4,25.2],.24)
  rod(iron,[-3.8,10.93,24.9],[3.8,10.93,24.9],.14)
  for(const s of sides){
    rod(fog,[s*3,5.85,23],[0,11,24.9],.15)
    rod(iron,[s*3.75,11,24.9],[s*3.84,22,-9.1],.045)
    box(iron,s*5.57,1,26,.32,1.82,4.37)
    near(()=>{
      for(let j=0;j<5;j++)box(fog,s*5.75,1.18+j*.36,26,.15,.12,4.5)
      box(steel,s*5.61,.14,32,.34,2.45,1.86)
      box(pale,s*5.61,2.59,32,.42,.1,1.96)
    })
    for(let i=0;i<=4;i++){
      const z=23+3*i
      rod(steel,[s*5.18,3.48,z],[s*5.18,4.48,z],.047)
    }
    for(const h of [4,4.48])rod(fog,[s*5.18,h,23],[s*5.18,h,35],.045)
  }

  quarterdeck({box,rod,near,quad,tri,y})
  return p(0,12.4,25.2)
}

// Forward face of Bezzavetnyy, February 1988. Visible daylight between
// the platforms, the dish rims and the central truss matters in profile.
function instruments({box,rod,near,quad,y}){
  const pale=0xbac2bc,fog=0x97a8a7,steel=0x758990,iron=0x41535b,dark=0x273338
  const p=(x,h,z)=>[x,y+h,z]
  function dish(h,z,r,side){
    function ring(t,d){
      return Array.from({length:16},(_,i)=>{
        const a=i*Math.PI/8,v=r*t*Math.sin(a)
        return p(-side*r*t*Math.cos(a),h+v,z+side*(d*r-v*.23))
      })
    }
    const inner=ring(.31,0),outer=ring(1,.36),rim=ring(.96,.42),back=ring(.26,-.15)
    for(let i=0;i<16;i++){
      const j=(i+1)%16
      quad(pale,inner[i],inner[j],rim[j],rim[i])
      quad(fog,rim[i],rim[j],outer[j],outer[i])
      quad(i%2?iron:steel,outer[i],outer[j],back[j],back[i])
    }
    rod(steel,[0,h,z-side*.64],[0,h,z+side*.04],r*.36)
    rod(dark,[0,h,z],[0,h+.16,z+side*.74],.11)
    for(const s of [-1,1])rod(iron,[s*r*.83,h,z+side*.28],[0,h+.16,z+side*.74],.037)
  }
  box(steel,0,9.94,-16,4.35,1.76,6,.65)
  box(iron,0,11.7,-16,4.6,.16,6.22,.7)
  for(const [h,z] of [[11.86,-16.85],[16.26,-14.44]]){
    for(const s of [-1,1]){
      rod(steel,[s*1.4,h,z+.22],[s*.43,h+2.68,z-.26],.134)
      rod(steel,[s*.43,h+2.68,z-.26],[s*1.26,h,z+2.58],.121)
      rod(iron,[s*1.42,h,z+.22],[-s*1.22,h+.95,z+.08],.063)
      for(const dz of [.28,1.6,2.87])rod(steel,[s*1.51,h,z+dz],[s*1.51,h+.92,z+dz],.04)
      rod(fog,[s*1.51,h+.92,z+.28],[s*1.51,h+.92,z+2.87],.048)
    }
    if(h>12){
      box(iron,0,h-.27,z+1.4,3.42,.27,4.26,.43)
      for(const s of [-1,1])rod(steel,[s*1.18,h-.27,z-.2],[s*1.65,h-2.38,z+2.36],.15)
    }
    box(iron,0,h+2.5,z-.17,1.55,.28,1.12)
    rod(steel,[0,h+2.74,z-.24],[0,h+3.54,z-.24],.39)
    dish(h+3.55,z-.73,1.06,-1)
  }
  // Bridge rooftop guard, covered optics, shuttered signalling lamps.
  for(const s of [-1,1]){
    const x=s*3.73
    for(const z of [-21.8,-19,-16,-14.1])rod(fog,[s*5.03,9.94,z],[s*5.03,10.93,z],.042)
    for(const h of [10.45,10.93]){
      rod(fog,[s*5.03,h,-14.1],[s*5.03,h,-21.8],.04)
      rod(fog,[s*5.03,h,-21.8],[s*3.17,h,-23.75],.04)
      rod(fog,[s*3.17,h,-23.75],[0,h,-23.75],.04)
    }
    for(const u of [1,3.17])rod(fog,[s*u,9.94,-23.75],[s*u,10.93,-23.75],.043)
    rod(iron,[x,9.94,-21],[x,11.46,-21],.16)
    rod(steel,[x,11.52,-20.65],[x,11.52,-21.42],.47)
    near(()=>{
      rod(pale,[x,11.52,-21.39],[x,11.52,-21.49],.49)
      rod(dark,[x,11.52,-21.49],[x,11.52,-21.53],.392)
      for(let j=-2;j<=2;j++)box(steel,x,11.5+.112*j,-21.535,.54,.038,.04)
    })
    box(fog,s*1.14,9.94,-22.42,1.99,1.38,1.55,.28,-.24)
    rod(steel,[s*1.14,11.32,-22.61],[s*1.14,11.72,-22.61],.23)
  }
  // Low after director just forward of the stepped gun platforms.
  rod(iron,[0,5.85,26.21],[0,7.35,26.21],.86)
  box(steel,0,7.35,26.21,2.38,1.53,2.24,.34)
  dish(8.31,27.67,1.27,1)
  for(const s of [-1,1]){
    rod(steel,[s*.76,8.48,26.4],[s*1.76,8.65,26.8],.19)
    rod(iron,[s*1.62,8.66,26.56],[s*1.62,8.66,27.34],.46)
    rod(fog,[s*1.62,8.66,27.34],[s*1.62,8.66,27.45],.45)
  }
}
