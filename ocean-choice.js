import {crossingService} from "./convoy.js"
// Keep the existing journal's mapping across typed numbers, presets and rerolls.
export const isWatch=seed=>seed%3===0
export const featuredOcean=watch=>watch?[6,9,15]:[1,197,92]

// Map dense indices to the uint32 encounter numbers of one assignment.
// Remove the current number before drawing so a reroll always changes it.
export function drawOcean(watch,current,random=()=>crypto.getRandomValues(new Uint32Array(1))[0]){
  const omit=current!=null&&isWatch(current)===watch
  const count=(watch?1431655766:2863311530)-Number(omit)
  const limit=Math.floor(2**32/count)*count
  let value
  do value=random();while(value>=limit)
  let index=value%count
  if(omit){
    const old=watch?current/3:Math.floor(current/3)*2+current%3-1
    if(index>=old)index++
  }
  return watch?index*3:Math.floor(index/2)*3+index%2+1
}

// A fresh Sealed watch gets one extra chance at a tight civilian schedule.
// Never filter on the assignment, an eventual transfer or a simulated result.
// The second draw is unconditional, so every eligible watch stays reachable.
export function drawDeparture(watch,current,random){
  const first=drawOcean(watch,current,random)
  if(!watch||first%2===1&&crossingService(first))return first
  return drawOcean(true,current,random)
}
