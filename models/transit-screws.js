import {DynamicDrawUsage} from 'three'

// Blender's +Y shaft is -Z in patrol. Rotate only the packed XY components
// from rest, including signed-normalized shorts used by the wet hull shader.
export function transitScrews(root,geometry,screws){
  const {position,normal}=geometry.attributes
  for(const a of [position,normal])a.setUsage(DynamicDrawUsage)
  const offset=screws[0].start*3
  const points=position.array.slice(offset),normals=normal.array.slice(offset)
  const snorm=x=>Math.max(-32767,Math.min(32767,Math.round(x)))
  root.userData.screws=screws
  let last=0
  root.userData.animateDeck=(time,speed,storm,near,loss)=>{
    // These are crossing silhouettes. Like the aerials on Invincible,
    // the art loop is keyed to patrol time so seeks and reloads agree.
    const phase=near&&speed&&!loss?time%8*Math.sign(speed)*Math.PI/4:0
    if(last===phase)return
    last=phase
    for(const {start,end,pivot,turns} of screws){
      const c=Math.cos(turns*phase),s=Math.sin(turns*phase)
      for(let i=start*3;i<end*3;i+=3){
        const j=i-offset,x=points[j]-pivot[0],y=points[j+1]-pivot[1]
        position.array[i]=pivot[0]+c*x-s*y
        position.array[i+1]=pivot[1]+s*x+c*y
        normal.array[i]=snorm(c*normals[j]-s*normals[j+1])
        normal.array[i+1]=snorm(s*normals[j]+c*normals[j+1])
      }
    }
    // One contiguous upload, even on Typhoon. Bound the queue while culled.
    for(const a of [position,normal]){
      a.clearUpdateRanges()
      a.addUpdateRange(offset,points.length)
      a.needsUpdate=true
    }
  }
}
