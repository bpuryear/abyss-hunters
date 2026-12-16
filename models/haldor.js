import {berth,eyes,kestrel} from './kestrel.js'

// Haldor, North Atlantic repair tender. Metres above the main deck, bow at -Z.
export function haldor(tools,L,B,y){
  const {block,pole,quad,hanging}=tools
  const cream=0xdadac9, grey=0x99aba9, shadow=0x475d61, black=0x212d32
  const teal=0x226368, glass=0x173540, red=0xca5032, amber=0xe4a139
  const ochre=0xaa6127, timber=0x846c54, white=0xf1ead7, sides=[-1,1]
  const box=(c,x,h,z,w,d,l,k=0,r=0)=>block(c,x,y+h,z,w,d,l,k,r)
  const p=(x,h,z)=>[x,y+h,z]
  const bar=(c,x,h,z,X,H,Z,r)=>pole(c,p(x,h,z),p(X,H,Z),r)
  function side(c,x,h,z,l,d){
    const a=Math.sign(x)*l/2
    quad(c,p(x,h,z-a),p(x,h+d,z-a),p(x,h+d,z+a),p(x,h,z+a))
  }
  function end(c,x,h,z,w,d){
    const a=Math.sign(z)*w/2
    quad(c,p(x-a,h,z),p(x+a,h,z),p(x+a,h+d,z),p(x-a,h+d,z))
  }
  function paint(c,x,h,z,w,l){
    const a=x-w/2,b=x+w/2,f=z-l/2,t=z+l/2
    quad(c,p(a,h,f),p(a,h,t),p(b,h,t),p(b,h,f))
  }

  // Raised forecastle and stepped accommodation. The boat deck continues aft.
  box(teal,0,0,-34,18.6,3.36,27,1.5)
  box(grey,0,3.36,-34,19,.32,27.5,1.7)
  for(let i=0;i<3;i++){
    const h=3.68+3*i,w=15-i,z=-33-i,l=23-3*i
    box(cream,0,h,z,w,2.74,l,.85)
    box(teal,0,h+2.74,z,w+1.2,.26,l+1,1)
    for(const s of sides){
      for(let j=0;j<9-i;j++){
        const t=z-l/2+2.15+j*(l-4)/(8-i)
        side(glass,s*(w/2+.04),h+1.1,t,1.13,.91)
      }
      box(grey,s*(w/2+.09),h+.77,z,.24,.17,l-2)
      side(black,s*9.36,1.36,-34+i*3,1,.62)
    }
    for(let j=-3;j<=3;j++)end(glass,j*1.67,h+1.18,z-l/2-.04,1.1,.89)
  }
  box(grey,0,12.68,-39,20.6,.58,10.2,1.8)
  box(cream,0,13.26,-39,18.9,1.14,8.8,1.43)
  box(glass,0,14.4,-39,18.9,1.55,8.8,1.43,-.48)
  box(teal,0,15.95,-39.48,20.2,.31,10,1.8)
  box(cream,0,16.26,-39.48,20,.26,9.8,1.7)
  for(let i=-5;i<=5;i++)box(cream,i*1.55,14.4,-43.41,.15,1.55,.18,0,-.48)
  for(const s of sides){
    for(let i=0;i<4;i++)box(cream,9.45*s,14.4,-41.8+i*1.85,.18,1.55,.15,0,-.48)
    bar(grey,6.5*s,9.44,-39,9.93*s,12.73,-39,.23)
    box(s>0?teal:red,9.85*s,13.26,-41,.74,.57,1.45)
    bar(cream,6*s,16.52,-38.3,6*s,20.6,-38.3,.067)
    // Windlass drums on the foredeck.
    box(shadow,3*s,.22,-55,3.3,1.03,4,.4)
    bar(black,1.55*s,1.65,-55,4.45*s,1.65,-55,.75)
    for(const x of [2,4])bar(grey,x*s,1.65,-55,(x+.18)*s,1.65,-55,1.03)
    bar(black,3*s,1.17,-56,2.35*s,1,-62,.15)
  }
  bar(cream,0,1,-64,0,7,-64,.13)
  // Tripod and swept exhaust casing.
  bar(cream,0,16.52,-40,0,28,-37,.34)
  for(const s of sides)bar(grey,s*3.9,16.52,-35.9,0,24,-38,.21)
  box(teal,0,21.3,-38.75,10.6,.35,1.7)
  box(cream,0,24.4,-38,5.8,.25,1.27)
  box(black,0,27.8,-37,3.6,.42,.62)
  bar(black,0,28,-37,0,31,-37,.11)
  box(teal,0,9.52,-22.7,7.6,8,7.2,1.4,1.75)
  box(cream,0,17.52,-20.95,7.6,.56,7.2,1.4,.12)
  box(red,0,18.08,-20.83,7.6,1.7,7.2,1.4,.37)
  box(black,0,19.78,-20.46,7.6,1.58,7.2,1.4,.35)
  for(const s of sides){
    bar(black,s*1.6,21.36,-20,s*1.6,22.45,-19.65,1.2)
    for(let i=0;i<6;i++)side(black,3.84*s,13+i*.59,-21.9+i*.13,3.9,.3)
  }
  // Fabrication hall. Repeated roof monitors and tall mullioned lights.
  box(grey,0,0,-3,17.6,8.1,34,.51)
  box(teal,0,8.1,-3,18.5,.63,34.9,.78)
  for(let i=0;i<6;i++){
    const z=-16.75+5.5*i
    box(shadow,0,8.73,z,10.2,1.16,3,.21)
    box(i%3?0x849797:0x526869,0,9.89,z,10.6,.24,3.33,.26)
    if(i%3===0)for(let j=-2;j<=2;j++)paint(black,0,10.16,z+j*.49,9,.22)
    for(const s of sides){
      const x=8.85*s
      side(shadow,x,7.46,z,5.5,.62)
      if(i===0||i===4){
        side(black,x,.12,z,1.67,2.66)
        side(cream,8.89*s,.22,z,1.42,2.43)
        side(glass,8.94*s,1.46,z,.81,.8)
        box(teal,9.23*s,2.87,z,1.02,.22,2.3)
        side(red,8.93*s,1.3,z+1.52,.57,.8)
      }else{
        side(shadow,x,1.08,z,4.65,4.24)
        side(teal,8.89*s,1.31,z,4.25,3.76)
        if(i===2||i===5)for(let j=0;j<6;j++)side(black,8.93*s,1.62+j*.51,z,3.84,.24)
      }
      for(let j=-1;j<=1;j++)side(glass,8.9*s,6.01,z+j*1.54,1.31,1.36)
      box(cream,8.93*s,0,z+2.63,.34,8.1,.32)
      side(glass,s*5.15,9,z,2.36,.61)
    }
  }
  end(black,0,.1,14.04,11,7.54)
  end(shadow,0,.18,14.08,10.39,7.15)
  for(let i=0;i<12;i++)end(grey,0,.53+i*.58,14.12,10.36,.12)
  for(const s of sides){
    box(amber,s*5.55,.08,14.23,.52,7.55,.53)
    for(let i=0;i<6;i++)end(black,s*5.55,.43+i*1.16,14.53,.53,.47)
    end(teal,s*7.2,.12,14.05,1.42,2.57)
    end(glass,s*7.2,1.52,14.1,.8,.78)
  }
  // Port-side utility launch suspended outboard of the workshop gallery.
  for(const [station,h] of eyes){
    const z=berth.z+station
    box(teal,-9.44,0,z,.61,10.9,.72)
    bar(cream,-9.44,10.7,z,berth.x,11.8,z,.24)
    // Two fine falls and a sheave. Keep the attachment visible even after
    // the general rigging fades by using narrow solid sections here.
    const bottom=berth.y+h+.32
    bar(black,berth.x-.14,11.48,z,berth.x+.14,11.48,z,.23)
    for(const s of sides){
      const x=berth.x+s*.15
      box(ochre,x,11.27,z,.065,.56,.39)
      bar(cream,x,11.48,z,x+s*.071,11.48,z,.11)
      box(black,berth.x,bottom+.1,z+s*.1,.046,11.44-bottom-.1,.046)
    }
    box(ochre,berth.x,bottom,z,.14,.23,.32,.05)
  }
  kestrel(tools,berth.x,y+berth.y,berth.z)
  box(cream,0,6.4,-23.5,9.2,3.12,7.6,.85)

  // Timber working floor, marked through lane and tie-down points.
  const aft=L/2-7
  box(shadow,0,0,39,15,.25,aft-14)
  for(let i=-7;i<=7;i++)paint(i%3?timber:0x92795f,i,.28,39,.965,49.8)
  for(const s of sides){
    paint(white,s*2.55,.32,39,.2,49.5)
    for(let i=0;i<16;i++){
      paint(amber,s*7,.32,16+i*3,.24,1.64)
      paint(black,s*3.02,.32,16+i*3,.38,.48)
    }
    for(const z of [-20,-1,16,31,46]){
      const x=(B/2-Math.max(0,z-30)*.032)*s
      bar(black,x+.57*s,-4.85,z,x+.57*s,-.4,z,1.06)
      for(const h of [-4.5,-1.05])bar(shadow,x+.57*s,h,z,x+.57*s,h+.36,z,1.14)
      for(const t of sides)bar(black,x+.57*s,-.45,z,x-.69*s,.35,z+t*1.36,.086)
    }
    for(const z of [19,37,56]){
      box(teal,s*8.51,0,z,1.14,.38,2.49)
      for(const t of sides)bar(black,s*8.51,.38,z+t*.69,s*8.51,1.13,z+t*.69,.38)
    }
  }
  // Ribbed equipment containers, hose drums and pipe stock.
  for(const [x,z,c] of [[-5,19,red],[-5,26,teal],[-5,33,grey],[-5,40,ochre],[5,38,teal]]){
    paint(0x4f453b,x,.34,z,2.94,6.44)
    box(c,x,.25,z,2.55,2.67,6.1)
    for(const s of sides){
      for(let i=-5;i<=5;i++)side(shadow,x+s*1.31,.42,z+i*.51,.13,2.26)
      end(black,x+s*.57,.39,z+3.09,1.07,2.38)
      end(c,x+s*.57,.47,z+3.13,.95,2.22)
    }
    paint(grey,x,2.95,z,2.39,5.89)
  }
  for(const z of [47,53]){
    paint(0x4f453b,-4.96,.34,z,3.99,4.39)
    box(shadow,-4.96,.25,z,3.42,1.57,3.8)
    bar(black,-6.3,2.18,z,-3.6,2.18,z,1.62)
    for(const x of [-6.42,-3.66]){
      bar(red,x,2.18,z,x+.22,2.18,z,2)
      bar(grey,x-.1,2.18,z,x+.32,2.18,z,.61)
    }
  }
  for(const z of [46,51,56])box(ochre,5,.25,z,3.7,.44,.64)
  for(let i=0;i<5;i++)bar(shadow,3.64+.68*i,1,44,3.64+.68*i,1,58,.336)
  for(const z of [46,56])box(amber,5,1.31,z,3.54,.15,.31)

  // Offset slewing crane. Triangular lattice, paired stays and suspended block.
  const x=5.5,z=24
  paint(0x4f453b,x,.34,z,6.58,7.63)
  box(ochre,x,.25,z,6,1.5,7,1)
  bar(amber,x,1.75,z,x,6.9,z,2.25)
  bar(black,x,6.9,z,x,7.52,z,2.65)
  box(amber,x,7.52,z,6.76,.88,9,.62)
  box(ochre,x,8.4,21.68,6.14,3.15,4.11,.47)
  box(cream,7.75,8.4,26.23,2.15,1.46,3.67,.32)
  box(glass,7.75,9.86,26.23,2.15,1.6,3.67,.32,.32)
  box(amber,7.75,11.46,26.55,2.46,.32,4,.35)
  for(const s of sides){
    bar(amber,5+s*1.42,10,21,5+s*.9,18,23,.29)
    bar(ochre,5+s*1.42,8.4,26,5+s*.9,18,23,.26)
    bar(black,5+s*.9,18,23,2+s*.47,23,56,.114)
  }
  bar(ochre,3.77,18,23,6.23,18,23,.46)
  function chord(i,s){
    const f=i/10
    return p(5-3*f+s*(1.28-.81*f),9+13*f+(s?0:2.41-1.44*f),26+30*f)
  }
  for(const s of [-1,0,1])pole(amber,chord(0,s),chord(10,s),.225)
  for(let i=0;i<10;i++){
    for(const s of sides)pole(i<8?amber:red,chord(i,i%2?s:0),chord(i+1,i%2?0:s),.128)
    pole(ochre,chord(i,1),chord(i,-1),.121)
  }
  box(red,2,21.6,56,1.55,1.58,1.66,.3)
  // Last contiguous group before fine rigging. Keep lines with the
  // hanging block at any distance and pivot the group in the studio rig.
  hanging(p(2,22.6,56),()=>{
    for(const s of sides)bar(black,2+s*.4,22.6,56,2+s*.4,12,56,.108)
    box(amber,2,10.71,56,1.38,1.37,1.03,.23)
    bar(black,2,10.71,56,2,9.92,56,.19)
    bar(black,2,9.92,56,2.56,10.16,56,.14)
  })
  return p(0,31,-37)
}
