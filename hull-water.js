import {waterColumn} from './pressure.js'
import {keel} from './seabed.js'

// One vertical datum for the surface, boat and terrain. Depth is positive
// down from the mean surface. Rendering uses metres with positive Y up.
export const surfaceLine=2.3

function ease(x){
  return x<=0?0:x>=1?1:x*x*(3-2*x)
}

// Fade the extra surface draft and wave excursions together. The largest
// present player envelope is under 16 m (3 m draft correction, 6.23 m
// combined wave heights, 5 m pitch and 1.29 m roll at the extremities).
// smoothstep(x)/x peaks at 9/8, so an 18 m ramp leaves that much room.
// This is visual clearance above the sampled floor, not a new collision law.
export function waveFreedom(clearance=Infinity){
  return ease(clearance/18)
}

export function submergedLift(depth,bottom,clearance=Infinity){
  const correction=surfaceLine-keel-bottom
  return correction*(1-(1-ease(depth/16))*waveFreedom(clearance))
}

// Restored wake samples contain only the course. Recover the local floor
// from each release pose once, so crossing a bank never lifts the whole trail.
export function wakeLift(s,bottom,clearance){
  return (depth,release)=>{
    if(!release)return submergedLift(depth,bottom,clearance)
    if(depth>=16||clearance===Infinity)return submergedLift(depth,bottom)
    release.clearance??=waterColumn({
      battle:s.battle,hazards:s.hazards,hull:s.hull,
      x:release.x,y:release.y,heading:release.angle*180/Math.PI,depth
    }).clearance
    return submergedLift(depth,bottom,release.clearance)
  }
}
