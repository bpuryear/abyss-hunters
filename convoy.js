import {roughWater} from './rough-water.js'
import {recordStern} from './stern.js'

// Civilian traffic on a curved northbound route. Each member has a lane.
// Only public surface positions and the group's own schedule affect its pace.
const rad=Math.PI/180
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

// A traffic hold may mask the current job. Report each incident boundary once.
export function convoyEvent(group,time){
  if(!group||!group.service)return ''
  if(time===group.delay)return 'Bergen reports engine trouble.'
  if(time===group.delay+group.service)return 'Bergen reports engine trouble cleared.'
  return ''
}

export function moveConvoy(group,time,traffic=[]){
  // Read all three positions before moving anyone, so every decision
  // refers to the same tick. Slacken the pace when a member falls behind.
  const stations=group.members.map((v,i)=>v.y-(group.north??0)+astern[i])
  const last=Math.min(...stations)
  const service=time>=group.delay&&time<group.delay+group.service
  group.members.forEach((v,i)=>{
    const ahead=stations[i]-last
    const behind=stations[0]-stations[i]
    let speed=clamp(9+behind/95,5,12)
    v.job='Under way'
    if(ahead>120){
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
      const gap=p.y-v.y
      if(gap>0&&gap<420&&Math.abs(p.x-lane(group,i,p.y))<240)
        clearance=Math.min(clearance,gap)
    }
    if(i===1&&group.berthHold&&time>=60&&time<=180){
      v.job='Port hold'
      speed=0
    }
    if(clearance<Infinity){
      v.job='Yielding'
      speed=0
    }
    if(stations[i]>=4670){
      v.job='At anchor'
      speed=0
    }
    // Record only the final public job after all overrides for this tick.
    const history=group.history[v.id]
    if(history.at(-1).job!==v.job){
      // A retained presentation frame must not acquire later activity.
      group.history={...group.history,[v.id]:[...history.slice(-7),{time,job:v.job}]}
    }
    const desired=Math.atan2(lane(group,i,v.y+180)-v.x,180)/rad
    const turn=(desired-v.heading+540)%360-180
    // A late obstruction can appear inside the normal slowdown distance.
    // Cap this tick's travel and displayed speed together in that case.
    v.speed=Math.min(v.speed+clamp(speed-v.speed,-.18,.09),Math.max(0,clearance-165)/.514444)
    v.heading=(v.heading+clamp(turn,-.6,.6)+360)%360
    v.x+=Math.sin(v.heading*rad)*v.speed*.514444
    v.y+=Math.cos(v.heading*rad)*v.speed*.514444
    recordStern(v)
  })
  return group
}
