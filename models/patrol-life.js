// Regional patrols can use the same boat on four different charts.
// Uncharted open ocean retains the North Atlantic wildlife set.
export function showAtlanticLife(battle,submerged,economy,away){
  if(!submerged||economy||away)return false
  const area=battle?.relief164??battle?.c?.region
  return area===undefined||area===0||area===2
}
