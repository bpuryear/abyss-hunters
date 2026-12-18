// The 1984 North Atlantic war patrol is the only assignment with this livery.
// Fixed scene coordinates, independent of either submarine and the convoy route.
export function canViewFlight(s){
  const b=s?.battle
  return !!(b?.career?.war&&b.c.region===2&&s.time>=136&&s.time<181&&
    ['overhead','routine','hunt'].includes(b.flight?.phase))
}
const ramp=t=>Math.min(1,Math.max(0,t))
const smooth=t=>ramp(t)**2*(3-2*ramp(t))
export function flightPass(s,fraction=0){
  if(!canViewFlight(s))return null
  const time=s.time+ramp(fraction),elapsed=time-144
  const hunting=s.battle.flight.phase==='hunt'
  const brake=hunting?ramp(elapsed/8):0
  const departure=Math.max(0,time-159)
  const x=hunting?420-64*(1-brake)**2+.8*departure**2:356+16*elapsed
  const arc=(x-420)/260
  return {time,x,y:550+24*arc**2,heading:Math.PI/2-Math.atan(48*arc/260),
    depth:-(32-20*smooth(brake)+.22*Math.sin(time*1.5)+(hunting?29*smooth(departure/14):0)),
    pitch:.09*Math.sin(Math.PI*brake)-.08*Math.sin(Math.PI*ramp(departure/12)),
    bank:-.09*(1-smooth(brake)+smooth(departure/9)),
    wash:hunting?smooth((time-148)/4)*(1-smooth(departure/4)):0}
}
