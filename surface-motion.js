// Positions in metres east/north. Speed is propulsion through water in knots,
// course and ground speed are derived only from this second's net motion.
const knot=.514444
const rad=Math.PI/180
const clamp=(n,max)=>Math.max(-max,Math.min(max,n))

function track(v,east,north){
  v.groundSpeed=Math.hypot(east,north)/knot
  v.course=v.groundSpeed?(Math.atan2(east,north)/rad+360)%360:v.heading
}

export function initGroundTrack(v,flow){
  const a=v.heading*rad,speed=v.speed*knot
  track(v,speed*Math.sin(a)+flow.x,speed*Math.cos(a)+flow.y)
}

// Aim upstream enough to cancel the transverse flow at cruising speed.
// Below steerage speed, limit the correction smoothly. A powerless hull
// still drifts. An explicit station hold cancels drift while braking to rest.
export function surfaceMotion(v,flow,desired,hold=false,clearance=Infinity){
  const east=hold?0:flow.x,north=hold?0:flow.y
  const course=desired*rad
  const transverse=east*Math.cos(course)-north*Math.sin(course)
  const limit=Math.max(0,clearance)
  const speed=v.speed*knot
  const correction=Math.asin(clamp(transverse/Math.max(speed,2*knot),.7))/rad
  const turn=(desired-correction-v.heading+540)%360-180
  v.heading=(v.heading+clamp(turn,.6)+360)%360
  const angle=v.heading*rad
  let dx=speed*Math.sin(angle)+east,dy=speed*Math.cos(angle)+north
  // Emergency stop bounds travel even with a following current.
  if(limit<Infinity){
    const step=Math.hypot(dx,dy)
    if(step>limit){dx*=limit/step;dy*=limit/step}
  }
  v.x+=dx
  v.y+=dy
  track(v,dx,dy)
}
