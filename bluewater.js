import {newConvoy,crossingService,transitBounds} from './convoy.js'
import {recordStern} from './stern.js'
import {moveTransit} from './traffic.js'

// Called at encounter creation, before the first tick. Start fresh stern
// tracks so the original departure point never appears in the wakes.
export function enableCrossing(s,legacy=false){
  const b=s.battle
  if(b.civilianCrossing)return
  const group=b.convoy,gate=b.traffic.alternate
  const dx=gate.x+10800,dy=gate.y-1950
  group.west+=dx
  group.north=dy
  group.members=group.members.map(v=>({...v,x:v.x+dx,y:v.y+dy}))
  group.members.forEach(recordStern)
  b.civilianCrossing=true
  if(!legacy){
    b.variableConvoy=true
    if(!crossingService(b.c.seed))group.service=0
  }
}

export function crossingTraffic(s){
  const traffic=s.contacts.filter(v=>v.loss!==2&&(v.kind==='ship'||v.role==='Traffic'))
  const transit=traffic.find(v=>v.role==='Traffic')
  if(transit)reserveTransit(traffic,s.battle.traffic,s.time,transit.heading)
  return traffic
}

// Both the live convoy and the planner use the published transit timetable.
// Only the live simulation has other traffic on the same lanes.
const reserveAhead=120,reserveShift=55
function reserveTransit(traffic,plan,time,heading){
  for(let dt=5;dt<=reserveAhead;dt+=5){
    const p={heading}
    moveTransit(p,plan,time+dt)
    p.y-=reserveShift
    traffic.push(p)
  }
}

// Public transit moves east along a straight line. If the whole interval
// misses every lane on both rows, none of its samples can cause a delay.
export function forecastTraffic(plan,group){
  const {min,max}=transitBounds(group,[plan.main.y,plan.main.y-reserveShift])
  const first={heading:90},last={heading:90},empty=[]
  return time=>{
    moveTransit(first,plan,time)
    moveTransit(last,plan,time+reserveAhead)
    if(last.x<min||first.x>max)return empty
    return scheduledTraffic(plan,time)
  }
}

export function scheduledTraffic(plan,time){
  // Convoy crossing uses the eastbound transit on the first passage.
  const transit={heading:90}
  moveTransit(transit,plan,time)
  const traffic=[transit]
  reserveTransit(traffic,plan,time,transit.heading)
  return traffic
}

// Separate scene layout, in metres. Leave hull dimensions, helm rates,
// passage radii and the clock's seconds unchanged.
export function openOcean(s,legacy=false){
  const b=s.battle,t=b.traffic
  b.bluewater=true
  if(legacy)b.legacyOcean=true
  b.convoy=newConvoy(s.battle.c.seed)
  s.deadline=1320
  b.enemyAt*=5
  const shift=(t.main.y-1450)*2
  Object.assign(t.main,{x:2400,y:7000+shift})
  Object.assign(t.alternate,{x:-3000,y:8000+(t.alternate.y-1550)*2})
  const delay=685
  t.closes+=delay
  t.opens+=delay
  const get=id=>s.contacts.find(v=>v.id===id)
  const petrel=get('C04'),kelda=get('C05'),tern=get('C06'),skeld=get('C07')
  Object.assign(petrel,{x:petrel.x*4,y:-2100+shift})
  Object.assign(kelda,{x:kelda.x*4,y:-6100-shift})
  // Keep the seed's east or west approach. Tern's route choice then
  // depends on its own journey time and the public crossing timetable.
  const east=tern.x>0
  Object.assign(tern,{x:(east?8500:-9500)+Math.round(tern.x*.5),y:12000+shift,heading:east?240:110})
  // Northern approaches have two similar route lengths. Keep the
  // narrower east and west approaches in the other half of encounters.
  if((b.c.seed&2)===0)Object.assign(tern,{x:east?400:-100,y:14100,heading:east?250:35})
  // Translate the passages and their traffic together. This preserves
  // crossing times while varying the shorter journey from departure.
  if(!legacy&&((Math.imul(b.c.seed,2654435761)>>>13)&1)){
    const north=Math.max(0,7000-t.main.y)
    for(const v of [t.main,t.alternate,tern]){
      v.x+=2700
      v.y+=north
    }
  }
  s.goal={...t.main}
  b.plan.stops=[{...s.goal}]
  moveTransit(s.contacts.find(v=>v.role==='Traffic'),t,0)
  Object.assign(skeld,{x:skeld.x*4,y:12400})
  const banks={
    Skeld:[skeld.x,skeld.y],Shoal:[-12600,4300],Spur:[-6800,-7400]
  }
  for(const h of s.hazards)[h.x,h.y]=banks[h.name]
}
