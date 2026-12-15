// The front is measured in chart metres north. Its clock is the sailing
// clock, independent of the camera and the real-time phase of individual waves.
export const inner=135,outer=425,extraSea=.31
export function frontNorth(group,time){
  if(group?.front!==undefined)return group.front-8*time
}

export function roughWater(group,time,north){
  const center=frontNorth(group,time)
  if(center===undefined)return 0
  const f=Math.max(0,Math.min(1,(outer-Math.abs(north-center))/(outer-inner)))
  return f*f*(3-2*f)
}
