import {inBand} from './sector.js'
// Cruise speed, extra seconds on station, and preferred stop radius.
const crews={
  Steady:{knots:17,wait:4,approach:.59},
  Swift:{knots:19,wait:8,approach:.62},
  Patient:{knots:18,wait:10,approach:.50}
}
export function newRace(seed){
  const style=Object.keys(crews)[(seed>>>0)%3]
  return {style,leg:0,seconds:0}
}

export function raceHold(race,stop){
  return stop.hold+crews[race.style].wait
}

export function validRace(race,stops){
  if(!race || typeof race.style!=='string' || !Object.hasOwn(crews,race.style)
    || !Number.isInteger(race.leg) || race.leg<0 || !Array.isArray(stops) || !stops[race.leg]
    || !Number.isInteger(race.seconds) || race.seconds<0)return false
  const required=raceHold(race,stops[race.leg])
  return race.seconds<required || (race.leg===stops.length-1 && race.seconds===required)
}

// Only the shared route, the rival's own pose and its current constraints
// are inputs. All state needed to continue a race is serializable.
export function advanceRace(race,stops,v,limits={}){
  const stop=stops[race.leg],crew=crews[race.style]
  const needed=raceHold(race,stop)
  if(race.seconds===needed)return null
  if(stop.level!==undefined&&!limits.depthLocked){
    v.depth+=Math.max(-1,Math.min(1,stop.level-v.depth))
  }
  const dx=stop.x-v.x,dy=stop.y-v.y
  const distance=Math.hypot(dx,dy)
  const gap=distance-crew.approach*stop.radius
  if(gap>0){
    race.seconds=0
    const bearing=Math.atan2(dx,dy)*180/Math.PI
    const delta=(bearing-v.heading+540)%360-180
    const rate=limits.slowTurn?1:3
    v.heading=(v.heading+Math.max(-rate,Math.min(rate,delta))+360)%360
    // Slow through a turn, then brake just inside the chosen watch point.
    const cruise=limits.speedLimited?10:crew.knots
    const target=Math.min(cruise*Math.max(0,Math.cos(delta*Math.PI/180)),Math.sqrt(gap*2))
    v.speed+=Math.max(-.6,Math.min(.6,target-v.speed))
    const heading=v.heading*Math.PI/180
    v.x+=v.speed*.514444*Math.sin(heading)
    v.y+=v.speed*.514444*Math.cos(heading)
    return null
  }
  v.speed=0
  if(!inBand(stop,v.depth)){race.seconds=0;return null}
  if(++race.seconds<needed)return null
  if(race.leg===stops.length-1)return 'win'
  race.leg++
  race.seconds=0
  return 'next'
}
