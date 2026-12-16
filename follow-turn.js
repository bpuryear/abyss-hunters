// Track the boat exactly in translation, but allow the hull to turn in
// frame. Sample simulation ticks so frame rate, pauses and replay agree.
const span=12
export function followTurn(){
  const headings=[]
  let time,previous=0,current=0
  function reset(){
    headings.length=0
    time=undefined
    previous=current=0
  }
  function sample(s){
    if(!Number.isFinite(s.heading)||!Number.isFinite(s.time))return reset()
    if(s.time===time&&headings.at(-1)===s.heading)return
    if(s.time!==time+1)reset()
    time=s.time
    previous=current
    headings.push(s.heading)
    if(headings.length>span+1)headings.shift()
    // Pad the beginning with the opening heading. Positive local yaw
    // counters the rotation of the world in the boat's reference frame.
    let delta=0
    for(let i=1;i<=span;i++){
      const past=headings[Math.max(0,headings.length-1-i)]
      delta+=(s.heading-past+540)%360-180
    }
    current=Math.min(14,Math.max(-14,delta/span))*Math.PI/180
  }
  return {reset,sample,offset:(tick,fraction)=>tick===time?previous*(1-fraction)+current*fraction:0}
}
