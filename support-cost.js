import {supportState,workrooms} from './support.js'

// A flooded workroom can reopen. Only compare time budgets here.
export function supportCost(s,i){
  const budget=s.battle.support.left
  const remaining=workrooms.map((_,j)=>supportState(s,j).remaining)
  const left=budget-remaining[i]
  const excluded=workrooms.filter((_,j)=>
    j!==i&&remaining[j]>0&&remaining[j]<=budget&&remaining[j]>left)
  return {left,excluded}
}
