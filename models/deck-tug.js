// Parked flight-deck tractor and rolling tool chest. Metres, deck at y, nose at -Z.
export function deckTug({block,pole,quad,tri,near},x,y,z){
  const yellow=0xd79b31,faded=0xe6b954,ochre=0xa96c29,coal=0x252c30
  const tyre=0x191e21,steel=0x677479,cream=0xe2dbc3,red=0xa44930
  const p=(u,h,v)=>[x+u,y+h,z+v]
  const box=(color,u,h,v,...size)=>block(color,...p(u,h,v),...size)

  // Broad tyres with a contrasting pressed rim on the outboard cheek.
  function wheel(s,edge,v,r,width,n){
    function point(i,u,radius){
      const a=s*i*2*Math.PI/n
      return p(s*u,r+radius*Math.cos(a),v+radius*Math.sin(a))
    }
    const inner=i=>point(i,edge-width,r),outer=i=>point(i,edge,r)
    const hub=i=>point(i,edge+.012,r*.52)
    for(let i=0;i<n;i++){
      quad(i%3?tyre:coal,inner(i),inner(i+1),outer(i+1),outer(i))
      if(i>0&&i<n-1){
        tri(tyre,inner(0),inner(i+1),inner(i))
        tri(coal,outer(0),outer(i),outer(i+1))
        tri(n===8?steel:faded,hub(0),hub(i),hub(i+1))
      }
    }
  }
  box(coal,0,.19,0,1.39,.37,2.91)
  box(ochre,0,.51,0,1.48,.23,2.94)
  box(yellow,0,.72,-.91,1.83,.35,1.14,.13)
  box(faded,0,1.05,-.91,1.87,.055,1.18,.15)
  box(yellow,0,.71,1.03,1.89,.24,.95,.1)
  box(coal,0,.731,.12,1.43,.028,.86)
  for(const s of [-1,1])box(yellow,0,.33,s*1.535,1.99,.32,.26)
  box(ochre,0,.351,2.92,1.27,.105,1.48)
  box(red,0,.44,2.92,1.1,.44,1.34)
  box(steel,0,.866,2.92,1.18,.064,1.41)

  near(()=>{
    for(const s of [-1,1]){
      wheel(s,1.015,-.96,.32,.34,10)
      wheel(s,1.04,.97,.35,.37,10)
      box(ochre,s*.86,.706,-.94,.38,.085,1.02)
      box(steel,s*.83,.32,.04,.38,.09,.84)
      box(cream,s*.68,.83,-1.49,.19,.13,.065)
      box(red,s*.72,.81,1.51,.21,.09,.05)
    }
    // Recessed grille, chipped counterweight and diagonal bumper paint.
    box(coal,0,.79,-1.476,.94,.223,.05)
    for(const h of [.84,.91,.98])quad(steel,p(-.455,h,-1.512),p(-.455,h+.018,-1.512),
      p(.455,h+.018,-1.512),p(.455,h,-1.512))
    for(const s of [-1,1]){
      const face=(u,h)=>p(s*u,h,s*1.675)
      for(let i=0;i<6;i++){
        const u=i*.31-.93
        quad(coal,face(u,.331),face(u+.15,.331),face(u+.31,.649),face(u+.16,.649))
      }
      tri(steel,face(-.99,.35),face(-.86,.351),face(-.99,.487))
    }
    for(const [u,v,w] of [[-.74,-1.27,.31],[.46,-.48,.22],[-.68,-1.18,.12]]){
      tri(ochre,p(u,1.114,v),p(u+.04,1.114,v+.058),p(u+w,1.114,v))
    }

    // Open seat, sloping column and thin steering rim.
    box(steel,-.34,.747,.36,.42,.15,.41)
    box(coal,-.34,.88,.35,.58,.115,.51)
    box(coal,-.34,.95,.56,.55,.46,.11,0,.09)
    pole(steel,p(-.34,.77,-.34),p(-.34,1.18,-.08),.042)
    function rim(i,r){
      const a=i*Math.PI/4
      return p(-.34+r*Math.cos(a),1.18-.5*r*Math.sin(a),-.08+r*Math.sin(a))
    }
    for(let i=0;i<8;i++)quad(coal,rim(i,.16),rim(i+1,.16),rim(i+1,.19),rim(i,.19))
    box(coal,-.34,1.165,-.08,.35,.035,.035)
    box(ochre,.69,.942,1.22,.14,.26,.14)
    box(0xd56824,.69,1.19,1.22,.17,.15,.17)

    // Small casters, drawer seams and handles.
    for(const s of [-1,1]){
      for(const v of [2.45,3.39])wheel(s,.58,v,.16,.15,8)
      box(steel,s*.47,.21,2.92,.11,.16,1.14)
    }
    for(const h of [.55,.69,.83]){
      quad(coal,p(-.51,h,3.6),p(.51,h,3.6),p(.51,h+.022,3.6),p(-.51,h+.022,3.6))
      box(cream,0,h-.052,3.605,.34,.033,.036)
    }
  })
}
