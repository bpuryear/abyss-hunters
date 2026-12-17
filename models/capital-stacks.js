// Heights above the weather deck. Both boat bays open outboard.
export function capitalStacks({block,pole,quad,tri,glazing},y){
  const steel=0x77858d, light=0xaab5b8, edge=0x94a2a8, slate=0x485862
  const trim=0x303d46, glass=0x213944, recess=0x17232a, sides=[-1,1]
  function join(col,a,b){
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length
      quad(col,a[i],b[i],b[j],a[j])
    }
  }
  function lid(col,ring){
    for(let i=2;i<ring.length;i++)tri(col,ring[0],ring[i],ring[i-1])
  }
  // A painted panel on the exposed side of a deckhouse.
  function panel(col,x,h,z,height,length){
    const a=z-Math.sign(x)*length/2,b=2*z-a
    quad(col,[x,y+h,a],[x,y+h+height,a],[x,y+h+height,b],[x,y+h,b])
  }
  function uptake(z,top){
    // Rounded ends, nearly straight flanks. Continue the lip down into
    // the opening so the well remains in shadow from elevated cameras.
    function section(h,w,l){
      return Array.from({length:16},(_,i)=>{
        const t=(i+.5)*Math.PI/8
        const v=Math.sin(t)
        const rake=h>=top-.05?.95*v:0
        return [w*Math.cos(t),y+h+rake,z+.14*(h-10)+l*(.57*v+.43*Math.sign(v))]
      })
    }
    let ring=section(9.85,3.7,5.25)
    function course(col,h,w,l){
      const next=section(h,w,l)
      join(col,ring,next)
      ring=next
    }
    course(slate,10.8,3.65,5.15)
    course(edge,11.2,3.25,4.8)
    course(steel,top-2.37,2.93,4.46)
    course(light,top-2.2,3.03,4.56)
    course(trim,top-1.4,2.92,4.42)
    course(slate,top-1.24,3.12,4.58)
    course(trim,top,3.12,4.58)
    course(0x58646a,top,2.62,4.09)
    course(recess,top-1.85,2.56,4.02)
    lid(0x101820,ring)
    for(const s of sides){
      pole(edge,[s*3.54,y+10,z+2],[s*3.12,y+top-2.4,z+3.55],.19)
      pole(trim,[s*3.12,y+top-2.4,z+3.55],[s*2.52,y+top-1.8,z+3.63],.19)
    }
  }

  block(steel,0,y-.05,18,17.6,3.85,65.6,1.4)
  block(slate,0,y+3.76,18,18.5,.34,65.85,1.7)
  for(const z of [-7,23]){
    block(steel,0,y+4,z,14.8,3.76,13.8,1.55)
    block(edge,0,y+7.71,z,16.4,.35,14.4,1.8)
    block(slate,0,y+8.02,z,16.25,.15,14.25,1.8)
    block(edge,0,y+8.13,z,10.7,1.87,12.3,2)
    block(slate,0,y+9.96,z,11.25,.22,12.8,2.2)
    uptake(z,z<0?21.8:20.5)
    for(const s of sides){
      // Recessed louvres, bright brows and the gallery knees below.
      panel(trim,s*7.42,4.65,z,2.82,9.9)
      for(const dz of [-3.3,0,3.3]){
        for(const h of [5.12,5.71,6.3,6.89])
          panel(edge,s*7.46,h,z+dz,.18,2.92)
        pole(steel,[s*7.35,y+6.85,z+dz],[s*8.07,y+7.8,z+dz],.12)
      }
      for(const dz of [-4.8,4.8]){
        block(edge,s*9.65,y,z+dz,2.45,3.88,2.48,.46)
        block(slate,s*9.65,y+3.85,z+dz,2.66,.23,2.7,.5)
        panel(trim,s*10.9,1.35,z+dz,1.86,1.25)
      }
      panel(slate,s*8.83,.55,z,3.1,7.75)
      for(const dz of [-2.6,0,2.6]){
        panel(recess,s*8.87,2.14,z+dz,.75,1.8)
        block(edge,s*9.1,y,z+dz,.91,3.7,.32)
        pole(steel,[s*9.34,y+3.55,z+dz],[s*8.12,y+7.81,z+dz],.13)
      }
      pole(light,[s*8,y+9.1,z-5.35],[s*8,y+9.1,z+5.35],.063)
      for(const dz of [-5.35,0,5.35])
        pole(edge,[s*8,y+8.12,z+dz],[s*8,y+9.1,z+dz],.053)
    }
  }

  function tender(s,z,open){
    const x=s*10.84
    block(slate,s*10.52,y+3.72,z,5.33,.4,11.9,.76)
    panel(trim,s*5.73,4.24,z,2.88,8.75)
    // A person-sized access door at the back of the bay.
    panel(recess,s*5.76,4.27,z,2.18,1.06)
    panel(steel,s*5.79,4.32,z,2.06,.9)
    panel(0xd8b876,s*5.82,5.32,z+.25,.085,.24)
    // Half-breadths from stem to transom. The open boat has a finer bow.
    const side=open?[[.09,-1],[.75,-.76],[1,-.29],[.94,.68],[.62,.97]]:
      [[.31,-1],[.87,-.69],[1,-.29],[.96,.68],[.66,.97]]
    const plan=side.concat(side.slice().reverse().map(([u,v])=>[-u,v]))
    // Two tones of contact shade on the cradle deck. Follow the bow
    // taper but keep the shadow flat below the sheer of the hull.
    const shade=(w,l)=>plan.map(([u,v])=>[x+w*u,y+4.145,z+l*v])
    const core=shade(1.17,4.21)
    join(0x35454e,shade(1.5,4.78),core)
    lid(0x22323b,core)
    function strake(h,w,l){
      return plan.map(([u,v])=>{
        const rise=open?(v<0?.44:.13)*v*v:.29*Math.max(0,-v)
        return [x+w*u,y+h+rise,z+l*v]
      })
    }
    const bottom=strake(4.63,.58,3.86), chine=strake(5.14,1.18,4.43)
    const rail=strake(5.86,1.39,4.8), gunwale=strake(6.05,1.4,4.82)
    lid(trim,bottom.slice().reverse())
    join(trim,bottom,chine)
    join(0xd2d3c6,chine,rail)
    join(open?0xa85e32:slate,rail,gunwale)
    if(open){
      // Leave the after launches uncovered. A narrow coaming leads down
      // to a shaded footwell. The rim rises toward both ends.
      const lip=strake(6.04,1.17,4.53)
      const floor=plan.map(([u,v])=>[x+u*1.03,y+5.22,z+v*4.02])
      join(0xd4c49e,gunwale,lip)
      for(let i=0;i<lip.length;i++){
        const j=(i+1)%lip.length
        glazing(0x64787b,0x263943,lip[i],floor[i],floor[j],lip[j])
      }
      lid(0x273b42,floor)
      const plank=(col,w,h,a,b)=>{
        quad(col,[x-w,y+h,z+a],[x-w,y+h,z+b],[x+w,y+h,z+b],[x+w,y+h,z+a])
      }
      for(const offset of [-1.38,1.38]){
        plank(0x725842,.76,5.24,offset-.84,offset+.84)
        plank(0x947250,.51,5.25,offset-.84,offset+.84)
      }
      // Thwarts meet the curved lining at different widths. Bed the
      // hanging falls at the end seats, leaving the middle seat clear.
      for(const [dz,w] of [[-2.74,1.02],[0,1.15],[2.74,1.1]]){
        const a=dz-.25,b=dz+.25
        plank(0xba8755,w,5.83,a,b)
        for(const v of [a,b]){
          const u=Math.sign(v-dz)*w
          quad(0x795236,[x-u,y+5.7,z+v],[x+u,y+5.7,z+v],
            [x+u,y+5.83,z+v],[x-u,y+5.83,z+v])
        }
        if(dz)plank(trim,.83,5.84,dz-.13,dz+.13)
      }
    }else{
      const canvas=strake(6.51,1.06,4.18)
      join(0xb97638,gunwale,canvas)
      lid(0xd19956,canvas)
    }
    for(const dz of [-2.74,2.74]){
      const at=z+dz
      // Two sloped cheeks support the chine instead of crossing the
      // keel with a flat beam. The forward cradle follows the rising bow.
      for(const sign of sides){
        const face=v=>[[x,y+4.1,v],[x+sign*1.13,y+(dz<0?5.48:5.29),v],[x+sign*1.13,y+4.1,v]]
        const [a,b,c]=face(at-sign*.2),[d,e,f]=face(at+sign*.2)
        tri(slate,a,b,c)
        tri(slate,d,f,e)
        quad(trim,c,b,e,f)
        quad(0x695344,a,d,e,b)
      }
      const elbow=[s*8.56,y+7.95,at],head=[s*11.45,y+8.79,at]
      pole(edge,[s*7.75,y+4.1,at],elbow,.23)
      pole(light,elbow,head,.17)
      pole(steel,[s*8.29,y+6.59,at],head,.09)
      pole(trim,head,[s*11.45,y+(open?5.81:6.46),at],.054)
      pole(steel,[s*8.83,y+1.45,at],[s*12.75,y+3.75,at],.19)
    }
  }
  for(const [z,length] of [[8,15.9],[35,10.65]]){
    block(steel,0,y+4,z,11.4,3.26,length,.75)
    block(slate,0,y+7.2,z,13.4,.38,length+.16,.9)
    for(const s of sides)tender(s,z,z===35)
  }

  // Raised skylights break up the long gallery roof in the overhead view.
  for(const z of [8,35]){
    const span=z===8?9:5
    block(edge,0,y+7.53,z,5,.7,span,.42)
    block(glass,0,y+8.19,z,4.6,.12,span-.42)
    block(light,0,y+8.28,z,.26,.13,span)
    for(let i=1;i<span;i+=2)
      block(steel,0,y+8.29,z+i-span/2,4.9,.1,.17)
  }

  // Short after house with a wraparound clerestory and open tripod.
  block(steel,0,y+4.06,45.35,15,3.84,10.27,1.75)
  block(slate,0,y+7.86,45.35,16,.39,10.82,1.85)
  block(edge,0,y+8.22,44,10.9,2.37,8.8,1.65)
  block(glass,0,y+10.54,44.25,11,1.42,8.9,1.65,.35)
  block(light,0,y+11.91,44.6,12.65,.44,10.2,2)
  block(slate,0,y+12.32,44.6,12.5,.16,10,2)
  block(steel,0,y+12.42,43,6.22,2.24,5.9,1.14)
  block(edge,0,y+14.62,43,7,.36,6.7,1.24)
  for(const s of sides){
    for(const dz of [-2.46,-.82,.82,2.46])
      pole(steel,[s*5.53,y+10.48,44.25+dz],[s*5.53,y+12,44.6+dz],.095)
    for(const dx of [1,3])
      pole(steel,[s*dx,y+10.48,48.72],[s*dx,y+12,49.07],.095)
    for(const dz of [-2.35,-.78,.78,2.35]){
      panel(trim,s*7.52,5.95,45.35+dz,.84,1.32)
      panel(trim,s*8.83,2.15,45.35+dz,.64,.86)
    }
    pole(edge,[s*7.65,y+9.25,42.1],[s*7.65,y+9.25,48.6],.065)
    for(const z of [42.1,45.35,48.6])
      pole(light,[s*7.65,y+8.2,z],[s*7.65,y+9.25,z],.055)
    pole(edge,[s*4.38,y+12.4,47.4],[0,y+22.2,43.95],.25)
    pole(trim,[s*5.44,y+12.38,42],[0,y+26.78,44.54],.05)
  }
  pole(steel,[0,y+14.89,42.7],[0,y+27.7,44.68],.34)
  block(slate,0,y+21.28,43.95,4.3,.46,3.12,.77)
  pole(trim,[-5.6,y+24.7,44.22],[5.6,y+24.7,44.22],.15)
  pole(light,[0,y+27.58,44.68],[0,y+28.08,44.68],.38)
}
