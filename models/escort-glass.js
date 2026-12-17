// C06 wheelhouse. Keep the frames and the glass together at both ranges.
export function escortGlass({quad,gradient},y){
  // Walk clockwise from the port bow. Both rims meet existing solid decks.
  function rim(h,w,f,k){
    return [[-3.3,f],[3.3,f],[w,f+k],[w,-12-k],[3.3,-12],[-3.3,-12],
      [-w,-12-k],[-w,f+k]].map(([x,z])=>[x,y+h,z])
  }
  const sill=rim(8.33,4.82,-23.6,1.52),head=rim(9.61,5.12,-24,1.82)
  const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
  function surround(outer,inner,paint){
    for(let i=0;i<4;i++){
      const j=(i+1)%4
      quad(paint[i],outer[i],outer[j],inner[j],inner[i])
    }
  }
  // An uninterrupted centre light forward. Broader piers at the corners.
  for(const [i,count] of [7,2,7,1,4,1,7,2].entries()){
    const j=(i+1)%8
    const dx=sill[j][0]-sill[i][0],dz=sill[j][2]-sill[i][2]
    const width=Math.hypot(dx,dz)
    function panel(left,right,v,depth){
      function at(u,t){
        const [x,h,z]=mix(mix(sill[i],sill[j],u),mix(head[i],head[j],u),t)
        return [x-dz/width*depth,h,z+dx/width*depth]
      }
      return [at(left,v),at(left,1-v),at(right,1-v),at(right,v)]
    }
    for(let n=0;n<count;n++){
      const a=n/count,b=(n+1)/count
      const l=a+(n===0 ? .115:.067)/width,r=b-(n===count-1 ? .115:.067)/width
      const frame=panel(a,b,0,0),opening=panel(l,r,.085,0)
      const pane=panel(l+.042/width,r-.042/width,.13,.065)
      surround(frame,opening,[0x93a9ae,0x6b838d,0x93a9ae,0xb4c3c3])
      surround(opening,pane,[0x485d65,0x293e48,0x485d65,0x859ca2])

      // Muted sky reflection falls into shade beneath the overhang.
      const [lo,hi,top,base]=pane
      const sky=i===0?0x3b6171:i%2?0x345664:0x304f5d
      gradient([lo,sky],[hi,0x162e39],[top,0x162e39])
      gradient([lo,sky],[top,0x162e39],[base,sky])
    }
  }
}

// Close detail only. The wing plating carries the inner edge of each ring.
export function bridgeTrim({quad,pole},y){
  for(const s of [-1,1]){
    function ring(r,depth,i){
      const t=(i+.5)*Math.PI/8
      return [s*(6.665+depth),y+7.59+r*Math.sin(t),-19.42-s*r*Math.cos(t)]
    }
    for(let i=0;i<16;i++){
      const band=i%4===3
      const strip=(a,b,paint)=>quad(paint,ring(...a,i),ring(...b,i),ring(...b,i+1),ring(...a,i+1))
      strip([.273,0],[.32,.11],band?0xb6bab2:0x9b4328)
      strip([.32,.11],[.423,.11],band?0xe2dfcd:0xcd5527)
      strip([.423,.11],[.464,0],band?0xcacbbd:0xb24c27)
    }
  }
  // A short guard around the exposed forward walkway.
  const rail=(x,h)=>[x,y+h,-24.13]
  for(const x of [-4.6,-2.3,0,2.3,4.6])pole(0x788c90,rail(x,7.07),rail(x,8.03),.047)
  for(const h of [7.56,8.03]){
    pole(0x92a6a6,rail(-4.65,h),rail(4.65,h),.045)
    for(const s of [-1,1])pole(0x92a6a6,rail(s*4.6,h),[s*6.37,y+h,-22.36],.045)
  }
  // Flat wiper blades lie just ahead of the three middle panes.
  for(const x of [-6.6/7,0,6.6/7]){
    const at=(u,v)=>[x+u,y+8.33+v,-23.6-v*.4/1.28+.045]
    quad(0x2b3e45,at(.17,.27),at(-.15,1.16),at(-.117,1.16),at(.203,.27))
    quad(0x1c3037,at(.2,.22),at(.2,.96),at(.235,.96),at(.235,.22))
  }
}
