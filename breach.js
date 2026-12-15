// Visual history only. Keep eight seconds of public own-ship motion, even
// while the chart is up or the exterior renderer hasn't loaded yet.
import {repairPlan,waterFlow} from './integrity.js'
import {patchSeconds} from './patch.js'
import {positionOf} from './playback.js'
import {groundingAt} from './pressure.js'
export const plumeOffsets=[24,7,-19]
const keys=['drive','helm','trim']
export function breachHistory(){
  const scars=new Float32Array(3)
  // One row per simulation second, newest first. Keep past emissions
  // independent of later changes to the same bay.
  const emissions=new Float32Array(27)
  function profile(out){out.set(emissions)}
  const path=[],silt=[],grounding=[],opened=[],closed=[],strength=[]
  let lastBoat,lastGrounded
  function sample(s){
    if(!s.battle)return
    const m=s.battle.own
    const prior=path.at(-1)
    const grounded=s.battle.pressure?.grounded
    // A second view of the same tick must not erase or reapply contact.
    // Replacing the boat or correcting its grounding still starts a new trail.
    if(s===lastBoat&&s.time===prior?.time&&grounded===lastGrounded)return
    lastBoat=s
    lastGrounded=grounded
    if(!prior||s.time<=prior.time){
      scars.fill(0)
      emissions.fill(0)
      path.length=silt.length=grounding.length=opened.length=closed.length=strength.length=0
    }
    const shift=Math.min(9,s.time-(path.at(-1)?.time??s.time))
    emissions.copyWithin(shift*3,0)
    emissions.fill(0,0,shift*3)
    const job=s.battle.patch
    const target=s.repairing&&repairPlan(m,s.battle.priority)?.key
    // Attenuate newly released air only. A pump never seals the hole.
    const held=(target||s.battle.pumping)&&waterFlow(m,s.repairing,s.battle.pumping)<=0
    for(const [i,key] of keys.entries()){
      if(m[key]){
        scars[i]=Math.max(scars[i],m[key])
        const progress=target===key?1-s.repairing/60:
          job?.key===key&&job.remaining?1-job.remaining/patchSeconds:0
        strength[i]=(m[key]===2?1.48:1.12)*(held ? .66 : 1)*(1-(m[key]===1&&target===key ? .74 : .5)*progress)
        emissions[i]=strength[i]
        opened[i]??=path.length?s.time:s.time-8
        closed[i]=null
      }else if(opened[i]!=null&&closed[i]==null){
        closed[i]=s.time
        opened[i]=null
      }
    }
    const pose={...positionOf(s),time:s.time}
    // One lasting mark per bay. Abrasion accumulates up to the damage
    // of a full grounding tick. Additional rubbing never restarts its onset.
    const hit=groundingAt(s)
    if(hit?.cost>0){
      const index=grounding.findIndex(m=>m.bay===hit.bay)
      const mark=grounding[index],previous=mark?.severity??0
      const severity=Math.min(1,previous+hit.cost/3)
      if(severity>previous){
        grounding[index<0?grounding.length:index]={
          bay:hit.bay,time:mark?.time??hit.time,severity,previous,changed:hit.time
        }
      }
    }
    // Silt stays at the original world position as the boat moves away.
    while(silt.length&&s.time-silt.at(-1).time>=8)silt.pop()
    if(s.battle.footprint172&&grounded)silt.unshift(pose)
    path.push(pose)
    if(path.length>9)path.shift()
  }
  // The render pose interpolates from the previous tick. Rotate each
  // past position into its local frame before uploading the trail.
  function project(s,fraction,trail){
    const h=s.heading*Math.PI/180,c=Math.cos(h),d=Math.sin(h)
    const f=Math.max(0,Math.min(1,fraction))
    for(let i=0;i<trail.length;i++){
      const a=path[Math.max(0,path.length-2-i)],b=path[Math.max(0,path.length-1-i)]
      const x=a.x+(b.x-a.x)*f-s.x,z=s.y-a.y-(b.y-a.y)*f
      const yaw=a.heading+((b.heading-a.heading+540)%360-180)*f
      const delta=((s.heading-yaw+540)%360-180)*Math.PI/180
      trail[i].set(c*x+d*z,s.depth-a.depth-(b.depth-a.depth)*f,c*z-d*x,delta)
    }
  }
  // The exterior starts a tick at the prior pose, including on pause.
  const atImpact=stamp=>path.find(p=>p.time===stamp-1)
  return {sample,project,profile,scars,opened,closed,strength,atImpact,silt,grounding}
}
