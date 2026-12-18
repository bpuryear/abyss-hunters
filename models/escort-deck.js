import {tubeBanks} from './krivak-banks.js'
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
        if(top!==null)tri(top,t[0],t[j],t[i])
        if(closeBase)tri(seam,b[0],b[i],b[j])
      }
    }
  }

  // Circular coaming of the closed after launcher.
  function lid(x,h,z,r){
    const ring=(height,k)=>Array.from({length:16},(_,i)=>{
      const a=i*Math.PI/8
      return p(x+k*r*Math.cos(a),height,z+k*r*Math.sin(a))
    })
    const base=ring(h,1),edge=ring(h+.29,1),face=ring(h+.45,.84)
    for(let i=0;i<16;i++){
      const j=(i+1)%16
      quad(seam,base[i],edge[i],edge[j],base[j])
      quad(fog,edge[i],face[i],face[j],edge[j])
      if(i>0&&i<15)tri(pale,face[0],face[j],face[i])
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

  // Deyatelnyy, 1982 and 1985. The high sides continue abaft the
  // uptake before stepping down to the after working deck.
  tier(steel,tread,[0,7,-32,27,2.2],[3.3,6.92,-30.3,25.2,1.8])
  box(0x795342,0,3.3,-2.58,13.85,.18,55.7,1.93)
  tubeBanks({box,near,quad,tri,y})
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
    // The liferafts sit under the bridge wings, ahead of the tube bank.
    for(const z of [-13.6,-10.8]){
      rod(faded,[s*5.7,4.31,z-1.29],[s*5.7,4.31,z+1.29],.55)
      near(()=>box(seam,s*5.7,3.48,z,.89,.45,2.37))
    }
    near(()=>{
      for(const z of [-23,-21,-16,-14,-12,-5,-3,-1,2,4]){
        const point=(h,t)=>p(s*(7-h*.08/3.3+.017),h,z+s*t)
        quad(iron,point(1.64,-.27),point(2.08,-.27),point(2.08,.27),point(1.64,.27))
      }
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
  instruments({box,rod,near,quad,tri,y})

  // Tapered centreline enclosure between the two visible tube banks.
  tier(steel,iron,[3.48,2.12,-5.2,3.9,.56],[6.86,1.91,-4.8,3.77,.55])
  box(seam,0,6.86,-.43,4.12,.18,8.69,.62)
  for(const s of sides){
    for(const z of [-3.14,1.87]){
      const point=(h,d,offset=0)=>p(s*(2.14+offset-.21*(h-3.48)/3.38),h,z+s*d)
      quad(iron,point(5.41,-.81),point(6.52,-.81),point(6.52,.81),point(5.41,.81))
      near(()=>{
        for(const h of [5.55,5.78,6.01,6.24])
          quad(fog,point(h,-.81,.03),point(h+.078,-.81,.03),point(h+.078,.81,.03),point(h,.81,.03))
      })
    }
    rod(fog,[s*1.79,7.04,-2.9],[s*1.79,7.95,-2.9],.052)
    rod(fog,[s*1.79,7.04,2.77],[s*1.79,7.95,2.77],.052)
    rod(steel,[s*1.79,7.95,-2.9],[s*1.79,7.95,2.77],.055)
  }
  // The raked pole separates the lattice tower from the after director.
  rod(steel,[0,3.48,0],[0,17.1,1.9],.172)
  rod(iron,[0,17.1,1.9],[0,21.7,2.53],.105)
  rod(steel,[-3.64,14,1.47],[3.64,14,1.47],.126)
  for(const s of sides){
    rod(steel,[s*2.35,3.48,.98],[0,14,1.47],.119)
    rod(iron,[s*3.54,14,1.47],[0,11.72,1.15],.073)
    rod(iron,[s*3.54,14,1.47],[s*2.12,3.48,3.8],.041)
  }

  // Narrow launch cradles flank the director house ahead of the funnel.
  tier(fog,iron,[3.48,2.73,5.8,14.8,.7],[8.41,2.49,6.5,14.5,.6])
  for(const s of sides){
    const x=s*4.79
    for(const z of [7.64,12.87]){
      rod(fog,[s*3.17,3.48,z],[s*3.17,6.43,z],.17)
      rod(fog,[s*3.17,6.43,z],[x,7.36,z],.15)
      rod(iron,[x,7.36,z],[x,4.99,z],.055)
      rod(steel,[s*3.17,5.16,z],[x,7.36,z],.12)
    }
    tier(iron,ember,[3.48,.57,7.28,13.48,.35],[4.47,1.19,6.3,14.11,1.07],x)
    box(ember,x,4.47,10.21,2.47,.26,8.03,1.12)
    box(tread,x,4.73,10.21,1.87,.09,7.33,.87)
    box(fog,x,4.82,9.88,1.72,.56,3.04,.38)
    box(glass,x,5.38,9.88,1.6,.61,2.82,.33)
    box(faded,x,5.99,9.88,1.83,.18,3.15,.4)
  }

  // Broad black uptake aft of both boats. External pipes follow the rake.
  tier(steel,seam,[3.48,3.94,14.42,24.1,1.6],[6,3.8,14.75,24.1,1.5])
  tier(fog,steel,[6,3.55,14.89,24.05,1.5],[9.68,3.26,15.9,24.35,1.28])
  tier(faded,seam,[9.68,3.26,15.9,24.35,1.28],[10.03,3.23,15.98,24.4,1.25],0,false)
  // Open dark throat inside a raised, bevelled cap as on Deyatelnyy.
  const lip=[11.25,3.15,16.3,24.64,1.23]
  tier(iron,null,[10.03,3.23,15.98,24.4,1.25],lip,0,false)
  const inside=[11.25,2.83,16.62,24.32,1.04]
  tier(soot,null,lip,inside,0,false)
  tier(0x172126,0x091318,inside,[10.12,2.78,16.67,24.27,1.04],0,false)
  for(const s of sides){
    box(iron,s*3.89,3.92,18.95,.18,1.78,6)
    rod(seam,[s*3.61,6,21.52],[s*3.34,9.68,21.81],.116)
    near(()=>{
      for(let i=0;i<6;i++){
        const h=4.05+i*.29
        quad(steel,p(s*4,h,19-s*3),p(s*4,h+.1,19-s*3),p(s*4,h+.1,19+s*3),p(s*4,h,19+s*3))
      }
      for(const z of [18.52,19.13])rod(iron,[s*3.66,6,z],[s*3.34,10.03,z+.76],.055)
      for(let i=0;i<=10;i++){
        const x=s*(3.66-.32*i/10),h=6.04+.39*i,z=18.52+.76*i/10
        rod(steel,[x,h,z],[x,h,z+.61],.045)
      }
    })
  }

  // One continuous roof carries the upper mount and the ensign staff.
  tier(fog,tread,[0,5.74,21,37,1.43],[3.22,5.4,21.7,37,1.16])
  box(steel,0,3.22,31.15,11.2,.16,12.1,.84)
  box(0x785344,0,3.38,31.17,10.92,.1,11.88,.8)
  // The closed aft launcher is visible between the uptake and the twin.
  lid(0,3.48,28,1.76)
  near(()=>{
    for(const s of sides){
      box(steel,s*1.12,3.93,28,.13,.07,.57)
      // Deep vertical louvers on the director house behind the davits.
      for(const z of [7.9,8.61,9.32,10.03,10.74,11.45]){
        const slot=(v,u)=>p(s*(2.74-.24*(v-3.48)/4.93),v,z+s*u)
        quad(seam,slot(6.74,-.18),slot(8,-.18),slot(8,.18),slot(6.74,.18))
      }
    }
  })
  rod(steel,[0,8.41,7.5],[0,17.6,8.55],.24)
  rod(iron,[-3.8,15.93,8.35],[3.8,15.93,8.35],.14)
  for(const s of sides){
    rod(fog,[s*2.15,8.41,7],[0,15.93,8.35],.15)
    rod(iron,[s*3.75,15.93,8.35],[s*3.84,22,-9.1],.045)
    box(iron,s*5.57,1,29,.32,1.82,4.37)
    near(()=>{
      for(let j=0;j<5;j++)box(fog,s*5.75,1.18+j*.36,29,.15,.12,4.5)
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
  return p(0,17.6,8.55)
}

// Forward face of Bezzavetnyy, February 1988. Visible daylight between
// the platforms, the dish rims and the central truss matters in profile.
function instruments({box,rod,near,quad,tri,y}){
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
  // Bridge rooftop guard and covered optics. The lamps have separate pivots.
  for(const s of [-1,1]){
    for(const z of [-21.8,-19,-16,-14.1])rod(fog,[s*5.03,9.94,z],[s*5.03,10.93,z],.042)
    for(const h of [10.45,10.93]){
      rod(fog,[s*5.03,h,-14.1],[s*5.03,h,-21.8],.04)
      rod(fog,[s*5.03,h,-21.8],[s*3.17,h,-23.75],.04)
      rod(fog,[s*3.17,h,-23.75],[0,h,-23.75],.04)
    }
    for(const u of [1,3.17])rod(fog,[s*u,9.94,-23.75],[s*u,10.93,-23.75],.043)
    box(fog,s*1.14,9.94,-22.42,1.99,1.38,1.55,.28,-.24)
    rod(steel,[s*1.14,11.32,-22.61],[s*1.14,11.72,-22.61],.23)
  }
  // Elevated after director looks over the uptake. Unequal paired faces
  // are visible above the bridge and abaft the narrow signal mast.
  rod(iron,[0,8.41,11.35],[0,11.12,11.35],.92)
  box(steel,0,11.12,11.35,2.44,1.72,2.24,.34)
  dish(12.8,12.87,1.27,1)
  for(const [h,z,s] of [[11.48,-20.1,-1],[13.95,10.45,1]]){
    rod(steel,[0,h-1.55,z],[0,h,z],.32)
    rod(iron,[-.85,h,z],[.85,h,z],.22)
    for(const side of [-1,1]){
      const x=.72*side,r=side===s?.49:.73
      const ring=(d,k)=>Array.from({length:14},(_,i)=>{
        const a=i*Math.PI/7
        return p(x+s*k*r*Math.cos(a),h+k*r*Math.sin(a),z+s*d)
      })
      const rear=ring(-.44,.68),rim=ring(.32,1),face=ring(.41,.92)
      for(let i=0;i<14;i++){
        const j=(i+1)%14
        quad(steel,rear[i],rear[j],rim[j],rim[i])
        quad(fog,rim[i],rim[j],face[j],face[i])
        if(i>0&&i<13){
          tri(iron,rear[0],rear[j],rear[i])
          tri(pale,face[0],face[i],face[j])
        }
      }
    }
  }
}
