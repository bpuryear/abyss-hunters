import {deckRescue} from './deck-rescue.js'
import {deckTug} from './deck-tug.js'

// P5, a fictional North Atlantic through-deck ship. Local metres, bow at -Z.
// Keep the shadow under the flight deck open between the hanging galleries.
export function flightDeck({block,quad,tri,pole,gradient,near},L,B,y){
  const steel=0x798b90,light=0xa1afb0,pale=0xb7c4bf,shade=0x53666c,deep=0x303f46
  const glass=0x1d343e,black=0x222d32,white=0xd7d4bb,gold=0xd2a453,red=0xab5035
  const d=y+4.6
  // Forward flare and curved lip. Stations are also breakpoints for the paint.
  // z, hangar half width, left edge, right edge, rise above the flat.
  const sections=[
    [-L*.5,2,-10,5,4.4],[-100,4,-11,6,3.13],[-95,5,-11.7,7,2.03],
    [-89,6.3,-12.4,8.2,1.02],[-82,7.7,-13.2,10,.3],[-75,8.8,-13.9,11.4,.04],
    [-69,9.7,-14.4,12,0],[-54,10.4,-14.5,12.5,0],[-43,10.4,-14.5,14.8,0],
    [26,10.4,-14.5,14.8,0],[36,10.4,-14.5,13,0],[69,10.4,-14.5,13,0],
    [88,9.4,-14.5,13,0],[99,7.3,-13.7,12,0],[L*.5,4.5,-10,8.5,0]
  ]
  // Roll the hangar sides outwards under the ramp. Only a narrow
  // shadow line remains below the lip when viewed from the water.
  function shoulder(z,w,edge,h){
    const flare=Math.min(.67,Math.max(0,(-z-69)/48))
    return [w+(edge-w)*flare,d-1.18+h,z]
  }
  function frame([z,w,l,r,h]){
    return [[-w,y,z],shoulder(z,-w,l,h),[l,d-.78+h,z],[l,d-.17+h,z],
      [l,d+h,z],[r,d+h,z],[r,d-.17+h,z],[r,d-.78+h,z],shoulder(z,w,r,h),[w,y,z]]
  }
  const panels=[steel,deep,steel,light,0x465156,light,steel,deep,steel]
  for(let i=1;i<sections.length;i++){
    const a=frame(sections[i-1]),b=frame(sections[i])
    panels.forEach((color,j)=>{
      if(color===deep&&b[j][2]<=-69)color=0x687a80
      quad(color,a[j],b[j],b[j+1],a[j+1])
    })
  }
  for(const end of [sections[0],sections.at(-1)]){
    const a=frame(end)
    if(end[0]>0)a.reverse()
    if(end[0]<0){
      // Continue the narrow stem up to the flare, with a bevel either side.
      const left=[-2.5,a[1][1],a[1][2]],right=[2.5,a[8][1],a[8][2]]
      tri(0x62757b,a[0],a[1],left)
      quad(shade,a[0],left,right,a[9])
      tri(0x62757b,a[9],right,a[8])
    }else quad(shade,a[0],a[1],a[8],a[9])
    quad(steel,a[1],a[2],a[7],a[8])
    quad(light,a[2],a[4],a[5],a[7])
  }
  // Deep bays, sliding shutters and the narrow open walk below the lip.
  for(const s of [-1,1]){
    const x=s*10.4
    for(let i=-3;i<=4;i++){
      const z=i*15-1,open=(i===-2||i===3)
      block(open?black:shade,x,y+.23,z,.07,2.95,open?13:10.6)
      if(open){
        for(const k of [-4,4]){
          block(steel,x+s*.25,y+.28,z+k,.5,2.81,3.6)
          near(()=>{
            for(let j=1;j<=5;j++)block(light,x+s*.53,y+.28+j*.44,z+k,.08,.07,3.6)
          })
        }
      }else{
        near(()=>{
          for(let j=0;j<5;j++)block(deep,x+s*.05,y+1.74,z-4+j*2,.08,.63,1.15)
        })
      }
      const edge=x+s*1.82
      block(shade,x+s*.91,y+.08,z,1.86,.19,14.96)
      block(light,edge,y+.1,z,.14,.26,14.96)
      for(const h of [.76,1.26])pole(light,[edge,y+h,z-7.5],[edge,y+h,z+7.5],.049)
      for(let k=-7.5;k<7.5;k+=3) pole(steel,[edge,y+.2,z+k],[edge,y+1.26,z+k],.06)
      for(const k of [-7,6.4]){
        pole(steel,[x,y+.2,z+k],[edge,y+3.68,z+k],.2)
        block(light,x+s*.14,y,z+k,.34,3.46,.36)
      }
      if(i%2===0){
        for(const k of [-4.2,.2])pole(shade,[x,y+.36,z+k],[edge,y+1.65,z+k],.14)
        block(deep,edge,y+1.52,z-2,.6,.61,5.6,.22)
        for(const k of [-3.4,-.6])block(pale,edge,y+1.67,z+k,.86,.75,2.56,.36)
      }
    }
    for(const z of [-102,-97,-92,-86,-80,-74,-68,-62,64,71,78,85,92,98]){
      const i=sections.findIndex(p=>p[0]>=z),a=sections[i-1],b=sections[i]
      const at=j=>a[j]+(b[j]-a[j])*(z-a[0])/(b[0]-a[0])
      const edge=at(s<0?2:3),w=s*at(1),h=at(4)
      const p=[w-s*.08,y+.16,z],q=[edge-s*.29,d+h-.72,z]
      const t=shoulder(z,w,edge,h)
      // A folded sheet web with the exposed edge facing outboard.
      const near=[p,t,q].map(([x,y])=>[x,y,z-s*.19])
      const far=[p,t,q].map(([x,y])=>[x,y,z+s*.19])
      tri(steel,...near)
      tri(steel,far[2],far[1],far[0])
      quad(light,near[0],near[2],far[2],far[0])
      quad(shade,near[2],near[1],far[1],far[2])
      quad(shade,near[1],near[0],far[0],far[1])
    }
  }
  // Worn nonskid panels and the faded brush edges of the deck paint.
  function stripe(color,x,w,start,end,lift=.05){
    for(let i=1;i<sections.length;i++){
      const [z,,,,h]=sections[i-1],[u,,,,k]=sections[i]
      const a=Math.max(z,start),b=Math.min(u,end)
      if(b<=a)continue
      const height=v=>d+lift+h+(k-h)*(v-z)/(u-z)
      quad(color,[x-w/2,height(a),a],[x-w/2,height(b),b],
        [x+w/2,height(b),b],[x+w/2,height(a),a])
    }
  }
  for(const [x,w] of [[-8.3,2.7],[-1.4,3.4],[3,1.2]]){
    stripe(0x404a4e,x,w,-104,103,.014)
    near(()=>{
      for(let i=0;i<21;i++){
        const z=-98+i*9.4
        stripe(i%3?0x3b4548:0x495256,x+Math.sin(i*x)*.46,.31+(i%5)*.16,z,z+3+i%6,.026)
      }
    })
  }
  for(const x of [-9.2,4.2]){
    stripe(white,x,.26,-103,102)
    near(()=>{
      for(const z of [-92,-73,-51,-20,15,48,86])stripe(0x999f92,x,.28,z,z+3.6,.067)
    })
  }
  for(let i=-10;i<=9;i++)stripe(i%3?white:0xbbbba7,-2.5,.44,i*10,i*10+5.5)
  for(const z of [-49,42,78]){
    const point=(i,r)=>[-2.5+r*Math.cos(i*Math.PI/20),d+.087,z+r*Math.sin(i*Math.PI/20)]
    for(let i=0;i<40;i++){
      quad(i%7?gold:0xc39952,point(i,5.72),point(i+1,5.72),point(i+1,6.45),point(i,6.45))
    }
    for(const x of [-5.3,.3])stripe(white,x,.51,z-2.5,z+2.5)
    stripe(white,-2.5,5.6,z-.25,z+.25,.079)
  }
  for(const z of [-63,61]){
    stripe(deep,9,7.2,z-7,z+7)
    stripe(0x556065,9,6.88,z-6.85,z+6.85,.079)
    near(()=>{
      for(let i=-6;i<=6;i++)stripe(i%2?gold:white,5.98,.46,z+i,z+i+.65,.104)
    })
  }
  // Parked, folded rescue aircraft and service equipment. Keep the
  // aircraft behind the island and outboard of the painted centre strip.
  // Inset the tyre and chock contact patch into the existing gradient.
  // Sharing its four outer vertices keeps the shading continuous at deck level.
  function chockWheel(edge,x,z,r){
    const point=(u,h,v)=>[x+u*r,d+h,z+v*r]
    const patch=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([u,v])=>
      [point(u*.52,.024,v*1.26),0x111b21])
    for(let i=0;i<4;i++){
      const j=(i+1)%4
      gradient(edge[i],edge[j],patch[j])
      gradient(edge[i],patch[j],patch[i])
    }
    gradient(patch[0],patch[1],patch[2])
    gradient(patch[0],patch[2],patch[3])
    near(()=>{
      for(const s of [-1,1]){
        // Rise alongside the tyre's lower facet, clear of its first corner.
        const end=u=>[point(u,.024,s*.48),point(u,.47*r,s*.9),point(u,.024,s*1.24)]
        const a=end(s*.57),b=end(-s*.57)
        tri(0xbf8233,...a)
        tri(0xbf8233,b[2],b[1],b[0])
        quad(0xd89f3e,a[0],b[0],b[1],a[1])
        quad(0xe8b754,a[1],b[1],b[2],a[2])
      }
    })
  }
  function shadeDeck(rows){
    let previous
    for(const [z,width,core,wheels] of rows){
      const row=[-1,-.42,.42,1].map(t=>[[8.7+t*width,d+.024,z],Math.abs(t)===1?0x465156:core])
      if(previous)for(let i=0;i<3;i++){
        const edge=[previous[i],row[i],row[i+1],previous[i+1]]
        if(wheels?.[i])chockWheel(edge,...wheels[i])
        else{
          gradient(edge[0],edge[1],edge[2])
          gradient(edge[0],edge[2],edge[3])
        }
      }
      previous=row
    }
  }
  const nose=[8.7,39.65,.28],port=[8.7-1.78,44.4,.36],starboard=[8.7+1.78,44.4,.36]
  shadeDeck([[37.4,1.3,0x465156],[39,1.99,0x384247],[40.3,2.56,0x2b3539,[null,nose]],
    [41,2.88,0x222c30],[43.6,3.14,0x212c32],[45.2,2.97,0x263237,[port,null,starboard]],
    [46.7,2.41,0x313c40],[48.4,1.68,0x384247],[51.2,1.36,0x40494f],[53.5,.64,0x465156]])
  shadeDeck([[29.92,1,0x465156],[30.94,1.54,0x222a30],[32.9,1.62,0x20292f],
    [33.87,1,0x3e484c],[34.35,.93,0x2f383c],[35.32,.92,0x303a3f],[35.95,.73,0x465156]])
  deckRescue({block,pole,tri,quad,near},8.7,d,43)
  deckTug({block,pole,tri,quad,near},8.7,d,31.9)

  // Long island with a forward glazed overhang and lower aft gallery.
  const x=B*.35
  function house(color,h,z,w,t,l,cut=.6,rake=0){
    block(color,x,d+h,z,w,t,l,cut,rake)
  }
  house(shade,0,-4,7.7,.47,52,1.7)
  house(steel,.46,-4,7.25,4.8,51,1.55)
  house(light,5.2,-5,7.95,.43,49,1.28)
  house(steel,5.62,-6,6.43,3,45,.93)
  for(const s of [-1,1]){
    for(let i=0;i<13;i++){
      const z=-25.7+i*3.34
      block(glass,x+s*3.23,d+6.8,z,.09,.86,1.76)
      if(i%4===1){
        block(deep,x+s*3.64,d+1.7,z,.11,2.43,3.91)
        near(()=>{
          for(let k=0;k<5;k++)block(steel,x+s*3.72,d+1.97+.44*k,z,.13,.13,3.94)
        })
      }else if(i%4===3){
        block(light,x+s*3.67,d+.65,z,.11,2.23,1.16)
        near(()=>block(glass,x+s*3.75,d+2.12,z,.08,.46,.46))
      }
    }
  }
  function wing(h,z,w,l,dir){
    house(shade,h,z,w-.95,.72,l-.8,1.1)
    house(pale,h+.7,z,w,.42,l,1.3)
    house(light,h+1.11,z,w-1.11,1.03,l-.84,1)
    house(glass,h+2.13,z,w-.84,1.57,l-.66,1,dir*.45)
    house(pale,h+3.69,z+dir*.43,w,.38,l,1.12)
    house(shade,h+4.06,z+dir*.43,w-.38,.16,l-.4,1)
    for(const s of [-1,1]){
      const post=(u,v)=>pole(light,[x+u,d+h+2.09,z+v],[x+u,d+h+3.73,z+v+dir*.45],.079)
      for(let i=-2;i<=2;i++)post(i*(w-3)/4,s*(l/2-.32))
      for(let i=-3;i<=3;i++)post(s*(w/2-.4),i*(l-2.75)/6)
      pole(steel,[x+3*s,d+h-2,z+dir*2],[x+s*(w/2-.45),d+h+.79,z+dir*2],.22)
    }
  }
  wing(8.54,-23,11.4,14.4,-1)
  wing(8.54,12,9.3,9.8,1)
  house(steel,8.59,-7,5.65,2.6,20)
  house(light,11.18,-7,6.16,.36,20)
  house(steel,12.75,-22,6.4,1.3,6)
  house(pale,14.03,-22,6.95,.25,6.6)
  // Raked split casings with a recessed soot lip and faded oxide bands.
  for(const [u,z,h,w,l] of [[x+1,-6,8.6,5.24,8],[x-.45,3,6.37,4.42,6]]){
    const casing=(col,a,b,pad=0)=>block(col,u,d+11.51+h*a,z+a*2.25,
      w+pad,h*(b-a),l+pad,1.15,2.25*(b-a))
    casing(steel,0,.61)
    casing(red,.61,.72)
    casing(deep,.72,.94)
    casing(black,.94,1,.38)
    block(0x111b20,u,d+11.51+h,z+2.25,w-.48,.08,l-.46,1.1)
    for(const s of [-1,1])pole(shade,[u+s*w*.5,d+11.55,z-1],[u+s*w*.5,d+11.51+.93*h,z+1.09],.15)
  }
  // Tripod and flagstaff. Clear the sternward sweep of the wind cloth.
  const crown=[x,d+24.3,-14.6]
  pole(steel,[x,d+11.45,-17.5],crown,.46)
  for(const s of [-1,1]){
    pole(light,[x+s*2.43,d+11.45,-12],crown,.29)
    pole(shade,[x,d+22,-15.1],[x+s*4,d+20,-15.55],.078)
  }
  house(light,19.8,-15.55,9.6,.34,1.14,.25)
  house(shade,23.92,-14.6,3.4,.53,2.7,.54)
  const staff=[x,d+28,-14.6]
  pole(pale,crown,staff,.12)
  return staff
}
