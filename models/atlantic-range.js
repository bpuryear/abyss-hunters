// Both meshes share the same three attributes. The first draw is an
// identity map. The appended range stitches the long bow spans together
// and skips fittings that were explicitly marked as close detail.
export function atlanticRange(positions,stations,sectors){
  const skip=[]
  function closeOnly(draw){
    const start=positions.length/3
    draw()
    skip.push([start,positions.length/3])
  }
  // A sweep emits one row of quads per span. At distance join selected
  // rings using their existing corners, preserving each end cap.
  function loft(width,keep,draw){
    const start=positions.length/3
    draw()
    const stride=width*6
    const end=positions.length/3
    if(end-start!==stride*keep.at(-1))throw Error('Unexpected sweep length')
    skip.push([start,end,indices=>{
      for(let k=1;k<keep.length;k++){
        for(let i=start;i<start+stride;i+=6){
          const a=i+stride*keep[k-1],b=i+stride*(keep[k]-1)
          indices.push(a,a+1,b+2,a,b+4,b+5)
        }
      }
    }])
  }
  function install(root,g){
    const full=g.attributes.position.count
    const indices=Array.from({length:full},(_,i)=>i)
    // The skin starts at zero. Each full quad uses corners [a,b,c,a,c,d].
    // Keep both full-width rings, all stations aft and every sector, so
    // the existing cap, paint, stern and casing still meet the skin.
    const stride=sectors*6
    let first=0
    for(let last=1;last<stations.length;last++){
      if(last<14&&![4,8,11].includes(last))continue
      for(let j=0;j<stride;j+=6){
        const a=first*stride+j,b=(last-1)*stride+j
        indices.push(a,a+1,b+2,a,b+4,b+5)
      }
      first=last
    }
    let from=first*stride
    for(const [start,end,reduce] of skip){
      for(let i=from;i<start;i++)indices.push(i)
      reduce?.(indices)
      from=end
    }
    for(let i=from;i<full;i++)indices.push(i)
    g.setIndex(indices)
    g.setDrawRange(0,full)
    bind(root,g,full,indices.length-full)
  }
  return {closeOnly,loft,install}
}

function bind(root,g,full,reduced){
  // Overlap the thresholds to prevent a small camera bob toggling LOD.
  root.userData.setHullDetail=ppm=>{
    if(ppm<2.5)g.setDrawRange(full,reduced)
    else if(ppm>=2.7)g.setDrawRange(0,full)
  }
}
