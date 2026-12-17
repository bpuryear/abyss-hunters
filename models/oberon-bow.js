// Canadian Oberon. Raised stem over the existing round hull, a low
// teardrop sonar dome and two deployed planes pivoting from the casing.
export function oberonBow({quad,tri,block,closeOnly,loft},{length}){
  const casing=0x303d40,edge=0x52605e,shadow=0x10191e,deck=0x162125
  // Walk counterclockwise looking towards the start of each sweep.
  function sweep(rows,keep,paint){
    const first=rows[0],last=rows.at(-1)
    // The stem flares below its lip, so a fan from the lower
    // corner would fold back across the side of the cap.
    for(const [row,col] of [[first,shadow],[last,casing]]){
      const center=[0,1,2].map(k=>row.reduce((sum,p)=>sum+p[k],0)/row.length)
      for(let i=0;i<row.length;i++){
        const a=row[i],b=row[(i+1)%row.length]
        if(row===first)tri(col,center,b,a)
        else tri(col,center,a,b)
      }
    }
    loft(first.length,keep,()=>{
      for(let k=1;k<rows.length;k++){
        const a=rows[k-1],b=rows[k]
        for(let i=0;i<a.length;i++){
          const j=(i+1)%a.length
          quad(paint(i,k),a[i],a[j],b[j],b[i])
        }
      }
    })
  }
  // Distance from stem, keel of the fairing, lower and upper
  // half-breadths, height of deck. The last ring nests in the walk.
  const stem=[
    [.04,4.31,.045,.09,4.54],[.17,3.92,.075,.47,4.57],
    [.46,3.05,.12,.86,4.61],[.88,1.4,.17,1.19,4.64],
    [1.15,-.15,.23,1.34,4.66],[1.8,-.32,.33,1.56,4.68],
    [2.7,-.42,.5,1.71,4.7],[4.6,.2,.79,1.78,4.72],
    [6.8,.8,1.05,1.75,4.74],[9.1,1.4,1.23,1.68,4.74],
    [12.5,2.1,1.34,1.63,4.73],[15,2.7,1.38,1.55,4.58],
    [16.6,3.25,1.43,1.49,4.53]
  ].map(([z,lo,a,b,hi])=>{
    const side=[[a,lo],[a+.38*(b-a),lo+.69*(hi-lo)],[b,hi-.06],[b*.94,hi]]
    return side.concat(side.slice().reverse().map(([x,y])=>[-x,y]))
      .map(([x,y])=>[x,y,z-length/2])
  })
  sweep(stem,[0,2,4,6,9,12],i=>[0x293438,casing,edge,deck,edge,casing,0x293438,shadow][i])

  // Roll the crown down into a dark rubber lip. The end tapers
  // through deck level so there is no exposed transom on the dome.
  const dome=[
    [0,.12,.12],[.07,.46,.48],[.23,.83,.86],[.49,1.19,1.15],
    [.85,1.47,1.39],[1.32,1.67,1.55],[1.96,1.78,1.64],
    [2.7,1.81,1.65],[3.52,1.77,1.56],[4.45,1.65,1.34],
    [5.43,1.42,1.02],[6.41,1.09,.61],[7.23,.69,.25],[7.84,.27,.04]
  ].map(([z,w,h])=>{
    const base=4.55+Math.min(z*.06,.11)
    const arch=Array.from({length:17},(_,i)=>{
      const angle=i*Math.PI/16
      return [w*Math.cos(angle),base+h*Math.sin(angle)]
    })
    return [[w*.9,base-.17],...arch,[-w*.9,base-.17]]
      .map(([x,y])=>[x,y,z-length/2])
  })
  sweep(dome,[0,2,5,9,13],i=>i===0||i>=17?shadow:i===1||i===16?0x202c30:0x29363a)

  for(const sign of [-1,1]){
    const profile=[[0,0],[.65,.025],[1,.13],[.95,.37],[.29,.95],[.13,1],
      [-.13,1],[-.29,.95],[-.95,.37],[-1,.13],[-.65,.025]]
    const sections=[
      [1.25,-32.68,2.74,.21],[1.92,-32.63,2.65,.2],
      [2.12,-32.6,2.59,.18],[4.99,-32.21,1.96,.115],
      [5.19,-32.13,1.81,.105],[5.25,-32.04,1.64,.084]
    ].map(([x,z,chord,h])=>{
      const rib=profile.map(([u,t])=>[sign*x,4.04+u*h,z+t*chord])
      return sign>0?rib:rib.reverse()
    })
    sweep(sections,[0,2,5],(i,k)=>k===2||k===5?edge:k===1?shadow:casing)
    closeOnly(()=>{
      block(shadow,sign*1.59,3.56,-31.3,.26,.9,1.47,.07)
      block(casing,sign*1.72,3.67,-31.3,.2,.72,1.08,.07)
    })
  }
}
