import {withStern} from './stern.js'

// Visual effects run at normal speed during time compression. The orbit has
// its own real-time input clock so a frozen scene can still be inspected.
export function sceneClock(){
  let seconds=0
  return {
    get time(){return seconds},
    advance(elapsedMs,stopped){
      if(!stopped)seconds+=Math.max(0,Math.min(1000,elapsedMs))/1000
      return seconds
    },
    reset(){seconds=0}
  }
}

export function positionOf(v){
  return {x:v.x,y:v.y,depth:v.depth,heading:v.heading,speed:v.speed}
}

export function publicFrame(s){
  const convoy=s.battle?.convoy
  return {...positionOf(s),...(convoy?{members:convoy.members.map(positionOf)}:{}),contacts:s.contacts.map(c=>({...positionOf(c),id:c.id}))}
}

function blend(prev,current,f){
  if(!prev)return current
  const mix=k=>prev[k]+(current[k]-prev[k])*f
  const arc=(current.heading-prev.heading+540)%360-180
  return {...current,x:mix('x'),y:mix('y'),depth:mix('depth'),
    heading:(prev.heading+arc*f+360)%360,speed:mix('speed')}
}

// Only interpolate disclosed continuous poses. Events, damage, track
// admission and disappearance remain authoritative on the simulation tick.
export function exteriorPose(previous,current,fraction){
  if(!previous)return current
  const f=Math.max(0,Math.min(fraction,1))
  const view=blend(previous,current,f)
  if(current.battle)view.contacts=current.contacts.map(c=>
    blend(previous.contacts.find(old=>old.id===c.id),c,f))
  if(current.battle?.convoy&&previous.members){
    const convoy=current.battle.convoy
    view.battle={...current.battle,convoy:{...convoy,members:convoy.members.map((v,i)=>withStern(v,blend(previous.members[i],v,f)))}}
  }
  return view
}

// Follow uses the convoy pose. Keep that same object when an interpolated
// contact also names the vessel, so each hull gets one draw and wake slot.
export function exteriorSubjects(contacts,members,formation){
  if(!contacts?.length)return members??[]
  if(!members?.length)return contacts
  const others=contacts.filter(c=>!members.some(v=>v.id===c.id))
  return formation?members.concat(others):others.concat(members)
}

// At an exact stop or restore, discard the old endpoint. Keep the current
// pose through resume until the next tick supplies a new interpolation pair.
export function poseBuffer(){
  let previous=null
  return {
    sample(s){previous=publicFrame(s)},
    align(){previous=null},
    read(s,fraction){
      const poseFraction=previous?Math.max(0,Math.min(1,fraction)):1
      return {pose:exteriorPose(previous,s,poseFraction),poseFraction}
    }
  }
}

// Following describes the current camera. Once control changes, returning
// to that subject must not revive the claim. Past events remain factual.
export function retireFollowNotice(s,subject){
  const following=s.followNotice?.following
  if(following!=null&&following!==subject)delete s.followNotice
}

// Observe public event stamps after every tick, including intermediate
// ticks at high compression. Prefer own ship on a simultaneous breach.
export function cameraEvent(s){
  const b=s.battle
  if(!b||s.result)return
  if((b.strain?b.impactAt:b.lastOwn)===s.time)return {id:null}
  if(b.assigned){
    const unit=s.contacts.find(v=>v.hit===s.time)
    if(unit)return {id:unit.id}
    if(s.single&&b.committed&&b.pending-s.time===2)return {id:b.committed,preview:true}
  }
  if(b.lastFoe===s.time||b.ended===s.time&&b.sunk)return {id:'C04'}
}

// The simulation owns the event stamp. The visual descent and orbit pivot
// share its fractional age between updates, including during a paused orbit.
export function sinkingDepth(elapsed,fraction=0){
  const age=Math.max(0,elapsed+Math.max(0,Math.min(1,fraction)))
  return Math.min(110,age**1.5*.34)
}
