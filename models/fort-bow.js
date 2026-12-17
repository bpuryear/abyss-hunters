// The 1986 oblique view shows the paired drums ahead of the pole,
// long stowed derricks either side of the hatches, and two wing cabs.
export function fortBow({block,quad,pole,rail,closeOnly,width,deck}){
  const grey=0x88959f,pale=0xabb5ba,steel=0x627481,iron=0x303f49
  const chalk=0xc7ccca,glass=0x223841
  const at=(x,h,z)=>[x,deck(z)+h,z]
  const base=(c,x,z,w,h,l)=>block(c,x,deck(z)-l*.045,z,w,h+l*.045,l,0,0,true)
  const post=(c,x,z,h,r)=>pole(c,at(x,0,z),at(x,h,z),r,'base')

  // Stepped foremast with two light platforms and a narrow jackstaff.
  const mast=(lo,hi,r,c)=>pole(c,at(0,lo,-72),at(0,hi,-72),r,'base')
  mast(0,.58,1,steel)
  mast(.58,7.8,.52,grey)
  mast(7.8,13.3,.34,pale)
  mast(13.3,16.6,.18,grey)
  post(pale,0,-91,4.3,.075)
  base(grey,0,-68.9,3.9,1.96,3.6)
  block(pale,0,deck(-68.9)+1.96,-68.9,4.1,.16,3.84)
  base(steel,0,-60.8,5.7,.91,6.2)
  block(pale,0,9.91,-60.8,6.02,.25,6.45)
  closeOnly(()=>{
    for(const h of [7.8,13.3,15.75]){
      mast(h,h+.1,.68,pale)
      block(chalk,0,deck(-72)+h+.1,-72.44,.26,.43,.24)
    }
    rail(iron,at(0,16.4,-72),at(0,16.4,-70.3),.06)
    rail(steel,at(0,16.4,-70.3),at(0,14.7,-72),.045)
    for(const z of [-62.9,-60.8,-58.7])block(grey,0,10.16,z,6,.073,.11)
    for(const x of [-.28,.28])rail(steel,at(x,.4,-72.52),at(x,7.8,-72.52),.04)
    for(let i=1;i<=18;i++)rail(pale,at(-.28,i*.42,-72.52),at(.28,i*.42,-72.52),.036)
  })
  for(const s of [-1,1]){
    const x=s*3.9,z=-78.4
    base(steel,x,z,4.45,.33,2.55)
    const drum=(c,a,b,r)=>pole(c,at(x+s*a,1.24,z),at(x+s*b,1.24,z),r)
    drum(iron,-2.3,2.3,.33)
    drum(grey,-1.68,1.69,.74)
    drum(steel,.33,1.36,.83)
    const hawse=at(s*2.92,.2,-85.1)
    post(iron,s*2.92,-85.1,.22,.78)
    pole(iron,hawse,at(x-s,.65,z),.18,'both')
    closeOnly(()=>{
      for(const a of [-1.84,-.46,.28,1.44])drum(pale,a,a+.13,.96)
      for(const a of [-2.37,2.28])drum(grey,a,a+.09,.58)
      for(const a of [-1.97,1.91])base(grey,x+s*a,z,.24,1.38,1.84)
      base(steel,s*2.92,-82.2,1.25,.43,1.33)
      for(const a of [2.46,3.38])base(pale,s*a,-82.2,.23,.92,.84)
      for(let i=0;i<10;i++){
        const v=-84.36+i*.49
        rail(steel,at(s*2.71,.43+(i*.034),v),at(s*3.11,.43+(i*.034),v),.08)
      }
    })

    // Each boom is carried on a short saddle at the after end.
    const tip=at(s*3.24,4.85,-71.6),heel=at(s*4.36,2.39,-51.7)
    base(grey,s*4.36,-51.7,1.35,2.6,1.8)
    pole(pale,heel,tip,.29)
    rail(steel,at(0,13.35,-72),tip,.055)
    closeOnly(()=>{
      pole(steel,at(s*2.89,4.85,-71.6),at(s*3.59,4.85,-71.6),.39)
      rail(iron,at(0,7.82,-72),tip,.048)
      rail(iron,at(s*4.36,1.52,-51.7),tip,.048)
      for(const a of [2.74,4.06])rail(grey,at(s*a,0,-69),at(s*3.39,4.75,-69),.13)
      post(steel,s*5.8,-53.2,.97,.93)
      post(grey,s*6,-64,1.44,.58)
      pole(pale,at(s*6,1.44,-64),at(s*6,1.68,-64),.79)
    })

    const cab=s*8.8
    base(steel,cab,-52,1.84,2.1,2.4)
    block(grey,cab,11.1,-52,2.86,1.3,3.22)
    block(glass,cab,12.4,-52,2.8,.77,3.15)
    block(pale,cab,13.17,-52,3.14,.2,3.49)
    closeOnly(()=>{
      for(const a of [-1.36,1.36]){
        for(const v of [-53.54,-52,-50.46])block(grey,cab+a,12.4,v,.14,.77,.14)
      }
      block(pale,cab,11.32,-53.62,.86,.74,.055)
      block(0xa74531,cab,11.42,-53.66,.53,.53,.047)
      for(const v of [-87,-74.2,-64.9,-57]){
        const u=s*(width(v)-1.67)
        base(steel,u,v,1.22,.19,2.3)
        for(const a of [v-.59,v+.59]){
          post(grey,u,a,1.04,.32)
          block(chalk,u,deck(a)+1.04,a,.79,.116,.77)
        }
      }
      // Recessed fairleads following the changing flare of the bulwark.
      for(const v of [-88,-82.6,-68.9,-59.7]){
        const p=(d,h)=>at(s*(width(v-s*d)+.045),h,v-s*d)
        quad(iron,p(-1,.24),p(1,.24),p(1,.69),p(-1,.69))
        for(const d of [-.79,0,.79])rail(pale,p(d,.21),p(d,.73),.091)
      }
      bowName(s,quad,width,deck)
    })
  }
}

// Strokes on a 4 by 6 grid. Reverse the station progression to read
// from left to right on both cheeks of the bow.
function bowName(s,quad,width,deck){
  const glyph={
    F:'00 06 46/03 33',O:'00 06 46 40 00',R:'00 06 46 43 03/13 40',
    T:'06 46/26 20',G:'45 46 06 00 40 43 23',A:'00 16 36 40/12 32',
    N:'00 06 40 46',E:'46 06 00 40/03 33'
  }
  for(const [i,ch] of [...'FORT GRANGE'].entries()){
    if(ch===' ')continue
    const point=(u,h)=>{
      const z=-73.5-s*((i-5)*.91+(u-2)*.123)
      return [s*(width(z)+.04),deck(z)-1.56+h*.127,z]
    }
    for(const line of glyph[ch].split('/')){
      const path=line.split(' ').map(pair=>[...pair].map(Number))
      for(let k=1;k<path.length;k++){
        const [x,y]=path[k-1],[u,v]=path[k],scale=.53/Math.hypot(u-x,v-y)
        const a=(u-x)*scale,b=(v-y)*scale
        quad(0x18242b,point(x-a+b,y-b-a),point(u+a+b,v+b-a),
          point(u+a-b,v+b+a),point(x-a-b,y-b+a))
      }
    }
  }
}
