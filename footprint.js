// Open ocean uses the same 1987 Sable model on every map. Its extremities
// span 85 m by 13.5 m including the fins. Treat this as a conservative box.
export const halfLength=42.5,halfBeam=6.75
const stations=[0,.5,-.5,1,-1]
const offsets=[0,1,-1]

export function sampleHull(bed,x,y,heading,contact){
  const a=heading*Math.PI/180,east=Math.sin(a),north=Math.cos(a)
  let floor=Infinity,bay=1
  for(const station of stations){
    const cx=x+station*halfLength*east,cy=y+station*halfLength*north
    for(const side of offsets){
      const z=bed.elevation(cx+side*halfBeam*north,cy-side*halfBeam*east)
      const depth=Math.max(0,-(z??0))
      if(depth<floor){
        if(contact){contact.along=station*halfLength;contact.across=side*halfBeam}
        floor=depth
        bay=station===0?1:station>0?2:0
      }
    }
  }
  return {floor,bay}
}

// The coast check, pressure step and profile often read the same pose.
// Keep this cache outside the save and avoid sharing mutable column data.
const cache=new WeakMap()
export function hullBed(s,bed,x=s.x,y=s.y){
  const heading=s.heading
  let last=cache.get(s)
  if(!last||last.bed!==bed||last.x!==x||last.y!==y||last.heading!==heading){
    const {floor,bay}=sampleHull(bed,x,y,heading)
    last={bed,x,y,heading,floor,bay}
    cache.set(s,last)
  }
  return last
}
