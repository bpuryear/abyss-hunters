import {shuttleOrder,shuttleEvent} from './shuttle-schedule.js'
import {surfaceMotion} from './surface-motion.js'
import {roughWater} from './rough-water.js'
import {recordStern} from './stern.js'

// Civilian traffic on a curved northbound route. Each member has a lane.
// Only public surface positions and the group's own schedule affect its pace.
const rad=Math.PI/180
const laneClearance=240,northBerth=4670
export function transitBounds(group,rows){
  const centers=rows.flatMap(y=>offsets.map((_,i)=>lane(group,i,y)))
  return {min:Math.min(...centers)-laneClearance,max:Math.max(...centers)+laneClearance}
}
const offsets=[0,-550,600]
const astern=[0,900,1250]
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
const lane=(g,i,y)=>{
  const local=y-(g.north??0)
  return g.west+offsets[i]+.38*(local+1800)+320*Math.sin(local/940)
}

export function newConvoy(seed){
  const roll=Math.imul(seed^(seed>>>16),2654435761)>>>0
  const group={west:-12000+roll%420,delay:90+(roll>>>10)%190,service:168+(roll>>>20)%52}
  group.members=['Fjord','Bergen','Puffin'].map((name,i)=>{
    const y=-500-astern[i],x=lane(group,i,y)
    const heading=Math.atan2(lane(group,i,y+180)-x,180)/rad
    return {id:'G'+(i+1),name,kind:i===2?'tug':'liner',x,y,heading,speed:9,depth:0,job:'Under way'}
  })
  group.members.forEach(recordStern)
  group.history=Object.fromEntries(group.members.map(({id,job})=>[id,[{time:0,job}]]))
  return group
}

// One independent SplitMix32 draw per new crossing. Preserve the departure
// geometry and every other seeded clock, even when there is no breakdown.
export function crossingService(seed){
  let x=(seed+0x9e3779b9)>>>0
  x=Math.imul(x^(x>>>16),0x21f0aaad)
  x=Math.imul(x^(x>>>15),0x735a2d97)
  return (x^(x>>>15))>=0
}

// Keep port closures separate from engine delays so a single interruption
// has a clear cause. The departure seed also reconstructs the schedule on reload.
export const portClosure=seed=>!crossingService(seed)&&Math.imul(seed,0x85ebca6b)<0
const closeAt=60,reopenAt=181

// Inspection must follow the announced event even when several ships
// reach schedule boundaries on the same tick.
export function convoyIncident(group,time){
  if(!group)return null
  if(group.shuttle207===true){
    const message=shuttleEvent(group,time)
    if(message)return {id:'G3',message}
  }
  if(group.waitAt===time)return {id:'G1',message:'Fjord waits for Bergen. Pilot appointment at risk.'}
  if(group.splitAt===time)return {id:'G1',message:'Fjord leaves for pilot · Puffin stays with Bergen.'}
  if(group.port197&&group.arrivedAt===time)return {id:'G1',message:'Fjord reached the pilot station.'}
  if(group.port197&&group.berthHold){
    if(time===closeAt)return {id:'G2',message:'Bergen · Berth closed. Slowing to a stop.'}
    if(time===reopenAt){
      const ship=group.members[1]
      const moving=ship.job!=='Yielding'&&ship.job!=='At anchor'&&ship.speed>0
      return {id:'G2',message:'Bergen · Berth reopened. '+(moving?'Under way.':'Hold lifted.')}
    }
  }
  if(!group.service)return null
  if(time===group.delay)return {id:'G2',message:'Bergen reports engine trouble.'}
  if(time===group.delay+group.service)return {id:'G2',message:'Bergen reports engine trouble cleared.'}
  return null
}

export function convoyEvent(group,time){
  return convoyIncident(group,time)?.message??''
}

export function moveConvoy(group,time,traffic=[]){
  // Read all three positions before moving anyone, so every decision
  // refers to the same tick. Slacken the pace when a member falls behind.
  const stations=group.members.map((v,i)=>v.y-(group.north??0)+astern[i])
  // Yielding can mask Bergen’s port hold in the public job label.
  const held=group.berthHold&&time>=closeAt&&time<reopenAt
  const order=group.shuttle207===true?shuttleOrder(group,time,held):null
  // A detached tug no longer sets the pace for the two liners.
  const last=order?Math.min(stations[0],stations[1]):Math.min(...stations)
  const service=time>=group.delay&&time<group.delay+group.service
  // A pilot boards abeam of Outer reach. Keep a minute and a half
  // in hand for the bend. Only a real separation during a delay can
  // break the group, and the tug always stays with the delayed liner.
  if(group.pilotAt&&!group.splitAt&&!group.waitAt&&(service||group.port197&&held)&&stations[0]-stations[1]>120){
    const lead=group.members[0],line=group.north+1950
    const remaining=Math.hypot(lane(group,0,line)-lead.x,line-lead.y)
    if(time+remaining/(9*.514444)+90>=group.pilotAt){
      // Commit once. Staying with Bergen keeps normal station keeping active
      // through the delay and recovery. Older journeys keep the solo departure.
      if(group.priority==='company')group.waitAt=time
      else group.splitAt=time
    }
  }
  group.members.forEach((v,i)=>{
    // Only the tug needs to turn in place for another departure.
    if(group.outlook&&i<2&&v.job==='At anchor'&&v.speed===0&&stations[i]>=northBerth)return
    const shuttle=i===2&&order
    const destination=shuttle==='hold'?group.shuttle.destination:shuttle
    const direction=destination==='south'?-1:1
    const ahead=group.splitAt
      ?(i===0||order?0:stations[i]-Math.min(stations[1],stations[2]))
      :stations[i]-last
    const behind=stations[group.splitAt&&i>0?1:0]-stations[i]
    let speed=clamp(9+behind/95,5,12)
    v.job=group.splitAt&&i===0?'Independent':'Under way'
    if(shuttle){
      speed=9
      v.job=direction>0?'Northbound':'Southbound'
    }else if(ahead>120){
      v.job='Waiting'
      speed=clamp(9-(ahead-120)/31,0,9)
    }else if(behind>120){
      v.job='Regrouping'
    }
    // The sea limits progress through the band. Existing formation,
    // engine and right-of-way constraints can demand a slower pace.
    const rough=roughWater(group,time,v.y)
    const limit=12-8*rough
    if(speed>limit){
      speed=limit
      v.job='Heavy seas'
    }
    if(service&&i===1){
      v.job='Engine trouble'
      speed=1
    }
    if(service&&i===2){
      v.job='Matching pace'
      speed=clamp(1+(stations[1]-stations[2])/30,0,7)
    }
    // Yield to a vessel occupying the next stretch, then rejoin the group.
    let clearance=Infinity
    for(const p of traffic){
      const gap=(p.y-v.y)*direction
      if(gap>0&&gap<420&&Math.abs(p.x-lane(group,i,p.y))<laneClearance)
        clearance=Math.min(clearance,gap)
    }
    if(i===1&&held){
      v.job='Port hold'
      speed=0
    }
    if(clearance<Infinity){
      v.job='Yielding'
      speed=0
    }
    // Reverse along the tug's own lane. At either end, brake through
    // the boundary and then turn in place during the scheduled layover.
    const reached=direction>0?stations[i]>=northBerth:v.y<=group.north-1750
    if(shuttle==='hold'||reached){
      v.job='At anchor'
      speed=0
    }
    const look=180*direction
    const desired=Math.atan2(lane(group,i,v.y+look)-v.x,look)/rad
    // A late obstruction can appear inside the normal slowdown distance.
    // Cap this tick's travel and displayed speed together in that case.
    v.speed=Math.min(v.speed+clamp(speed-v.speed,-.18,.09),Math.max(0,clearance-165)/.514444)
    if(v.job==='At anchor'&&v.speed>0)v.job='Braking'
    // Record only the final public job after all overrides for this tick.
    const history=group.history?.[v.id]
    if(history&&history.at(-1).job!==v.job){
      // A retained presentation frame must not acquire later activity.
      group.history={...group.history,[v.id]:[...history.slice(-7),{time,job:v.job}]}
    }
    if(group.flow){
      const hold=v.job==='Braking'||v.job==='At anchor'||v.job==='Port hold'||v.job==='Yielding'
      surfaceMotion(v,group.flow,desired,hold,clearance-165)
    }else{
      const turn=(desired-v.heading+540)%360-180
      v.heading=(v.heading+clamp(turn,-.6,.6)+360)%360
      v.x+=Math.sin(v.heading*rad)*v.speed*.514444
      v.y+=Math.cos(v.heading*rad)*v.speed*.514444
    }
    if(i===0&&group.pilotAt&&!group.arrivedAt&&v.y>=group.north+1950)group.arrivedAt=time
    if(!group.outlook)recordStern(v)
  })
  return group
}
