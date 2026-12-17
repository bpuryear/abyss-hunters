import {MathUtils} from 'three'

// The insert's nose points down local -Z. Keep world up through the
// vertical launch by moving the eye sideways, independent of pitch.
export function chaseWeapon(eye,aim,insert,track,contact,length,aspect){
  const {age,elapsed,type,depth,to}=track
  const vls=type==='vls',ship=contact.kind==='ship'
  const launch=1-MathUtils.smoothstep(elapsed,vls?1.8:0,vls?4:3)
  const range=Math.hypot(track.x-to.x,track.y-to.y,depth-to.depth)
  const approach=MathUtils.smoothstep(age,-5,-1)*(1-MathUtils.smoothstep(range,35,310))
  const {lerp,degToRad}=MathUtils
  const yaw=insert.rotation.y
  // Ease out of the shoulder view and favour a view across the keel.
  // Fit the full target in the usable width beside any open chart.
  const side=1.23
  const angle=side+degToRad(contact.heading-track.heading)
  const arc=side+.5*Math.sin(2*angle)+.15*MathUtils.smoothstep(age,0,6)
  const bearing=yaw+lerp(.44+launch*.91,arc,approach)
  const wide=Math.max(100,length*Math.max(.92,1.55/Math.max(.6,aspect)))
  const radius=lerp(9+launch*8+6*Math.abs(Math.sin(insert.rotation.x)),wide,approach)
  const pitch=insert.rotation.x
  // Clear Sable’s bow planes while the torpedo is still beside the hull.
  const lift=vls?(1-launch)*(2-7*Math.sin(pitch)):Math.min(1.8+8*launch,depth-5)
  const high=ship?27:Math.min(17,to.depth-10)
  eye.copy(insert.position)
  eye.x+=radius*Math.sin(bearing)
  eye.z+=radius*Math.cos(bearing)
  eye.y+=lerp(lift,depth-to.depth+high,approach)
  // Lead the projectile slightly. Centre the impact and leave headroom
  // for spray, including when returning to the shot after detonation.
  const forward=(1-launch)*(2-Math.abs(Math.sin(pitch)))
  const lead=lerp(forward,Math.min(range*.48,radius*.32),approach)
  aim.copy(insert.position)
  aim.x-=lead*Math.sin(yaw)*Math.cos(pitch)
  aim.z-=lead*Math.cos(yaw)*Math.cos(pitch)
  const rise=MathUtils.clamp(depth-to.depth,-radius*.22,radius*.22)
  aim.y+=lerp(.6+forward*Math.sin(pitch),rise+(ship?12:2),approach)
}
