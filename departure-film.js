// A local animation in Sable's model space. It only reads the event clock
// and the visible hull. No contact positions or outcome data enter this shot.
export function departureFilm(seconds,halfLength,depth,lift){
  const t=Math.max(0,seconds)
  const u=Math.min(1,t/4)
  const ease=u*u*(3-2*u)
  const bow=-halfLength
  const z=bow+.6-10*t+2*(1-Math.exp(-3*t))
  const y=Math.min(lift-1,depth-2)-Math.max(0,6-depth)*ease
  // Begin looking back towards the sail. Let the subject cross the frame
  // before matching its motion, with no cut on the fourth second.
  return {y,z,lookY:y+1.4*(1-ease),lookZ:z+(4*u-1)*(1-ease),
    x:21-12*ease,up:-.9+ease*.8,back:-9+ease*(12+3*Math.sin(.24*t))}
}
