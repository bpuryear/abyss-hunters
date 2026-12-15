import {supportState,workrooms} from './support.js'

export function supportReadout(s,review=[]){
  const b=s.battle,team=b?.support
  if(!s.single||!team||!(b.lastOwn>=0))return null
  const {active,left}=team
  const budget='Crew '+left+'s'
  if(active>=0){
    const {remaining,blocked}=supportState(s,active)
    return {title:blocked?workrooms[active]+' · Water hold':'Support · '+workrooms[active],
      detail:(blocked?'Held '+remaining+'s':remaining+'s left')+' · '+budget,tone:blocked?'held':'busy'}
  }
  // Completion flags persist. Show only the newest transition for six ticks.
  for(let j=review.length-1;j>0&&review[j].time>s.time-6;j--){
    const i=review[j].completed.findIndex((done,k)=>done&&!review[j-1].completed[k])
    if(i>=0)return {title:i===0?'Workshop · +1 kit':'Support · '+workrooms[i],detail:'Done · '+budget+' left',tone:'completed'}
  }
  const ready=workrooms.some((_,i)=>supportState(s,i).available)
  return {title:ready?'Support available':'Support unavailable',
    detail:budget+' left',tone:ready?'available':'unavailable'}
}
