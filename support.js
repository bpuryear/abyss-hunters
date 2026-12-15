import {full,setWater,tickIntegrity,waterFlow} from './integrity.js'

export const workrooms=['Workshop','Quarters','Stores']
export function suspended(s){
  const i=s.battle?.support?.active
  return i>=0&&supportState(s,i).blocked
}

export const closedAt=100
export const overflowPercent=water=>Math.max(0,water-closedAt)
export const seconds=[45,15,30] // Workshop, quarters, stores
export function newSupport(){
  return {active:-1,left:60,progress:[0,0,0]}
}

export function supportState(s,i){
  const b=s.battle,team=b?.support
  if(!team||!Number.isInteger(i)||i<0||i>=seconds.length)
    return {remaining:0,blocked:false,done:false,available:false}
  const remaining=seconds[i]-team.progress[i]
  const done=remaining===0
  const blocked=b.own.rooms[i]>=closedAt
  const available=!!s.single&&!s.result&&b.lastOwn>=0&&b.own.water<full&&
    !done&&!blocked&&team.left>=remaining
  return {remaining,blocked,done,available}
}

export function chooseSupport(s,index){
  const b=s.battle
  if(!s.single||s.result||!b?.support)return false
  if(index!==-1&&!supportState(s,index).available)return false
  b.support={...b.support,active:index}
  return true
}

// Run after the flood clock. Copy both layers so a projected tick cannot
// spend work on the live watch, even when a preview shares its team object.
export function tickSupport(s){
  const b=s.battle,team=b?.support
  if(!team||team.active===-1)return
  const i=team.active,{available,remaining}=supportState(s,i)
  if(!available)return
  const progress=team.progress.slice()
  progress[i]++
  b.support={active:remaining===1?-1:i,left:team.left-1,progress}
  if(remaining!==1)return

  if(i===0){
    s.repairs++
    return 'Workshop complete · one repair kit added.'
  }
  const m=b.own
  if(i===1){
    const deepest=Math.max(...m.rooms)
    setWater(m,m.water-Math.min(deepest,45),m.rooms.indexOf(deepest))
    return deepest?'Quarters crew cleared water from the fullest section.':'Quarters crew finished · sections already dry.'
  }
  const wet=m.water>0
  setWater(m,m.water-130)
  return wet?'Stores crew reduced flooding.':'Stores crew finished · sections already dry.'
}

// Only replay borderline cases. A support job can lower the water, never raise it.
// Flooding wins ties with work scheduled for the same second.
export function floodRisk(s,seconds=60,repairing=true){
  const b=s.battle
  const span=s.single?Math.min(seconds,s.deadline-s.time):seconds
  if(b.own.water+span*waterFlow(b.own,repairing,false)<full)return false
  if(!(b.support?.active>=0))return true
  const own={...b.own}
  const copy={...s,battle:{...b,own}}
  for(let i=0;i<span;i++){
    tickIntegrity(own,repairing,b.priority,false)
    if(own.water>=full)return true
    tickSupport(copy)
  }
  return false
}
