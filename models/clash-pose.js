// A pair of mirrored, authored animation poses. Sample from rest on every
// frame so pausing, scrubbing back and changing cameras cannot introduce drift.
function ease(t){
  const f=Math.max(0,Math.min(t,1))
  return f*f*(3-2*f)
}
export function deckPose(geometry){
  const {position,normal}=geometry.attributes
  const {deckLights,tops}=geometry.userData
  const sources=deckLights.map(p=>p.slice())
  const parts=tops.map(({z,sign,ranges})=>({
    z,sign,ranges:ranges.map(([first,last])=>{
      const start=3*first,end=3*last
      return {start,end,xyz:position.array.slice(start,end),norm:normal.array.slice(start,end)}
    })
  }))
  let previous=0
  return (seconds,side)=>{
    const pose=ease(seconds/3.5)*(1-ease((seconds-6)/3.5))*side
    if(previous===pose)return
    previous=pose
    // The cloth pass clears its own ranges at close zoom. At distance it
    // sleeps and the previous frame's dynamic ranges can be dropped here.
    if(geometry.drawRange.count!==Infinity){
      position.clearUpdateRanges()
      normal.clearUpdateRanges()
    }
    for(const [part,{z,sign,ranges}] of parts.entries()){
      const a=pose*sign*Math.PI/2,c=Math.cos(a),s=Math.sin(a)
      for(const {start,end,xyz,norm} of ranges){
        if(!pose){
          position.array.set(xyz,start)
          normal.array.set(norm,start)
        }else for(let i=start,j=0;i<end;i+=3,j+=3){
          position.array[i]=c*xyz[j]-s*(xyz[j+2]-z)
          position.array[i+2]=z+s*xyz[j]+c*(xyz[j+2]-z)
          normal.array[i]=c*norm[j]-s*norm[j+2]
          normal.array[i+2]=s*norm[j]+c*norm[j+2]
        }
        position.addUpdateRange(start,end-start)
        normal.addUpdateRange(start,end-start)
      }
      for(let i=part*3;i<part*3+3;i++){
        const [x,,d]=sources[i]
        deckLights[i][0]=pose?c*x-s*(d-z):x
        deckLights[i][2]=pose?z+s*x+c*(d-z):d
      }
    }
    position.needsUpdate=normal.needsUpdate=true
  }
}
