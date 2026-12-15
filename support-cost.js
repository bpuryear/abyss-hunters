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

// Earliest possible follow-up work. A room closure can delay the crew,
// so these are time limits, never a reservation or a simulated order.
export function nextJobs(s,i){
  const {left,excluded}=supportCost(s,i)
  const seconds=s.deadline-s.time-supportState(s,i).remaining
  const budget=Math.min(left,seconds)
  const fits=[]
  let total=0
  for(const [j,name] of workrooms.entries()){
    if(j===i)continue
    const {remaining}=supportState(s,j)
    if(!remaining||remaining>budget)continue
    total+=remaining
    fits.push(name)
  }
  return {left,excluded,fits,together:total<=budget,seconds}
}

// Earliest opportunity lost if the current order continues. The crew clock
// stops during a suspension, but the mission deadline keeps approaching.
export function crewMargin(s,i){
  const cost=supportState(s,i).remaining
  let spare=cost
  const jobs=[]
  for(const [j,name] of workrooms.entries()){
    if(j===i)continue
    const other=supportState(s,j)
    const budget=Math.min(s.battle.support.left,s.deadline-s.time)-other.remaining
    if(other.done||budget<0||budget>=cost||budget>spare)continue
    if(budget<spare)jobs.length=0
    spare=budget
    jobs.push(name)
  }
  return jobs.length?{spare,jobs}:null
}
